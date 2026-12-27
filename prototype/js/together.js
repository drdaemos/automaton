// Two people, one moment, five minutes at a time. Nothing in here knows what kind
// of evening it is. It keeps track of where the moment stands (how close, how warm,
// how honest, how tense, who is steering) and lets each of them pick the next move.
import { MOVES } from './moves.js';
import { SECRETS } from './secrets.js';
import { LIKES } from './intimatelines.js';
import * as X from './engine.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sig = x => 1 / (1 + Math.exp(-x));
// moves that are ways of doing the same thing share what is known and liked about it
const famOf = id => MOVES[id]?.like || id;
// what works for a body, in giving and in getting. Drawn per person, never shown; people find out by trying or by asking
export const liking = (p, id, get) => X.rnd(p.w.seed, p.i, get ? 78 : 77, 'lk' + famOf(id)) * 1.5 - .4;
// how easily somebody gets turned on right now: nerves, drink, tiredness and a bad mood between them are all in the way
export const ready = (p, q, s) => clamp(.9 + .5 * X.lust(p, q) + .3 * p.need.desire - .8 * Math.max(0, X.felt(p, 2) - .35) - .5 * Math.max(0, X.drunk(p) - .4) - .6 * Math.max(0, p.need.sleep - .6) - .5 * s.tense, .15, 1.5);
const newRound = s => ({ ar: s.x ? [.2, .2] : [.05 + .15 * s.heat, .05 + .15 * s.heat], cl: s.x?.cl || (s.pose === 'bed' && s.open !== 'uup' ? [1, 1] : [2, 2]), came: [false, false], faked: [false, false], limp: [false, false], tied: [false, false], prot: undefined, lube: s.x?.lube || false, joined: false, ever: s.x?.ever || false, pos: null, acts: 0, noes: 0, last: -9 });
// how common a thing is in general, before anybody's taste. Set by hand from general knowledge, not from a survey
const USUAL = { kissdeep: .2, neck: .06, skinon: .08, handon: .07, fingers: .08, oral: .06, checkin: .02, eyes: .06, saygood: .04, join: .08, toy: -.15, hair: -.15, bite: -.08, selfshow: -.13, beg: -.08, spank: -.06, lead: .14, yield: .12, wrists: -.05, water2: .1, move: .14,
  liked: .3, didnt: .34, askcame: .3, worry: .3, shower2: .12, again: 0 }, EASY = { liked: .4, didnt: .35, askcame: .35, worry: .4, shower2: .2 };
const UNIT = .36; // a five-minute move does about a third of what a whole activity does

const poseAt = at => at === 'river' ? 'walk' : ['cafe', 'library'].includes(at) || at.startsWith('h:') && at !== 'h:car' || at === 'motel' ? 'sit' : at === 'h:car' ? 'car' : 'stand';
export const other = (s, p) => s.a === p ? s.b : s.a;
const live = x => x.d.home, ownsPlace = (x, at) => at === 'h:' + live(x);
const crowd = (w, s) => w.people.filter(x => x !== s.a && x !== s.b && x.at === s.at && !x.asleep);
export const priv = (w, s) => (s.at.startsWith('h:') || s.at === 'motel' || s.at === 'boathouse' && s.back) && !crowd(w, s).length;

export function startScene(w, a, b, at, o = {}) {
  const T = X.tr(a, 'w:' + b.id), U = X.tr(b, 'w:' + a.id), k = (X.closeness(a, b) + X.closeness(b, a)) / 2;
  const both = X.oriented(a, b) && X.oriented(b, a), l = both ? Math.max(0, Math.min(X.lust(a, b), X.lust(b, a)) * .6 + .2 * (X.lust(a, b) + X.lust(b, a)) / 2) : 0;
  const s = { id: w.sceneN = (w.sceneN || 0) + 1, a, b, at, pose: o.bed ? 'bed' : o.by === 'askdance' ? 'dance' : poseAt(at), near: clamp(.08 + .22 * k + (o.bed ? .3 : 0) + (o.near || 0)), heat: clamp(l * .5 + (o.heat || 0)), depth: clamp(.08 + .4 * k), tense: clamp((T.hurt + U.hurt) * .35 + (o.tense || 0)), lead: o.lead || 0, warm: .2, warmH: 0,
    n: 0, cnt: {}, start: w.t, skin: false, after: false, skinAt: 0, sum: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], worth: [0, 0], peak: null, last: null, date: !!o.date, out: [0, 0], open: o.by || 'chat', ids: [], places: [at], first: !(T.scenes) };
  s.lovers = lovers(a, b); T.scenes = (T.scenes || 0) + 1; U.scenes = (U.scenes || 0) + 1; for (const p of [a, b]) { p.scene = s; p.until = 1e9; p.asleep = false; p.at = at; p.inBed = !!o.bed; }
  a.act = { id: 'scene', a: { dur: 1, q: {} }, at, social: true, with: b.id, start: w.t }; b.act = { ...a.act, with: a.id };
  w.scenes.push(s); return s;
}
// two people who keep ending up in bed together have something to lie about, whatever they call it
const nights = (p, q) => { let n = 0; for (const e of p.w.events) if (e.act === 'bed' && e.who.includes(p.id) && e.who.includes(q.id)) n++; return n; };
const lovers = (p, q) => p.d.spouse === q.id || p.tr['w:' + q.id].hotYes > .3 && nights(p, q) > 1;
const hides = (p, q) => p.w.events.find(e => e.heat > .5 && !e.dull && e.who.includes(p.id) && !e.who.includes(q.id) && !q.facts[e.id] && p.w.t - e.t < 1000) || null;
const knowsAbout = (p, q, s) => { for (const id in p.facts) { const e = p.w.events[id]; if (e.who.includes(q.id) && !e.who.includes(p.id) && p.facts[id].via && p.facts[id].via !== q.id && !e.dull && e.kind !== 'mile' && !(p.aired ||= {})[id + q.id]) return e; } void s; return null; };

