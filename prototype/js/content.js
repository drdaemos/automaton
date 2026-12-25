// World content: shared knowledge, places, people, beliefs, identities.
// Nothing here says what will become of anyone. Outcomes come from engine.js.
//
// Chemical order used in every vector: D dopamine, E endorphins, N noradrenaline,
// G GABA, S serotonin, O oxytocin.

export const CHEM = ['D', 'E', 'N', 'G', 'S', 'O'];

// ---------------------------------------------------------------- places
export const PLACES = {
  cafe:   { name: 'the Kettle',        open: [7, 18], mood: [.02, .03, .02, 0, .01, .05] },
  bar:    { name: 'the Anchor',        open: [16, 25], mood: [.05, .05, .01, .03, 0, .06] },
  school: { name: 'the school',        open: [7, 19], staff: true },
  clinic: { name: 'the clinic',        open: [0, 24], staff: true },
  office: { name: 'Hale & Co',         open: [7, 22], staff: true },
  gym:    { name: 'the gym',           open: [6, 22] },
  church: { name: 'St. Brannoc’s',     open: [7, 21] },
  library:{ name: 'the library',       open: [9, 19] },
  river:  { name: 'the river path',    open: [5, 24] },
  studio: { name: 'the old cannery',   open: [9, 24] },
};

