// Drives the real UI through Day 1–2 with a scripted writer; reports errors and the story log shape.
const fs=require('fs'),{JSDOM,VirtualConsole}=require('jsdom');const html=fs.readFileSync(process.argv[2],'utf8');
const R=(p,l=[],m='MENU beat\n1. [Heart] Stay\n2. [Wit] Joke')=>`${p}\n===\n${['@HEAT 0',...l].join('\n')}\n===\n${m}`;
const replies=[];const writer=(input,o)=>{const kind=/This is a HUB/.test(input)?'hub':/INTERLUDE/.test(input)&&/Write ◇ INTERLUDE/.test(input)?'interlude':'scene';const ev=(input.match(/EVENT (A-\w+)/)||[])[1];const t=replies.length;let txt;
 if(kind==='hub')txt=R('Evening settles over Hongo. {raghav} "Eat?"',['@CLOCK 17:20'],'MENU hub\n1. [Slice] Raghav\'s welcome dinner {go:PL-NISHI}\n2. [Hands] Cook on the one-burner {go:PL-RES-KITCH}\n3. [Story] Walk Yanaka at dusk {go:PL-YANAKA}\n4. [Slice] Call home {go:PL-RES-304}');
 else if(kind==='interlude')txt='◇ INTERLUDE — Airi, night\nShe turned the pendant over.\n===\n@MEM who=airi "She thought about the dabba"\n===\nMENU open';
 else if(ev==='A-00'&&!/Knack chosen|Check each|Reread|Rehearse|Close the folder/.test(input.split('PLAYER')[1]||''))txt=R('The train hums.',['@CLOCK 07:40'],'MENU fork');
 else if(ev==='A-04')txt=R('{airi} "Let me walk you."',['@CLOCK 15:30','@MOVE airi T +1 beh=walk "let her walk him"','@MOVE airi D +1 beh=dabba "the dabba"','@END scene'],'MENU open');
 else txt=R('Something happens. {yash} "Arre."',['@CLOCK '+(['08:30','13:30','19:30','10:00','15:00'][t%5]),'@MEM who=yash "a thing happened"','@END scene'],'MENU open');
 replies.push({kind,ev});return Promise.resolve().then(()=>{o.onText&&o.onText({text:txt});return{text:txt}})};
const db=new Map();const dbapi={doc:p=>({get:async()=>({exists:db.has(p),data:()=>JSON.parse(JSON.stringify(db.get(p)))}),set:async d=>{db.set(p,JSON.parse(JSON.stringify(d)))},delete:async()=>db.delete(p),acquire:async()=>({acquired:true})})};
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(String(e)))errs.push(String(e))});
const dom=new JSDOM(html,{url:'https://hi.test/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.scrollTo=()=>{};w.localStorage.setItem('hi:adult','1');const caps={sample:writer,db:dbapi,user:{id:async()=>'u1'},downloads:{save:async()=>{}}};w.claude={use:async n=>caps[n]||null};}});
const w=dom.window;const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await sl(100);const UI=w.eval('UI'),IO=w.eval('IO');await IO.init();
 const click=async(sel,i=0)=>{const b=[...w.document.querySelectorAll(sel)];if(!b[i])throw new Error('no button '+sel+' '+w.document.querySelector('#menu').textContent.slice(0,200));b[i].click();await sl(60);};
 await UI.start(1,{voice:'2p',burn:'Standard'});await sl(80);
 await click('#menu .opt',2); // knack hands
 for(let step=0;step<14;step++){const m=w.document.querySelector('#menu');const prim=m.querySelector('button.primary');if(prim){prim.click();await sl(80);continue;}const o=m.querySelector('.opt');if(o){o.click();await sl(80);continue;}break;}
 const S=UI.S;console.log('day',S.clock.day,'time',w.eval('E').hm24(S.clock.min),'scenes',S.scene.n,'events',S.eventsDone.join(','),'knack',S.yash.knack,'airi',JSON.stringify({met:S.rel.airi.met,T:S.rel.airi.T,D:S.rel.airi.D,int:S.rel.airi.interlude}));
 console.log('log kinds',S.log.map(e=>e.kind[0]).join(''));console.log('calls',replies.map(r=>r.kind[0]+(r.ev?':'+r.ev:'')).join(' '));console.log('plans',JSON.stringify(S.plans));console.log('cloud saveNo',JSON.parse(JSON.stringify(db.get('data/users/u1/s1-head')||{})).saveNo);
 console.log('errors',errs.slice(0,5));process.exit(errs.length?1:0);})().catch(e=>{console.log('THREW',e.message,errs);process.exit(1)});