function inBed(s, p, q, T) {
  const x = s.x, i = s.a === p ? 0 : 1, k = 1 - i; if (!x) return { sexed: false };
  return { ar: x.ar[i], qar: x.ar[k], cl: x.cl[i], qcl: x.cl[k], came: x.came[i], qcame: x.came[k], qfaked: x.faked[k], qlimp: x.limp[k], qtied: x.tied[k], prot: x.prot, lube: x.lube, joined: x.joined, joinedEver: x.ever, pos: x.pos, sn: s.n - s.skinAt, an: s.n - (s.afterAt || 0), sexed: !!s.sex, qdesire: q.need.desire, known2: T.scenes,
    pm: p.d.g !== 'f' || q.d.g !== 'f', agreed: ['rules', 'handover'].some(id => (T.did?.[id] || 0) + (q.tr['w:' + p.id].did?.[id] || 0) > 0) };
}
// bodies do things nobody decided
function mishap(s, p) {
  const x = s.x, q = other(s, p), i = s.a === p ? 0 : 1, w = p.w, u = X.rnd(w.seed, w.t * 7 + s.n, p.i, 'mis'), r = ready(p, q, s), out = [];
  if (x.ar[i] >= 1.02 && !x.came[i]) return 'come';
  out.push(['limp', x.ar[i] > .3 && !x.came[i] && !x.limp[i] ? .2 * Math.max(0, 1.05 - r) : 0], ['hurts', x.joined && !x.came[i] ? (x.lube ? .004 : .03) + .06 * Math.max(0, .6 - x.ar[i]) + (s.last?.id === 'anal' ? .08 : 0) : 0], ['sleeve', x.cl[i] ? .006 : 0], ['cramp', x.joined ? .012 : .0004], ['buzz', .0015], ['thump', x.joined ? .012 : .0004], ['noise', x.joined ? .012 : 0]);
  let c = 0; for (const [id, pr] of out) { c += pr; if (u < c) return s.cnt[s.a.id + id] || s.cnt[s.b.id + id] ? null : id; } return null;
}
// what a move does to two bodies
function bodies(s, p, q, o, yes, note) {
  const x = s.x, a = o.a, id = o.id, fam = famOf(id), i = s.a === p ? 0 : 1, k = 1 - i, T = p.tr['w:' + q.id]; x.limp = x.limp.map((l, n) => n === i ? l : id === 'itsfine' ? false : l);
  if (!yes) { x.noes++; x.last = s.n; for (const n of [0, 1]) x.ar[n] *= n === k ? .82 : .9; if (id === 'join' || id === 'press') s.cnt[p.id + id]--; return; }
  x.noes = Math.max(0, x.noes - .5); if (a.grp !== 'mishap' && a.grp !== 'practical') x.acts++;
  const g0 = a.ar?.[0] || 0, g1 = a.ar?.[1] || 0, l0 = liking(p, id), l1 = liking(q, id, true), f0 = ready(p, q, s), f1 = ready(q, p, s);
  const add = (n, g, l, f) => { x.ar[n] = clamp(x.ar[n] * .985 + (g > 0 ? g * (.55 + .75 * l) * f * .5 * (x.came[n] ? .3 : 1) * (note.meh && n === k ? .4 : 1) : g), 0, 1.05); };
  add(i, g0, l0, f0); add(k, g1, l1, f1); note.fit = l1;
  // the one who does it notices how it went down, and knows next time
  if (g1 > .06) (T.knows ||= {})[fam] = (T.knows[fam] || 0) + .5 * (l1 - (T.knows[fam] || 0));
  if (id === 'undo' || id === 'strip') x.cl[k]--; if (id === 'offown') x.cl[i]--; if (['fingers', 'oral', 'toy'].includes(id)) x.cl[k] = Math.min(x.cl[k], 0);
  if (id === 'condom') x.prot = true; if (id === 'nocondom') x.prot = false; if (id === 'lube') x.lube = true;
  if (id === 'tie') x.tied[k] = true; if (id === 'untie') x.tied[k] = false;
  if (id === 'join' || id === 'press' || id === 'anal') { x.joined = x.ever = true; x.pos = id === 'anal' ? 'behind' : null; } if (a.pos) x.pos = a.pos === 'top' ? 'top' : a.pos;
  if (['goback', 'edge', 'limp', 'hurts'].includes(id)) x.joined = false; if (id === 'limp') { x.limp[i] = true; x.ar[i] *= .35; }
  if (id === 'tellme') { let best = null, b = -9; for (const z in LIKES) { const v = liking(q, z, true); if (v > b) { b = v; best = z; } } note.told = LIKES[best]; (T.knows ||= {})[best] = 1; }
  if (fam === 'redirect') { const z = s.prev?.p === q && famOf(s.prev.id); if (z && LIKES[z]) { const Q = q.tr['w:' + p.id]; (Q.knows ||= {})[z] = liking(p, z, true); } x.ar[i] = clamp(x.ar[i] + .05); }
  if (id === 'fake') x.faked[i] = true;
  if (id === 'come') { x.came[i] = true; x.cameAt = s.n; x.ar[i] = .15; p.need.desire = clamp(p.need.desire - .75); if (x.joined && !(x.came[k])) x.joined = x.ar[k] > .8; s.sex = true; note.early = s.n - s.skinAt < 9; }
  if (x.acts > 3 || x.ever) s.sex = true;
  if (a.ends || x.came[0] && x.came[1]) { s.skin = false; s.after = true; s.afterAt = s.n; x.joined = false; }
}
// what the moment looks like to one of them
export function view(s, p) {
  const w = p.w, q = other(s, p), h = X.hourOf(w.t), T = p.tr['w:' + q.id], U = q.tr['w:' + p.id], fp = X.feltAll(p), fq = X.feltAll(q), known = X.closeness(p, q), pr = priv(w, s), told = (p.told ||= {})[q.id] || 0, sec = SECRETS[p.id]?.[told];
  return { near: s.near, heat: s.heat, depth: s.depth, tense: s.tense, lead: s.a === p ? s.lead : -s.lead, n: s.n, pose: s.pose, skin: s.skin, after: s.after, skinAt: s.skinAt, priv: pr, place: s.at === 'h:car' ? 'car' : s.at.startsWith('h:') ? 'home' : s.at, h, known, pull: T.pull, hurt: T.hurt, qhurt: U.hurt,
    p: { f: fp, need: p.need, drunk: X.drunk(p) }, q: { f: fq, need: q.need, drunk: X.drunk(q) }, qlow: fq[4] < -.12 || fq[3] < -.3 || fq[2] > .5, sober: (p.buzz || 0) < .8 && (q.buzz || 0) < .8,
    ...inBed(s, p, q, T),
    did: id => (s.cnt[s.a.id + id] || 0) + (s.cnt[s.b.id + id] || 0) > 0, last: s.last && { id: s.last.id, yes: s.last.yes, mine: s.last.p === p }, get topic() { return X.topicOf(p, q); }, news: !!X.pickNews(p, q), secret: sec && sec.d <= s.depth ? sec : null, hiding: s.lovers && hides(p, q), asked: s.asked === q.id, suspect: s.lovers && q.lateOut === X.dayOf(w.t) - 1 && p.lateOut !== q.lateOut && (p.lateAsk ||= {})[q.id] !== X.dayOf(w.t), knows: knowsAbout(p, q, s),
    maker: p.b.making || ['album', 'show', 'record'].includes(p.proj.id), club: X.openAt('club', w.t) || X.openAt('club', w.t + 6), boat: X.openAt('boathouse', w.t) && (p.b.ownBed || p.b.ritual || p.b.letGo || (p.tr['a:boathouse']?.n > 0)), bedok: s.at !== 'h:car' && s.at !== 'boathouse', guest: ownsPlace(s.a, s.at) && ownsPlace(s.b, s.at) ? null : ownsPlace(q, s.at) ? p : q };
}