// ---------------------------------------------------------------- solo activities
// eff  = average chemical effect that everyone knows about
// need = change in sleep / food / desire (needs are 0 fine .. 1 urgent)
// q    = qualities, the only thing activities have in common with each other
// key  = what memory files it under
export const SOLO = {
  sleep:   { at: ['home'], dur: 30, key: 'a:sleep', eff: [0, .05, -.3, .15, .06, 0], need: { sleep: -1 }, q: { alone: .3 } },
  nap:     { at: ['home'], dur: 5, key: 'a:sleep', eff: [0, .04, -.1, .1, 0, 0], need: { sleep: -.22 }, q: { alone: .3, idle: .6 }, rest: 40 },
  cook:    { at: ['home'], dur: 4, key: 'a:cook', eff: [.03, .14, 0, .06, .07, 0], need: { food: -.85 }, q: { care: .5 }, rest: 20 },
  snack:   { at: ['home'], dur: 1, key: 'a:snack', eff: [.1, .1, 0, .02, -.03, 0], need: { food: -.4 }, q: { indulge: .5 }, rest: 14 },
  coffee:  { at: ['home', 'cafe', 'school', 'clinic', 'office', 'library'], dur: 1, key: 'a:coffee', cost: 1, drip: [.002, 0, .021, -.002, 0, 0], eff: [.24, .05, .3, -.05, 0, 0], need: { sleep: -.05 }, q: {}, rest: 10 },
  lunch:   { at: ['cafe'], dur: 3, key: 'a:lunch', cost: 7, eff: [.05, .16, 0, .06, .02, .02], need: { food: -.9 }, q: { crowd: .3 }, rest: 24 },
  packed:  { at: ['school', 'clinic', 'office', 'gym', 'studio', 'library'], dur: 2, key: 'a:lunch', cost: 3, until: 17, eff: [0, .07, 0, .03, 0, 0], need: { food: -.7 }, q: {}, rest: 20 },
  drink:   { at: ['home', 'bar'], dur: 3, key: 'a:drink', cost: 4, from: 11, drip: [0, 0, -.004, .008, 0, 0], eff: [.24, .17, -.13, .27, -.03, .03], need: { sleep: .05 }, q: { indulge: .7 }, rest: 5 },
  scroll:  { at: ['home', 'cafe', 'bar'], dur: 3, key: 'a:scroll', eff: [.17, .02, .04, .02, -.07, -.03], need: {}, q: { idle: 1, alone: .3 }, rest: 8, vary: .8 },
  tv:      { at: ['home'], dur: 6, key: 'a:tv', eff: [.08, .1, -.08, .13, -.02, 0], need: {}, q: { idle: .8 }, rest: 26 },
  bath:    { at: ['home'], dur: 4, key: 'a:bath', eff: [0, .18, -.14, .24, .02, 0], need: {}, q: { alone: .7, indulge: .2 }, rest: 70 },
  touchself:{ at: ['home'], dur: 1, key: 'a:touchself', from: 20, private: true, eff: [.15, .22, -.06, .12, -.03, 0], need: { desire: -.4 }, q: { alone: .5, indulge: .5, lust: .6 }, rest: 60 },
  chores:  { at: ['home'], dur: 4, key: 'a:chores', eff: [0, .02, 0, .05, .12, 0], need: {}, q: { effort: .4, care: .5, duty: .5 }, rest: 80 },
  read:    { at: ['home', 'cafe', 'library'], dur: 5, key: 'a:read', eff: [.06, .1, -.06, .13, .06, 0], need: {}, q: { alone: .5, mind: 1 }, rest: 30 },
  slots:   { at: ['bar'], dur: 2, key: 'a:slots', cost: 8, eff: [.2, .02, .16, -.02, -.04, 0], need: {}, q: { risk: .8, indulge: .5 }, rest: 4, gamble: true },
  dance:   { at: ['bar'], dur: 4, key: 'a:dance', cost: 5, from: 21, days: [4, 5], eff: [.24, .3, .16, .12, .04, .1], need: { sleep: .07, desire: .06 }, q: { crowd: 1, body: .7, indulge: .5, show: .4 }, rest: 20 },
  train:   { at: ['gym'], dur: 4, key: 'a:train', cost: 4, eff: [.08, .27, .18, .1, .13, 0], need: { sleep: .08, food: .12 }, q: { effort: 1, body: 1 }, rest: 60 },
  run:     { at: ['river'], dur: 4, key: 'a:run', eff: [.08, .29, .14, .12, .12, 0], need: { sleep: .08, food: .13 }, q: { effort: 1, body: 1, nature: .7, alone: .5 }, rest: 60 },
  walk:    { at: ['river'], dur: 3, key: 'a:walk', eff: [.04, .11, -.08, .17, .06, 0], need: { sleep: .02 }, q: { nature: 1, alone: .5 }, rest: 24 },
  swim:    { at: ['river'], dur: 2, key: 'a:swim', from: 6, until: 22, eff: [.2, .34, .42, .04, .08, 0], need: { sleep: .05, food: .1 }, q: { nature: 1, risk: .8, body: .8 }, rest: 70 },
  pray:    { at: ['church', 'home'], dur: 2, key: 'a:pray', eff: [0, .05, -.1, .16, .1, .06], need: {}, q: { sacred: 1, alone: .4, yield: .3 }, rest: 40 },
  service: { at: ['church'], dur: 6, key: 'a:service', from: 10, until: 10.5, days: [6], eff: [.03, .1, -.05, .15, .14, .2], need: {}, q: { sacred: 1, crowd: .7, duty: .3 }, rest: 90 },
  help:    { at: ['church', 'library'], dur: 5, key: 'a:help', from: 9, until: 18, eff: [.02, .06, 0, .03, .19, .12], need: { sleep: .04 }, q: { care: 1, effort: .5, duty: .4 }, rest: 60 },
  paint:   { at: ['studio'], dur: 7, key: 'a:paint', cost: 3, eff: [.12, .13, .05, .08, .1, 0], need: { sleep: .03 }, q: { make: 1, mind: .4, alone: .5, effort: .4 }, rest: 40, vary: .5 },
  music:   { at: ['studio', 'home'], dur: 5, key: 'a:music', eff: [.13, .15, .06, .07, .09, 0], need: { sleep: .03 }, q: { make: 1, play: .4, alone: .5, effort: .3 }, rest: 40, vary: .5 },
  jam:     { at: ['bar'], dur: 6, key: 'a:music', from: 20, until: 23, days: [3], eff: [.25, .22, .32, 0, .16, .1], need: { sleep: .06 }, q: { make: 1, crowd: 1, show: 1, risk: .5 }, rest: 90, vary: .6 },
  // work comes in blocks; how it goes depends on alertness and tiredness
  work:    { at: ['job'], dur: 6, key: 'a:work', job: 1, eff: [0, 0, .1, -.07, .05, 0], need: { sleep: .06, food: .08 }, q: { effort: .8, duty: 1 } },
  coast:   { at: ['job'], dur: 6, key: 'a:coast', job: .35, eff: [.03, .03, -.05, .04, -.07, 0], need: { sleep: .03, food: .07 }, q: { idle: .8 } },
  extra:   { at: ['job'], dur: 6, key: 'a:extra', job: 1, late: true, eff: [.03, 0, .16, -.12, .09, -.02], need: { sleep: .08, food: .08 }, q: { effort: 1, ambition: 1 } },
};

