const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
// dist is disposable output owned by this build, never a data/config directory.
if(path.dirname(dist)!==root||path.basename(dist)!=='dist')throw new Error('Invalid build output path');
if(fs.existsSync(dist)&&fs.lstatSync(dist).isSymbolicLink())throw new Error('Build output must not be a symlink');
fs.rmSync(dist,{recursive:true,force:true});
fs.mkdirSync(dist,{recursive:true});
// Historical tools stay outside the public checkout and ordinary uploads.
for(const name of ['Code.gs','Admin.gs','Index.html','appsscript.json'])fs.copyFileSync(path.join(root,'src',name),path.join(dist,name));
const umd=fs.readFileSync(require.resolve('bcryptjs'),'utf8');
// Apps Script has no timers. Keep this guard local to the generated wrapper:
// synchronous APIs work, while accidental asynchronous use fails explicitly.
const wrapped='var Bcrypt = (function(){\n\n  function setTimeout() {\n    throw new Error("Operações assíncronas não suportadas.");\n  }\nvar module={exports:{}}; var exports=module.exports;\nfunction require(name){if(name==="crypto"||name==="node:crypto")return {}; throw new Error("Unsupported module");}\n'+umd+'\nreturn module.exports;\n})();\n';
fs.writeFileSync(path.join(dist,'Bcrypt.gs'),wrapped);
console.log('Arquivos para Apps Script em dist/.');
