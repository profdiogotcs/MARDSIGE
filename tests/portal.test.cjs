const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const context=vm.createContext({Bcrypt:require('bcryptjs'),PropertiesService:{getScriptProperties:()=>({getProperty:()=> 'a'.repeat(64)})},
  Utilities:{Charset:{UTF_8:'UTF-8'},getUuid:()=>crypto.randomUUID(),computeHmacSha256Signature:(v,k)=>Array.from(crypto.createHmac('sha256',k).update(v).digest()),base64EncodeWebSafe:b=>Buffer.from(b).toString('base64url')}});
vm.runInContext(fs.readFileSync('src/Code.gs','utf8'),context);
vm.runInContext(fs.readFileSync('src/Admin.gs','utf8'),context);
const call=(name,...args)=>context[name](...args);
const plain=x=>JSON.parse(JSON.stringify(x));
test('normaliza login sem acentos',()=>assert.equal(call('normalizeLogin_','  João da Silva '),'joao_da_silva'));
test('docente recebe apenas registros associados ao próprio id, não ao nome',()=>{
 const users=[{id:'a',name:'Mesmo nome'},{id:'b',name:'Mesmo nome'}];
 const rows=[['a','IV','1','LP','frequência','REGULAR','hoje'],['b','IV','2','MA','nota','PENDENTE','hoje'],['x','IV','3','LP','nota','PENDENTE','hoje']];
 const own=plain(call('selectRecords_',rows,users,{id:'a',role:'DOCENTE'}));
 assert.equal(own.length,1);assert.equal(own[0].classroom,'1');assert.ok(!('id' in own[0]));
 assert.equal(call('selectRecords_',rows,users,{id:'s',role:'SUPERVISAO'}).length,2);
});
test('bcrypt com prehash e salt individual; não aceita senha incorreta',()=>{
 const h=call('hashPassword_','Senha de teste!');
 assert.match(h,/^\$2b\$12\$/);
 assert.equal(call('verifyPassword_','Senha de teste!',h),true);
 assert.equal(call('verifyPassword_','outra senha',h),false);
 assert.notEqual(call('hashPassword_','Senha de teste!'),h);
});
test('matrícula exige código de ativação e não é armazenada em claro',()=>{
 const c=call('credentials_','001234');
 assert.equal(c.password,'001234');assert.equal(c.activation.length,22);
 assert.notEqual(c.hash,c.password);assert.notEqual(c.activationHash,c.activation);
 assert.equal(call('activationHash_',c.activation),c.activationHash);
});
test('tokens têm formato esperado e valores distintos',()=>{
 const a=call('random_','session'),b=call('random_','session');
 assert.equal(call('validToken_',a),true);assert.notEqual(a,b);
 assert.equal(call('validToken_','123'),false);
});
