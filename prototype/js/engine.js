// The simulation. Pure rules, no text, no drawing, no language model.
// Every random draw is hash(seed, tick, person, salt), so two runs with the same
// seed differ only where somebody acted differently. That makes the
// "without you" comparison meaningful.
import { startScene, endScene, beat } from './together.js';
import { PLACES, SOLO, SOCIAL, BELIEFS, IDENTITIES, PROJECTS, PEOPLE } from './content.js';

export const TPD = 96;            // ticks per day, one tick is 15 minutes
export const NEEDS = ['sleep', 'food', 'desire'];
export const clamp = (x, a = -1, b = 1) => x < a ? a : x > b ? b : x;
const sig = x => 1 / (1 + Math.exp(-x));
const SALT = new Map();
const saltN = s => { let h = SALT.get(s); if (h === undefined) { h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); SALT.set(s, h); } return h; };
export function rnd(seed, a, b, s) {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(a + 1, 0xc2b2ae35) ^ Math.imul(b + 7, 0x27d4eb2f) ^ saltN(s);
  h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); h ^= h >>> 15;
  h = Math.imul(h ^ h >>> 13, 0x5bd1e995); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---- tunable constants, all in one place -------------------------------
export const K = {
  //          D    E    N    G    S    O
  half:    [  5,   7,   8,  11,  40,  26 ],     // half-life of a push, in ticks
  ideal:   [ .32, .34, .08, .3, .34, .3  ],     // where each chemical feels right
  weight:  [ .7,  .8,  1,   1,   .9,  .9 ],     // how much being off matters
  opponent: [1.05, .95, 1.1, 1.25, .5, .6],     // how much of a steady push the body cancels
  oppRate: 1 / (TPD * 3),
  need: { sleep: 1.25, food: 1.1, desire: .55 },
  pull: .5, pullLearn: .2, pullHalf: 11 * TPD,
  learn: .22, relHalf: 12 * TPD,
  belief: .34, project: 1, duty: .95, sated: .75, temp: .075,
  brake: 1.25, taste: 1.1,
  mods: {},                                     // switches used by the lab
};

const J = Object.fromEntries(Object.keys(SOLO).map(k => [k, SOLO[k]]));
const DEC = K.half.map(h => Math.pow(.5, 1 / h));

export function makeWorld(seed, opts = {}) {
  const w = {
    seed, t: 6 * 4, days: opts.days || 28, people: [], by: {}, events: [], news: [], plans: [], scenes: [],
    k: { ...K, ...(opts.k || {}), mods: { ...(opts.mods || {}) } }, storm: null,
  };
  // one flood, one power cut, one fair. Which day they fall on is chance.
  w.flood = 9 + Math.floor(rnd(seed, 1, 1, 'flood') * 9);
  w.dark = 3 + Math.floor(rnd(seed, 2, 1, 'dark') * 5);
  PEOPLE.forEach((d, i) => {
    const r = s => rnd(seed, i, 99, s) - .5;
    const p = {
      i, id: d.id, d, w,
      need: { sleep: .12, food: .35, desire: .25 + .4 * (r('des') + .5) },
      lvl: [0, 0, 0, 0, 0, 0], opp: [0, 0, 0, 0, 0, 0],
      base: d.base.map((x, c) => x + r('base' + c) * .15), recv: d.recv.map((x, c) => x * (1 + r('recv' + c) * .45)),
      tol: d.tol.map((x, c) => x * (1 + r('tol' + c) * .4)),
      tr: {}, b: {}, mem: [], facts: {}, at: 'home', act: null, until: 0, money: d.money,
      proj: { id: d.project, p: 0, last: 0, done: 0 }, job: { ...(d.job || {}), perf: .6, missed: 0, rank: 0, on: true },
      plans: [], heads: {}, sated: new Set(), idHist: [], hist: [], today: {}, count: {}, met: {}, log: [],
    };
    for (const k in d.b) p.b[k] = { s: d.b[k], from: 'preset', day: 0, start: d.b[k] };
    w.people.push(p); w.by[p.id] = p;
  });
  // spark: how two people's scents, faces and voices happen to suit each other
  w.spark = w.people.map(p => w.people.map(q => {
    if (p === q || !oriented(p, q)) return -1;
    return rnd(seed, p.i * 31 + q.i, 5, 'spark') * .75 + rnd(seed, Math.min(p.i, q.i) * 31 + Math.max(p.i, q.i), 5, 'both') * .45 - .3;
  }));
  // rapport: how easily two people talk
  w.rapport = w.people.map(p => w.people.map(q => rnd(seed, Math.min(p.i, q.i) * 37 + Math.max(p.i, q.i), 6, 'rap') * .8 - .28));
  // people have lived here a while, so give them a little shared past
  for (const p of w.people) for (const q of w.people) if (p !== q) {
    const near = p.d.spouse === q.id ? 1 : p.d.job && q.d.job && p.d.job.at === q.d.job.at ? .3 : .1 * rnd(seed, p.i * 41 + q.i, 7, 'past');
    const t = tr(p, 'w:' + q.id);
    t.rel = [.1, .3, 0, .3, .2, .9].map(x => x * near); t.n = near * 12; t.yes = near * 8; t.asked = near * 9;
    if (p.d.spouse === q.id) { t.rel = [.05, .45, .12, .35, .25, 1.2]; t.pull = .16; }
  }
  return w;
}
export const oriented = (p, q) => p.d.likes.includes(q.d.g);
export const dayOf = t => Math.floor(t / TPD), hourOf = t => (t % TPD) / 4, dowOf = t => dayOf(t) % 7;
export const homeOf = p => 'h:' + p.d.home;

// taste: how strongly this body takes to one thing. Drawn once per town, and nobody
// knows it, the person included, until they have tried.
export function taste(p, key) {
  const T = p.taste ||= {}; if (T[key] !== undefined) return T[key];
  const u = rnd(p.w.seed, p.i, 11, 'taste' + key), v = rnd(p.w.seed, p.i, 12, 'taste' + key);
  return T[key] = p.w.k.mods.noTaste ? 1 : Math.exp((u + v - 1) * p.w.k.taste);
}
export function tr(p, key) {
  return p.tr[key] || (p.tr[key] = { d: [0, 0, 0, 0, 0, 0], rel: [0, 0, 0, 0, 0, 0], pull: 0, n: 0, worth: 0, sat: 0, last: -9999, yes: 0, asked: 0, hurt: 0, first: -1 });
}
// felt = temperament + what has just happened - how used to it the body is
// tiredness drags alertness down
export const felt = (p, c) => clamp(p.base[c] + p.lvl[c] - p.opp[c] - (c === 2 ? .34 * Math.max(0, p.need.sleep - .3) + (p.groggy || 0) : 0));
export const feltAll = p => [0, 1, 2, 3, 4, 5].map(c => felt(p, c));
export const drunk = p => clamp(p.lvl[3] * .9 + (p.buzz || 0) * .5, 0, 1);

// how much better off a change of chemistry leaves you. The further a chemical is
// from where it feels right, the more a push in the right direction is worth.
function gain(p, eff, k) {
  let v = 0;
  for (let c = 0; c < 6; c++) {
    if (!eff[c]) continue;
    const f = felt(p, c), a = k.ideal[c] - f, b = k.ideal[c] - clamp(f + eff[c], -1.2, 1.2);
    v += k.weight[c] * (a * a - b * b);
  }
  return v;
}

// ---------------------------------------------------------------- beliefs
export function stance(p, keys) {
  let pro = 0, con = 0, topPro = null, topCon = null, a = 0, b = 0;
  const bi = beliefIndex(p), acc = {};
  for (const k in keys) { const l = bi[k]; if (l) for (const [id, w] of l) acc[id] = (acc[id] || 0) + w * keys[k]; }
  for (const id in acc) {
    const v = clamp(acc[id], -1.3, 1.3) * p.b[id].s; if (!v) continue;
    if (v > 0) { pro += v; if (v > a) { a = v; topPro = id; } } else { con -= v; if (-v > b) { b = -v; topCon = id; } }
  }
  return { pro: 1 - Math.exp(-pro), con: 1 - Math.exp(-con * 1.15), topPro, topCon };
}
// alignment is always worked out from the beliefs, never stored
export function alignment(p, id) {
  const has = IDENTITIES[id].has; let a = 0, n = 0;
  for (const b in has) { n += has[b]; if (p.b[b]) a += has[b] * p.b[b].s; }
  return a / n;
}
// both are recomputed only when beliefs change, which happens at night
function idCache(p) { if (p.ic) return p.ic; const l = []; for (const id in IDENTITIES) { const al = alignment(p, id); if (al >= .3) l.push([id, al]); } return p.ic = l; }
const FLAT = Object.keys(BELIEFS).map(id => [id, Object.entries(BELIEFS[id].about)]);
function beliefIndex(p) { // memory key -> beliefs that speak about it
  if (p.bi) return p.bi; const m = {}; for (const [id, ab] of FLAT) if (p.b[id]) for (const [k, a] of ab) (m[k] ||= []).push([id, a]); return p.bi = m;
}
const fresh = p => { p.ic = p.bi = null; };
export const identities = p => Object.keys(IDENTITIES).map(id => ({ id, a: alignment(p, id) })).sort((x, y) => y.a - x.a);

