// Rotinas administrativas acessíveis apenas pelo menu da planilha privada.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('MARDSIGE')
    .addItem('Configurar base','configurarBase_')
    .addItem('Cadastrar servidor','cadastrarServidor_')
    .addItem('Redefinir senha / desbloquear','redefinirSenha_')
    .addItem('Ativar / inativar servidor','alterarAtivo_').addToUi();
}
function configurarBase_() {
  secret_();
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  if(!ss) throw new Error('Use um projeto vinculado à planilha.');
  const old=props_().getProperty('MARD_SHEET_ID');
  if(old&&old!==ss.getId()) throw new Error('O projeto já está vinculado a outra base.');
  [[CFG.users,CFG.userHeaders],[CFG.records,CFG.recordHeaders]].forEach(([name,headers])=>{
    let sh=ss.getSheetByName(name);
    if(!sh) sh=ss.insertSheet(name);
    if(sh.getLastRow()===0) {
      sh.getRange(1,1,sh.getMaxRows(),headers.length).setNumberFormat('@');
      sh.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight('bold');
      sh.setFrozenRows(1);
    } else if(sh.getLastColumn()!==headers.length||sh.getRange(1,1,1,headers.length).getDisplayValues()[0].some((v,i)=>v!==headers[i])) {
      throw new Error('Aba existente incompatível: '+name);
    }
  });
  props_().setProperty('MARD_SHEET_ID',ss.getId());
  SpreadsheetApp.getUi().alert('Base configurada. Nenhum registro existente foi sobrescrito.');
}
function ask_(title,prompt) {
  const ui=SpreadsheetApp.getUi(), r=ui.prompt(title,prompt,ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton()===ui.Button.OK?r.getResponseText().trim():null;
}
function safeName_(s) { return typeof s==='string'&&s.length>0&&s.length<=160&&!/^[=+@-]/.test(s); }
function credentials_(matricula) {
  if(matricula&&!/^\d{3,30}$/.test(matricula)) throw new Error('Matrícula deve conter de 3 a 30 dígitos.');
  const password=matricula||random_('temporary').slice(0,22);
  const activation=matricula?random_('activation').slice(0,22):'';
  return {password,activation,hash:hashPassword_(password),activationHash:activation?activationHash_(activation):'',
    version:Utilities.getUuid(),expires:String(Date.now()+7*24*60*60*1000)};
}
function showCredentials_(login,id,c) {
  SpreadsheetApp.getUi().alert('Entregue os dados apenas ao titular, por canal privado.',
    'ID interno: '+id+'\nLogin: '+login+'\nSenha provisória: '+c.password+
    (c.activation?'\nCódigo de ativação: '+c.activation:'')+'\nValidade: 7 dias. Alteração obrigatória.',
    SpreadsheetApp.getUi().ButtonSet.OK);
}
function cadastrarServidor_() {
  const name=ask_('Cadastro','Nome completo'); if(name===null)return;
  if(!safeName_(name))throw new Error('Nome inválido.');
  const chosen=ask_('Cadastro','Login (vazio para gerar '+normalizeLogin_(name)+')');if(chosen===null)return;
  const login=normalizeLogin_(chosen||name);
  if(!login||login.length>120)throw new Error('Login inválido.');
  const role=ask_('Cadastro','Perfil: DOCENTE ou SUPERVISAO');if(role===null)return;
  const profile=role.toUpperCase();
  if(!['DOCENTE','SUPERVISAO'].includes(profile))throw new Error('Perfil inválido.');
  const matricula=profile==='DOCENTE'?ask_('Cadastro','Matrícula opcional. Deixe vazio para gerar senha aleatória.'): '';
  if(matricula===null)return;
  const out=locked_(()=>{
    const t=users_();
    if(t.users.some(u=>u.login===login))throw new Error('Login já existe. Escolha outro.');
    const id=Utilities.getUuid(),c=credentials_(matricula);
    t.sh.appendRow([id,name,login,profile,'SIM',c.hash,c.activationHash,'SIM',c.version,'0','0',c.expires]);
    return {id,c};
  });
  showCredentials_(login,out.id,out.c);
}
function redefinirSenha_() {
  const input=ask_('Redefinição','Login do servidor');if(input===null)return;
  const login=normalizeLogin_(input);
  const out=locked_(()=>{
    const t=users_(),u=t.users.find(x=>x.login===login);
    if(!u)throw new Error('Servidor não localizado.');
    const c=credentials_('');
    t.sh.getRange(u.row,6,1,7).setValues([[c.hash,c.activationHash,'SIM',c.version,'0','0',c.expires]]);
    return {id:u.id,c};
  });
  showCredentials_(login,out.id,out.c);
}
function alterarAtivo_() {
  const input=ask_('Acesso','Login do servidor');if(input===null)return;
  const action=ask_('Acesso','Digite SIM para ativar ou NAO para inativar');if(action===null)return;
  const active=action.toUpperCase();
  if(!['SIM','NAO'].includes(active))throw new Error('Opção inválida.');
  locked_(()=>{
    const t=users_(),u=t.users.find(x=>x.login===normalizeLogin_(input));
    if(!u)throw new Error('Servidor não localizado.');
    t.sh.getRange(u.row,5).setValue(active);
    t.sh.getRange(u.row,9).setValue(Utilities.getUuid());
  });
  SpreadsheetApp.getUi().alert('Acesso atualizado. Sessões anteriores foram invalidadas.');
}