// ---------------------------------------------------------------- things people do to each other
// a = effect on the one who starts it, b = on the other, both when it is welcome
// bold = how much it hurts to be turned down, and how close people expect to be first
export const SOCIAL = {
  chat:      { dur: 2, bold: .05, a: [.05, .08, 0, .05, .02, .12], b: [.05, .08, 0, .05, .02, .11], q: { talk: 1 } },
  joke:      { dur: 1, bold: .12, a: [.1, .16, .03, .06, .04, .08], b: [.1, .17, 0, .07, .02, .08], q: { play: 1 } },
  confide:   { dur: 3, bold: .4, a: [0, .06, .04, .2, .03, .24], b: [.05, .02, .04, .02, .1, .2], q: { open: 1, talk: .5 } },
  comfort:   { dur: 3, bold: .25, a: [.02, .06, -.03, .05, .13, .16], b: [0, .1, -.16, .22, .06, .2], q: { care: 1 } },
  compliment:{ dur: 1, bold: .22, a: [.05, .04, .04, 0, .04, .07], b: [.12, .1, .02, .02, .17, .09], q: { open: .4 } },
  decide:    { dur: 2, bold: .25, a: [.13, .05, .08, 0, .13, .03], b: [.02, .04, -.03, .1, -.03, .05], q: { lead: 1 }, qb: { yield: 1 } },
  defer:     { dur: 2, bold: .15, a: [.02, .04, -.03, .1, -.03, .06], b: [.13, .05, .06, 0, .13, .04], q: { yield: 1 }, qb: { lead: 1 } },
  flirt:     { dur: 1, bold: .4, heat: .35, a: [.24, .1, .16, 0, .06, .04], b: [.22, .1, .14, 0, .12, .04], q: { lust: .4, play: .5 }, stoke: .07 },
  kiss:      { dur: 1, bold: .8, heat: .8, a: [.34, .24, .26, .05, .06, .24], b: [.34, .24, .26, .05, .1, .24], q: { lust: .8 }, stoke: .12 },
  hold:      { dur: 3, bold: .55, heat: .3, a: [.02, .16, -.12, .2, .04, .3], b: [.02, .16, -.12, .2, .04, .3], q: { tender: 1 } },
  bed:       { dur: 5, bold: 1, heat: 1, calm: true, a: [.34, .45, .1, .24, .06, .32], b: [.34, .45, .1, .24, .06, .32], need: { desire: -.95, sleep: .05 }, q: { lust: 1, tender: .5 } },
  bedLead:   { dur: 5, bold: 1, heat: 1, calm: true, a: [.42, .4, .2, .1, .16, .24], b: [.34, .42, .16, .24, 0, .28], need: { desire: -.95, sleep: .05 }, q: { lust: 1, lead: 1.4, taboo: .5 }, qb: { lust: 1, yield: 1.4, taboo: .5 } },
  bedYield:  { dur: 5, bold: 1, heat: 1, calm: true, a: [.34, .42, .16, .24, 0, .28], b: [.42, .4, .2, .1, .16, .24], need: { desire: -.95, sleep: .05 }, q: { lust: 1, yield: 1.4, taboo: .5 }, qb: { lust: 1, lead: 1.4, taboo: .5 } },
  gossip:    { dur: 1, bold: .12, a: [.16, .07, .03, .02, -.02, .09], b: [.17, .04, .05, 0, 0, .06], q: { talk: .6, tattle: 1 } },
  confront:  { dur: 2, bold: .3, hostile: true, a: [.08, -.02, .3, -.06, .16, -.08], b: [0, -.12, .32, -.18, -.14, -.12], q: { conflict: 1 } },
  apologise: { dur: 2, bold: .35, a: [0, .03, .06, .14, .15, .1], b: [0, .05, -.05, .08, .12, .12], q: { open: .6, yield: .3 } },
  text:      { dur: 1, bold: .08, remote: true, a: [.12, .04, .03, 0, 0, .06], b: [.13, .04, .03, 0, .03, .06], q: { talk: .5 } },
  invite:    { dur: 1, bold: .3, remote: true, a: [.16, .05, .1, 0, .04, .05], b: [.16, .06, .05, 0, .1, .06], q: { open: .3 } },
};