// ---------------------------------------------------------------- options
const near = (h, a, b) => h >= a && h < b;
export function openAt(place, t) {
  const o = PLACES[place]; if (!o) return true; const h = hourOf(t), d = dowOf(t), on = x => !o.days || o.days.includes((x + 7) % 7);
  if (o.early && (d === 4 || d === 5) && (h >= o.early || h < 5)) return false; // on Friday and Saturday the Anchor shuts early and people move on
  return near(h, o.open[0], o.open[1]) && on(d) || (o.open[1] > 24 && h < o.open[1] - 24 && on(d - 1));
}
export const isWorkday = (p, t) => p.job.on && p.d.job.days.includes(dowOf(t)) && !(dayOf(t) === p.w.flood);
// Body clocks differ, and a free morning moves them. Hours after 21:30 at which this person's night begins.
export const nightShift = (p, t) => { const early = hourOf(t) < 12, next = early ? t : t + TPD; return (p.d.owl || 0) + (isWorkday(p, next) ? 0 : 1.4); };
export const toBed = (p, t) => { const h = hourOf(t); return (h < 12 ? h + 24 : h) - 21.5 - nightShift(p, t); }; // hours past this person's bedtime, negative before it
const onShift = (p, t) => { const h = hourOf(t); return isWorkday(p, t) && h >= p.d.job.h[0] - .25 && h < p.d.job.h[1]; };
const placeKey = (p, at) => at === homeOf(p) ? 'p:home' : at.startsWith('h:') ? 'p:visit' : 'p:' + at;

function soloOptions(p, t, out) {
  const h = hourOf(t), dow = dowOf(t), w = p.w, late = h < 4.5;
  for (const id in J) {
    const a = J[id];
    if (a.from !== undefined && h < a.from && !(late && a.from > 12)) continue;
    if (a.until !== undefined && h >= a.until) continue;
    if (a.days && !a.days.includes(late && a.from > 12 ? (dow + 6) % 7 : dow)) continue;
    if (a.secret && !(p.b.ownBed || p.b.ritual || p.b.letGo || p.tr[a.key]?.n > 0)) continue;   // you have to know it is there
    if (a.cost && a.cost > p.money) continue; if (a.only && a.only !== p.id) continue;
    if (id === 'sleep' && (h < 12 ? h >= 5 : toBed(p, t) < -.75) && p.need.sleep < .88) continue;
    if (id === 'paint' || id === 'music') { if (!(p.b.making || p.proj.id === 'album' || p.proj.id === 'show' || p.proj.id === 'record' || tr(p, a.key).n)) { if (rnd(w.seed, dayOf(t), p.i, id) > .12) continue; } }
    if (id === 'swim' && (dayOf(t) === w.flood)) continue;
    for (let at of a.at) {
      if (at === 'home') at = p.guest && p.at === p.guest && ['sleep', 'nap', 'scroll', 'smoke'].includes(id) ? p.guest : homeOf(p);
      else if (at === 'job') {
        if (!p.job.on) continue; at = p.d.job.at;
        if (a.late ? (isWorkday(p, t) ? h < p.d.job.h[1] - .1 || h > 21 : h < 9 || h > 18) : !onShift(p, t)) continue;
      } else {
        if (PLACES[at].staff && p.d.job?.at !== at) continue;
        if (!openAt(at, t) && !(p.d.job?.at === at && onShift(p, t))) continue;
      }
      if (id === 'slots' && w.dark === dayOf(t) && h > 18) continue;
      out.push({ id, a, at, solo: true });
    }
  }
  const pl = p.plans.find(x => t >= x.t - 1 && t < x.t + 3 && !x.met && x.at[0] === 'h'); if (pl && pl.at !== p.at) out.push({ id: 'visit', a: J.visit, at: pl.at, solo: true });
}
const INBED = { chat: 1, hold: 1, confide: 1, comfort: 1, bed: 1, bedLead: 1, bedYield: 1, confront: 1, apologise: 1, flirt: 1, kiss: 1, joke: 1 };
// something you know about someone that they would pay to keep quiet
export const leverage = (p, q) => { for (const id in p.facts) { const e = p.w.events[id]; if (e.who.includes(q.id) && !e.who.includes(p.id) && (e.bet || e.kind === 'caught' || e.kind === 'secret' && e.weight > .75) && p.tr['w:' + q.id].rel[5] < .8) return e; } return null; };
const SEX = { flirt: 1, kiss: 1, hold: 1, bed: 1, bedLead: 1, bedYield: 1 };
export const isBed = id => id === 'bed' || id === 'bedLead' || id === 'bedYield';
function busyFor(q, t) { return q.asleep || q.scene || (q.act && (q.act.id === 'touchself' || (q.act.social && q.until > t) || (q.act.id === 'bath' && q.act.at !== undefined))); }
function socialOptions(p, t, out, full) {
  const w = p.w, h = hourOf(t);
  for (const q of w.people) {
    if (q === p || q.asleep || p.scene) continue;
    const here = q.at === p.at && p.at !== 'home', T = p.tr['w:' + q.id];
    if (here && !busyFor(q, t)) {
      for (const id in SOCIAL) {
        const a = SOCIAL[id]; if (a.remote) continue; if (a.at && !a.at.includes(p.at)) continue; if (a.cost && p.money < a.cost) continue;
        if ((p.inBed || q.inBed) && !(p.inBed && q.inBed && INBED[id])) continue; if (id === 'threat' && !leverage(p, q)) continue;
        if (a.heat && id !== 'hold' && !full && !oriented(q, p)) continue;   // a small town knows who likes whom
        if (a.heat && !oriented(p, q)) { if (id !== 'hold') continue; if (T.rel[5] < 1.2) continue; }
        if (id === 'confront' && !(T.hurt > .12)) continue;
        if (id === 'apologise' && !(q.tr['w:' + p.id].hurt > .12)) continue;
        if (id === 'comfort' && !(felt(q, 4) < -.12 || felt(q, 3) < -.25 || felt(q, 2) > .5)) continue;
        if (id === 'gossip' && !pickNews(p, q)) continue;
        let at = p.at;
        if (isBed(id)) {
          if (!(near(h, 19, 24) || h < 2 || p.at.startsWith('h:'))) continue;
          at = p.at.startsWith('h:') ? p.at : bedPlace(p, q); if (!at) continue;
        }
        out.push({ id, a, at, to: q });
      }
    } else if (!here && near(h, 8, 23) && T.n > 1.5 && (full || (T.rel[5] > .12 && !onShift(p, t)))) {
      out.push({ id: 'text', a: SOCIAL.text, at: p.at, to: q });
      if ((h >= 21.5 || h < 3) && !q.scene && oriented(p, q) && oriented(q, p) && (full || lust(p, q) > .12)) { out.push({ id: 'photo', a: SOCIAL.photo, at: p.at, to: q }); if (!q.inBed || q.need.sleep < .8) out.push({ id: 'uup', a: SOCIAL.uup, at: p.at, to: q }); }
      if (h < 20 && !p.plans.some(x => dayOf(x.t) === dayOf(t))) for (const v of ['bar', 'river', 'cafe', homeOf(p), 'club']) {
        if (v === 'club' && !openAt('club', dayOf(t) * TPD + 91)) continue;
        if (!full && rnd(w.seed, t, p.i * 13 + q.i, 'ven' + v[0]) > .3) continue;
        const when = v === 'cafe' ? 16 : v === 'club' ? 22.5 : 19.5;
        if (h > when - 1.5 || h < when - (v === 'club' ? 12 : 9)) continue;
        if (p.d.job && isWorkday(p, t) && p.d.job.h[1] > when) continue;
        if (v[0] === 'h' && p.d.spouse && oriented(p, q)) continue;
        out.push({ id: 'invite', a: SOCIAL.invite, at: p.at, to: q, venue: v, when: dayOf(t) * TPD + when * 4 });
      }
    }
  }
}
export function bedPlace(p, q) {
  const free = x => !(x.d.spouse && x.d.spouse !== p.id && x.d.spouse !== q.id);
  return free(p) ? homeOf(p) : free(q) ? homeOf(q) : 'h:car';
}

// the memory keys an option touches, with weights
export function keysOf(p, o, asTarget) {
  const k = {}, a = o.a, other = asTarget ? o.from : o.to;
  k[a.key || 'a:' + (a.like || o.id)] = 1;
  const q = asTarget && a.qb ? a.qb : a.q; for (const x in q) k['q:' + x] = q[x];
  if (o.solo) k[placeKey(p, o.at)] = .5; else if (!a.remote) k[placeKey(p, o.at)] = .35;
  if (other) {
    k['w:' + other.id] = 1;
    if (a.heat) {
      const mine = p.d.spouse && p.d.spouse !== other.id, theirs = other.d.spouse && other.d.spouse !== p.id;
      if (mine) k['q:betrayal'] = a.heat; else if (theirs) k['q:betrayal'] = a.heat * .5;
      const close = clamp(p.tr['w:' + other.id].rel[5] / 2.2, 0, 1);
      if (p.d.spouse !== other.id) k['q:casual'] = a.heat * (1 - close);
    }
  }
  if (o.venue) k[o.venue[0] === 'h' ? 'p:home' : 'p:' + o.venue] = .5;
  return k;
}
export const closeness = (p, q) => clamp(p.tr['w:' + q.id].rel[5] / 2.2, 0, 1);
export function lust(p, q) {
  if (!oriented(p, q)) return 0;
  const T = p.tr['w:' + q.id];
  return clamp(.55 * p.w.spark[p.i][q.i] + .6 * T.pull + .22 * (T.rel[0] + T.rel[2] * .5) * (T.rel[1] > 0 ? 1 : .3) - T.hurt * .5, -.4, 1) * (.35 + 1.1 * p.need.desire)
    * (T.pull >= (p.topPull || 0) ? 1 : .5 + .5 * T.pull / p.topPull);   // attention is finite: someone who fills your head dims the rest
}
// everyone reads the other from how it went before. Bolder things need more to go on.
export function expectYes(p, o) {
  const T = p.tr['w:' + o.to.id], a = o.a;
  const warm = (T.yes + 1.1) / (T.asked + 2), hot = (T.hotYes || 0) / ((T.hotAsk || 0) + 1.5);
  let e = clamp(warm + .3 - a.bold * .75 + closeness(p, o.to) * .3, .04, .97);
  if (a.heat && o.to.id !== p.d.spouse) e = clamp(e * .35 + hot * (1.05 - a.bold * .4) + (a.bold < .5 ? .28 : 0), .03, .95);
  return o.ease ? clamp(e + o.ease, .03, .97) : e;
}

