// node tools/split-page.js <page.html> <hi/src> <outdir>: cut a built page back into its comment-stripped parts (used to rebuild r2.6.5 source from the live page; see docs/RECONSTRUCTION-r2.6.5.md)
const fs=require('fs');const [page,srcdir,out]=process.argv.slice(2);
const strip = (src) => src.replace(/\/\*(?![\s\S]*?['"`][\s\S]*?\*\/)[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/[^\n]*\n/gm, '').replace(/([;,{}()\[\]]) \/\/ [^'"`\n]*$/gm, '$1').replace(/[ \t]+$/gm, '');
const h=fs.readFileSync(page,'utf8');const shell=fs.readFileSync(srcdir+'/shell.html','utf8');
const [sa,sb]=shell.split('/*CSS*/');const [sb1,sc]=sb.split('/*JS*/');
if(!h.startsWith(sa)||!h.endsWith(sc))throw 'shell edges differ';
const mid=h.slice(sa.length,h.length-sc.length);const ci=mid.indexOf(sb1);if(ci<0||mid.indexOf(sb1,ci+1)>=0)throw 'shell middle not unique';
const css=mid.slice(0,ci);let js=mid.slice(ci+sb1.length);
const m=/^"use strict";\nconst APPV='([^']+)';\n/.exec(js);if(!m)throw 'no header';js=js.slice(m[0].length);
const names=['game-data.js','engine.js','io.js','art.js','pics.js','ui.js'];
const gi=js.indexOf('\nGAME.sprites=');const ge=js.indexOf(';\n',js.indexOf('GAME.voices=',gi))+2;
const gd=js.slice(0,gi);const gline=js.slice(gi+1,ge-1);let rest=js.slice(ge);
if(!rest.startsWith('\n'))throw 'no join after game line';rest=rest.slice(1);
const parts={'game-data.js':gd};const anchors=names.slice(2).map(n=>{const a=strip(fs.readFileSync(srcdir+'/'+n,'utf8')).split('\n')[0];return [n,a]});
let cur='engine.js';for(const [n,a] of anchors){const i=rest.indexOf('\n'+a+'\n');if(i<0||rest.indexOf('\n'+a+'\n',i+1)>=0)throw 'anchor not unique for '+n+': '+a.slice(0,60);parts[cur]=rest.slice(0,i);rest=rest.slice(i+1);cur=n;}
parts[cur]=rest;fs.mkdirSync(out,{recursive:true});
for(const n of names)fs.writeFileSync(out+'/'+n,parts[n]);fs.writeFileSync(out+'/ui.css',css);fs.writeFileSync(out+'/GAMELINE.txt',gline);fs.writeFileSync(out+'/APPV.txt',m[1]);
// self-check: reassemble
const re=sa+css+sb1+`"use strict";\nconst APPV='${m[1]}';\n`+names.map(n=>parts[n]+(n==='game-data.js'?'\n'+gline+'\n':'')).join('\n')+sc;
if(re!==h)throw 'reassembly differs';console.log('split ok',m[1],names.map(n=>n+':'+parts[n].length).join(' '),'css:'+css.length);