// every move open to p right now, weighed like any other option
export function moves(s, p, all) {
  const w = p.w, t = w.t, q = other(s, p), v = view(s, p), me = s.a === p ? 0 : 1, out = [], both = X.oriented(p, q) && X.oriented(q, p), T = p.tr['w:' + q.id];
  const ways = {}; for (const id in MOVES) {
    const a = MOVES[id], fam = a.like || id, n = s.cnt[p.id + fam] || 0, m = s.cnt[q.id + fam] || 0; if (n >= (a.maxAll || a.max || 9) || a.like && (s.cnt[p.id + id] || 0) >= a.max || !a.ok(v)) continue;
    if (a.heat && !(both || a.heat <= .15 || id === 'shoulder')) continue; if (a.cost && p.money < a.cost) continue;
    if (id === 'round' && p.b.noDrink && !all && !(p.count['a:drink'])) { /* they may still do it, against themselves */ }
    const easy = 1 - .2 * s.near - (a.heat ? .2 * s.heat : .3 * s.depth), o = { id, a: { ...a, bold: a.bold * easy }, at: s.at, to: q, move: true, key: 'm:' + id, ease: a.heat ? .04 * s.warm + .16 * s.warmH + .06 * s.heat - .03 : .14 * s.warm };
    const r = X.weigh(p, o, t), add = (x, why) => { r.v += x; if (Math.abs(x) > .03) r.why.push({ kind: why, v: x }); }, sx = a.cat === 'sex';
    if (n + m) add((sx ? -.07 : -.17) * (n + m * .6), 'again'); if (s.last?.cat === a.cat && !sx) add(a.cat === 'talk' ? -.03 : -.1, 'again');
    if (a.cat === 'fight' && a.hostile) add(.42 * (s.tense - .35) + .3 * T.hurt, 'moment'); else if (s.tense > .3 && id !== 'leave') add(-.22 * (s.tense - .3) * (id === 'sorry' || id === 'silence' || id === 'cry' ? -1.4 : 1), 'moment');
    if (a.heat > .25) add(.3 * s.heat * X.lust(p, q) + .1 * s.warmH, 'moment'); if (a.cat === 'power') add(.12 * Math.sign((a.q.lead || 0) - (a.q.yield || 0)) * v.lead, 'moment');
    if (s.pose === 'dance') add(a.cat === 'dance' ? .12 : a.cat === 'talk' ? -.16 : 0, 'loud');
    if (a.cat === 'after') add(.16 + .1 * T.pull, 'moment'); if (id === 'confess' || id === 'deep' || id === 'dark') add(.2 * s.depth * (.4 + s.warm), 'moment');
    if (a.crash) add(-.2 * a.crash * clamp(.75 + .8 * X.felt(p, 4), .2, 1.4), 'later'); if (a.q.law) add(-.1 * a.q.law * (1 + Math.max(0, X.felt(p, 2))), 'law'); if (a.cost) add(-.7 * a.cost / (p.money + 12), 'money');
    if (id === 'leave') { r.why = []; r.v = 0; const o2 = s.outO?.[me]; if (o2) r.why = o2.why.filter(x => x.v > 0).slice(0); add(s.out[me] * .85 - .16 - (s.date ? .1 : 0) - .2 * s.warm + 0.017 * s.n + .25 * s.tense * (1 - T.pull) - (s.n < 2 ? .5 : 0) - (s.after ? .08 : .15 * s.heat) - (s.pose === 'bed' && (v.h >= 21 || v.h < 5) ? .22 : 0), 'moment'); }
    if (id === 'sleepnow' || id === 'tobed') add(.5 * (p.need.sleep - .45) - .25 * s.heat * (id === 'sleepnow' ? 1 : -1), 'tired2');
    if (sx) { // where both bodies are, what each of them likes, and what p has learned about q
      const x = s.x, avg = (v.ar + v.qar) / 2, miss = Math.max(0, a.win[0] - avg, avg - a.win[1]), sn = v.sn, grp = a.grp;
      if (a.heat) add(.25 * p.need.desire * X.lust(p, q) + .1 * s.heat - .9 * miss + .1 * liking(p, id), 'moment'); const kn = T.knows?.[fam]; if (kn !== undefined) add(.3 * kn, 'knows');
      r.ease = o.ease + (id === 'join' ? .18 : 0) + .45 * (1 - a.bold) + .3 * liking(q, id, true) - .7 * Math.max(0, a.win[0] - v.qar - .1);
      if (id === 'condom') add(.16 + .5 * (avg - .4), 'moment'); if (id === 'join' || id === 'press') add(.56 + .6 * (avg - .5), 'moment'); if (id === 'saywant' || id === 'askshow') add(-.12, 'moment'); if (id === 'offown' || id === 'strip' || id === 'undo') add(.2 + .34 * avg - (id === 'offown' ? .06 : 0), 'moment'); if (grp === 'control') add(-.07, 'moment'); if (grp === 'warm') add(.24 - .32 * avg, 'moment'); if (grp === 'hands') add(.12, 'moment'); if (grp === 'sex' && id !== 'join' && id !== 'press') add(.24, 'moment');
      if (id === 'stop') add(-.2 + .13 * x.noes + .5 * s.tense + .3 * Math.max(0, .5 - ready(p, q, s)) + (s.last?.id === 'hurts' && s.last.p === p ? .2 : 0) + (v.came ? -.1 : 0), 'moment');
      if (id === 'come') add(.7, 'moment'); if (id === 'close') add(.1, 'moment'); if (id === 'holdback') add(.3 + .3 * (.8 - v.qar), 'moment'); if (id === 'itsfine') add(.7, 'moment');
      if (id === 'helpq') add(.22 + .25 * T.pull + .1 * Math.max(0, T.rel[5]) - .12 * n - .12 * x.noes, 'moment'); if (id === 'ownend') add(.12 + .3 * (v.ar - .5), 'moment');
      if (id === 'enough') add(-.36 + .022 * sn + (v.qcame ? .25 : 0) + .35 * Math.max(0, p.need.sleep - .6) - .5 * v.ar, 'moment'); if (id === 'fake') add(-.35 + .02 * sn + (v.qcame ? .1 : 0) - .2 * v.known - .3 * v.ar, 'moment');
      if (grp === 'practical' && id !== 'condom' && id !== 'nocondom') add(-.06, 'moment'); if (id === 'tellme' && v.known > .5) add(-.1, 'moment'); if (fam === 'redirect' && !(s.last?.p === q && LIKES[famOf(s.last.id)] && liking(p, s.last.id, true) < .15)) add(-.25, 'moment');
    }
    if (USUAL[fam]) add(USUAL[fam], 'moment'); if (EASY[fam]) r.ease = o.ease + EASY[fam];
    if (id === 'untie') add(v.after ? 1.2 : -.35, 'moment'); if (id === 'water2') add(.3, 'moment'); if (id === 'cleanup') add(.12, 'moment'); if (id === 'worry') add(.2, 'moment'); if (id === 'again') add(.3 * Math.min(p.need.desire, .6) * X.lust(p, q) - .3 * Math.max(0, p.need.sleep - .4), 'moment');
    r.key = o.key; r.score = r.v - Math.log(-Math.log(X.rnd(w.seed, t * 7 + s.n, p.i, 'm' + id) * .998 + .001)) * w.k.temp * .95; out.push(r); if (a.like) (ways[fam] ||= []).push(r);
  }
  // several ways of doing one thing are together as likely as the thing itself
  for (const f in ways) for (const r of ways[f]) r.score -= w.k.temp * .95 * Math.log(ways[f].length);
  return out.sort((x, y) => y.score - x.score);
}

