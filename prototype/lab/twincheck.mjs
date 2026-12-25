import { makeWorld, run, simulate } from '../js/engine.js'; import { summary } from '../js/summary.js';
for (const who of ['ben', 'iris']) { const w = makeWorld(4), g = run(w, who); let r = g.next(); while (!r.done && r.value.type !== 'end') r = g.next(null); console.log(who, JSON.stringify(summary(w)) === JSON.stringify(summary(simulate(4)))); }