// ---------------------------------------------------------------- beliefs
// about: which memory keys the belief speaks for, with sign.
// A belief is acquired when a person's own memories of those keys back it.
export const BELIEFS = {
  // body and pleasure
  coffeeLife:  { t: 'I run on coffee', about: { 'a:coffee': 1 } },
  drinkFun:    { t: 'A drink makes a day better', about: { 'a:drink': 1 } },
  noDrink:     { t: 'I don’t drink', about: { 'a:drink': -1.2 } },
  pleasure:    { t: 'Pleasure needs no excuse', about: { 'q:indulge': .8, 'q:lust': .3 } },
  dance:       { t: 'I come alive in a crowd', about: { 'q:crowd': 1 } },
  luck:        { t: 'My luck is about to turn', about: { 'a:slots': 1 } },
  thrill:      { t: 'I need a bit of danger', about: { 'q:risk': 1 } },
  body:        { t: 'My body is my best work', about: { 'q:body': 1, 'a:drink': -.3 } },
  outdoors:    { t: 'The river sorts me out', about: { 'q:nature': 1 } },
  discipline:  { t: 'Discipline beats mood', about: { 'q:effort': .8, 'q:idle': -.6, 'q:indulge': -.3 } },
  // work and standing
  ambition:    { t: 'I’m meant for more than this', about: { 'q:ambition': 1, 'q:effort': .3, 'q:idle': -.4 } },
  reliable:    { t: 'People can count on me', about: { 'q:duty': 1, 'a:coast': -.6 } },
  workIsLife:  { t: 'I am my work', about: { 'a:work': .8, 'a:extra': .8, 'a:coast': -.6 } },
  easy:        { t: 'Work is what I do between real life', about: { 'a:coast': .5, 'a:extra': -.8, 'a:tv': .3 } },
  inCharge:    { t: 'Things go better when I’m in charge', about: { 'q:lead': 1, 'q:yield': -.35 } },
  // letting go, holding power
  letGo:       { t: 'I’m freest when someone else decides', about: { 'q:yield': 1 } },
  ritual:      { t: 'Trust is giving someone the reins', about: { 'q:yield': .5, 'q:lead': .5, 'q:taboo': .5 } },
  ownBed:      { t: 'What adults do in private is their business', about: { 'q:taboo': .8, 'q:lust': .3, 'q:tattle': -.3 } },
  proper:      { t: 'Some things decent people don’t do', about: { 'q:taboo': -1, 'q:betrayal': -.6, 'q:lust': -.25 } },
  // love
  faithful:    { t: 'I keep my promises in love', about: { 'q:betrayal': -1.2 } },
  desireGood:  { t: 'Wanting someone is nothing to be ashamed of', about: { 'q:lust': .8 } },
  waiting:     { t: 'Sex belongs with love', about: { 'q:casual': -1 } },
  closeness:   { t: 'I need people close', about: { 'q:tender': .7, 'q:open': .6, 'q:talk': .3 } },
  guarded:     { t: 'Nobody needs to know my business', about: { 'q:open': -.9, 'q:alone': .3 } },
  alone:       { t: 'I’m better on my own', about: { 'q:alone': .8, 'q:crowd': -.5 } },
  care:        { t: 'Looking after people is the point', about: { 'q:care': 1 } },
  // spirit and making
  faith:       { t: 'God is listening', about: { 'q:sacred': 1 } },
  church:      { t: 'Sunday belongs to church', about: { 'a:service': 1 } },
  making:      { t: 'I have to make things', about: { 'q:make': 1 } },
  seen:        { t: 'I want to be seen', about: { 'q:show': 1 } },
  mind:        { t: 'I’d rather be reading', about: { 'q:mind': 1 } },
  honest:      { t: 'I say it to people’s faces', about: { 'q:conflict': .7, 'q:tattle': -.7 } },
  peace:       { t: 'Keep the peace', about: { 'q:conflict': -1 } },
  curious:     { t: 'I like knowing what’s going on', about: { 'q:tattle': 1 } },
  fun:         { t: 'Life is too short to be serious', about: { 'q:play': .9, 'q:duty': -.25 } },
  // facts: they count towards an identity, and nobody can be pulled into them
  local:       { t: 'I was born in Merrow', fact: true, about: {} },
};

