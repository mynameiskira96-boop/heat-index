// node qa/measure-sections.js <build.html> : per-section token sizes of a scene prompt and a chat prompt (planning aid)
const fs=require('fs'),{JSDOM}=require('jsdom');const html=fs.readFileSync(process.argv[2],'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://hi.test/',beforeParse(w){w.scrollTo=()=>{};w.claude={use:async()=>null};}});const w=dom.window;
setTimeout(()=>{const E=w.eval('E'),G=w.eval('GAME');const tok=(s)=>Math.ceil(s.length/3.8);
const S=E.fresh(1);S.clock.day=35;S.clock.min=1140;S.arc='B';S.pace='week';
for(const id of ['airi','mio','saki','akari','haruka','kaede'])Object.assign(S.rel[id],{met:true,status:'active',T:2,D:2,R:2,X:1,lastSeen:33});
for(let i=0;i<300;i++)S.mem.push({id:'m'+i,d:1+i%30,scene:i,text:'A remembered fact number '+i+' about something that happened in April at Tamayura.',who:['yash','mio','airi'],thread:i%40?null:'open'});
for(let d=1;d<=30;d++)S.chronicle.push({d,line:'Day '+d+': a full line of chronicle about what happened that day in Hongo and Asagaya.'});
S.log.push({kind:'scene',prose:'x '.repeat(1200)});
S.scene.kind='scene';S.scene.here=['airi'];S.scene.place=Object.keys(G.places).find(p=>/CAFE|KISSA|BOOK/.test(p))||S.scene.place;
const p=E.buildPrompt(S,'scene',{choice:'Ask about her notebook'});
const secs=p.prompt.split('\n\n');const rows=secs.map(s=>[s.slice(0,34).replace(/\n/g,' '),tok(s)]);
console.log('SCENE total',p.tokens);rows.forEach(r=>console.log(String(r[1]).padStart(6),r[0]));
const th=E.chatThread(S,'airi');for(let i=0;i<16;i++)th.m.push({d:35,min:1100+i,f:i%2?'airi':'yash',t:'A chat message of ordinary length, about forty or fifty characters.'});
const c=E.chatPrompt(S,'airi','reply');const cs=c.prompt.split('\n\n');console.log('CHAT total',c.tokens);cs.forEach(s=>console.log(String(tok(s)).padStart(6),s.slice(0,34).replace(/\n/g,' ')));
console.log('places',Object.keys(G.places).length,'chars',Object.keys(G.chars).length,'events',(G.events||[]).length,'texture',G.texture.length);
process.exit(0)},200);