// ---- how much does this person want this, right now, and why -----------
export function weigh(p, o, t, asTarget) {
  const k = p.w.k, a = o.a, why = []; const keys = keysOf(p, o, asTarget);
  const add = (kind, v, x) => { if (Math.abs(v) > .004) why.push({ kind, v, x }); return v; };
  let v = 0, quick = 0;
  const other = asTarget ? o.from : o.to;
  // 1 needs
  const need = a.need || a.hope; // hope: what it might lead to, counted when deciding, not when doing
  if (need) for (const n in need) {
    const u = p.need[n], after = clamp(u + need[n], 0, 1);
    let x = k.need[n] * (u * u - after * after);
    if (n === 'sleep' && need[n] < -.5) { const h = hourOf(t); const late = toBed(p, t); x *= h >= 5 && h < 9 ? .75 : h >= 9 && h < 18 ? .3 : late >= 0 ? 1.35 : late > -1.5 ? .7 : .35; if (NIGHTOUT[p.at]) x *= 1 - clamp(.3 * Math.max(0, felt(p, 2)) + .06 * crowdAt(p) * NIGHTOUT[p.at], 0, .5); } // noise, nerves and company keep people from noticing how tired they are
    if (n === 'desire' && other) x *= clamp(.25 + lust(p, other) * 1.6, 0, 1.5);
    quick += add('need', x, n); v += x;
  }
  if (a.stoke && other) { const x = .5 * p.need.desire * Math.max(0, lust(p, other)) * (a.heat + .25); quick += add('need', x, 'desire'); v += x; }
  // 2 expected chemistry: common knowledge corrected by this person's own memories
  const pred = expected(p, o, keys, asTarget);
  let yes = 1; const sel = a.heat && other ? clamp(lust(p, other) * 2.4, 0, 1) : 1;   // liking sex in general says little about this person
  if (other && !asTarget) yes = expectYes(p, o);
  for (let c = 0; c < 6; c++) {
    if (!pred[c]) continue;
    const e = [0, 0, 0, 0, 0, 0]; e[c] = pred[c] * yes;
    const x = gain(p, e, k) * .95; v += x; quick += add('chem', x, c);
  }
  if (other && !asTarget && a.bold > .1) v += add('fear', -(1 - yes) * a.bold * (.3 + .5 * Math.max(0, felt(p, 2)) - .55 * Math.max(0, felt(p, 3) - .2)), null);
  // 3 pull: what dopamine has marked as important, stronger when dopamine is up
  if (!k.mods.noPull) {
    const gainD = .75 + .6 * felt(p, 0);
    for (const key in keys) { const T = p.tr[key]; if (T && T.pull > .01) { const x = k.pull * T.pull * Math.min(1, keys[key]) * gainD * (key[0] === 'w' ? (a.hostile ? -.3 : 1) : sel); v += x; quick += add('pull', x, key); } }
  }
  // 4 beliefs
  const st = stance(p, keys), patience = clamp(.75 + .8 * felt(p, 4), .2, 1.4);
  if (st.pro) v += add('belief', k.belief * sel * st.pro * (.6 + .4 * patience), st.topPro);
  if (st.con) v += add('against', -k.belief * .45 * st.con * (.6 + .4 * patience), st.topCon);
  // identity: the more you are someone, the more you want to show it
  for (const [id, al] of idCache(p)) { for (const s of IDENTITIES[id].shows) if (keys[s]) v += add('identity', .22 * al * al * Math.min(1, keys[s]) * 1.6, id); }
  // 5 the long project competes through serotonin: a person who feels all right can wait
  const pj = PROJECTS[p.proj.id];
  if (o.solo && pj && !p.proj.done && pj.via.includes(a.key)) {
    const care = p.b[pj.belief]?.s || .15, idle = clamp((t - p.proj.last) / (TPD * 3), 0, 1);
    v += add('project', k.project * care * patience * (.32 + .7 * idle) * (a.key === 'a:work' ? .3 : 1), p.proj.id);
  }
  // 6 duties: shifts and promises
  if (a.pay) v += add('duty', .4 + .3 * (p.b.reliable?.s || 0), 'job');
  if (a.job && onShift(p, t)) v += add('duty', k.duty * (.7 + .4 * (p.b.reliable?.s || 0)) * (a.job < 1 ? .72 : 1), 'job');
  const plan = p.plans.find(x => t >= x.t - 1 && t < x.t + 3 && !x.met);
  if (plan && o.at === plan.at && !asTarget) v += add('duty', .5 + .4 * (p.b.reliable?.s || 0) * .5, 'plan');
  // 7 costs
  if (o.solo) {
    const T = p.tr[a.key]; if (T?.sat > .02 && o.id !== 'sleep') v += add('sated', -k.sated * T.sat, a.key);
    if (a.cost) v += add('money', -.9 * a.cost / (p.money + 12), null);
    if (a.crash) v += add('later', -.24 * a.crash * patience, null); if (a.q.law) v += add('law', -.13 * a.q.law * (1 + Math.max(0, felt(p, 2))), null);
    if (a.key === 'a:drink' && p.drinks > 2) v += add('later', -.05 * (p.drinks - 2) * patience, null);
    if (p.inBed && !BEDS[o.id]) v += add('trip', -.16, 'bed');
    if (NIGHTOUT[o.at] && (hourOf(t) >= 18 || hourOf(t) < 4)) { // in the evening you know who is out, and that is half the reason to go
      let best = null, sum = 0, bv = 0; for (const q of p.w.people) if (q !== p && q.at === o.at && !q.asleep) { const T = p.tr['w:' + q.id], x = Math.max(0, .5 * T.pull + .22 * Math.max(0, T.rel[5]) + .05 - .8 * T.hurt); sum += x; if (x > bv) { bv = x; best = q.id; } }
      if (best) v += add('company', Math.min(.4, sum) * NIGHTOUT[o.at] * (p.b.alone ? .5 : 1), best);
    }
    if (o.at !== p.at) v += add('trip', -.05 - .12 * Math.max(0, p.need.sleep - .5) - (hourOf(t) < 6 || hourOf(t) > 23 ? .12 : 0), o.at);
    if (!a.job && !a.need?.food && id0(o.id) && onShift(p, t)) v += add('duty', -.3, 'job');
    if (a.need?.sleep > 0) v += add('tired', -Math.max(0, p.need.sleep - .45) * a.need.sleep * 7, null);
  } else {
    const T = p.tr['w:' + other.id]; const s = T.satS?.[o.id] || 0;
    if (s > .02 && !asTarget) v += add('sated', -.55 * s, o.id);
    if (T.sat > .02 && !asTarget) v += add('sated', -.24 * T.sat, 'w:' + other.id);
    if (!asTarget && !a.remote) {
      if (p.act && p.act.a && p.act.a.job && onShift(p, t)) v += add('duty', -.12, 'job');
    }
    if (T.hurt > .05) v += add('hurt', (a.hostile ? .55 : id2soft(o.id) ? -.2 : -.8) * T.hurt, other.id);
    if (a.bold > .7 && !asTarget && crowdAt(p) > 2 && !isBed(o.id)) v += add('fear', -.1, 'eyes');
    if (a.need?.sleep !== undefined || p.need.sleep > .7) v += add('tired', -Math.max(0, p.need.sleep - .6) * .8, null);
  }
  return { ...o, v, quick, why, pred, yes, st, keys };
}
const NIGHTOUT = { bar: .3, club: 2.2, boathouse: 1 };
const BEDS = { sleep: 1, scroll: 1, touchself: 1, sleeper: 1, swipe: 1 };
const id0 = id => id !== 'coffee';
const id2soft = id => id === 'apologise';
const crowdAt = p => p.w.people.filter(q => q !== p && q.at === p.at).length;

function expected(p, o, keys, asTarget) {
  const a = o.a, other = asTarget ? o.from : o.to;
  let e = (other ? (asTarget ? a.b : a.a) : a.eff).slice();
  if (o.solo) { const m = PLACES[o.at]?.mood; if (m) for (let c = 0; c < 6; c++) e[c] += m[c]; }
  if (other && a.heat) shapeHeat(p, other, o, e, asTarget);
  for (const key in keys) { const T = p.tr[key]; if (T) for (let c = 0; c < 6; c++) e[c] += T.d[c] * Math.min(1, keys[key]); }
  return e;
}
// desire decides whether touch is thrilling or uncomfortable;
// trust decides whether giving up control is a relief or a threat
export function shapeHeat(p, other, o, e, asTarget) {
  const l = lust(p, other), m = clamp(.25 + l * 1.7, -.5, 1.5), a = o.a;
  if (o.id !== 'hold' || oriented(p, other)) { e[0] *= Math.max(.1, m); e[1] *= Math.max(-.3, m); if (l < 0) { e[2] += .15; e[3] -= .1; } }
}
export function shapePower(p, other, keys, e) {
  const y = keys['q:yield'] || 0, trust = clamp(p.tr['w:' + other.id].rel[5] / 1.6 + p.tr['w:' + other.id].rel[3] * .25, 0, 1.1);
  if (y) { const s = taste(p, 'q:yield') ** 2; e[3] += y * (.32 * trust * s - .07); e[2] += y * (.05 - .16 * trust * s); e[1] += y * .07 * trust * s; }
  const l = keys['q:lead'] || 0; // being trusted with someone feels good to some and like a burden to others
  if (l) { const s = taste(p, 'q:lead') ** 2 - .7; e[0] += l * .1 * trust * s; e[4] += l * .12 * trust * s; e[1] += l * .06 * trust * s; }
}