export const IDENTITIES = {
  devout:   { name: 'devoted Christian', has: { faith: 1.4, church: 1, care: .8, waiting: .8, proper: .7, faithful: .6 }, shows: ['a:service', 'a:pray', 'a:help'] },
  hedonist: { name: 'hedonist', has: { pleasure: 1.4, drinkFun: 1, dance: .9, desireGood: .9, fun: .8 }, shows: ['a:dance', 'a:drink'] },
  kink:     { name: 'BDSM enjoyer', has: { ritual: 1.4, letGo: .7, inCharge: .7, ownBed: 1, desireGood: .8 }, shows: ['q:lead', 'q:yield'] },
  striver:  { name: 'striver', has: { ambition: 1.4, workIsLife: 1.1, discipline: .9, reliable: .7, inCharge: .6 }, shows: ['a:extra', 'a:work'] },
  artist:   { name: 'artist', has: { making: 1.5, seen: 1, easy: .6, mind: .6, alone: .5 }, shows: ['a:paint', 'a:music'] },
  athlete:  { name: 'athlete', has: { body: 1.4, discipline: 1.1, outdoors: .8, thrill: .5 }, shows: ['a:train', 'a:run', 'a:swim'] },
  pillar:   { name: 'pillar of the town', has: { local: .8, reliable: 1.1, care: 1.1, curious: .6, peace: .7 }, shows: ['a:help'] },
  loner:    { name: 'loner', has: { alone: 1.4, guarded: 1.1, mind: .7, outdoors: .6 }, shows: ['a:walk', 'a:read'] },
  gambler:  { name: 'risk-taker', has: { thrill: 1.4, luck: 1.2, fun: .7, pleasure: .6 }, shows: ['a:slots', 'a:swim'] },
};

// ---------------------------------------------------------------- long projects
export const PROJECTS = {
  head:     { t: 'become head teacher', via: ['a:extra', 'a:work'], belief: 'ambition', size: 66 },
  album:    { t: 'finish the album', via: ['a:music'], belief: 'making', size: 118 },
  ownbar:   { t: 'buy the Anchor', via: ['a:extra', 'a:work'], belief: 'ambition', size: 60 },
  roof:     { t: 'save the church roof', via: ['a:help', 'a:extra'], belief: 'care', size: 92 },
  marathon: { t: 'run the valley marathon', via: ['a:run', 'a:train'], belief: 'body', size: 118 },
  riverside:{ t: 'get Riverside built', via: ['a:extra', 'a:work'], belief: 'ambition', size: 74 },
  show:     { t: 'have a show of my own', via: ['a:paint'], belief: 'making', size: 110 },
  promotion:{ t: 'get the promotion', via: ['a:extra', 'a:work'], belief: 'ambition', size: 58 },
  history:  { t: 'write the town’s history', via: ['a:read', 'a:help'], belief: 'mind', size: 165 },
  kettle:   { t: 'keep the Kettle open', via: ['a:extra', 'a:work'], belief: 'reliable', size: 66 },
  gymtwo:   { t: 'open a second gym', via: ['a:extra', 'a:work', 'a:train'], belief: 'ambition', size: 84 },
};

