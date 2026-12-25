// print one person's life as the game would tell it
import { makeWorld, run, dayOf, hourOf } from '../js/engine.js';
import { tell, inside, clock, changeLine, label, whyText } from '../js/text.js';
const [,, seed = 1, who = 'nadia', a = 0, b = 5] = process.argv; const w = makeWorld(+seed), g = run(w, who); let r = g.next();
while (!r.done) { const e = r.value, d = dayOf(w.t); if (e.type === 'end' || d >= b) break; if (d >= a) {
  if (e.type === 'did') console.log(clock(w.t).padEnd(6), tell(e), '·', inside(e, e.p), '   ~', whyText(e.p, e.o).join('; '), e.info.held ? '  HELD ' + label(e.p, e.info.held.o) : '');
  else if (e.type === 'social') { const m = e.p === w.by[who]; console.log(clock(w.t).padEnd(6), m ? '' : '<-', tell(e), '·', inside(e, w.by[who], m)); }
  else if (e.type === 'night') console.log('--- day', d + 1, e.changes.map(c => changeLine(e.p, c).join(' / ')).join(' || '));
  else if (e.type === 'saw' || e.type === 'news' || e.type === 'stood' || e.type === 'flood') console.log('   **', e.type, e.beat ? tell(e.beat) : e.x ? e.x.id : e.q?.id); }
  r = g.next(null); }