function doMove(w, s, p, o, an) {
  const q = o.to, a = o.a, t = w.t, me = s.a === p ? 0 : 1, id = o.id, T = X.tr(p, 'w:' + q.id), U = X.tr(q, 'w:' + p.id), pre = X.feltAll(p), preQ = X.feltAll(q), yes = an.yes, note = { meh: yes && !a.free && an.r && an.v < .03 };
  const from = { ...o, from: p, to: undefined }, kp = o.keys, kq = X.keysOf(q, from, true), stq = X.stance(q, kq), did = T.did ||= {}, first = yes && !did[id], heat = yes ? a.heat || 0 : 0, others = crowd(w, s);
  for (const x of a.like ? [id, a.like] : [id]) { did[x] = (did[x] || 0) + (yes ? 1 : 0); s.cnt[p.id + x] = (s.cnt[p.id + x] || 0) + 1; } s.ids.push((me ? 'b:' : 'a:') + id + (yes ? '' : '!'));
  if (a.bold > .15) { T.asked += .4; if (yes) T.yes += .4; } if (a.heat > .3) { T.hotAsk = (T.hotAsk || 0) + .14; if (yes) { T.hotYes = (T.hotYes || 0) + .14; U.hotYes = (U.hotYes || 0) + .08; U.hotAsk = (U.hotAsk || 0) + .08; } }
  let ep, eq; const v0 = view(s, p);
  if (yes) {
    ep = a.a.slice(); eq = a.b.slice(); if (a.heat) { X.shapeHeat(p, q, o, ep); X.shapeHeat(q, p, from, eq); } X.shapePower(p, q, kp, ep); X.shapePower(q, p, kq, eq);
    if (a.key) { const x = X.taste(p, a.key), y = X.taste(q, a.key); for (let c = 0; c < 6; c++) if (c !== 2) { if (ep[c] > 0) ep[c] *= x; if (eq[c] > 0) eq[c] *= y; } }
    const rap = w.rapport[p.i][q.i]; if (!a.hostile) for (const e of [ep, eq]) { e[1] += rap * .14; e[3] += rap * .09; e[5] += rap * .05; }
    if (note.meh) for (let c = 0; c < 6; c++) if (c !== 2) eq[c] *= .45;
    if (a.stoke) { p.need.desire = clamp(p.need.desire + a.stoke * (1 + X.lust(p, q)), 0, 1); q.need.desire = clamp(q.need.desire + a.stoke * (1 + X.lust(q, p)), 0, 1); }
    if (id === 'opinion') X.topic(p, q, ep, eq, note);
    if (id === 'gossip') { note.news = X.pickNews(p, q); if (note.news) X.know(q, note.news, p.id); }
    if (id === 'confess' && v0.secret) { const k = p.told[q.id] || 0; note.secret = v0.secret; p.told[q.id] = k + 1; const ev = (p.secretEv ||= {})[k] ||= X.event(w, { kind: 'secret', who: [p.id], idx: k, weight: v0.secret.w, seen: [p.id], at: s.at }); X.know(q, ev, null); ep[3] += .1; q.tr['w:' + p.id].rel[5] += .15; }
    if (id === 'comeclean' && v0.hiding) { note.about = v0.hiding; X.know(q, v0.hiding, p.id); }
    if (id === 'askwhere') { s.asked = p.id; (p.lateAsk ||= {})[q.id] = X.dayOf(t); } if (id === 'lie') s.asked = null;
    if (id === 'heard') { const e = v0.knows, via = p.facts[e.id].via; note.about = e; (p.aired ||= {})[e.id + q.id] = 1; if (e.kind === 'secret' && via && via !== q.id) { note.leak = via; const L = X.tr(q, 'w:' + via); L.hurt = clamp(L.hurt + .3, 0, 1); X.remember(q, { kind: 'leak', who: via, about: e.id, d: [0, -.2, .3, -.2, -.3, -.3], extra: .5 }); } }
    if (id === 'sorry') { U.hurt *= .6; } if (a.hostile) { U.hurt = clamp(U.hurt + .06 * (a.s.tense || .1) * 3, 0, 1); T.hurt *= .85; } if (id === 'makeup') { T.hurt *= .6; U.hurt *= .6; }
    if (a.drink) for (const x of [p, q]) { x.buzz = clamp((x.buzz || 0) + .27, 0, 1.3); x.buzzTop = Math.max(x.buzzTop || 0, x.buzz); x.drinks = (x.drinks || 0) + 1; } if (a.key) for (const x of [p, q]) { x.today[a.key] = (x.today[a.key] || 0) + 1; x.count[a.key] = (x.count[a.key] || 0) + 1; } if (a.crash) for (const x of [p, q]) x.crash = (x.crash || 0) + a.crash; if (a.cost) p.money -= a.cost;
    for (const n in a.need || {}) for (const x of [p, q]) x.need[n] = clamp(x.need[n] + a.need[n] * (n === 'sleep' && a.need[n] < 0 ? 0 : 1), 0, 1);
    if (a.crime && X.rnd(w.seed, t, p.i, 'crime') < a.crime) { note.caught = true; X.caught(w, p, id, [q.id]); X.caught(w, q, id, [p.id]); }
  } else { if (id === 'opinion') note.topic = X.topicOf(p, q); const b = a.bold; ep = [-.1 - .14 * b, -.1 * b, .3 * b, -.2 * b, -.36 * b, -.18 * b]; eq = [0, -.03, .16 * b, -.07 * b, .03, -.05]; if (b > .3) T.hurt = clamp(T.hurt + .07 * b, 0, 1); }
  const gp = o.st.con > .15 && yes ? o.st.con : 0, gq = stq.con > .15 && yes && !a.free ? stq.con : 0; ep[4] += .06 * o.st.pro - .24 * gp; eq[4] += .05 * stq.pro - .24 * gq; ep[2] += .08 * gp; eq[2] += .08 * gq;
  const big = a.big ? a.big : a.cat === 'sex' ? .5 : id === 'comeclean' ? 2 : a.key === 'a:pill' || a.key === 'a:line' ? 2.2 : 1, un = Math.min(1, UNIT * big), d = X.push(p, ep, un), dq = X.push(q, eq, un), worth = X.worthOf(p, d) / un, wq = X.worthOf(q, dq) / un;
  o.vexp = o.why.reduce((z, x) => z + (x.kind === 'chem' ? x.v : 0), 0);
  const lesson = X.learn(p, o, kp, o.pred, d, worth, .16, un), lessonQ = X.learn(q, { vexp: an.r ? an.r.v * .6 : 0 }, kq, an.r ? an.r.pred : a.b, dq, wq, .16, un);
  for (let c = 0; c < 6; c++) { s.sum[me][c] += d[c]; s.sum[1 - me][c] += dq[c]; } s.worth[me] += worth * un; s.worth[1 - me] += wq * un;
  // where that leaves the moment
  const S = a.s || {}, k = note.meh ? .4 : 1; if (yes) { s.near = clamp(s.near + (S.near || 0) * (S.near > 0 ? k : 1)); s.heat = clamp(s.heat + (S.heat || 0) * (S.heat > 0 ? k * (.5 + Math.max(0, Math.min(X.lust(p, q), X.lust(q, p)))) : 1)); s.depth = clamp(s.depth + (S.depth || 0) * k); s.tense = clamp(s.tense + (S.tense || 0)); s.lead = clamp(s.lead + (S.lead || 0) * (me ? -1 : 1), -1, 1); }
  else { s.near = clamp(s.near - .16 * a.bold * 1.5); s.heat *= 1 - .5 * a.bold; s.tense = clamp(s.tense + (a.cat === 'sex' ? .1 : .22) * a.bold); }
  s.warm += ((yes ? note.meh ? .1 : 1 : -1) * (a.bold > .08 ? 1 : .5) - s.warm) * .22; if (a.heat) s.warmH += ((yes ? note.meh ? 0 : 1 : -1) - s.warmH) * .35;
  if (yes && a.pose) s.pose = a.pose; else if (s.pose === 'dance' && yes && (a.cat === 'use' || a.cat === 'talk')) s.pose = 'stand'; if (id === 'tobed') for (const x of [p, q]) x.inBed = true; if ((a.skin || a.restart) && yes) { s.skin = true; s.after = false; s.skinAt = s.n; if (a.skin) s.places.push('night'); for (const x of [p, q]) for (const m in MOVES) if (MOVES[m].cat === 'sex') { delete s.cnt[x.id + m]; delete s.cnt[x.id + MOVES[m].like]; } s.x = newRound(s); s.rounds = (s.rounds || 0) + 1; } else if (s.x && (a.cat === 'sex')) { bodies(s, p, q, o, yes, note); s.xn = (s.xn || 0) + 1; }
  if (yes && a.to) { let to = a.to; if (to === 'mine') { to = X.bedPlace(p, q); if (to === 'h:car' && p.money > 60) { to = 'motel'; p.money -= 30; } } s.at = to; s.back = to === 'boathouse'; s.pose = poseAt(to); s.places.push(to); for (const x of [p, q]) x.at = to; note.to = to; if (to === 'boathouse' || to === 'club') { X.tr(p, 'a:' + to).n++; X.tr(q, 'a:' + to).n++; } }
  if (yes && a.stay) s.stay = true;
  const bet = (p.d.spouse && p.d.spouse !== q.id) || (q.d.spouse && q.d.spouse !== p.id);
  if ((heat > .55 && !(s.ev && s.ev.heat >= heat)) || id === 'shout' && yes && !s.evF) { const married = p.d.spouse === q.id, ev = X.event(w, { kind: heat ? 'heat' : 'fight', who: [p.id, q.id], act: id === 'further' ? 'bed' : id, heat, bet: !!bet, first, weight: heat ? .45 + heat * .4 + (bet ? .5 : 0) : .55, dull: married && heat > 0, seen: [p.id, q.id, ...(priv(w, s) ? [] : others.map(x => x.id))], at: s.at }); if (heat) s.ev = ev; else s.evF = ev; }
  const str = a.bold + (gp + gq) * .5 + (first ? .15 : 0) + (yes ? 0 : a.bold * .3); let mem = null, memQ = null;
  if (str > .5 || a.hostile || note.secret || note.about || id === 'come') { const base = { kind: 'move', act: id, yes, first, extra: heat * .5 + (note.secret ? .7 : 0) + (id === 'come' ? .6 : 0), at: s.at }; mem = X.remember(p, { ...base, who: q.id, me: 1, d: d.map(x => x / un * .7), worth, guilt: gp }); memQ = X.remember(q, { ...base, who: p.id, me: 0, d: dq.map(x => x / un * .7), worth: wq, guilt: gq }); }
  if (!s.peak || str > s.peak.str) s.peak = { str, id, yes, by: p.id }; s.prev = s.last; s.last = { id, cat: a.cat, p, yes };
  s.heat *= .97; s.tense *= .96; s.n++;
  return { type: 'move', s, p, q, o, yes, d, dq, pre, preQ, post: X.feltAll(p), postQ: X.feltAll(q), note, others, guilt: gp, guiltQ: gq, first, worth, worthQ: wq, heat, bet, lesson, lessonQ, an, mem, memQ, min: w.min || 0, view: { near: s.near, heat: s.heat, depth: s.depth, tense: s.tense, lead: s.lead, skin: s.skin, after: s.after, pose: s.pose, at: s.at } };
}

