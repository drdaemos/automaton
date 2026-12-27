// Sex, as small moves like any other. Two adults, a couple of minutes per move.
// Nothing here fixes an order. The order comes from what a move needs (clothes off,
// a condom settled, both far enough along) and from how turned on each of them is.
//
// ar   what it adds to the arousal of the one who does it / of the other
// win  how far along the two of them usually are when it makes sense (0..1)
// grp  where it sits in the list of moves
// v.ar / v.qar arousal, v.cl / v.qcl clothes left (2, 1, 0), v.joined having sex,
// v.prot condom: undefined = not settled, v.pm a condom is relevant for this pair
const on = v => v.skin, bare = v => on(v) && v.cl === 0 && v.qcl === 0, half = v => on(v) && v.qcl < 2, j = v => on(v) && v.joined, un = v => on(v) && !v.joined;
const act = (grp, bold, ar, win, ok, x = {}) => ({ cat: 'sex', key: 'a:sex', grp, bold, ar, win, ok, heat: .85, max: 3, a: [.2, .2, .08, .08, .05, .16], b: [.2, .22, .08, .08, .06, .16], q: { lust: .9 }, s: { heat: .05, near: .05 }, ...x });
const LEAD = { q: { lust: .9, lead: .8, taboo: .3 }, qb: { lust: .9, yield: .8, taboo: .3 } }, YIELD = { q: { lust: .9, yield: .8, taboo: .3 }, qb: { lust: .9, lead: .8, taboo: .3 } };
const TENDER = { q: { lust: .7, tender: .9 } }, CARE = { heat: .5, q: { care: .8, open: .4 }, a: [.02, .05, -.04, .06, .1, .12], b: [.04, .08, -.12, .14, .08, .16] }, TALK = { heat: .7, q: { open: .8, lust: .6 }, a: [.14, .1, .1, .04, .08, .14], b: [.18, .12, .1, .05, .1, .14] };
const AFTER = (bold, a, b, q, x = {}) => ({ cat: 'after', grp: 'after', bold, a, b, q, s: { near: .05, depth: .04 }, max: 1, ok: v => v.after && v.sexed, ...x });