// ---------------------------------------------------------------- choosing
export function options(p, t, full) { const out = []; soloOptions(p, t, out); socialOptions(p, t, out, full); return out; }
export function rank(p, t, full) {
  const w = p.w, list = options(p, t, full).map(o => weigh(p, o, t));
  // the same activity in two places: keep the better one, unless the player asks
  const best = new Map();
  for (const o of list) {
    const u = rnd(w.seed, t, p.i, o.id + (o.to ? o.to.id : '') + o.at), g = -Math.log(-Math.log(u * .998 + .001));
    o.score = o.v + g * w.k.temp;
    const key = optKey(o); o.key = key; if (!best.has(key) || best.get(key).score < o.score) best.set(key, o);
  }
  return [...best.values()].sort((x, y) => y.score - x.score);
}
export const optKey = o => o.id + '|' + (o.to ? o.to.id : '') + '|' + (o.venue || '') + '|' + o.at;

// inhibition: a quick impulse meets a belief it contradicts
export function brake(p, o) {
  const con = o.st.con; if (con < .1) return { con, stop: 0 };
  const strength = clamp(.95 + .55 * felt(p, 4) - .6 * Math.max(0, felt(p, 3) - .05) - .35 * Math.max(0, p.need.sleep - .5) - .3 * Math.max(0, felt(p, 0) - .2) - .5 * drunk(p), .1, 1.5);
  const B = p.w.k.brake * con * strength;
  return { con, strength, stop: p.w.k.mods.noBrake ? 0 : sig((B - Math.max(.05, o.quick) - .12) * 7), belief: o.st.topCon };
}
// how likely the character is to go along with a push from the player
export function comply(p, o, best, times = 0) {
  const b = brake(p, o), fight = 1.15 * b.con * (b.strength || 0) + .85 * Math.max(0, best.v - o.v);
  return { p: sig((.8 + times * .55 - fight) * 6), belief: b.belief, fight };
}

export function choose(p, t, list) {
  let held = null;
  for (let i = 0; i < Math.min(list.length, 6); i++) {
    const o = list[i], b = brake(p, o);
    if (b.stop > .02 && rnd(p.w.seed, t, p.i, 'brake' + i) < b.stop) { if (!held) held = { o, belief: b.belief, con: b.con }; continue; }
    return { o, held, brk: b };
  }
  const o = list.find(x => x.st.con < .2) || list[0]; return { o, held, brk: brake(p, o) };
}

// ---------------------------------------------------------------- effects
export function push(p, eff, scale = 1) {
  const d = [0, 0, 0, 0, 0, 0];
  for (let c = 0; c < 6; c++) {
    let x = eff[c] * p.recv[c] * scale;
    x *= x > 0 ? 1 - .45 * clamp(p.lvl[c], 0, 1) : 1 + .4 * clamp(p.lvl[c], -1, 0);   // soft ceiling
    const before = felt(p, c); p.lvl[c] = clamp(p.lvl[c] + x, -1.2, 1.4); d[c] = x;
    void before;
  }
  return d;
}
// file an experience: compare it with what was expected and credit whatever was there
export function learn(p, o, keys, pred, d, worth, scale = 1, unit = 1) {
  const k = p.w.k, t = p.w.t; let sum = 0; for (const x in keys) sum += Math.min(1, keys[x]);
  const n = p.recv, burst = Math.max(0, d[0] / unit), err = d.map((x, c) => x / unit - pred[c]);
  const surprise = clamp(worth - (o.vexp || 0), -1, 1); let best = null, bs = 0;
  for (const key in keys) {
    const T = tr(p, key), wgt = Math.min(1, keys[key]) / Math.max(1, sum * .55); void n;
    if (T.first < 0) T.first = t;
    const p0 = T.pull;
    for (let c = 0; c < 6; c++) {
      const step = k.learn * wgt * err[c] * scale; if (key[0] !== 'p' && Math.abs(step) > bs) { bs = Math.abs(step); best = { key, c, up: step > 0, size: bs }; }
      T.d[c] = clamp(T.d[c] + step, -.5, .5);
      T.rel[c] += d[c] * Math.min(1, keys[key]) * .5 * (unit < 1 ? .8 : scale);
    }
    // wanting moves up quickly towards the size of the dopamine burst, and down slowly
    const aim = clamp(burst * 1.35 + Math.max(0, surprise) * .5, 0, 1), up = aim > T.pull;
    T.pull = clamp(T.pull + k.pullLearn * wgt * (aim - T.pull) * (up ? 1 : .3) * scale, 0, 1);
    if (best && best.key === key) best.pull = T.pull - p0;
    T.n += scale * Math.min(1, keys[key]); T.last = t; T.worth += (worth - T.worth) * Math.max(.06, .5 / (T.n + 1)) * scale;
  }
  return best; // the biggest thing this moment taught, for the screen
}
export function remember(p, m) {
  m.t = p.w.t; m.day = dayOf(p.w.t); m.at = m.at || p.at;
  m.inten = m.d.reduce((a, x) => a + Math.abs(x), 0) + (m.first ? .4 : 0) + (m.extra || 0);
  p.mem.push(m); if (p.mem.length > 420) { p.mem.sort((a, b) => b.inten - a.inten); p.mem.length = 300; p.mem.sort((a, b) => a.t - b.t); }
  p.heads[m.day] = !p.heads[m.day] || p.heads[m.day].inten < m.inten ? m : p.heads[m.day];
  return m;
}
export const worthOf = (p, d) => gain0(p, d);
function gain0(p, d) { // value of what just happened, judged from the state before it
  const k = p.w.k; let v = 0; for (let c = 0; c < 6; c++) { const f = felt(p, c), a = k.ideal[c] - (f - d[c]), b = k.ideal[c] - f; v += k.weight[c] * (a * a - b * b); } return v;
}

// ---------------------------------------------------------------- news and secrets
export function event(w, e) {
  e.t = w.t; e.id = w.events.length; e.seen = e.seen || []; w.events.push(e);
  for (const id of e.seen) know(w.by[id], e, null);
  return e;
}
export function know(p, e, via) {
  if (p.facts[e.id]) return; p.facts[e.id] = { t: p.w.t, via };
  if (e.who.includes(p.id)) return;
  // hearing about it lands through what you believe and who it concerns
  const a = p.w.by[e.who[0]], b = p.w.by[e.who[1]];
  if (e.heat > .5) {
    const sp = a.d.spouse === p.id ? a : b && b.d.spouse === p.id ? b : null;
    for (const x of [a, b]) if (x) {
      const T = tr(p, 'w:' + x.id), other = x === a ? b : a;
      const mine = sp === x ? 1 : 0, wanted = clamp(lust(p, x) * T.pull * 1.5, 0, 1) * (other === p ? 0 : 1);
      const hit = mine * (.55 + .5 * (p.b.faithful?.s || 0)) + wanted * .5;
      if (hit > .06) {
        const d = push(p, [-.15, -.45, .6, -.45, -.4, -.35], hit); T.hurt = clamp(T.hurt + hit * .8, 0, 1); T.pull *= 1 - hit * .1;
        for (let c = 0; c < 6; c++) T.rel[c] += d[c] * .5;
        remember(p, { kind: 'hurt', who: x.id, about: e.id, d, extra: hit, via });
        p.out?.push({ type: 'news', p, e, via, hit, x });
      }
    }
  }
}
export function pickNews(p, q) {
  let best = null, bs = 0;
  for (const id in p.facts) {
    const e = p.w.events[id], f = p.facts[id];
    if (q.facts[id] || p.w.t - e.t > TPD * 6 || e.who.includes(q.id) || e.dull) continue;
    if (e.who.includes(p.id) && e.heat > .4 && !(e.kind === 'photo' && p.tr['w:' + e.who.find(x => x !== p.id)].hurt > .25)) continue;
    const s = e.weight * (1 - (p.w.t - e.t) / (TPD * 7)); if (s > bs) { bs = s; best = e; } void f;
  }
  return best;
}

