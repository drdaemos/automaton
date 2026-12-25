// Per person, how often each outcome turns up over many months. node lab/table.mjs from n mod  → JSON lines; --sum merges stdin
import { simulate } from '../js/engine.js'; import { oneMonth } from '../js/summary.js'; import { PEOPLE } from '../js/content.js'; import { readFileSync } from 'fs';
const [a, n, mod] = process.argv.slice(2);
if (a !== '--sum') { const pairs = {}; for (let i = 0; i < +n; i++) { const w = simulate(+a + i, { days: 28, mods: mod ? { [mod]: true } : undefined }); console.log(JSON.stringify(Object.fromEntries(PEOPLE.map(p => [p.id, oneMonth(w, p.id)])))); } }
else {
  const M = readFileSync(0, 'utf8').trim().split('\n').map(JSON.parse), tot = {}; const pc = x => Math.round(100 * x / M.length); let hab = {}, one = 0;
  for (const p of PEOPLE) { const c = {}; const inc = k => c[k] = (c[k] || 0) + 1; for (const m of M) { const x = m[p.id]; x.grew.forEach(g => { inc('*' + g); hab[g] = (hab[g] || 0) + 1; }); x.gained.forEach(g => { inc('+' + g); tot[g] = (tot[g] || 0) + 1; }); x.lost.forEach(g => inc('-' + g)); x.love.forEach(g => inc('♥' + g)); if (x.done) inc('done'); if (!x.employed) inc('fired'); }
    console.log(p.id.padEnd(7), Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + pc(v)).join(', ')); }
  console.log('months', M.length, 'habits/month', Object.entries(hab).map(([k, v]) => k + ' ' + (v / M.length).toFixed(2)).join(', ')); console.log('beliefs/month', Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / M.length).toFixed(2)).join(', '));
}
