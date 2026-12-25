// Worker: lives the same month without the player, so the ending can compare.
import { simulate } from './engine.js';
import { summary, grew } from './summary.js';
onmessage = e => {
  const { seed, days, job, who } = e.data;
  if (job === 'twin') postMessage({ job, days, s: summary(simulate(seed, { days })) });
  if (job === 'many') { // the same person in many other months
    for (let i = 0; i < e.data.n; i++) { const w = simulate(seed * 1000 + i + 1, { days }), s = summary(w), p = s.people[who]; const love = new Set(); for (const x of s.events) if (x.kind === 'heat' && x.who.includes(who) && x.heat > .5) love.add(x.who.find(y => y !== who)); postMessage({ job, i, grew: grew(p).map(x => x.k), gained: Object.keys(p.b).filter(b => p.b[b].from !== 'preset'), lost: Object.keys(w.by[who].d.b).filter(b => !p.b[b]), done: !!p.done, proj: p.proj, job: p.job, love: [...love], top: p.ident[0] }); }
    postMessage({ job, over: true });
  }
};
