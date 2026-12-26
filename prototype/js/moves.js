// The second layer. When two people are doing something together, time slows to
// five-minute beats and one of them does one of these. They are options like any
// other: weighed by the same rules, held back by the same beliefs, answered by
// the other person, remembered by both.
//
// a / b   what it does to the one who does it / to the other, when it is welcome
// s       what it does to the moment between them
// ok      whether it is physically and socially possible right now
// v: near (how close their bodies are), heat, depth (how honest it has got),
//    tense, lead (who is steering, + is the one acting), pose, priv, place, h
const talk = v => !v.skin, up = v => !v.skin && v.pose !== 'bed', bed = v => v.pose === 'bed' && !v.skin, skin = v => v.skin;
const pub = v => ['bar', 'club'].includes(v.place), out = v => v.place === 'river', home = v => v.place === 'home' && v.pose !== 'bed';
const night = v => v.h >= 20 || v.h < 5;

export const MOVES = {
  // ---- talk
  small:     { cat: 'talk', bold: .02, a: [.02, .05, -.02, .05, .01, .07], b: [.02, .05, -.02, .05, .01, .07], q: { talk: .8 }, s: { depth: .01 }, ok: v => talk(v) && v.n < 12, max: 3 },
  askabout:  { cat: 'talk', bold: .05, a: [.06, .04, 0, .02, .03, .1], b: [.08, .06, .02, .02, .12, .12], q: { talk: .8, care: .3 }, s: { depth: .06 }, ok: talk, max: 3 },
  opinion:   { cat: 'talk', bold: .1, a: [.06, .04, .04, .02, .1, .06], b: [.05, .03, .02, 0, 0, .05], q: { talk: .7, open: .3 }, s: { depth: .05 }, ok: talk, max: 4 },
  story:     { cat: 'talk', bold: .12, a: [.12, .1, .06, .02, .1, .06], b: [.12, .12, .02, .03, 0, .08], q: { talk: .8, show: .6, play: .3 }, s: { depth: .02 }, ok: talk, max: 2 },
  joke:      { cat: 'talk', bold: .1, a: [.1, .16, .03, .07, .05, .08], b: [.1, .18, 0, .08, .02, .08], q: { play: 1 }, s: { tense: -.12, near: .02 }, ok: talk, max: 3 },
  tease:     { cat: 'talk', bold: .2, a: [.16, .12, .08, .03, .06, .05], b: [.16, .1, .1, .02, .01, .06], q: { play: .8, lust: .15 }, s: { heat: .05, near: .03, tense: .02 }, ok: talk, max: 3 },
  memory:    { cat: 'talk', bold: .08, a: [.04, .1, -.03, .07, .03, .16], b: [.04, .1, -.03, .07, .03, .16], q: { talk: .5, tender: .4 }, s: { depth: .06 }, ok: v => talk(v) && v.known > .4, max: 2 },
  silence:   { cat: 'talk', bold: .05, a: [0, .06, -.12, .16, .02, .12], b: [0, .06, -.12, .16, .02, .12], q: { tender: .3, alone: .3 }, s: { tense: -.08, near: .02 }, ok: v => talk(v) && v.depth > .3 && v.n > 2, max: 3 },
  gossip:    { cat: 'talk', bold: .1, a: [.18, .08, .04, .02, -.02, .09], b: [.18, .05, .06, 0, 0, .07], q: { talk: .5, tattle: 1 }, s: { depth: .03 }, ok: v => talk(v) && v.news, max: 2 },
  complain:  { cat: 'talk', bold: .12, a: [.02, .02, -.04, .13, .02, .1], b: [0, -.03, .03, -.02, .04, .07], q: { talk: .6, open: .4 }, s: { depth: .06 }, ok: v => talk(v) && (v.p.f[3] < -.1 || v.p.f[4] < 0), max: 2 },
  brag:      { cat: 'talk', bold: .16, a: [.12, .04, .05, 0, .16, .02], b: [.03, -.02, .04, -.02, -.05, .02], q: { show: .8, ambition: .5 }, s: { lead: .05 }, ok: talk, max: 1 },
  admire:    { cat: 'talk', bold: .18, a: [.05, .05, .04, 0, .03, .09], b: [.14, .1, .02, .03, .18, .1], q: { open: .4 }, qb: { wanted: .7 }, s: { near: .02, heat: .02, depth: .03 }, ok: talk, max: 2 },
  deep:      { cat: 'talk', bold: .24, a: [.1, .02, .08, .02, .05, .15], b: [.1, .02, .12, .02, .06, .16], q: { open: .7, talk: .4 }, s: { depth: .16 }, ok: v => talk(v) && v.depth > .22 && v.n > 2, max: 2 },
  confess:   { cat: 'talk', bold: .36, a: [.05, .08, .04, .28, .08, .28], b: [.12, .02, .06, .02, .12, .2], q: { open: 1 }, s: { depth: .22, near: .04 }, ok: v => talk(v) && v.depth > .34 && v.secret, max: 2 },
  comeclean: { cat: 'talk', bold: .5, a: [-.05, -.05, .3, .32, .16, .1], b: [-.1, -.35, .5, -.35, -.3, -.3], q: { open: 1, conflict: .3 }, s: { depth: .3, tense: .45 }, ok: v => talk(v) && v.hiding, max: 1, free: true },
  lie:       { cat: 'talk', bold: .2, a: [.06, -.04, .26, -.12, -.12, -.08], b: [0, 0, -.03, .04, .02, .03], q: { betrayal: .5, law: .4, open: -.6 }, s: { depth: -.08 }, ok: v => talk(v) && v.asked && v.hiding, max: 1 },
  askwhere:  { cat: 'talk', bold: .2, a: [.05, -.03, .2, -.05, .05, -.02], b: [0, -.06, .26, -.14, -.06, -.04], q: { claim: 1, conflict: .4 }, s: { tense: .22 }, ok: v => talk(v) && v.suspect, max: 1 },
  heard:     { cat: 'talk', bold: .3, a: [.12, 0, .16, -.02, .04, 0], b: [.02, -.08, .28, -.14, -.16, -.06], q: { conflict: .3, tattle: .6 }, s: { tense: .16, depth: .05 }, ok: v => talk(v) && v.knows, max: 1 },
  comfort:   { cat: 'talk', bold: .2, a: [.02, .06, -.04, .05, .14, .16], b: [0, .1, -.18, .24, .06, .2], q: { care: 1 }, s: { near: .12, tense: -.15 }, ok: v => talk(v) && v.qlow, max: 2 },
  advise:    { cat: 'talk', bold: .16, a: [.04, .02, .02, 0, .14, .05], b: [.02, 0, .03, .03, -.02, .04], q: { lead: .4, care: .5 }, s: { lead: .08 }, ok: talk, max: 1 },
  dare:      { cat: 'talk', bold: .3, a: [.22, .1, .2, 0, .06, .04], b: [.24, .1, .28, -.02, .08, .05], q: { risk: .9, play: .6, lead: .3 }, s: { heat: .06, near: .04 }, ok: v => talk(v) && night(v), max: 1 },
  needle:    { cat: 'fight', bold: .2, hostile: true, a: [.1, .02, .14, -.02, .08, -.05], b: [-.02, -.12, .22, -.12, -.2, -.1], q: { spite: 1, conflict: .3 }, s: { tense: .22 }, ok: v => talk(v) && (v.hurt > .05 || v.tense > .25), max: 2 },
  sorry:     { cat: 'talk', bold: .3, a: [0, .04, .05, .16, .16, .12], b: [0, .06, -.08, .1, .12, .14], q: { open: .6, yield: .3 }, s: { tense: -.35, depth: .08 }, ok: v => talk(v) && (v.qhurt > .06 || v.tense > .35), max: 2 },
  love:      { cat: 'talk', bold: .75, heat: .3, a: [.2, .16, .2, .1, .1, .34], b: [.25, .2, .14, .1, .2, .36], q: { tender: 1, open: 1 }, s: { depth: .25, near: .08 }, ok: v => talk(v) && v.depth > .55 && v.pull > .3 && v.known > .5, max: 1 },

  // ---- bodies
  look:      { cat: 'touch', bold: .22, heat: .3, a: [.14, .05, .11, 0, .02, .05], b: [.2, .08, .12, 0, .1, .05], q: { lust: .35, wanted: .3 }, s: { heat: .1, near: .03 }, ok: talk, max: 2, stoke: .03 },
  leanin:    { cat: 'touch', bold: .25, heat: .3, a: [.14, .08, .1, .03, .02, .12], b: [.13, .08, .1, .02, .04, .12], q: { lust: .3, tender: .3 }, s: { near: .2, heat: .06 }, ok: v => talk(v) && v.near < .75, max: 2, stoke: .03 },
  arm:       { cat: 'touch', bold: .28, heat: .32, a: [.12, .1, .08, .04, .02, .13], b: [.16, .12, .1, .04, .05, .15], q: { lust: .35, tender: .4 }, s: { near: .16, heat: .09 }, ok: v => talk(v) && v.near > .2, max: 2, stoke: .04 },
  shoulder:  { cat: 'touch', bold: .3, heat: .15, a: [0, .15, -.12, .2, 0, .24], b: [.02, .13, -.06, .12, .08, .22], q: { tender: 1, yield: .2 }, s: { near: .2, tense: -.1 }, ok: v => talk(v) && v.near > .3 && ['sit', 'bed'].includes(v.pose), max: 2 },
  hand:      { cat: 'touch', bold: .4, heat: .35, a: [.16, .14, .1, .08, .04, .24], b: [.16, .14, .1, .08, .08, .24], q: { tender: .8, lust: .2 }, s: { near: .15, heat: .07 }, ok: v => talk(v) && v.near > .3, max: 2 },
  whisper:   { cat: 'touch', bold: .42, heat: .4, a: [.24, .1, .2, 0, .06, .1], b: [.28, .12, .2, .02, .08, .1], q: { lust: .55, taboo: .2, wanted: .2 }, s: { near: .12, heat: .16 }, ok: v => talk(v) && v.near > .4, max: 1, stoke: .06 },
  kiss:      { cat: 'touch', bold: .72, heat: .8, a: [.36, .26, .26, .05, .06, .26], b: [.36, .26, .26, .05, .1, .26], q: { lust: .8 }, s: { near: .25, heat: .25 }, ok: v => talk(v) && v.near > .45 && v.heat > .22, max: 2, stoke: .12 },
  wall:      { cat: 'touch', bold: .7, heat: .85, a: [.42, .26, .34, 0, .1, .18], b: [.42, .26, .34, .05, .06, .2], q: { lust: 1, lead: .4, risk: .3 }, qb: { lust: 1, yield: .4, risk: .3 }, s: { near: .3, heat: .25, lead: .15 }, ok: v => up(v) && v.did('kiss') && v.heat > .5, max: 1, stoke: .15 },
  hugs:      { cat: 'touch', bold: .3, heat: .1, a: [.02, .15, -.13, .2, .04, .28], b: [.02, .15, -.13, .2, .04, .28], q: { tender: 1 }, s: { near: .2, tense: -.15 }, ok: v => talk(v) && (v.depth > .4 || v.known > .5), max: 1 },
  askdance:  { cat: 'dance', bold: .18, a: [.3, .34, .16, .1, .06, .16], b: [.3, .34, .16, .1, .1, .16], q: { crowd: .7, body: .5, play: .4 }, s: { near: .25, heat: .08 }, pose: 'dance', ok: v => up(v) && v.pose !== 'dance' && (v.place === 'club' || v.place === 'bar' && night(v)), max: 2 },
  grind:     { cat: 'dance', bold: .5, heat: .6, a: [.34, .28, .26, .06, .05, .14], b: [.34, .28, .26, .06, .08, .14], q: { lust: .7, crowd: .5, body: .6 }, s: { near: .25, heat: .2 }, ok: v => v.pose === 'dance' && v.near > .3, max: 2, stoke: .1 },
  dancing:   { cat: 'dance', bold: .05, a: [.24, .32, .14, .12, .06, .14], b: [.24, .32, .14, .12, .06, .14], q: { crowd: .8, body: .6, night: .5 }, s: { near: .04, heat: .03 }, ok: v => v.pose === 'dance', max: 5 },
  away:      { cat: 'touch', bold: .05, free: true, a: [-.02, 0, -.08, .1, .02, -.08], b: [-.08, -.06, .06, -.04, -.08, -.12], q: { alone: .5 }, s: { near: -.35, heat: -.2 }, ok: v => talk(v) && v.near > .5, max: 1 },

  // ---- who decides
  order:     { cat: 'power', bold: .26, a: [.1, .03, .08, 0, .1, .02], b: [.03, .05, -.04, .11, -.02, .06], q: { lead: 1 }, qb: { yield: 1 }, s: { lead: .2 }, ok: up, max: 2 },
  youpick:   { cat: 'power', bold: .12, a: [.02, .05, -.04, .12, -.02, .07], b: [.13, .05, .06, 0, .13, .05], q: { yield: 1 }, qb: { lead: 1 }, s: { lead: -.2 }, ok: talk, max: 2 },
  asknice:   { cat: 'power', bold: .42, heat: .4, a: [.14, .05, .12, .02, .08, .04], b: [.12, .05, .14, .05, -.04, .06], q: { lead: 1.2, lust: .4, play: .3 }, qb: { yield: 1.2, lust: .4, play: .3 }, s: { lead: .3, heat: .16 }, ok: v => talk(v) && v.heat > .28, max: 1, stoke: .06 },
  notyet:    { cat: 'power', bold: .4, heat: .45, a: [.15, .04, .12, .02, .08, .01], b: [.2, 0, .18, .02, -.04, .02], q: { lead: 1, lust: .4 }, qb: { yield: 1, lust: .5 }, s: { lead: .25, heat: .18 }, ok: v => v.heat > .4, max: 1, stoke: .1 },
  kneel:     { cat: 'power', bold: .55, heat: .5, a: [.14, .08, .14, .1, -.02, .1], b: [.16, .08, .16, 0, .1, .06], q: { yield: 1.3, lust: .5, taboo: .3 }, qb: { lead: 1.3, lust: .5, taboo: .3 }, s: { lead: -.35, heat: .18 }, ok: v => v.priv && v.heat > .35 && v.pose !== 'bed', max: 1, stoke: .06 },
  praise:    { cat: 'power', bold: .25, heat: .3, a: [.06, .06, .01, .02, .08, .08], b: [.14, .12, .03, .08, .16, .1], q: { lead: .8, tender: .3 }, qb: { yield: .8, wanted: .6 }, s: { lead: .1, heat: .08 }, ok: v => v.lead > .2 && v.heat > .25, max: 2 },
  rules:     { cat: 'power', bold: .5, heat: .4, a: [.12, .04, .1, .06, .1, .12], b: [.12, .04, .12, .08, .04, .12], q: { lead: 1, open: .6, taboo: .5 }, qb: { yield: 1, open: .6, taboo: .5 }, s: { lead: .3, depth: .15, heat: .12 }, ok: v => v.priv && v.heat > .45 && (v.did('asknice') || v.did('kneel') || v.lead > .3), max: 1 },
  handover:  { cat: 'power', bold: .5, heat: .45, a: [.12, .1, .1, .1, 0, .14], b: [.16, .06, .12, -.02, .1, .1], q: { yield: 1.4, open: .5, taboo: .4 }, qb: { lead: 1.4, open: .4, taboo: .4 }, s: { lead: -.45, heat: .15, depth: .1 }, ok: v => v.priv && v.heat > .4, max: 1 },

  // ---- what goes in
  round:     { cat: 'use', bold: .06, a: [.18, .14, -.1, .2, -.02, .06], b: [.18, .14, -.1, .2, -.01, .06], key: 'a:drink', q: { indulge: .6 }, s: { near: .02, tense: -.05 }, ok: v => up(v) && (pub(v) || v.place === 'motel' || v.h >= 17 && v.priv), max: 5, drink: true, cost: 6 },
  water:     { cat: 'use', bold: .05, a: [0, .02, 0, 0, .08, .05], b: [0, .05, -.03, .06, .02, .1], q: { care: 1 }, s: {}, ok: v => talk(v) && v.q.drunk > .35, max: 1 },
  smoke:     { cat: 'use', bold: .12, a: [.09, .05, .04, .08, -.03, .07], b: [.09, .05, .04, .08, -.03, .07], key: 'a:smoke', q: { indulge: .4 }, s: { near: .08, depth: .06 }, ok: v => up(v) && (pub(v) || out(v)), max: 1 },
  joint:     { cat: 'use', bold: .16, a: [.1, .22, -.14, .24, -.01, .1], b: [.1, .22, -.14, .24, -.01, .1], key: 'a:weed', q: { indulge: .6, law: .4 }, s: { near: .05, depth: .1, tense: -.1 }, ok: v => up(v) && night(v) && (out(v) || v.priv || v.place === 'club'), max: 1, cost: 4 },
  pill:      { cat: 'use', bold: .24, a: [.48, .4, .38, 0, .14, .42], b: [.48, .4, .38, 0, .14, .42], key: 'a:pill', q: { highs: 1, law: .7, risk: .6, night: .5 }, s: { near: .15, heat: .1, depth: .15 }, ok: v => v.place === 'club', max: 1, cost: 12, crash: .8 },
  toilet:    { cat: 'use', bold: .42, a: [.55, .15, .5, -.12, .28, .06], b: [.55, .15, .5, -.12, .28, .06], key: 'a:line', q: { highs: 1, law: .8, risk: .6 }, s: { heat: .06, near: .06 }, ok: v => pub(v) && v.h >= 21, max: 1, cost: 18, crash: .6 },

  // ---- going somewhere, doing something
  cookwith:  { cat: 'do', bold: .08, a: [.05, .14, -.04, .08, .08, .14], b: [.05, .14, -.04, .08, .06, .14], need: { food: -.8 }, q: { care: .5, tender: .3 }, s: { near: .08 }, ok: v => home(v) && v.h > 16 && v.h < 23 && v.p.need.food > .3, max: 1 },
  film:      { cat: 'do', bold: .08, a: [.06, .1, -.1, .14, -.01, .14], b: [.06, .1, -.1, .14, -.01, .14], q: { idle: .6, tender: .4 }, s: { near: .12 }, ok: v => home(v) && v.h >= 18, max: 2 },
  playfor:   { cat: 'do', bold: .35, a: [.18, .14, .2, .02, .2, .12], b: [.14, .18, .02, .1, 0, .16], q: { make: 1, show: .7, open: .4 }, s: { depth: .14, near: .04 }, ok: v => up(v) && (v.place === 'home' || v.place === 'studio') && v.maker, max: 1 },
  stones:    { cat: 'do', bold: .05, a: [.05, .09, -.02, .07, .02, .07], b: [.05, .09, -.02, .07, .02, .07], q: { nature: .7, play: .6 }, s: {}, ok: v => out(v), max: 1 },
  jumpin:    { cat: 'do', bold: .4, a: [.34, .3, .5, 0, .14, .14], b: [.34, .3, .5, 0, .14, .16], key: 'a:swim', q: { nature: .7, risk: 1, body: .5, night: .4 }, s: { near: .2, heat: .14 }, ok: v => out(v) && night(v), max: 1 },
  breakin:   { cat: 'do', bold: .3, a: [.42, .16, .55, -.05, .1, .14], b: [.42, .16, .55, -.05, .08, .16], q: { law: 1, risk: 1, night: .6 }, s: { near: .15, heat: .12, depth: .08 }, ok: v => up(v) && (v.h >= 20.5 || v.h < 4) && out(v), max: 1, crime: .14 },
  goriver:   { cat: 'go', bold: .28, a: [.12, .1, .02, .12, .02, .1], b: [.12, .1, .02, .12, .04, .1], q: { nature: .7, night: .3 }, s: { near: .08, depth: .06 }, to: 'river', ok: v => up(v) && pub(v) && v.n > 4 && v.h < 23.5 && v.h > 16, max: 1 },
  goclub:    { cat: 'go', bold: .26, a: [.26, .14, .18, .02, .02, .08], b: [.26, .14, .18, .02, .04, .08], q: { crowd: .8, night: 1, risk: .2 }, s: { heat: .05 }, to: 'club', ok: v => up(v) && v.club && v.place !== 'club' && v.n > 2, max: 1 },
  gomine:    { cat: 'go', bold: .6, heat: .45, a: [.26, .14, .18, .04, .04, .14], b: [.28, .14, .18, .04, .1, .14], q: { lust: .5, open: .3 }, s: { near: .12, heat: .1 }, hope: { desire: -.35 }, to: 'mine', ok: v => up(v) && !v.priv && (v.h >= 18.5 || v.h < 5), max: 1 },
  gonight:   { cat: 'go', bold: .36, heat: .5, a: [.3, .1, .32, 0, .02, .08], b: [.3, .1, .32, 0, .02, .08], q: { taboo: 1, lust: .5, night: .6 }, s: { heat: .15 }, to: 'boathouse', ok: v => up(v) && v.boat && v.place !== 'boathouse' && v.heat > .15, max: 1 },

  // ---- rows
  accuse:    { cat: 'fight', bold: .2, hostile: true, a: [.1, -.04, .3, -.04, .12, -.08], b: [0, -.14, .32, -.18, -.16, -.12], q: { conflict: 1 }, s: { tense: .3, near: -.1 }, ok: v => talk(v) && (v.hurt > .12 || v.tense > .4), max: 2 },
  shout:     { cat: 'fight', bold: .3, hostile: true, a: [.16, -.04, .4, .06, .02, -.12], b: [.04, -.18, .45, -.24, -.18, -.18], q: { conflict: 1.2, spite: .3 }, s: { tense: .35, near: -.2, heat: -.1 }, ok: v => talk(v) && v.tense > .5, max: 2 },
  throw:     { cat: 'fight', bold: .5, hostile: true, a: [.2, 0, .5, .12, -.16, -.1], b: [.05, -.2, .6, -.3, -.12, -.2], q: { conflict: 1, risk: .5, law: .4 }, s: { tense: .3, near: -.25 }, ok: v => talk(v) && v.tense > .75, max: 1 },
  cry:       { cat: 'fight', bold: .2, a: [-.02, .05, -.1, .24, -.06, .12], b: [0, -.05, .1, -.02, .05, .16], q: { open: .8, yield: .2 }, s: { tense: -.25, depth: .14 }, ok: v => talk(v) && (v.tense > .45 || v.depth > .6) && (v.p.f[4] < .08 || v.p.f[1] < -.1), max: 1, free: true },
  makeup:    { cat: 'fight', bold: .5, heat: .7, a: [.36, .28, .24, .14, .06, .3], b: [.36, .28, .24, .14, .08, .3], q: { lust: .8, tender: .5 }, s: { tense: -.5, heat: .4, near: .4 }, ok: v => talk(v) && v.tense > .4 && v.known > .5, max: 1, stoke: .12 },

  // ---- in bed, awake
  dark:      { cat: 'bed', bold: .1, a: [.02, .06, -.08, .14, .03, .18], b: [.02, .06, -.08, .14, .03, .18], q: { open: .6, tender: .5, talk: .3 }, s: { depth: .12 }, ok: bed, max: 3 },
  feet:      { cat: 'bed', bold: .06, a: [.03, .14, 0, .06, 0, .12], b: [.03, .08, .08, .02, .01, .1], q: { play: .6, tender: .4 }, s: { near: .12 }, ok: v => bed(v) && !v.after, max: 1 },
  spoon:     { cat: 'bed', bold: .24, heat: .12, a: [0, .16, -.16, .24, .02, .3], b: [0, .16, -.16, .24, .03, .3], q: { tender: 1 }, s: { near: .3, tense: -.12 }, ok: bed, max: 2 },
  reach:     { cat: 'bed', bold: .45, heat: .6, a: [.28, .18, .16, .04, .04, .2], b: [.28, .18, .16, .04, .1, .2], q: { lust: .8, tender: .4 }, s: { near: .3, heat: .3 }, ok: v => bed(v) && !v.after, max: 1, stoke: .08 },
  turnaway:  { cat: 'bed', bold: .05, free: true, a: [0, -.02, -.1, .08, 0, -.1], b: [-.06, -.1, .08, -.1, -.1, -.2], q: { alone: .6 }, s: { near: -.4, heat: -.25 }, ok: v => bed(v), max: 1 },
  wrong:     { cat: 'bed', bold: .2, a: [0, .02, .04, 0, .08, .12], b: [0, .04, .04, .12, .04, .16], q: { care: .7, open: .5 }, s: { depth: .14 }, ok: v => bed(v) && (v.qlow || v.tense > .2), max: 1 },
  pretend:   { cat: 'bed', bold: .05, free: true, a: [0, -.04, .04, .06, -.05, -.08], b: [-.05, -.05, .02, -.04, -.04, -.1], q: { alone: .4, open: -.6 }, s: { near: -.2, heat: -.2 }, ok: v => bed(v) && !v.after && v.n > 0, max: 1 },
  glow:      { cat: 'bed', bold: .02, free: true, a: [.13, .01, .05, 0, -.06, -.06], b: [-.03, -.04, .03, -.02, -.03, -.09], key: 'a:scroll', q: { idle: .8 }, s: { near: -.08 }, ok: v => bed(v), max: 2 },
  // ---- further. Everything here needs a yes, and a no ends it.
  further:   { cat: 'bed', bold: .85, heat: 1, a: [.38, .34, .2, .08, .06, .26], b: [.38, .34, .2, .08, .1, .26], q: { lust: 1, tender: .3 }, s: { heat: .3, near: .3 }, ok: v => bed(v) && v.priv && !v.after && v.heat > .5 && v.near > .5 && v.sober, max: 1, skin: true, hope: { desire: -.8 } },
  slowly:    { cat: 'skin', bold: .15, heat: .7, a: [.2, .26, .02, .14, .06, .26], b: [.2, .28, .02, .14, .08, .26], q: { tender: 1, lust: .6 }, s: { heat: .06, depth: .08 }, ok: skin, max: 2 },
  tellme:    { cat: 'skin', bold: .3, heat: .7, a: [.24, .16, .1, .04, .08, .18], b: [.26, .18, .14, .08, .12, .18], q: { open: .8, lust: .7 }, s: { depth: .14, heat: .1 }, ok: skin, max: 1 },
  lead:      { cat: 'skin', bold: .4, heat: .9, a: [.36, .26, .2, .06, .2, .16], b: [.32, .28, .18, .2, .02, .2], q: { lust: 1, lead: 1.4, taboo: .4 }, qb: { lust: 1, yield: 1.4, taboo: .4 }, s: { lead: .4, heat: .12 }, ok: skin, max: 2 },
  yield:     { cat: 'skin', bold: .4, heat: .9, a: [.32, .28, .16, .22, .02, .22], b: [.36, .26, .2, .06, .2, .18], q: { lust: 1, yield: 1.4, taboo: .4 }, qb: { lust: 1, lead: 1.4, taboo: .4 }, s: { lead: -.4, heat: .12 }, ok: skin, max: 2 },
  wrists:    { cat: 'skin', bold: .55, heat: .9, a: [.38, .24, .26, .04, .2, .16], b: [.38, .28, .26, .24, 0, .2], q: { lead: 1.5, taboo: .9, lust: .8 }, qb: { yield: 1.5, taboo: .9, lust: .8, pain: .3 }, s: { lead: .4, heat: .14 }, ok: v => skin(v) && v.lead > .25, max: 1 },
  laughs:    { cat: 'skin', bold: .05, heat: .5, a: [.08, .26, -.06, .16, .06, .24], b: [.08, .26, -.06, .16, .06, .24], q: { play: 1, tender: .5 }, s: { tense: -.2 }, ok: skin, max: 1 },
  stop:      { cat: 'skin', bold: .1, free: true, a: [-.1, -.02, -.1, .16, .1, 0], b: [-.12, -.08, .06, -.02, -.04, .04], q: { open: .5, alone: .3 }, s: { heat: -.6, near: -.1 }, ok: skin, max: 1 },
  finish:    { cat: 'skin', bold: .1, heat: 1, a: [.34, .5, -.05, .3, .06, .34], b: [.34, .5, -.05, .3, .06, .34], need: { desire: -.95, sleep: .05 }, q: { lust: 1, tender: .4 }, s: { heat: -.7 }, ok: v => skin(v) && v.n - v.skinAt > 2, max: 1, calm: true },
  // ---- after
  stayin:    { cat: 'after', bold: .08, heat: .1, a: [.04, .16, -.2, .22, .06, .26], b: [0, .16, -.16, .22, .05, .32], q: { tender: 1 }, s: { near: .2, depth: .08 }, ok: v => v.after, max: 2 },
  askstay:   { cat: 'after', bold: .28, a: [.08, .04, .16, 0, 0, .18], b: [.08, .1, .04, .04, .16, .2], q: { open: .6, tender: .6 }, s: { depth: .1 }, ok: v => v.after && v.guest !== null, max: 1, stay: true },
  dress:     { cat: 'after', bold: .05, free: true, a: [-.02, -.04, .06, .04, -.02, -.12], b: [-.08, -.12, .06, -.08, -.14, -.22], q: { casual: .6, alone: .5 }, s: { near: -.5 }, ok: v => v.after && v.guest !== null, max: 1 },
  wasthat:   { cat: 'after', bold: .2, a: [.05, .02, .16, .02, 0, .12], b: [.05, .02, .16, .02, .06, .12], q: { open: 1 }, s: { depth: .16 }, ok: v => v.after && v.known < .7 && v.guest !== null, max: 1 },
  // ---- the end of the evening
  sleepnow:  { cat: 'end', bold: .08, a: [0, .08, -.2, .2, .02, .16], b: [0, .08, -.2, .2, .02, .16], need: { sleep: -.8 }, q: { tender: .3 }, s: {}, ok: v => bed(v) && (v.h >= 21 || v.h < 5), max: 2, end: 'sleep' },
  tobed:     { cat: 'end', bold: .35, a: [.06, .1, -.1, .14, .01, .16], b: [.06, .1, -.1, .14, .01, .16], q: { tender: .6, lust: .3 }, s: { near: .2, heat: .06 }, pose: 'bed', ok: v => up(v) && v.priv && v.bedok && (v.h >= 20.5 || v.h < 5), max: 1 },
  leave:     { cat: 'end', bold: 0, free: true, a: [0, 0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0, 0], q: {}, s: {}, ok: v => !v.skin, max: 1, end: 'leave' },
};
for (const id in MOVES) MOVES[id].id = id;
