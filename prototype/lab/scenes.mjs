// what the second layer does over a month: node lab/scenes.mjs seed n
import { simulate, run, makeWorld, hourOf, dayOf } from '../js/engine.js'; import { endScene } from '../js/together.js'; import { MOVES } from '../js/moves.js';
const [s0 = 1, n = 1] = process.argv.slice(2).map(Number); const cnt = {}, yes = {}, len = {}, why = {}, opn = {}, solo = {}, act = {}, ev = {}; let S = 0, B = 0, sex = 0, ms = Date.now(), fin = 0, lead = 0, aw = 0, nights = 0;
for (let i = 0; i < n; i++) {
  const w = simulate(s0 + i, { setup(w) { const push = w.log = []; let sc = w.scenes; Object.defineProperty(w, 'scenes', { get: () => sc, set: v => { for (const x of sc) if (!v.includes(x)) push.push(x); sc = v; } }); } });
  for (const s of w.log) { S++; B += s.n; const b = s.n < 3 ? '1-2' : s.n < 7 ? '3-6' : s.n < 13 ? '7-12' : s.n < 25 ? '13-24' : '25+'; len[b] = (len[b] || 0) + 1; why[s.why] = (why[s.why] || 0) + 1; opn[s.open + '@' + (s.places[0][0] === 'h' ? 'home' : s.places[0])] = (opn[s.open + '@' + (s.places[0][0] === 'h' ? 'home' : s.places[0])] || 0) + 1; if (s.sex) sex++; for (const x of s.ids) { const id = x.slice(2).replace('!', ''); cnt[id] = (cnt[id] || 0) + 1; if (!x.endsWith('!')) yes[id] = (yes[id] || 0) + 1; } }
  for (const p of w.people) for (const l of p.log) { if (l.to || l.from) { if (l.to) act[l.id] = (act[l.id] || 0) + 1; } else solo[l.id] = (solo[l.id] || 0) + 1; }
  for (const e of w.events) ev[e.kind + (e.kind === 'heat' ? ':' + e.act : '')] = (ev[e.kind + (e.kind === 'heat' ? ':' + e.act : '')] || 0) + 1;
}
const f = (o, k = 1) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([a, b]) => a + ' ' + (b / n * k).toFixed(b / n < 10 ? 1 : 0)).join(', ');
console.log(`per month: scenes ${S / n | 0}, beats/scene ${(B / S).toFixed(1)}, ended in sex ${(sex / n).toFixed(1)}, ms ${(Date.now() - ms) / n | 0}`); console.log('LEN', f(len)); console.log('WHY', f(why)); console.log('OPEN', f(opn)); console.log('MOVES', Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${(b / n).toFixed(0)}(${Math.round(100 * (yes[a] || 0) / b)})`).join(' ')); console.log('NEVER', Object.keys(MOVES).filter(m => !cnt[m]).join(' ')); console.log('SOLO', f(solo)); console.log('SOCIAL', f(act)); console.log('EVENTS', f(ev));
void endScene; void run; void makeWorld; void hourOf; void dayOf; void fin; void lead; void aw; void nights;