export function endScene(w, s, why, by) {
  if (s.over) return null; s.over = true; s.why = why; s.by = by; w.scenes = w.scenes.filter(x => x !== s);
  [s.a, s.b].forEach((p, i) => { const q = other(s, p), T = X.tr(p, 'w:' + q.id); p.scene = null; p.act = null; p.until = w.t + 1; p.inBed = s.pose === 'bed' && why !== 'leave' ? p.inBed : false; T.sat = 1; (T.satS ||= {}).chat = 1; if (s.sex) for (const x of ['bed', 'bedLead', 'bedYield', 'flirt', 'kiss']) T.satS[x] = 1; p.sated.add('w:' + q.id); p.met[q.id] = w.t;
    if (s.n > 2) X.remember(p, { kind: 'scene', who: q.id, n: s.n, act: s.peak?.id, yes: s.peak?.yes, me: s.peak?.by === p.id ? 1 : 0, d: s.sum[i].map(x => Math.max(-1, Math.min(1, x))), worth: s.worth[i], first: s.first, extra: s.n * .02 + (s.sex ? .5 : 0), at: s.at }); });
  if (why === 'sleep') for (const p of [s.a, s.b]) { X.fallAsleep(p, s.at); }
  else if (s.stay && s.after) { s.a.guest = s.b.guest = s.at; }
  else if (why === 'leave' && by && !ownsPlace(by, s.at)) by.at = 'home';
  return { type: 'sceneEnd', s, why, by, others: crowd(w, s) };
}

