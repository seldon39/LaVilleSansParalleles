// La musique est celle de la console : les trois voix, note à note et échantillon par échantillon, comparées à gamebuino/Ville/Synth.h compilé ici (g++). Puis les autres villes : jamais muettes, jamais saturées.
const fs=require('fs'),os=require('os'),cp=require('child_process'),d=fs.mkdtempSync(os.tmpdir()+'/mus'),{Son}=new Function('Sk','window','document',fs.readFileSync(__dirname+'/../src/12_son.js','utf8')+';return {Son};')(0,{},{});let ko=0;
fs.writeFileSync(d+'/r.cpp',`#include "${__dirname}/../../gamebuino/Ville/Synth.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Synth S,Z;int main(int a,char**v){S.init();Z.init();S.mode=Z.mode=atoi(v[1]);int N=12000*atoi(v[2]);for(int i=0;i<N;i++){int s=S.echant();Z.echant();for(int k=0;k<4;k++)Z.v[k].vol=0;printf("%d\\n",s-(Z.vph_>>2));}}`);
cp.execFileSync('g++',['-O1','-w','-o',d+'/r',d+'/r.cpp']);
const joue=(o,s)=>{const S=new Son();S.ac={};Object.assign(S,{mode:5,i:0,bruit(){},note(){}},o);const l=[];let n=0;while(n<s*12000){const k=S.battement(0);for(let j=0;j<k*160;j++)l.push(S.puce.echant());n+=k*160;}return l;};
for(const [nom,mode,o,s] of [['ville',1,{},420],['envers',4,{miroir:true},420],['poursuite',3,{chasse:1},60]]){const r=cp.execFileSync(d+'/r',[mode,s],{maxBuffer:1e9}).toString().trim().split('\n').map(Number),l=joue(o,s);
  let best=[1e9,0];for(let z=0;z<=200;z++){let e=0;for(let i=0;i<200000;i+=1)e+=Math.abs(r[i+z]-l[i])>0?1:0;if(e<best[0])best=[e,z];if(!e)break;}let e=0,M=Math.min(r.length-best[1],l.length);for(let i=0;i<M;i++)if(r[i+best[1]]!==l[i])e++;
  console.log(nom,':',M,'échantillons,',e,'différents, décalage',best[1]);if(e>M*.001){ko++;console.log('ÉCHEC');}}
for(const n of [3,4,5,6,7,8,0,-1]){const l=joue({mode:n},120),x=Math.max(...l.slice(0,1e5).map(Math.abs)),e=Math.sqrt(l.reduce((a,v)=>a+v*v,0)/l.length);if(x>480||e<(n<0?.5:20)){ko++;console.log('ÉCHEC',n,x,e);}}
console.log(ko?ko+' ÉCHECS':'OK');process.exit(ko?1:0);