// ---------------------------------------------------------------- the bed
export function fallAsleep(p, at) {
  const t = p.w.t; p.asleep = true; p.inBed = true; p.at = at; p.act = { id: 'sleep', a: J.sleep, at, start: t, note: {} };
  p.until = t + Math.round(clamp(14 + p.need.sleep * 22 - Math.max(0, felt(p, 2)) * 7, 12, 34)); p.sleepQ = 1 - .3 * clamp(p.buzz || 0, 0, 1) - .3 * Math.max(0, felt(p, 2));
}
// being tired helps, a racing head does not
export const dropOff = p => sig((p.need.sleep * 2.4 - .1 - 2.2 * Math.max(0, felt(p, 2) - .06) + 1.1 * felt(p, 3) + .16 * (p.awake || 0)) * 2.6);
const dropsOff = p => rnd(p.w.seed, p.w.t, p.i, 'drop') < dropOff(p);
// lying awake, the strongest thing of the last days comes back, with some of what it felt like
function lieAwake(p, o, info) {
  const w = p.w, t = w.t, pre = feltAll(p); p.inBed = true; p.at = o.at; p.awake = (p.awake || 0) + 1; p.until = t + 1; p.act = { id: 'sleep', a: o.a, at: p.at, start: t, note: {} };
  let m = null, bs = 0; for (let i = p.mem.length - 1; i >= 0 && p.mem[i].t > t - TPD * 4; i--) { const x = p.mem[i], z = x.inten * (x.worth < 0 || x.guilt > .1 || x.kind === 'hurt' || x.yes === false ? 1.5 : .8) * (.6 + .8 * rnd(w.seed, t, i, 'rum')) - (x.rum || 0) * .7; if ((x.who || x.guilt > .1 || x.win || x.kind !== 'solo') && z > bs) { bs = z; m = x; } }
  const d = push(p, m ? m.d.map((x, c) => x * .16 + (c === 2 ? .015 : 0)) : [0, 0, .02, 0, -.02, -.02]); if (m) { m.rum = (m.rum || 0) + 1; if (m.who) { const T = tr(p, 'w:' + m.who); for (let c = 0; c < 6; c++) T.rel[c] += d[c] * .3; if (m.d[0] > .2) T.pull = clamp(T.pull + .012, 0, 1); } }
  p.log.push({ t, id: 'awake', at: p.at });
  return { type: 'did', p, o, d, pre, post: feltAll(p), first: false, guilt: 0, note: { awake: p.awake, about: m }, mile: 0, others: w.people.filter(q => q !== p && q.at === p.at && !q.asleep), worth: 0, info, lesson: null };
}
// a dream is two memories and whoever is on your mind, put together wrong
function dream(p) {
  const w = p.w, day = dayOf(w.t), L = p.mem.filter(m => m.day >= day - 5 && m.kind !== 'scene' && m.t < w.t).map(m => [m.inten * (.5 + rnd(w.seed, w.t, p.i, 'dr' + m.t + m.act)) / (1 + 2 * (m.drm || 0)), m]).sort((a, b) => b[0] - a[0]); if (L.length < 2 || p.need.sleep > .9) return null;
  const a = L[0][1], b = (L.slice(1).find(x => x[1].act !== a.act && x[1].who !== a.who) || L[1])[1]; let who = null, bp = .12; for (const q of w.people) if (q !== p && tr(p, 'w:' + q.id).pull > bp) { bp = tr(p, 'w:' + q.id).pull; who = q.id; }
  a.drm = (a.drm || 0) + 1; b.drm = (b.drm || 0) + 1; const d = a.d.map((x, c) => (x + b.d[c]) * .12); push(p, d); if (who && d[0] + d[1] > .05) tr(p, 'w:' + who).pull = clamp(tr(p, 'w:' + who).pull + .02, 0, 1);
  return { a, b, who, d, k: Math.floor(rnd(w.seed, w.t, p.i, 'drk') * 997) };
}
// the morning after: what went in last night comes out
function morningAfter(p) {
  const b = clamp((p.buzzTop || 0) - .45, 0, 1), c = p.crash || 0, r = { hang: b, crash: c, blur: (p.buzzTop || 0) > 1.12, awake: p.awake || 0 };
  if (b > .05) push(p, [-.12, -.22, .16, -.26, -.18, -.04], b * 1.5); if (c > .1) push(p, [-.32, -.36, .05, -.16, -.55, -.14], Math.min(1.3, c)); p.crash = c > .1 ? c * .4 : 0; p.buzzTop = 0; p.awake = 0; return r;
}
export function caught(w, p, act, withIds) {
  push(p, [-.1, -.3, .6, -.35, -.45, -.2]); p.money -= Math.min(Math.max(p.money, 0), 40); const pol = w.by.priya; const e = event(w, { kind: 'caught', who: [p.id, ...withIds], act, weight: 1, seen: [p.id, ...withIds, ...(pol ? [pol.id] : [])], at: p.at });
  remember(p, { kind: 'caught', act, about: e.id, d: [-.1, -.3, .6, -.35, -.45, -.2], extra: 1 }); tr(p, 'q:law').hurt = clamp(tr(p, 'q:law').hurt + .5, 0, 1); return e;
}
// the best thing they could be doing on their own, used to decide when to leave
export function bestSolo(p, t) { const l = []; soloOptions(p, t, l); let b = null; for (const o of l) { const r = weigh(p, o, t); if (!b || r.v > b.v) b = r; } return b; }

// ---------------------------------------------------------------- doing things
function doSolo(p, o, info) {
  if (o.id === 'sleep' && !dropsOff(p)) return lieAwake(p, o, info);
  const w = p.w, a = o.a, t = w.t, k = w.k; const T = tr(p, a.key), first = T.n === 0 && T.first < 0; if (!BEDS[o.id]) p.inBed = false;
  if (o.at !== p.at) { p.at = o.at; }
  const pre = feltAll(p);
  let eff = a.eff.slice(), scale = 1; const note = {};
  if (a.vary) { const r = rnd(w.seed, t, p.i, 'vary') - .42; eff[0] += r * .28 * a.vary; eff[4] += r * .3 * a.vary; eff[1] += r * .16 * a.vary; note.flow = r; }
  if (a.gamble) {
    const r = rnd(w.seed, t, p.i, 'slot'), win = a.gamble > 1 ? (r > .9 ? 110 : r > .62 ? 45 : r > .5 ? 20 : 0) : r > .985 ? 90 : r > .88 ? 26 : r > .72 ? 12 : 0; p.money += win; note.win = win;
    eff = win ? [.45 + win / 200, .3, .3, .02, .16, 0] : [.12, -.05, .12, -.05, -.08, 0];
  }
  if (a.cost) p.money -= a.cost; if (a.pay) p.money += a.pay; if (a.crash) p.crash = (p.crash || 0) + a.crash;
  if (a.crime && rnd(w.seed, t, p.i, 'crime') < a.crime) { note.caught = true; caught(w, p, o.id, []); }
  if (a.job) { // alertness helps up to a point, tiredness hurts
    const n = felt(p, 2), q = clamp(1 - Math.abs(n - .25) * .9 - Math.max(0, p.need.sleep - .3) * .9 - drunk(p) * .8 + .15 * felt(p, 0), .05, 1.15) * a.job;
    p.job.perf += (q - p.job.perf) * .06; note.q = q; p.money += p.d.job.pay * .4 * (p.job.rank ? 1.3 : 1);
    eff[4] += (q - .6) * .2; p.job.did = dayOf(t);
  }
  const ts = taste(p, a.key); for (let c = 0; c < 6; c++) if (c !== 2 && eff[c] > 0) eff[c] *= ts;
  // acting on or against what you believe
  if (o.st.pro) eff[4] += .07 * o.st.pro;
  let guilt = 0;
  if (o.st.con > .15) { guilt = o.st.con; eff[4] -= .24 * guilt; eff[2] += .08 * guilt; }
  const others = w.people.filter(q => q !== p && q.at === p.at && !q.asleep);
  const mood = PLACES[o.at]?.mood; if (mood && others.length) for (let c = 0; c < 6; c++) eff[c] += mood[c] * Math.min(2, others.length) * .75;
  if (a.q.crowd && others.length) eff[5] += .03 * Math.min(3, others.length) * a.q.crowd;
  const d = push(p, eff, .85 + .3 * rnd(w.seed, t, p.i, 'eff'));
  void scale;
  for (const n in a.need || {}) if (n !== 'sleep' || a.need[n] > -.5) p.need[n] = clamp(p.need[n] + a.need[n], 0, 1);
  if (a.drip) (p.drip ||= []).push({ e: a.drip.map(x => x * ts), n: 14 });
  if (a.key === 'a:drink') { p.buzzTop = Math.max(p.buzzTop || 0, (p.buzz || 0) + .3); p.buzz = clamp((p.buzz || 0) + .3, 0, 1.2); p.drinks = (p.drinks || 0) + 1; }
  const worth = worthOf(p, d) + needWorth(p, a.need, pre);
  o.vexp = o.why.reduce((s, x) => s + (x.kind === 'chem' || x.kind === 'need' ? x.v : 0), 0);
  const lesson = learn(p, o, o.keys, o.pred, d, worth);
  T.sat = 1; p.sated.add(a.key);
  // progress
  const pj = PROJECTS[p.proj.id]; let mile = 0;
  if (pj && pj.via.includes(a.key) && !p.proj.done) {
    const quality = a.job ? note.q * (a.late ? 1.7 : .42) : (.55 + .55 * clamp(.6 + felt(p, 2) * .2 + felt(p, 0) * .5 - Math.max(0, p.need.sleep - .4), 0, 1.3)) * (a.dur / 4) * 1.7;
    const was = p.proj.p; p.proj.p = Math.min(100, p.proj.p + quality * 100 / pj.size); p.proj.last = t; note.prog = p.proj.p - was;
    const s = push(p, [.05, .03, 0, .02, .13, 0], clamp(note.prog / 2, .3, 1.4) * (.4 + (p.b[pj.belief]?.s || 0)));
    for (let c = 0; c < 6; c++) { d[c] += s[c]; T.rel[c] += s[c] * .5; }
    for (const m of [25, 50, 75, 100]) if (was < m && p.proj.p >= m) mile = m;
    if (mile) { const z = push(p, [.4, .3, .15, .1, .45, .05], mile === 100 ? 1.6 : .55); for (let c = 0; c < 6; c++) d[c] += z[c]; learn(p, o, o.keys, o.pred, d, worth + .3, .5); if (mile === 100) p.proj.done = dayOf(t) + 1; event(w, { kind: 'mile', who: [p.id], mile, weight: .5 + mile / 200, seen: [p.id, ...others.map(q => q.id)], at: p.at }); }
  }
  const m = remember(p, { kind: 'solo', act: o.id, d, worth, first, guilt, win: note.win, extra: (mile ? 1 : 0) + (note.win > 20 ? .5 : 0) + guilt * .4 });
  p.act = { id: o.id, a, at: p.at, note, start: t }; p.until = t + a.dur; p.today[a.key] = (p.today[a.key] || 0) + 1; p.count[a.key] = (p.count[a.key] || 0) + 1;
  if (o.id === 'sleep') fallAsleep(p, p.at);
  if (guilt > .3) event(w, { kind: 'slip', who: [p.id], act: o.id, belief: o.st.topCon, weight: guilt * .8, seen: [p.id, ...others.map(q => q.id)], at: p.at, dull: guilt < .4 });
  p.log.push({ t, id: o.id, at: p.at });
  return { type: 'did', p, o, d, pre, post: feltAll(p), first, guilt, note, mile, others, worth, mem: m, info, lesson };
}
function needWorth(p, need, pre) { void pre; if (!need) return 0; let v = 0; for (const n in need) if (need[n] < 0) v += p.w.k.need[n] * .25 * -need[n]; return v; }

