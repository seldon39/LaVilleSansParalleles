const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=(n=99,exp='')=>{const d=process.env.SRC||path.join(__dirname,'../src');const f=fs.readdirSync(d).filter(x=>/^\d\d_.*\.js$/.test(x)&&+x.slice(0,2)<=n).sort();
 const c=vm.createContext({console,Math,performance,setTimeout});const code=f.map(x=>fs.readFileSync(path.join(d,x),'utf8')).join('\n')+`\n;({${exp}})`;return vm.runInContext(code,c,{filename:'jeu'});};
