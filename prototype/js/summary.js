// A plain, comparable record of how a month went.
import { identities, dayOf, TPD } from './engine.js';
export function summary(w) {
  const people = {};
  for (const p of w.people) {
    const days = p.hist.length, avg = (k, a, b) => { let n = 0, c = 0; for (let i = Math.max(0, a); i < b; i++) if (p.hist[i]) { n += p.hist[i].today[k] || 0; c++; } return c ? n / c : 0; };
    const hab = {}; for (const k of ['a:coffee', 'a:drink', 'a:slots', 'a:scroll', 'a:run', 'a:train', 'a:pray', 'a:extra', 'a:paint', 'a:music', 'a:swim', 'a:read', 'a:smoke', 'a:weed', 'a:line', 'a:pill', 'a:swipe', 'a:dance']) hab[k] = [avg(k, 0, 6), avg(k, days - 7, days)];
    const rel = Object.keys(p.tr).filter(k => k[0] === 'w').map(k => ({ id: k.slice(2), o: p.tr[k].rel[5], pull: p.tr[k].pull, hurt: p.tr[k].hurt, rel: p.tr[k].rel.slice() })).sort((a, b) => (b.o + b.pull * 2) - (a.o + a.pull * 2));
    people[p.id] = { b: Object.fromEntries(Object.entries(p.b).map(([k, v]) => [k, { s: v.s, from: v.from, day: v.day, start: v.start }])), ident: identities(p).slice(0, 3), was: p.idHist[0]?.slice(0, 3), proj: p.proj.p, done: p.proj.done, job: p.job.on, money: Math.round(p.money), hab, rel, log: p.log.map(x => x.t + x.id + (x.to || x.from || '') + (x.yes ?? '')), felt: p.hist.slice(-7).reduce((a, h, _, l) => a.map((x, i) => x + h.felt[i] / l.length), [0, 0, 0, 0, 0, 0]) };
  }
  return { days: w.days, people, events: w.events.filter(e => !e.dull).map(e => ({ kind: e.kind, who: e.who, act: e.act, heat: e.heat, bet: e.bet, first: e.first, mile: e.mile, belief: e.belief, at: e.at, t: e.t, weight: e.weight, seen: e.seen })) };
}
const HN = { 'a:coffee': 'coffees', 'a:drink': 'drinks', 'a:slots': 'goes on the machine', 'a:scroll': 'times on the phone', 'a:smoke': 'cigarettes', 'a:weed': 'joints', 'a:line': 'lines', 'a:pill': 'pills', 'a:swipe': 'goes at swiping' };
// habits that grew: used a lot more than at the start, and wanted
export const grew = s => Object.keys(HN).filter(k => s.hab[k][1] >= 1.6 && s.hab[k][1] > s.hab[k][0] * 1.4).map(k => ({ k, name: HN[k], from: s.hab[k][0], to: s.hab[k][1] }));
export function firstSplit(a, b) { for (let i = 0; i < Math.max(a.log.length, b.log.length); i++) if (a.log[i] !== b.log[i]) return Math.floor(parseInt(a.log[i] || b.log[i]) / TPD); return -1; }
void dayOf;
// What one person's month came to, small enough to count over many months.
export function oneMonth(w, who) {
  const s = summary(w), p = s.people[who], love = new Set();
  for (const x of s.events) if (x.kind === 'heat' && x.who.includes(who) && x.heat > .5) love.add(x.who.find(y => y !== who));
  return { grew: grew(p).map(x => x.k), gained: Object.keys(p.b).filter(b => p.b[b].from !== 'preset'), lost: Object.keys(w.by[who].d.b).filter(b => !p.b[b]), done: !!p.done, employed: p.job, love: [...love] };
}