function doSocial(p, o, yes, info, r) {
  const w = p.w, a = o.a, q = o.to, t = w.t, T = tr(p, 'w:' + q.id), U = tr(q, 'w:' + p.id); const pre = feltAll(p), preQ = feltAll(q);
  const met = !(T.did || {})[o.id]; (T.did ||= {})[o.id] = (T.did[o.id] || 0) + (yes ? 1 : 0);
  T.asked++; if (yes) T.yes++; if (a.heat && a.heat > .3) { T.hotAsk = (T.hotAsk || 0) + 1; if (yes) { T.hotYes = (T.hotYes || 0) + 1; U.hotYes = (U.hotYes || 0) + .6; U.hotAsk = (U.hotAsk || 0) + .6; } }
  if (yes) { U.asked += .5; U.yes += .5; }
  (T.satS ||= {})[o.id] = 1; T.sat = clamp(T.sat + .25, 0, 1); U.sat = clamp(U.sat + .12, 0, 1); p.sated.add('w:' + q.id); q.sated.add('w:' + p.id);
  const from = { ...o, from: p, to: undefined }, kp = o.keys, kq = keysOf(q, from, true), stq = stance(q, kq);
  const others = w.people.filter(x => x !== p && x !== q && x.at === p.at && !x.asleep);
  let ep, eq; const rap = w.rapport[p.i][q.i], note = {};
  if (yes) {
    if (isBed(o.id)) { p.at = q.at = o.at; } if (o.id === 'uup') { p.at = q.at = bedPlace(p, q); }
    ep = a.a.slice(); eq = a.b.slice();
    if (a.heat) { shapeHeat(p, q, o, ep); shapeHeat(q, p, from, eq); }
    shapePower(p, q, kp, ep); shapePower(q, p, kq, eq);
    ep[1] += rap * .16; eq[1] += rap * .16; ep[3] += rap * .1; eq[3] += rap * .1; ep[5] += rap * .06; eq[5] += rap * .06;
    // moods are catching
    const mq = felt(q, 1) * .1, mp = felt(p, 1) * .1; ep[1] += mq; eq[1] += mp;
    if (a.calm && !isBed(o.id)) { p.need.desire = clamp(p.need.desire - .9, 0, 1); q.need.desire = clamp(q.need.desire - .9, 0, 1); }
    if (a.stoke) { p.need.desire = clamp(p.need.desire + a.stoke * (1 + lust(p, q)), 0, 1); q.need.desire = clamp(q.need.desire + a.stoke * (1 + lust(q, p)), 0, 1); }
    if (o.id === 'apologise') { U.hurt *= .45; } if (o.id === 'confront') { T.hurt *= .6; U.hurt = clamp(U.hurt + .1, 0, 1); }
    if (o.id === 'gossip') { note.news = pickNews(p, q); if (note.news) know(q, note.news, p.id); }
    if (o.id === 'chat' || o.id === 'confide') topic(p, q, ep, eq, note);
    if (o.id === 'invite') { const pl = { t: o.when, at: o.venue, who: [p.id, q.id], by: p.id }; p.plans.push(pl); q.plans.push(pl); w.plans.push(pl); }
  } else {
    const b = a.bold; ep = [-.08 - .1 * b, -.1 * b, .26 * b, -.18 * b, -.3 * b, -.14 * b]; eq = [0, -.03, .14 * b, -.06 * b, .02, -.04];
    if (b > .3) T.hurt = clamp(T.hurt + .12 * b * (.5 + p.recv[4] * .5), 0, 1);
  }
  const gp = o.st.con > .15 && yes ? o.st.con : 0, gq = stq.con > .15 && yes ? stq.con : 0;
  ep[4] += .06 * o.st.pro - .24 * gp; eq[4] += .06 * stq.pro - .24 * gq; ep[2] += .08 * gp; eq[2] += .08 * gq;
  if (yes && a.drink) for (const x of [p, q]) { x.buzz = clamp((x.buzz || 0) + .27, 0, 1.3); x.buzzTop = Math.max(x.buzzTop || 0, x.buzz); x.drinks = (x.drinks || 0) + 1; } if (yes && a.cost) p.money -= a.cost; if (yes && a.key) for (const x of [p, q]) { x.today[a.key] = (x.today[a.key] || 0) + 1; x.count[a.key] = (x.count[a.key] || 0) + 1; }
  if (o.id === 'threat') { note.about = leverage(p, q); const pay = Math.min(30, Math.max(0, q.money)); q.money -= pay; p.money += pay; note.pay = pay; U.hurt = clamp(U.hurt + .5, 0, 1); }
  const un = a.remote ? 1 : .5, d = push(p, ep, un), dq = push(q, eq, un), worth = worthOf(p, d) / un, wq = worthOf(q, dq) / un;
  o.vexp = o.why.reduce((s, x) => s + (x.kind === 'chem' ? x.v : 0), 0); const exQ = r ? r.v * .6 : 0;
  const lesson = learn(p, o, kp, o.pred, d, worth, un, un), lessonQ = learn(q, { vexp: exQ }, kq, r ? r.pred : a.b, dq, wq, un, un);
  const heat = yes ? (a.heat || 0) : 0, bet = (p.d.spouse && p.d.spouse !== q.id) || (q.d.spouse && q.d.spouse !== p.id);
  const m = remember(p, { kind: 'social', act: o.id, who: q.id, me: 1, yes, d, worth, first: met && yes, guilt: gp, extra: heat * .8 + gp * .4, topic: note.topic, about: note.news?.id });
  const mq2 = remember(q, { kind: 'social', act: o.id, who: p.id, me: 0, yes, d: dq, worth: wq, first: met && yes, guilt: gq, extra: heat * .8 + gq * .4, topic: note.topic, about: note.news?.id });
  if (!a.remote) {
    p.act = { id: o.id, a, at: p.at, social: true, with: q.id, start: t }; p.until = t + a.dur;
    q.act = { id: o.id, a, at: q.at, social: true, with: p.id, start: t, passive: true }; q.until = Math.max(isBed(o.id) && yes ? 0 : 0, t + a.dur);
    if (yes) { p.met[q.id] = t; q.met[p.id] = t; }
  } else { p.act = { id: o.id, a, at: p.at, social: true, start: t, with: q.id }; p.until = t + 1; }
  if ((heat > .5 && !isBed(o.id) && o.id !== 'uup' || o.id === 'confront' || o.id === 'threat') && !(heat && !bet && isBed(o.id) && p.d.spouse === q.id && !met)) {
    event(w, { kind: o.id === 'photo' ? 'photo' : o.id === 'threat' ? 'threat' : heat ? 'heat' : 'fight', who: [p.id, q.id], act: o.id, heat, bet: !!bet, first: met, weight: heat ? .45 + heat * .4 + (bet ? .5 : 0) : .5, dull: p.d.spouse === q.id && heat > 0, seen: [p.id, q.id, ...(isBed(o.id) ? [] : others.map(x => x.id))], at: p.at });
  }
  p.log.push({ t, id: o.id, at: p.at, to: q.id, yes }); q.log.push({ t, id: o.id, at: q.at, from: p.id, yes });
  return { type: 'social', p, q, o, yes, d, dq, pre, preQ, post: feltAll(p), postQ: feltAll(q), note, others, guilt: gp, guiltQ: gq, first: met && yes, worth, worthQ: wq, mem: m, memQ: mq2, info, heat, bet, lesson, lessonQ };
}
// people bring up who they are; the other person hears it through how close they feel
// the thing this person would bring up with that person right now
export function topicOf(p, q) {
  const w = p.w; let best = null, bs = .1;
  for (const id in p.b) { if (BELIEFS[id].fact) continue; let s = p.b[id].s * .5; for (const i in IDENTITIES) if (IDENTITIES[i].has[id]) s += alignment(p, i) ** 2 * .8; s *= .3 + rnd(w.seed, w.t, p.i * 13 + q.i, id); if (id === 'guarded') continue; if (s > bs) { bs = s; best = id; } }
  return best;
}
export function topic(p, q, ep, eq, note) {
  const best = topicOf(p, q); if (!best) return; note.topic = best;
  let agree = 0; const a = BELIEFS[best].about;
  for (const id in q.b) { let v = 0; for (const k in a) if (BELIEFS[id].about[k]) v += Math.sign(a[k]) * BELIEFS[id].about[k]; if (id === best) v = 1.2; agree += clamp(v) * q.b[id].s; }
  agree = clamp(agree); note.agree = agree;
  ep[5] += .09 * agree; eq[5] += .09 * agree; ep[4] += .08 * agree; eq[4] += .04 * agree; eq[2] += Math.max(0, -agree) * .12; ep[2] += Math.max(0, -agree) * .08;
  const c = closeness(q, p); for (const k in a) { const T = tr(q, k); T.hear = clamp((T.hear || 0) + .05 * c * a[k] * p.b[best].s, -.3, .3); }
}

// how the other person answers
export function answer(q, o, t, tt = t) {
  const p = o.from, r = weigh(q, o, t, true), u = rnd(q.w.seed, tt, q.i, 'ans' + o.id + p.id);
  let need = .02 + (o.a.bold || 0) * .1; if (o.a.hostile) return { r, yes: true, p: 1, v: r.v };
  if (o.a.heat && !oriented(q, p) && o.id !== 'hold') return { r, yes: false, p: 0, v: -1 };
  if (o.a.heat) need += .1 + .12 * o.a.heat - lust(q, p) * .35;
  if (isBed(o.id)) need += .12 - .2 * closeness(q, p);
  if (o.ease) need -= o.ease * .55; if (o.a.heat >= .8 && (q.buzz || 0) > .8) return { r, yes: false, p: 0, v: -1 };
  if (o.id === 'invite') need += -.13 + (q.plans.some(x => dayOf(x.t) === dayOf(o.when)) ? 9 : q.d.job && isWorkday(q, t) && q.d.job.h[1] > hourOf(o.when) ? 9 : 0);
  const b = brake(q, r), stop = b.stop > .02 && rnd(q.w.seed, tt, q.i, 'abrake') < b.stop * .8;
  const pr = sig((r.v - need) * 11);
  return { r, yes: u < pr && !stop, p: pr * (1 - b.stop * .8), v: r.v - need, stopped: stop && u < pr ? b.belief : null };
}

