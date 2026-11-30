const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
for(const name of fs.readdirSync(path.join(root,'src')))fs.copyFileSync(path.join(root,'src',name),path.join(dist,name));
const umd=fs.readFileSync(require.resolve('bcryptjs'),'utf8');
const wrapped='var Bcrypt = (function(){\nvar module={exports:{}}; var exports=module.exports;\nfunction require(name){if(name==="crypto"||name==="node:crypto")return {}; throw new Error("Unsupported module");}\n'+umd+'\nreturn module.exports;\n})();\n';
fs.writeFileSync(path.join(dist,'Bcrypt.gs'),wrapped);
console.log('Arquivos para Apps Script em dist/.');
