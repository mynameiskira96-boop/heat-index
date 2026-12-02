global.window=global; global.localStorage={getItem(){return null},setItem(){}};
const {E,GAME:G}=require(require('path').resolve(process.argv[2]||'dist/engine.cjs'));
const S=E.fresh(1); E.bondInit(S); S.seed='week'; for (const w of G.romance) S.rel[w].met=true; S.clock.day=5; S.clock.min=360;
let moves=0, met=0, miss=0, errs=[], future=0, weeks=new Set();
for (let day=0; day<9; day++) { try { E.startDay(S); } catch(e) { errs.push('startDay '+e.message); }
  S.today.hubWritten=true; weeks.add(S.social && S.social.wk);
  for (let k=0; k<10 && S.clock.min < 1380; k++) { const r=E.reachable(S).filter(x=>x.place); const tgt = r.length ? r[k % r.length] : null; const code = tgt ? tgt.place : 'PL-LIB';
    let res; try { res=E.act(S,{type:'go', place: code},'tap'); moves++; } catch(e) { errs.push('go '+code+' '+e.message); break; }
    if (res && res.ok && tgt) { const occ=E.occupants(S, S.scene.place); if (occ.some(o=>o.id===tgt.id)) met++; else miss++; }
    if (!res || !res.ok) { S.clock.min += 60; }
    try { E.timePasses(S, S.clock.min-60, {notes:[]}, {}); } catch(e) { errs.push('time '+e.message); }
    S.clock.min += 45; }
  for (const th of Object.values(E.threadsOf(S)||{})) for (const m of (th.m||[])) if (m.d===S.clock.day && m.min > S.clock.min+1) future++; /* r3.1.1: the phone is the store (the old chats store is saved empty) */
  try { E.act(S,{type:'endDay'},'tap'); } catch(e) { errs.push('endDay '+e.message); } }
console.log(JSON.stringify({ days: 9, moves, metHer: met, goneByArrival: miss, futureMessages: future, weeksPlanned: [...weeks], errors: errs.slice(0,8) }));

