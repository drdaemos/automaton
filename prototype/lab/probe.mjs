import { simulate, identities, dayOf, hourOf, feltAll, TPD } from '../js/engine.js';
import { BELIEFS, PEOPLE } from '../js/content.js';
const seed = +(process.argv[2] || 1), who = process.argv[3], D=+(process.argv[4]||28);
const t0 = Date.now(); const lines = [];
const w = simulate(seed, {days:D, on: (e) => {
  if (who && e.p && e.p.id === who && e.o) { const t=e.p.w.t; lines.push(`d${dayOf(t)+1} ${String(hourOf(t)).padEnd(5)} ${e.o.id}${e.q?'>'+e.q.id+(e.yes?'':' NO'):''} @${e.p.at} v${e.o.v.toFixed(2)} | ` + e.o.why.slice().sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,4).map(x=>x.kind+':'+x.x+' '+x.v.toFixed(2)).join(', ') + ' | ' + e.post.map(x=>x.toFixed(1)).join(' ')); }
  else if (who && e.q && e.q.id===who) lines.push(`   <- ${e.p.id} ${e.o.id} ${e.yes?'':'NO'}`);
}});
if (who) console.log(lines.slice(0, 260).join('\n'));
else for (const p of w.people) {
  const days = p.hist.length, c = k => ((p.count[k] || 0) / days).toFixed(1);
  console.log(`${p.id.padEnd(7)} work ${c('a:work')} coast ${c('a:coast')} extra ${c('a:extra')} cof ${c('a:coffee')} drk ${c('a:drink')} slot ${c('a:slots')} scr ${c('a:scroll')} tv ${c('a:tv')} slp ${c('a:sleep')} run ${c('a:run')}/${c('a:train')} proj ${p.proj.p.toFixed(0)}${p.proj.done?'!':''} miss ${p.job.missed} $${p.money.toFixed(0)} felt ${feltAll(p).map(x=>x.toFixed(2))} opp ${p.opp.map(x=>x.toFixed(2))}`);
  console.log('   bel+ ' + Object.keys(p.b).filter(b=>p.b[b].from!=='preset').map(b=>b+':'+p.b[b].s.toFixed(2)).join(' ') + ' | lost ' + Object.keys(p.d.b).filter(b=>!p.b[b]));
  console.log('   id ' + identities(p).slice(0,3).map(x=>x.id+x.a.toFixed(2)).join(' ') + ' <- ' + p.idHist[0].slice(0,2).map(x=>x.id+x.a.toFixed(2)).join(' ') + ' | ppl ' + Object.keys(p.tr).filter(k=>k[0]==='w').sort((a,b)=>p.tr[b].n-p.tr[a].n).slice(0,4).map(k=>k.slice(2)+' n'+p.tr[k].n.toFixed(0)+' pull'+p.tr[k].pull.toFixed(2)+' O'+p.tr[k].rel[5].toFixed(1)+' '+Object.entries(p.tr[k].did||{}).filter(x=>['kiss','bed','bedLead','bedYield','flirt','confront'].includes(x[0])&&x[1]).map(x=>x.join('')).join(',')).join(' ; '));
}
const ev={}; for(const e of w.events) ev[e.kind+(e.bet?'-bet':'')+(e.act&&e.kind=='heat'?':'+e.act:'')]=(ev[e.kind+(e.bet?'-bet':'')+(e.act&&e.kind=='heat'?':'+e.act:'')]||0)+1;
console.log(ev, Date.now()-t0,'ms', w.people.reduce((a,p)=>a+p.log.length,0)/w.people.length/D);