// ---------------------------------------------------------------- people
// base: resting level of each chemical. recv: how strongly each lands.
// tol: how quickly the body gets used to it. b: beliefs they start with.
const W = [0, 1, 2, 3, 4];
export const PEOPLE = [
  { id: 'nadia', name: 'Nadia', last: 'Brandt', age: 36, g: 'f', likes: 'mf', home: 'brandt', spouse: 'tom',
    job: { at: 'school', title: 'Deputy head at the school', h: [8, 15.5], days: W, pay: 11 }, project: 'head', money: 160,
    base: [.02, -.05, .24, -.24, .05, -.02], recv: [.9, 1, 1.1, 1.35, 1, 1.05], tol: [1, 1, 1, 1.05, 1, 1],
    b: { reliable: .75, ambition: .6, inCharge: .55, workIsLife: .45, faithful: .5, guarded: .4, local: 1 },
    line: 'Runs the school in all but title. Hasn’t sat down since August.' },
  { id: 'tom', name: 'Tom', last: 'Brandt', age: 38, g: 'm', likes: 'f', home: 'brandt', spouse: 'nadia',
    job: { at: 'studio', title: 'Carpenter', h: [9, 15], days: W, pay: 8 }, project: 'album', money: 90,
    base: [-.1, 0, -.1, .05, -.14, -.06], recv: [1.15, 1.1, .9, 1, .9, 1.1], tol: [1.1, 1, 1, 1, 1, 1],
    b: { making: .55, easy: .45, faithful: .5, fun: .4, drinkFun: .3, peace: .5, local: 1 },
    line: 'Builds kitchens. The album has been nearly done for six years.' },
  { id: 'iris', name: 'Iris', last: 'Kovac', age: 29, g: 'f', likes: 'mf', home: 'iris', 
    job: { at: 'bar', title: 'Runs the bar at the Anchor', h: [17, 24], days: [2, 3, 4, 5, 6], pay: 9 }, project: 'ownbar', money: 120,
    base: [.05, .05, .02, .05, -.05, -.04], recv: [1.22, 1.15, 1, .9, .9, .95], tol: [1.2, 1.1, 1, 1, 1, 1],
    b: { pleasure: .6, desireGood: .6, fun: .5, honest: .45, ownBed: .5, ambition: .35 },
    line: 'Hears everyone’s troubles across the bar. Tells nobody hers.' },
  { id: 'elias', name: 'Elias', last: 'Moreau', age: 41, g: 'm', likes: 'mf', home: 'elias',
    job: { at: 'church', title: 'Pastor at St. Brannoc’s', h: [9, 14], days: [1, 2, 3, 4, 6], pay: 7 }, project: 'roof', money: 70,
    base: [-.05, -.06, 0, .08, .1, -.26], recv: [1.1, 1.15, 1, 1.05, 1.05, 1.4], tol: [1, 1, 1, 1, 1, .9],
    b: { faith: .85, church: .8, care: .7, proper: .55, waiting: .6, reliable: .5, peace: .4 },
    line: 'New pastor, eight months in. Everyone confides in him, then goes home.' },
  { id: 'june', name: 'June', last: 'Okafor', age: 27, g: 'f', likes: 'm', home: 'june',
    job: { at: 'clinic', title: 'Nurse at the clinic', h: [7, 15], days: [0, 1, 3, 4, 5], pay: 9 }, project: 'marathon', money: 110,
    base: [0, .06, .08, 0, .08, .02], recv: [1, 1.3, 1.1, .9, 1.1, 1], tol: [1, 1.15, 1, 1, 1, 1],
    b: { body: .65, discipline: .6, care: .55, outdoors: .45, reliable: .5 },
    line: 'Up at five to run before the shift. Sleeps like a stone or not at all.' },
  { id: 'marcus', name: 'Marcus', last: 'Hale', age: 46, g: 'm', likes: 'f', home: 'marcus',
    job: { at: 'office', title: 'Owns Hale & Co', h: [8.5, 17], days: W, pay: 24 }, project: 'riverside', money: 900,
    base: [.08, -.08, .12, -.05, .16, -.16], recv: [1.2, .9, 1, 1.1, 1.3, .85], tol: [1.1, 1.1, 1, 1, 1.15, 1],
    b: { ambition: .8, inCharge: .75, workIsLife: .65, drinkFun: .2, discipline: .4, guarded: .5, local: 1 },
    line: 'Owns half the high street. Eats dinner standing up.' },
  { id: 'sofia', name: 'Sofia', last: 'Lindqvist', age: 31, g: 'f', likes: 'f', home: 'sofia',
    job: { at: 'cafe', title: 'Barista, paints at the cannery', h: [7.5, 13], days: W, pay: 6 }, project: 'show', money: 45,
    base: [.04, .02, .06, -.1, -.12, 0], recv: [1.2, 1.1, 1.1, 1.05, 1, 1.1], tol: [1.1, 1, 1, 1, 1, 1],
    b: { making: .8, seen: .5, easy: .4, desireGood: .45, mind: .3, honest: .35 },
    line: 'Paints big, sells small. Pulls espresso to pay for the paint.' },
  { id: 'ben', name: 'Ben', last: 'Arroyo', age: 28, g: 'm', likes: 'mf', home: 'ben',
    job: { at: 'office', title: 'Junior at Hale & Co', h: [8.5, 17], days: W, pay: 8 }, project: 'promotion', money: 80,
    base: [0, 0, .18, -.26, -.12, -.06], recv: [1.05, 1, 1.15, 1.45, 1.05, 1.15], tol: [1, 1, 1, 1.25, 1, 1],
    b: { noDrink: .55, ambition: .5, reliable: .55, peace: .55, closeness: .35 },
    line: 'Rehearses phone calls. His father drank, so he doesn’t.' },
  { id: 'ruth', name: 'Ruth', last: 'Adler', age: 61, g: 'f', likes: 'm', home: 'ruth',
    job: { at: 'library', title: 'Town librarian', h: [9, 16], days: W, pay: 7 }, project: 'history', money: 200,
    base: [0, .02, -.04, .08, .1, -.14], recv: [1, 1, .9, 1, 1.1, 1.15], tol: [.9, 1, 1, 1, 1, .9],
    b: { mind: .65, curious: .7, care: .5, reliable: .5, proper: .35, church: .4, local: 1 },
    line: 'Widowed three years. Knows whose car was outside whose house.' },
  { id: 'dev', name: 'Dev', last: 'Rao', age: 34, g: 'm', likes: 'm', home: 'dev',
    job: { at: 'cafe', title: 'Owns the Kettle', h: [7, 15], days: [0, 1, 2, 3, 4, 5], pay: 9 }, project: 'kettle', money: 100,
    base: [.04, .06, .08, -.04, .02, .04], recv: [1, 1.1, 1, 1, 1, 1.25], tol: [1, 1, 1, 1, 1, 1],
    b: { reliable: .55, closeness: .6, fun: .45, coffeeLife: .4, desireGood: .4 },
    line: 'Remembers your order and your birthday. Two months behind on rent.' },
  { id: 'kit', name: 'Kit', last: 'Larsen', age: 25, g: 'n', likes: 'mfn', home: 'kit',
    job: { at: 'office', title: 'Courier, for now', h: [10, 14], days: W, pay: 6 }, project: 'album', money: 40,
    base: [-.12, 0, -.06, .02, -.12, -.08], recv: [1.45, 1.15, 1, .95, .9, 1.05], tol: [1.25, 1.1, 1, 1, 1, 1],
    b: { fun: .55, easy: .5, making: .35, thrill: .45, outdoors: .3, ownBed: .4 },
    line: 'Came for a weekend two years ago. Still in the sublet.' },
  { id: 'lena', name: 'Lena', last: 'Voss', age: 39, g: 'f', likes: 'mf', home: 'lena',
    job: { at: 'gym', title: 'Owns the gym', h: [8, 14], days: [0, 1, 2, 3, 4, 5], pay: 11 }, project: 'gymtwo', money: 180,
    base: [.02, .06, .04, .06, .12, -.1], recv: [1.15, 1.2, .9, .9, 1.25, 1], tol: [1, 1.1, 1, 1, 1, 1],
    b: { body: .7, discipline: .65, inCharge: .6, honest: .55, ownBed: .5, desireGood: .4 },
    line: 'Fifteen years in the army. Says what she means, once.' },
];