// ---------------------------------------------------------------- time passing
function bodyTick(p) {
  const w = p.w, k = w.k, t = w.t;
  // some things stay in the blood for hours
  if (p.drip) { for (const x of p.drip) { for (let c = 0; c < 6; c++) p.lvl[c] += x.e[c] * p.recv[c]; x.n--; } p.drip = p.drip.filter(x => x.n > 0); }
  for (let c = 0; c < 6; c++) {
    p.lvl[c] *= DEC[c];
    if (!k.mods.noOpponent) p.opp[c] += k.oppRate * p.tol[c] * (k.opponent[c] * p.lvl[c] - p.opp[c]);
  }
  if (p.asleep) {
    p.need.sleep = Math.max(0, p.need.sleep - .034 * p.sleepQ); p.need.food = clamp(p.need.food + .006, 0, 1); p.lvl[2] *= .96; p.lvl[3] += (0 - p.lvl[3]) * .02;
  } else {
    p.need.sleep = clamp(p.need.sleep + .0098, 0, 1); p.need.food = clamp(p.need.food + .021, 0, 1);
    // running on empty wears the chemistry down
    if (p.need.food > .75) p.lvl[2] += .008; if (p.need.sleep > .7) { p.lvl[4] -= .008; p.lvl[2] -= .012; }
    if (crowdAt(p) === 0) p.lvl[5] -= .0035;
  }
  p.need.desire = clamp(p.need.desire + .0021, 0, 1); p.buzz = (p.buzz || 0) * .93; p.groggy = (p.groggy || 0) * .9;
  if (t % 4 === 0) {
    p.topPull = 0; for (const key in p.tr) if (key[0] === 'w' && p.tr[key].pull > p.topPull) p.topPull = p.tr[key].pull;
    for (const key in p.tr) {
      const T = p.tr[key]; T.pull *= Math.pow(.5, 4 / k.pullHalf); const f = Math.pow(.5, 4 / k.relHalf); for (let c = 0; c < 6; c++) T.rel[c] *= f; T.hurt *= .9975; if (T.hear) T.hear *= .9985;
    }
  }
  for (const key of p.sated) {
    const T = p.tr[key]; if (!(T.sat > .005) && !T.satS) { p.sated.delete(key); continue; }
    if (T.sat > .005) T.sat *= key[0] === 'w' ? .965 : (RESTS[key] || .966); if (T.satS) for (const s in T.satS) if (T.satS[s] > .005) T.satS[s] *= SOCHALF[s] || .97;
  }
}
const RESTS = {}; for (const id in J) RESTS[J[id].key] = Math.pow(.5, 1 / (J[id].rest || 1));
const SOCHALF = { bed: .982, bedLead: .982, bedYield: .982, invite: .985, compliment: .985, confide: .985, confront: .988, kiss: .985, flirt: .97, chat: .93, joke: .92, decide: .96, defer: .96, text: .96, hold: .96, comfort: .97, gossip: .95, apologise: .97 };

// how far a person's own memories, and what close people say, back a belief
function support(p, id) {
  const B = BELIEFS[id].about; let ev = 0, n = 0;
  for (const key in B) { n += Math.abs(B[key]); const T = p.tr[key]; if (T) ev += B[key] * (T.n / (T.n + 9)) * clamp(T.worth * 1.5 + T.pull * 1.1 - T.hurt - .2, -.8, 1) + B[key] * (T.hear || 0); }
  return n ? ev / n : 0;
}
// at night the day's memories are distilled into beliefs
function night(p, out) {
  const w = p.w, day = dayOf(w.t), ch = [];
  const ids = identities(p);
  for (const id in BELIEFS) {
    const B = BELIEFS[id]; if (B.fact) continue; let ev = 0, conf = 0, n = 0;
    for (const key in B.about) {
      const T = p.tr[key], a = B.about[key], A = Math.abs(a); if (!T) continue; n += A;
      const c = T.n / (T.n + 9); conf += A * c; ev += a * c * (clamp(T.worth * 1.5 + T.pull * 1.1 - T.hurt - .2, -.8, 1)) + a * (T.hear || 0);
    }
    if (!n) continue; ev /= n; conf /= n;
    const have = p.b[id];
    if (have) {
      const old = have.s; let to = have.s + (clamp(ev * 1.35 + .1, 0, 1) - have.s) * .05 * conf * (have.from === 'preset' ? .6 : 1);
      if (ev < 0) to += ev * .05 * conf;
      have.s = clamp(to, 0, 1);
      if (have.s < .07 && have.from !== 'fact') { delete p.b[id]; ch.push({ id, kind: 'lost' }); } else if (Math.floor(old * 4) !== Math.floor(have.s * 4) && Math.abs(have.s - have.said || have.s - have.start) > .14) { ch.push({ id, kind: have.s > old ? 'up' : 'down' }); have.said = have.s; }
    } else if (ev > .27 && conf > .35 && !w.k.mods.noDistill) {
      p.b[id] = { s: .22, from: 'memory', day, start: .22 }; ch.push({ id, kind: 'new', ev });
    }
  }
  // belonging: an identity you mostly share pulls you towards the rest of it, up to a limit
  if (!w.k.mods.noIdentity) for (const { id, a } of ids) {
    if (a < .36) continue; const has = IDENTITIES[id].has;
    for (const b in has) { if (BELIEFS[b].fact) continue; const lim = a * .5, cur = p.b[b]; if (cur && cur.s >= lim) continue;
      if (cur) cur.s = Math.min(lim, cur.s + .035 * a * a); else { p.leans ||= {}; p.leans[b] = (p.leans[b] || 0) + a * a * .09 * clamp(.55 + 3 * support(p, b), 0, 1.8); if (p.leans[b] > .32) { p.b[b] = { s: .14, from: 'identity', ident: id, day, start: .14 }; ch.push({ id: b, kind: 'pulled', ident: id }); } } }
  }
  fresh(p);
  const after = identities(p); const top = after[0]; if (p.idHist.length) { const was = p.idHist[p.idHist.length - 1]; for (const x of after) { const o = was.find(y => y.id === x.id); if (o && o.a < .42 && x.a >= .42 && !(p.became ||= {})[x.id]) { p.became[x.id] = day; ch.push({ kind: 'became', ident: x.id }); } } } void top;
  p.idHist.push(after);
  for (const c of ch) if (c.kind === 'new' || c.kind === 'became') w.news.push({ t: w.t, who: p.id, ...c });
  p.hist.push({ day, felt: p.avg ? p.avg.map(x => x / Math.max(1, p.avgN)) : feltAll(p), opp: p.opp.slice(), today: p.today, money: p.money, proj: p.proj.p });
  p.avg = null; p.avgN = 0; p.today = {}; p.drinks = 0;
  // work notices
  if (day > 0 && isWorkday(p, w.t - TPD)) {
    if (p.job.did !== day - 1) { p.job.missed++; push(p, [0, 0, .15, -.1, -.2, 0]); }
    if (p.job.missed >= 5 && p.job.on && !['marcus', 'dev', 'lena', 'tom'].includes(p.id)) { p.job.on = false; const d = push(p, [-.2, -.3, .5, -.4, -.7, -.1]); remember(p, { kind: 'fired', d, extra: 2 }); event(w, { kind: 'fired', who: [p.id], weight: 1, seen: [p.id], at: p.d.job.at }); ch.push({ kind: 'fired' }); }
  }
  // letting a dream sit costs a little self-respect
  const pj = PROJECTS[p.proj.id]; if (!p.proj.done && w.t - p.proj.last > TPD * 2.5) push(p, [0, 0, .04, -.03, -.14 * (p.b[pj.belief]?.s || .1), 0]);
  if (out) out.push({ type: 'night', p, changes: ch, day, dream: p.asleep ? dream(p) : null });
}

function townEvents(w, out) {
  const day = dayOf(w.t), h = hourOf(w.t);
  if (h === 23.5) for (const p of w.people) if (p.at !== homeOf(p) && p.at !== 'home') p.lateOut = day;
  if (day === w.flood && h === 14) { for (const s of w.scenes.slice()) endScene(w, s, 'flood'); // the river comes up, everyone carries sandbags with whoever is next to them
    const list = w.people.filter(p => !p.asleep); const order = list.slice().sort((a, b) => rnd(w.seed, a.i, 77, 'fl') - rnd(w.seed, b.i, 77, 'fl'));
    for (let i = 0; i < order.length; i++) {
      const p = order[i], q = order[i % 2 ? i - 1 : (i + 1 < order.length ? i + 1 : i - 1)]; p.at = 'river'; p.asleep = false; const d = push(p, [.25, .1, .6, -.1, .22, .28]);
      const T = tr(p, 'w:' + q.id), first = true; for (let c = 0; c < 6; c++) T.rel[c] += d[c]; T.pull = clamp(T.pull + K.pullLearn * (d[0] + Math.max(0, d[2]) * .8), 0, 1); T.n += 2;
      p.act = { id: 'flood', at: 'river', social: true, with: q.id, start: w.t, a: { dur: 12, q: {} } }; p.until = w.t + 12; p.need.sleep = clamp(p.need.sleep + .15, 0, 1);
      const m = remember(p, { kind: 'flood', who: q.id, d, first, extra: 1 }); out.push({ type: 'flood', p, q, d, mem: m, pre: feltAll(p), post: feltAll(p) });
    }
    event(w, { kind: 'flood', who: [], weight: .2, seen: [], dull: true, at: 'river' });
  }
}