// one five-minute beat
export function* beat(w, s, me, k) {
  const t = w.t, mine = me && (s.a === me || s.b === me);
  if (k === 0) [s.a, s.b].forEach((p, i) => { const b = X.bestSolo(p, t); s.out[i] = b ? b.v : 0; (s.outO ||= [])[i] = b; });
  if (!s.at.startsWith('h:') && s.at !== 'motel' && !X.openAt(s.at, t) || s.n - (s.xn || 0) > 64 || s.n > 150 || (s.a.need.sleep > .97 && s.b.need.sleep > .97 && s.pose !== 'bed')) { const e = endScene(w, s, s.n - (s.xn || 0) > 64 || s.n > 150 || s.at.startsWith('h:') || s.at === 'motel' ? 'late' : 'closing'); if (mine) yield e; return; }
  // who moves next: whoever has more drive, and not the same person for long
  const drive = p => .5 * X.felt(p, 0) + .25 * X.felt(p, 4) + .3 * (s.a === p ? s.lead : -s.lead) - (s.last?.p === p ? .5 : 0) + .25 * p.tr['w:' + other(s, p).id].pull, da = drive(s.a) - drive(s.b);
  const p = X.rnd(w.seed, t * 7 + s.n, s.a.i * 17 + s.b.i, 'turn') < sig(da * 3.2) ? s.a : s.b, q = other(s, p), list = moves(s, p); if (!list.length) return;
  if (s.skin && s.x) for (const z of [p, q]) { const id = mishap(s, z); if (!id) continue; const y = other(s, z), oo = X.weigh(z, { id, a: MOVES[id], at: s.at, to: y, move: true, key: 'm:' + id, ease: 0 }, t); const e = doMove(w, s, z, oo, { yes: true, r: null, v: .2 }); e.info = {}; if (mine) yield e; return; }
  const c = X.choose(p, t * 7 + s.n, list), { o, info } = yield* X.consult(p, t * 7 + s.n, c, list, p === me, { scene: s, full: () => moves(s, p, true) });
  if (o.a.end === 'leave') { s.last = { id: 'leave', cat: 'end', p, yes: true }; const e = endScene(w, s, 'leave', p); e.info = info; if (mine) yield e; return; }
  let an = { yes: true, r: null, v: .2 }; const from = { ...o, from: p, to: undefined };
  if (!o.a.free) {
    an = X.answer(q, from, t, t * 7 + s.n);
    if (q === me && !o.a.hostile) { const cmd = yield { type: 'answer', p: q, from: p, o, an, t, scene: s }; if (cmd && cmd.yes !== undefined && cmd.yes !== an.yes) { const r = X.persuade(q, an, cmd.yes, o, t * 7 + s.n); if (r.ok) an = { ...an, yes: cmd.yes, forced: true }; else yield { type: 'balkA', p: q, from: p, o, want: cmd.yes, scene: s }; } }
  }
  const e = doMove(w, s, p, o, an); e.info = info; if (mine) yield e; else if (me && e.others.includes(me) && (e.heat > .55 || o.id === 'shout' || o.a.like === 'throw') && s.sawBy !== me) { s.sawBy = me; yield { type: 'saw', me, beat: e }; }
  if (o.a.end === 'sleep' && an.yes) { const z = endScene(w, s, 'sleep', p); if (mine) yield z; }
}
