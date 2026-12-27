// In bed: does a no ever get pushed into a yes, and does a stop always work? node lab/consent.mjs seed months
import { makeWorld, run } from '../js/engine.js'; import { MOVES } from '../js/moves.js'; import { PEOPLE } from '../js/content.js';
const [seed = 1, n = 16] = process.argv.slice(2).map(Number), C = { pushedYes: 0, turnedYes: 0, saidNo: 0, noKept: 0, stopAsked: 0, stopped: 0, youngest: Math.min(...PEOPLE.map(p => p.age)) };
for (let i = 0; i < n; i++) { const w = makeWorld(seed + i), g = run(w, PEOPLE[i % PEOPLE.length].id); let r = g.next(), wait = null, k = 0;
  while (!r.done && r.value.type !== 'end') { const e = r.value; let cmd = null;
    if (wait && ['beat', 'move', 'balkA', 'balk', 'sceneBeat'].includes(e.type) || wait && e.o) { const yes = e.type !== 'balkA' && e.yes; if (e.yes === true || e.yes === false) C.sawYes = (C.sawYes || 0) + 1; if (wait === 'yes') C.turnedYes += e.type === 'balkA' ? 0 : yes ? 1 : 0; if (wait === 'no') C.noKept += e.type === 'balkA' || yes ? 0 : 1; if (wait === 'stop') C.stopped += e.s?.after || e.type === 'balk' ? 1 : 0; wait = null; }
    if (e.type === 'answer' && MOVES[e.o.id]?.cat === 'sex') { if (!e.an.yes) { cmd = { yes: true }; C.pushedYes++; wait = 'yes'; } else if (++k % 5 === 0) { cmd = { yes: false }; C.saidNo++; wait = 'no'; } }
    else if (e.scene?.skin && e.list?.some?.(o => o.id === 'stop') && ++k % 9 === 0) { cmd = { key: 'm:stop' }; C.stopAsked++; wait = 'stop'; }
    r = g.next(cmd); } }
if (!C.sawYes) throw new Error('events carry no yes'); console.log(C);
