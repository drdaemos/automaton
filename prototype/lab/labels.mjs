// every action the way its button reads, and from the other side: node lab/labels.mjs [seed] [player]
import { makeWorld, run } from '../js/engine.js'; import { label, offer } from '../js/text.js';
const [seed = 1, who = 'iris'] = [+process.argv[2] || 1, process.argv[3]], seen = {}, asked = {};
for (let i = 0; i < 4; i++) { const w = makeWorld(seed + i), me = w.by[who], g = run(w, who); let r = g.next();
  while (!r.done && r.value.type !== 'end') { const e = r.value; if (e.list) for (const o of e.list) (seen[o.id] ||= new Set()).size < 3 && seen[o.id].add(label(me, o)); if (e.type === 'answer') (asked[e.o.id] ||= new Set()).size < 2 && asked[e.o.id].add(offer(me, e.from, e.o)); r = g.next(null); } }
for (const id in seen) console.log(`${id}: ${[...seen[id]].join(' / ')}${asked[id] ? '   <- ' + [...asked[id]].join(' / ') : ''}`); console.log(Object.keys(seen).length, 'actions');