// ---------------------------------------------------------------- the voice
// Ask the player, if there is one. They can push for another option, and the
// person can refuse.
export function* consult(p, tt, c, list, isMe, x) {
  const w = p.w, t = w.t; let o = c.o, info = { list, held: c.held, brk: c.brk, forced: false }; if (!isMe) return { o, info };
  let tries = 0;
  while (true) {
    const cmd = yield { type: 'decide', p, t, list, leaning: c.o, held: c.held, tries, balked: tries ? info.balked : null, scene: x.scene };
    if (!cmd) break; // let them choose
    const y = list.find(z => z.key === cmd.key) || x.full().find(z => z.key === cmd.key); if (!y) break;
    if (y.key === c.o.key) { info.agreed = true; break; }
    if (y.id === 'stop' || y.id === 'enough') { o = y; info.forced = true; info.fight = 0; info.instead = c.o; break; } // stopping is always allowed
    const cp = comply(p, y, list[0], tries), f = x.scene ? .5 : 1; if ((y.a.cat === 'sex' || y.id === 'further') && y.v < -.3) cp.p = 0;
    push(p, [0, 0, .05, -.03, -.02, 0], (.4 + clamp(cp.fight, 0, 1.6)) * f);
    if (rnd(w.seed, tt, p.i, 'comply' + y.key + tries) < cp.p) { o = y; info.forced = true; info.fight = cp.fight; info.instead = c.o; break; }
    tries++; info.balked = { o: y, belief: cp.belief }; if (tries > 5) break;
  }
  return { o, info };
}
export function persuade(q, an, yes, o, tt) {
  if (yes && o.a.cat === 'sex') return { ok: false };   // in bed a no stays a no
  if (!yes && o.a.heat >= .8) return { ok: true };        // and saying no always works
  if (yes && o.a.heat >= .8 && (an.v < -.16 || !an.r || an.p === 0)) return { ok: false };   // nobody can be talked into bed by a voice
  const b = brake(q, an.r), fight = yes ? 1.1 * b.con * (b.strength || 0) + Math.max(0, -an.v) * .7 : Math.max(0, an.v) * .6;
  push(q, [0, 0, .05, -.03, -.02, 0], (.4 + fight) * (o.move ? .5 : 1)); return { ok: rnd(q.w.seed, tt, q.i, 'complyA') < sig((.95 - fight) * 6) };
}

// ---------------------------------------------------------------- the run
// A generator. It yields things that happened, and, when `player` is set,
// {type:'decide'|'answer'} requests. Send back null to let the person choose.
export function* run(w, playerId) {
  const me = playerId ? w.by[playerId] : null; const end = w.days * TPD; if (me) me.out ||= [];
  while (true) {
    while (w.t < end) {
      const t = w.t, h = hourOf(t), ev = []; townEvents(w, ev);
      for (const e of ev) if (!me || e.p === me) yield e;
      for (const p of w.people) bodyTick(p);
      if (h === 3.5) for (const p of w.people) { const out = []; night(p, out); for (const e of out) if (!me || p === me) yield e; }
      for (const p of w.people) { if (!p.avg) { p.avg = [0, 0, 0, 0, 0, 0]; p.avgN = 0; } if (!p.asleep) { for (let c = 0; c < 6; c++) p.avg[c] += felt(p, c); p.avgN++; } }
      if (w.plans.length > 20) w.plans = w.plans.filter(x => !x.closed);
      for (const pl of w.plans) if (!pl.closed && t > pl.t + 4) {
        pl.closed = true; const [a, b] = pl.who.map(x => w.by[x]); const ha = pl.here?.includes(a.id), hb = pl.here?.includes(b.id);
        for (const [x, y, hx, hy] of [[a, b, ha, hb], [b, a, hb, ha]]) { x.plans = x.plans.filter(z => z !== pl); if (hx && !hy) { const d = push(x, [-.2, -.15, .2, -.12, -.25, -.2]); const T = tr(x, 'w:' + y.id); T.hurt = clamp(T.hurt + .3, 0, 1); T.asked++; remember(x, { kind: 'stood', who: y.id, d, extra: .7 }); if (!me || x === me) yield { type: 'stood', p: x, q: y, d }; } }
      }
      // order of acting is shuffled by chance each tick
      const free = w.people.filter(p => p.until <= t || p.asleep);
      const order = free.map(p => [rnd(w.seed, t, p.i, 'ord'), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      for (const p of order) {
        if (p.until > t) {
          // people wake when rested
          if (p.asleep && p.need.sleep < .03 && h > 5) p.until = t; else continue;
        }
        if (p.asleep) { p.asleep = false; p.inBed = false; p.act = null; const after = morningAfter(p); p.groggy = .16 + .1 * rnd(w.seed, t, p.i, 'grog'); if (p === me) yield { type: 'wake', p, day: dayOf(t), after, at: p.at, with: w.people.filter(q => q !== p && q.at === p.at).map(q => q.id) }; if (p.scene) continue; }
        p.act = p.act && p.act.social ? null : p.act;
        const list = rank(p, t); if (!list.length) { p.until = t + 1; continue; }
        const c = choose(p, t, list), { o, info } = yield* consult(p, t, c, list, p === me, { full: () => rank(p, t, true) });
        if (c.held && !info.forced) { const d = push(p, [0, 0, .07, -.05, .07 * c.held.con, 0]); void d; }
        if (o.solo) {
          const beat = doSolo(p, o, info), dt = arrive(w, p) || (o.id === 'sleep' ? sharedBed(w, p) : null);
          if (o.id === 'service' || o.id === 'dance' || o.id === 'jam') void 0;
          if (!me || p === me) yield beat; else if (beat.guilt > .35 && beat.others.includes(me)) yield { type: 'saw', me, beat };
          if (dt && me && (dt.a === me || dt.b === me)) yield { type: 'scene', s: dt, o: null, p: dt.a, q: dt.b };
        } else {
          const q = o.to, from = { ...o, from: p, to: undefined, solo: false }; let an = answer(q, from, t), yes = an.yes, forcedQ = false;
          if (q === me && !o.a.hostile) {
            const cmd = yield { type: 'answer', p: q, from: p, o, an, t };
            if (cmd && cmd.yes !== undefined && cmd.yes !== yes) { if (persuade(q, an, cmd.yes, o, t).ok) { yes = cmd.yes; forcedQ = true; } else yield { type: 'balkA', p: q, from: p, o, want: cmd.yes }; }
          }
          const beat = doSocial(p, o, yes, { ...info, an, forcedQ }, an.r);
          if (!me || p === me || q === me) yield beat; else if (beat.others.includes(me) && (beat.heat > .3 || o.id === 'confront')) yield { type: 'saw', me, beat };
          if (yes && !p.scene && !q.scene && (!o.a.remote || o.id === 'uup')) { // what one of them started, both of them are now in
            const bed = isBed(o.id) || p.inBed && q.inBed, sc = startScene(w, p, q, p.at, { by: o.id, bed, near: isBed(o.id) ? .4 : o.a.heat ? .2 : 0, heat: isBed(o.id) ? .5 : o.id === 'uup' ? .4 : o.a.heat ? .2 * o.a.heat + .05 : 0, tense: o.a.hostile ? .55 : 0, lead: o.id === 'bedLead' || o.id === 'decide' ? .4 : o.id === 'bedYield' || o.id === 'defer' ? -.4 : 0 });
            if (me && (p === me || q === me)) yield { type: 'scene', s: sc, o, p, q };
          }
        }
        if (me && me.out) { while (me.out.length) yield me.out.shift(); }
      }
      for (const sc of w.scenes.slice()) for (let k = 0, m = 0; m < 15 && !sc.over; k++) { w.min = m; m += sc.skin ? 1.5 : 5; yield* beat(w, sc, me, k); } w.min = 0;
      if (me && me.out) while (me.out.length) yield me.out.shift();
      w.t++;
      if (h === 23.75) yield { type: 'dayend', day: dayOf(t) };
    }
    const more = yield { type: 'end' }; if (!more) return; w.days += more; void 0;
    if (w.days * TPD <= w.t) return; else { yield* run(w, playerId); return; }
  }
}
// Two people who live, or are staying, under one roof: if the other one is nearly ready for bed too, they lie down together
function sharedBed(w, p) {
  const t = w.t, q = w.people.find(x => x !== p && x.at === p.at && !x.asleep && !x.scene && (x.d.home === p.d.home || x.guest === p.at || p.guest === p.at) && (x.until <= t + 1 || ['tv', 'scroll', 'read', 'sleep', 'snack', 'smoke', 'music'].includes(x.act?.id))); if (!q || p.scene) return null;
  if (!q.inBed) { const l = []; soloOptions(q, t, l); const s = l.find(o => o.id === 'sleep'); if (!s) return null; let best = -9; for (const o of l) if (o !== s) best = Math.max(best, weigh(q, o, t).v); if (weigh(q, s, t).v < best - .22) return null; }
  return startScene(w, p, q, p.at, { bed: true, by: 'bedtime' });
}
function arrive(w, p) {
  for (const pl of p.plans) if (w.t >= pl.t - 2 && w.t <= pl.t + 4 && p.at === pl.at) { (pl.here ||= []).includes(p.id) || pl.here.push(p.id); pl.met = pl.here.length > 1;
    if (pl.met && !pl.began) { const q = w.by[pl.who.find(x => x !== p.id)]; if (!q.scene && !p.scene && !q.asleep && q.at === p.at) { pl.began = true; return startScene(w, p, q, p.at, { date: true, by: 'date' }); } } }
  return null;
}

// run a whole month with nobody pushing
export function simulate(seed, opts = {}) { const w = makeWorld(seed, opts); if (opts.setup) opts.setup(w); const g = run(w, null); let r = g.next(); while (!r.done) { if (opts.on) opts.on(r.value, w); if (r.value.type === 'end') break; r = g.next(null); } return w; }
