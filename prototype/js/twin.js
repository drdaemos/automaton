// Worker: lives the same month without the player, so the ending can compare.
import { simulate } from './engine.js';
import { summary, oneMonth } from './summary.js';
onmessage = e => {
  const { seed, days, job, who, n } = e.data;
  if (job === 'twin') postMessage({ job, days, s: summary(simulate(seed, { days })) });
  if (job === 'many') { // the same person in many other months
    for (let i = 0; i < n; i++) postMessage({ job, m: oneMonth(simulate(seed * 1000 + i + 1, { days }), who) });
    postMessage({ job, over: true });
  }
};
