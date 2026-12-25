import { simulate, identities, TPD, feltAll } from '../js/engine.js';
import { SOLO, PEOPLE } from '../js/content.js';
const N = +(process.argv[2] || 20), mods = JSON.parse(process.argv[3] || '{}');
const S = {}, inc = (k, n = 1) => S[k] = (S[k] || 0) + n; const per = {}; const use = {}; const T0 = Date.now();
const avgday = {};
const A = +(process.argv[4] || 1);
for (let s = A; s < A + N; s++) {
  const w = simulate(s, { mods });
  for (const p of w.people) {
    const P = per[p.id] ||= {}, wk = (k, a, b) => { let n = 0; for (let i = a; i < b; i++) n += p.hist[i]?.today[k] || 0; return n / (b - a); };
    const pi = k => P[k] = (P[k] || 0) + 1;
    for (const k of ['a:coffee', 'a:drink', 'a:slots', 'a:scroll', 'a:run', 'a:pray','a:extra','a:touchself']) { const a = wk(k, 0, 6), b = wk(k, 20, 27); use[k] ||= [0, 0]; use[k][0] += a; use[k][1] += b; const T = p.tr[k]; if (T && b >= 1.8 && b > a * 1.5 && T.pull > .3) { inc('hooked ' + k); pi(k.slice(2)); } }
    P.projAvg = (P.projAvg || 0) + Math.round(p.proj.p / N); if (p.proj.done) { inc('project done'); pi('proj'); } if (!p.job.on) { inc('fired'); pi('fired'); }
    const y = p.tr['q:yield'], l = p.tr['q:lead']; if (p.b.letGo?.from === 'memory') { inc('belief letGo'); pi('letGo'); } if (p.b.inCharge?.from === 'memory') { inc('belief inCharge'); pi('inCh'); } if (p.b.ritual?.from==='memory') { inc('belief ritual'); pi('rit');}
    const top = identities(p)[0], was = p.idHist[0][0]; if (top.id !== was.id && top.a > .4) { inc('new identity ' + top.id); pi('->' + top.id); }
    inc('beliefs gained', Object.values(p.b).filter(b => b.from !== 'preset').length / N / 12); inc('beliefs lost', Object.keys(p.d.b).filter(b => !p.b[b]).length / N / 12);
    const f = p.hist.slice(5).reduce((a, h) => a.map((x, i) => x + h.felt[i] / 22), [0, 0, 0, 0, 0, 0]); avgday[p.id] ||= [0,0,0,0,0,0]; f.forEach((x,i)=>avgday[p.id][i]+=x/N);
  }
  const pairs = new Set(), beds = new Set();
  for (const e of w.events) { if (e.kind === 'heat') { const k = e.who.slice().sort().join('+'); if (k!=='nadia+tom') { inc('romantic acts'); pairs.add(k); if (e.act.startsWith('bed')) { beds.add(k); inc(e.act); } if (e.bet) inc('betrayal acts'); } else inc('married ' + e.act);} else inc(e.kind); }
  inc('pairs/seed', pairs.size / N); inc('bed pairs/seed', beds.size / N); for (const k of pairs) inc('pair ' + k);
}
if (process.argv[5] === 'json') { console.log(JSON.stringify({ N, S, per, use, avgday, ms: (Date.now() - T0) / N })); process.exit(); }
for (const k in S) if (!k.startsWith('pair ')) console.log(k.padEnd(28), +S[k].toFixed(2));
console.log(Object.entries(S).filter(x=>x[0].startsWith('pair ')).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x.join(':')).join('  '));
console.log(use); for (const p in per) console.log(p.padEnd(7), JSON.stringify(per[p]).replace(/"/g,''), avgday[p].map(x=>x.toFixed(2)).join(' '));
console.log((Date.now() - T0) / N, 'ms/run');