export const INTIMATE = {
  // ---- clothes
  undo:     act('clothes', .16, [.06, .08], [.05, .6], v => on(v) && v.qcl === 2, { max: 1 }),
  strip:    act('clothes', .22, [.08, .09], [.2, .8], v => on(v) && v.qcl === 1, { max: 1 }),
  offown:   act('clothes', .14, [.05, .08], [.1, .8], v => on(v) && v.cl > 0, { free: true, max: 2, q: { lust: .7, wanted: .5 } }),
  // ---- warming up
  kissdeep: act('warm', .1, [.08, .08], [0, .75], on, { ...TENDER, max: 4 }),
  neck:     act('warm', .12, [.05, .1], [0, .6], on, { max: 2 }),
  over:     act('warm', .16, [.06, .11], [0, .4], v => on(v) && v.qcl > 0, { max: 2 }),
  skinon:   act('warm', .14, [.07, .11], [.1, .6], half, { ...TENDER }),
  chest:    act('warm', .16, [.06, .12], [.15, .7], half, { max: 2 }),
  thighs:   act('warm', .18, [.05, .13], [.2, .65], v => half(v) && un(v), { max: 2 }),
  lower:    act('warm', .22, [.07, .13], [.25, .7], v => un(v) && v.qcl === 0, { max: 1 }),
  backrub:  act('warm', .1, [.03, .07], [0, .35], v => un(v) && v.qcl < 2, { ...TENDER, max: 1, b: [.08, .2, -.14, .2, .04, .18] }),
  rubon:    act('warm', .2, [.12, .12], [.2, .75], un, { max: 2 }),
  bite:     act('warm', .28, [.08, .1], [.3, .95], on, { max: 2, q: { lust: .8, risk: .2, play: .3 }, qb: { lust: .8, pain: .5 } }),
  hair:     act('warm', .32, [.09, .11], [.35, .95], on, { max: 1, ...LEAD }),
  // ---- hands and mouths
  handon:   act('hands', .24, [.06, .19], [.25, .9], v => un(v) && v.qcl < 2, { max: 3 }),
  fingers:  act('hands', .3, [.07, .2], [.4, .9], v => un(v) && v.qcl === 0 && v.qar > .4, { max: 2 }),
  guide:    act('hands', .28, [.18, .07], [.25, .9], v => un(v) && v.cl < 2, { max: 2, q: { lust: .9, open: .5 } }),
  oral:     act('hands', .32, [.07, .23], [.3, .92], v => un(v) && v.qcl === 0, { max: 2, a: [.18, .14, .08, .04, .08, .16], b: [.3, .32, .12, .06, .1, .16] }),
  askoral:  act('hands', .4, [.22, .06], [.35, .92], v => un(v) && v.cl === 0, { max: 1, q: { lust: .9, open: .5, wanted: .3 } }),
  bothoral: act('hands', .42, [.17, .17], [.45, .9], v => un(v) && bare(v), { max: 1 }),
  selfshow: act('hands', .42, [.17, .13], [.35, .9], v => un(v) && v.cl < 2, { max: 1, q: { lust: .9, show: .8, taboo: .3 } }),
  askshow:  act('hands', .42, [.11, .17], [.35, .9], v => un(v) && v.qcl < 2, { max: 1 }),
  toy:      act('hands', .4, [.1, .22], [.4, .92], v => un(v) && v.qcl === 0 && (v.place === 'home' || v.place === 'boathouse'), { max: 2, q: { lust: .9, taboo: .4, play: .4 } }),
  // ---- talking during
  tellme:   act('talk', .22, [.07, .09], [.05, .8], on, { ...TALK, max: 1, s: { depth: .12, heat: .06 } }),
  saygood:  act('talk', .12, [.04, .1], [.25, 1], on, { ...TALK, max: 3, bold: .1 }),
  saywant:  act('talk', .34, [.09, .11], [.2, .85], on, { ...TALK, max: 2, q: { open: .4, lust: .8 } }),
  checkin:  act('talk', .08, [0, .04], [.1, .9], on, { ...CARE, max: 2, s: { tense: -.15, depth: .05 } }),
  redirect: act('talk', .16, [.09, 0], [.1, .9], on, { ...CARE, max: 2, q: { open: .8, lust: .4 }, s: { depth: .05 } }),
  eyes:     act('talk', .2, [.05, .05], [.3, 1], on, { ...TENDER, max: 2, s: { depth: .08, near: .08 } }),
  laughs:   act('talk', .04, [-.03, -.03], [0, .9], on, { heat: .4, max: 1, a: [.08, .26, -.06, .16, .06, .24], b: [.08, .26, -.06, .16, .06, .24], q: { play: 1, tender: .5 }, s: { tense: -.25 } }),
  // ---- who decides
  lead:     act('control', .34, [.11, .11], [.2, .95], on, { ...LEAD, max: 2, a: [.3, .22, .16, .06, .2, .14], b: [.28, .24, .14, .2, .02, .18], s: { lead: .35, heat: .08 } }),
  yield:    act('control', .34, [.11, .11], [.2, .95], on, { ...YIELD, max: 2, a: [.28, .24, .12, .22, .02, .2], b: [.3, .22, .16, .06, .2, .16], s: { lead: -.35, heat: .08 } }),
  beg:      act('control', .38, [.1, .12], [.4, .95], on, { ...LEAD, max: 1, s: { lead: .2, heat: .1 } }),
  edge:     act('control', .4, [.05, -.16], [.6, 1], v => on(v) && v.qar > .65 && !v.qcame, { ...LEAD, max: 2, b: [.34, .1, .24, .06, 0, .14], s: { lead: .25, heat: .12 } }),
  wrists:   act('control', .45, [.12, .12], [.3, .95], v => on(v) && v.lead > .15, { ...LEAD, max: 1, qb: { yield: 1.5, taboo: .8, lust: .8, pain: .2 }, s: { lead: .3, heat: .1 } }),
  tie:      act('control', .55, [.12, .14], [.25, .85], v => un(v) && v.agreed && v.lead > .2 && !v.qtied, { ...LEAD, max: 1, qb: { yield: 1.1, taboo: .8, lust: .7 }, s: { lead: .35, heat: .12 } }),
  untie:    act('control', .02, [0, 0], [0, 1], v => (on(v) || v.after) && v.qtied, { ...CARE, max: 1, free: true, heat: 0, s: { tense: -.1 } }),
  blind:    act('control', .45, [.08, .15], [.25, .85], v => un(v) && v.agreed && v.lead > .1, { ...LEAD, max: 1 }),
  spank:    act('control', .5, [.11, .12], [.45, .95], v => on(v) && v.qcl < 2 && v.qar > .4 && (v.agreed || v.known > .5), { ...LEAD, max: 2, qb: { yield: .9, pain: 1, lust: .8, taboo: .5 } }),
  // ---- practical things
  condom:   act('practical', .08, [-.02, -.02], [.35, .9], v => un(v) && v.pm && v.prot === undefined && v.cl < 2 && v.qcl < 2 && v.ar > .4 && v.qar > .4 && !v.came && !v.qcame, { ...CARE, max: 1, heat: .6 }),
  nocondom: act('practical', .5, [.05, .02], [.5, .95], v => un(v) && v.pm && v.prot === undefined && bare(v), { max: 1, a: [.24, .1, .16, -.02, -.06, .08], b: [.2, .1, .22, -.08, -.08, .06], q: { risk: 1, lust: .7 } }),
  lube:     act('practical', .1, [.02, .04], [.35, .9], v => on(v) && !v.lube && v.qcl === 0 && v.place !== 'car', { ...CARE, max: 1, heat: .6 }),
  breather: act('practical', .06, [-.08, -.08], [.45, 1], v => on(v) && v.sn > 6, { ...CARE, max: 1, s: { tense: -.1 } }),
  water2:   act('practical', .03, [-.05, -.03], [.1, 1], v => un(v) && v.sn > 9, { ...CARE, max: 1, heat: 0, free: true }),
  // ---- having sex
  join:     act('sex', .42, [.17, .17], [.5, 1], v => un(v) && v.pm && bare(v) && v.prot !== undefined && v.ar > .33 && v.qar > .33 && !v.came && !v.qcame, { max: 2, a: [.36, .32, .2, .06, .1, .26], b: [.36, .32, .2, .06, .1, .26], s: { heat: .15, near: .3 } }),
  press:    act('sex', .34, [.18, .18], [.45, 1], v => un(v) && !v.pm && bare(v) && v.ar > .35 && v.qar > .35 && !v.came && !v.qcame, { max: 2, a: [.34, .32, .18, .06, .1, .28], b: [.34, .32, .18, .06, .1, .28], s: { heat: .15, near: .3 } }),
  anal:     act('sex', .7, [.17, .13], [.6, 1], v => un(v) && v.pm && bare(v) && v.prot !== undefined && v.lube && v.qar > .55 && !v.came && !v.qcame, { max: 1, q: { lust: 1, taboo: .9, risk: .3 }, s: { heat: .12, near: .2 } }),
  move:     act('sex', .06, [.13, .13], [.5, 1], j, { max: 4, free: true, a: [.24, .28, .12, .06, .06, .18], b: [.24, .28, .12, .06, .06, .18] }),
  slower:   act('sex', .1, [.06, .09], [.55, 1], j, { ...TENDER, max: 2, s: { depth: .05 } }),
  harder:   act('sex', .24, [.17, .15], [.55, 1], j, { max: 2, q: { lust: 1, risk: .3 } }),
  ontop:    act('sex', .22, [.15, .12], [.5, 1], v => j(v) && v.pos !== 'top', { max: 1, q: { lust: .9, lead: .7 }, pos: 'top' }),
  under:    act('sex', .2, [.12, .15], [.5, 1], v => j(v) && v.pos !== 'under', { max: 1, q: { lust: .9, yield: .6 }, pos: 'under' }),
  behind:   act('sex', .32, [.16, .14], [.55, 1], v => j(v) && v.pos !== 'behind', { max: 1, q: { lust: 1, lead: .5, taboo: .2 }, pos: 'behind' }),
  sideways: act('sex', .14, [.09, .1], [.5, .95], v => j(v) && v.pos !== 'side' && v.place !== 'car', { ...TENDER, max: 1, pos: 'side' }),
  still:    act('sex', .14, [-.04, -.04], [.6, 1], j, { ...TENDER, max: 1, s: { depth: .1, near: .1 } }),
  handtoo:  act('sex', .16, [.04, .19], [.55, 1], j, { max: 2, q: { lust: .8, care: .5 } }),
  goback:   act('sex', .14, [-.02, .06], [.4, 1], j, { max: 1, q: { lust: .7, open: .3 } }),
  // ---- getting there, or not
  close:    act('climax', .1, [.06, .1], [.6, 1], v => on(v) && v.ar > .78 && !v.came, { max: 1, free: true, q: { lust: .9, open: .5 } }),
  holdback: act('climax', .05, [-.2, 0], [.6, 1], v => on(v) && v.ar > .8 && v.qar < v.ar && !v.came && !v.qcame, { max: 2, free: true, heat: .5, q: { care: .6, lust: .3 } }),
  come:     act('climax', .05, [0, .1], [.6, 1], v => on(v) && v.ar > .92 && !v.came, { max: 1, free: true, heat: 1, big: 2, a: [.34, .55, -.05, .32, .06, .34], b: [.24, .16, .02, .06, .18, .22], need: { sleep: .04 } }),
  helpq:    act('climax', .14, [.02, .22], [0, 1], v => un(v) && v.came && !v.qcame, { max: 3, q: { lust: .7, care: .8 }, a: [.1, .1, .02, .06, .16, .2] }),
  ownend:   act('climax', .3, [.24, .06], [0, 1], v => un(v) && v.qcame && !v.came, { max: 4, q: { lust: .9, open: .5 } }),
  enough:   act('climax', .04, [0, 0], [0, 1], v => on(v) && v.sn > 5 && !v.came, { max: 1, free: true, heat: 0, ends: true, a: [-.04, .02, -.06, .1, .02, .08], b: [-.04, 0, .03, 0, -.08, .04], q: { care: .4, open: .3 }, s: { heat: -.4 } }),
  fake:     act('climax', .12, [0, .06], [0, 1], v => on(v) && v.sn > 8 && !v.came && v.ar < .75 && v.known < .8, { max: 1, free: true, heat: 0, ends: true, a: [-.06, -.08, .08, .06, -.14, -.1], b: [.1, .1, 0, .06, .18, .12], q: { open: -.9, yield: .3 }, s: { heat: -.4 } }),
  itsfine:  act('climax', .05, [.02, .12], [0, 1], v => on(v) && v.qlimp, { ...CARE, max: 2, free: true, heat: 0, s: { tense: -.25, depth: .08, near: .1 } }),
  stop:     act('climax', .02, [0, 0], [0, 1], on, { max: 1, free: true, heat: 0, ends: true, a: [-.08, -.02, -.12, .18, .12, 0], b: [-.1, -.06, .06, -.02, 0, .04], q: { open: .5, alone: .3 }, s: { heat: -.6, near: -.1 } }),
  // ---- things that happen to people. Nobody picks these.
  sleeve:   act('mishap', 0, [-.03, -.03], [0, 1], () => false, { free: true, heat: 0, a: [0, .1, .05, .04, -.05, .06], b: [.02, .14, 0, .06, 0, .08], q: {}, s: { tense: -.06 } }),
  limp:     act('mishap', 0, [0, 0], [0, 1], () => false, { free: true, heat: 0, a: [-.12, -.1, .24, -.12, -.3, -.04], b: [-.06, -.04, .08, -.04, -.08, .02], q: {}, s: { tense: .15 } }),
  hurts:    act('mishap', 0, [-.25, -.12], [0, 1], () => false, { free: true, heat: 0, a: [-.05, -.2, .22, -.1, -.04, -.04], b: [-.04, -.06, .18, -.06, -.12, .02], q: {}, s: { tense: .12 } }),
  cramp:    act('mishap', 0, [-.18, -.05], [0, 1], () => false, { free: true, heat: 0, a: [0, .02, .14, -.04, -.04, .04], b: [0, .1, .02, .04, .02, .06], q: {}, s: { tense: -.05 } }),
  buzz:     act('mishap', 0, [-.08, -.08], [0, 1], () => false, { free: true, heat: 0, a: [.04, 0, .16, -.06, -.04, -.04], b: [0, 0, .08, -.02, -.03, -.03], q: {}, s: {} }),
  thump:    act('mishap', 0, [-.08, -.08], [0, 1], () => false, { free: true, heat: 0, a: [.02, .1, .12, 0, -.03, .06], b: [.02, .1, .12, 0, -.03, .06], q: {}, s: {} }),
  noise:    act('mishap', 0, [-.05, -.05], [0, 1], () => false, { free: true, heat: 0, a: [0, .1, .06, .04, -.08, .06], b: [0, .16, 0, .06, .02, .08], q: {}, s: { tense: -.1 } }),
  // ---- afterwards
  cleanup:  AFTER(.04, [0, .02, -.04, .04, .06, .04], [0, .04, -.04, .04, .03, .06], { care: .6 }, { free: true }),
  bathroom: AFTER(.02, [0, .03, -.02, .04, .02, -.04], [0, 0, 0, 0, 0, -.03], { alone: .2 }, { free: true, s: { near: -.1 } }),
  shower2:  AFTER(.24, [.12, .2, .02, .12, .04, .2], [.12, .2, .02, .12, .06, .2], { tender: .6, body: .4, lust: .2 }, { ok: v => v.after && v.sexed && (v.place === 'home' || v.place === 'motel') }),
  liked:    AFTER(.24, [.06, .08, .02, .06, .12, .18], [.12, .12, .02, .06, .2, .2], { open: .9, tender: .4 }, { s: { depth: .12, near: .05 } }),
  didnt:    AFTER(.42, [0, 0, .1, .08, .1, .06], [0, -.06, .14, -.06, -.12, .08], { open: 1, conflict: .2 }, { s: { depth: .14, tense: .06 }, ok: v => v.after && v.sexed && !v.came }),
  askcame:  AFTER(.28, [.04, 0, .08, 0, .06, .1], [.02, 0, .1, 0, .04, .08], { open: .6, care: .6 }, { s: { depth: .08 }, ok: v => v.after && v.sexed && (!v.qcame || v.qfaked) }),
  worry:    AFTER(.1, [-.05, -.06, .3, -.2, -.14, 0], [0, -.04, .24, -.14, -.08, .02], { care: .5, open: .4 }, { ok: v => v.after && v.prot === false && v.joinedEver && v.known < .8, s: { tense: .08, depth: .06 } }),
  snackbed: AFTER(.06, [.08, .16, -.04, .1, .02, .12], [.08, .16, -.04, .1, .02, .12], { indulge: .5, play: .3 }, { need: { food: -.4 }, ok: v => v.after && v.sexed && v.place === 'home' }),
  smokeaft: AFTER(.1, [.12, .08, .03, .1, -.02, .08], [.1, .06, .03, .08, -.02, .08], { indulge: .5 }, { key: 'a:smoke' }),
  sheets:   AFTER(.05, [0, .06, 0, .02, .03, .05], [0, .06, 0, .02, 0, .05], { play: .4, care: .3 }, { ok: v => v.after && v.sexed && v.pose === 'bed' }),
  again:    { ...AFTER(.34, [.3, .2, .16, .02, .1, .16], [.3, .2, .16, .02, .14, .16], { lust: 1, play: .3 }), heat: .9, ok: v => v.after && v.sexed && v.sober && v.priv && v.an > 2 && v.p.need.desire > .12 && v.qdesire > .12, restart: true },
};
