const CFG = Object.freeze({
  users: 'USUARIOS_MARD', records: 'REGISTROS_MARD',
  userHeaders: ['id','nome','login','perfil','ativo','senha_hash','ativacao_hash','trocar_senha','versao','falhas','bloqueado_ate','provisoria_ate'],
  recordHeaders: ['id_docente','periodo','turma','componente','tipo_registro','situacao','atualizado_em'],
  sessionSeconds: 1800, bcryptCost: 12, maxFailures: 5, blockMs: 15*60*1000
});

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('MARDSIGE')
    .addMetaTag('viewport','width=device-width, initial-scale=1');
}
function props_() { return PropertiesService.getScriptProperties(); }
function secret_() {
  const s = props_().getProperty('MARD_SECRET');
  if (!s || !/^[a-f0-9]{64}$/i.test(s)) throw new Error('Configuração pendente.');
  return s;
}
function mac_(purpose, value) {
  return Utilities.computeHmacSha256Signature(purpose + ':' + value, secret_(), Utilities.Charset.UTF_8);
}
function encode_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/,''); }
function random_(purpose) {
  return encode_(mac_('random:'+purpose, Utilities.getUuid()+':'+Utilities.getUuid()+':'+Date.now()));
}
function prehash_(password) { return encode_(mac_('password',password)); }
function hashPassword_(password) {
  const saltBytes = mac_('salt',random_('salt')).map(x=>x&255);
  const salt = '$2b$'+String(CFG.bcryptCost).padStart(2,'0')+'$'+Bcrypt.encodeBase64(saltBytes,16);
  return Bcrypt.hashSync(prehash_(password),salt);
}
function verifyPassword_(password, hash) { return Bcrypt.compareSync(prehash_(password),hash); }
function activationHash_(code) { return encode_(mac_('activation',code)); }
function same_(a,b) {
  if (typeof a!=='string'||typeof b!=='string'||a.length!==b.length) return false;
  let diff=0; for(let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function normalizeLogin_(value) {
  return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
}
function spreadsheet_() {
  const id=props_().getProperty('MARD_SHEET_ID');
  if(!id) throw new Error('Configuração pendente.');
  return SpreadsheetApp.openById(id);
}
function table_(name, headers) {
  const sh=spreadsheet_().getSheetByName(name);
  if(!sh || sh.getLastColumn()!==headers.length) throw new Error('Estrutura inválida.');
  const actual=sh.getRange(1,1,1,headers.length).getDisplayValues()[0];
  if(actual.some((v,i)=>v!==headers[i])) throw new Error('Cabeçalhos inválidos.');
  const last=sh.getLastRow();
  return {sh, rows:last>1?sh.getRange(2,1,last-1,headers.length).getDisplayValues():[]};
}
function users_() {
  const t=table_(CFG.users,CFG.userHeaders);
  const ids=new Set(),logins=new Set();
  const users=t.rows.map((v,i)=>({row:i+2,id:v[0],name:v[1],login:v[2],role:v[3],active:v[4]==='SIM',
    hash:v[5],activation:v[6],mustChange:v[7]==='SIM',version:v[8],failures:Number(v[9])||0,
    blockedUntil:Number(v[10])||0,tempUntil:Number(v[11])||0})).filter(u=>u.id||u.login);
  users.forEach(u=>{
    if(!u.id||!u.login||!u.version||!['DOCENTE','SUPERVISAO'].includes(u.role)||ids.has(u.id)||logins.has(u.login))
      throw new Error('Cadastro inválido.');
    ids.add(u.id);logins.add(u.login);
  });
  return {sh:t.sh, users};
}
function locked_(fn) {
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(10000)) throw new Error('Sistema ocupado. Tente novamente.');
  try{return fn();}finally{try{SpreadsheetApp.flush();}finally{lock.releaseLock();}}
}
function validToken_(token) { return typeof token==='string'&&/^[A-Za-z0-9_-]{43}$/.test(token); }
function sessionKey_(token) { return 's:'+encode_(mac_('session',token)); }
function newSession_(u) {
  const token=random_('session');
  CacheService.getScriptCache().put(sessionKey_(token),JSON.stringify({id:u.id,version:u.version,
    expires:Date.now()+CFG.sessionSeconds*1000}),CFG.sessionSeconds);
  return {token,name:u.name,role:u.role,mustChange:u.mustChange};
}
function requireSession_(token,allowChange) {
  if(!validToken_(token)) throw new Error('Sessão inválida.');
  const raw=CacheService.getScriptCache().get(sessionKey_(token));
  if(!raw) throw new Error('Sessão expirada.');
  const s=JSON.parse(raw);
  const t=users_();
  const u=t.users.find(x=>x.id===s.id);
  if(!u||!u.active||u.version!==s.version||s.expires<=Date.now()) throw new Error('Sessão inválida.');
  if(u.mustChange && (!allowChange||u.tempUntil<=Date.now())) throw new Error('Alteração de senha necessária.');
  return {u,t};
}
function throttle_() {
  const p=props_(), now=Math.floor(Date.now()/60000);
  const state=JSON.parse(p.getProperty('MARD_RATE')||'{}');
  const count=state.minute===now?Number(state.count)||0:0;
  if(count>=40) throw new Error('Muitas tentativas. Aguarde um minuto.');
  p.setProperty('MARD_RATE',JSON.stringify({minute:now,count:count+1}));
}
function login(username,password,activationCode) {
  if(typeof username!=='string'||username.length>160||typeof password!=='string'||!password.length||password.length>256||
     (activationCode!==undefined&&(typeof activationCode!=='string'||activationCode.length>128)))
    return {ok:false};
  return locked_(()=>{
    throttle_();
    const t=users_(), u=t.users.find(x=>x.login===normalizeLogin_(username));
    const now=Date.now();
    if(!u||!u.active||u.blockedUntil>now||(u.mustChange&&u.tempUntil<=now)) return {ok:false};
    const passOk=verifyPassword_(password,u.hash);
    const activationOk=!u.activation||same_(u.activation,activationHash_(activationCode||''));
    if(!passOk||!activationOk) {
      const failures=(u.blockedUntil&&u.blockedUntil<=now?0:u.failures)+1;
      t.sh.getRange(u.row,10,1,2).setValues([[String(failures),String(failures>=CFG.maxFailures?now+CFG.blockMs:0)]]);
      return {ok:false};
    }
    t.sh.getRange(u.row,10,1,2).setValues([['0','0']]);
    return Object.assign({ok:true},newSession_(u));
  });
}
function changePassword(token,newPassword) {
  if(typeof newPassword!=='string'||newPassword.length<12||newPassword.length>128||
     /^\d+$/.test(newPassword)||/^\s+$/.test(newPassword))
    return {ok:false,message:'Use pelo menos 12 caracteres e não apenas números.'};
  return locked_(()=>{
    const {u,t}=requireSession_(token,true);
    if(!u.mustChange) return {ok:false,message:'Solicite a redefinição à administração.'};
    if(verifyPassword_(newPassword,u.hash)) return {ok:false,message:'Escolha uma senha diferente da provisória.'};
    const version=Utilities.getUuid();
    t.sh.getRange(u.row,6,1,7).setValues([[hashPassword_(newPassword),'','NAO',version,'0','0','0']]);
    CacheService.getScriptCache().remove(sessionKey_(token));
    return {ok:true};
  });
}
function logout(token) {
  if(validToken_(token)) CacheService.getScriptCache().remove(sessionKey_(token));
  return {ok:true};
}
function selectRecords_(rows, users, viewer) {
  const names=new Map(users.filter(u=>u.id).map(u=>[u.id,u.name]));
  return rows.filter(r=>r[0]&&names.has(r[0])&&(viewer.role==='SUPERVISAO'||r[0]===viewer.id))
    .map(r=>({teacher:names.get(r[0]),period:r[1],classroom:r[2],subject:r[3],type:r[4],status:r[5],updated:r[6]}));
}
function getDashboard(token) {
  const {u,t}=requireSession_(token,false);
  const rows=selectRecords_(table_(CFG.records,CFG.recordHeaders).rows,t.users,u);
  return {name:u.name,role:u.role,rows};
}
