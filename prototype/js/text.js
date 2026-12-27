// Turns what the simulation did into words. Every line is picked by the values
// of that moment (how it felt, how used to it the body is, what it was compared
// with). Nothing in here feeds back into the simulation.
import { SOLO, SOCIAL, PLACES, BELIEFS, IDENTITIES, PROJECTS, PEOPLE } from './content.js';
import { L, SAYS, ENDS, MEH, PLACE_IN, HOME_IN } from './lines.js';
import { SECRETS } from './secrets.js';
import { hourOf, dayOf, felt, isBed, drunk, closeness, TPD, rnd, feltAll, topicOf, pickNews } from './engine.js';
import { view } from './together.js';
import { MOVES } from './moves.js';

const PR = { f: ['she', 'her', 'her', 'herself', 0], m: ['he', 'him', 'his', 'himself', 0], n: ['they', 'them', 'their', 'themselves', 1] };
const cap = s => s[0].toUpperCase() + s.slice(1);
// {N} name {s} she {S} She {o} her {p} her {r} herself, the same with Q for the other
// person ({Q} {qs} ...). [is|are] follows the pronoun of N, [[is|are]] that of Q.
export function fill(t, p, q, x = {}) {
  const a = PR[p.d.g], b = q ? PR[q.d.g] : a;
  // a name always takes the singular, whatever the pronoun
  t = t.replace(/\{N\} \[([^[\]|]*)\|[^\]]*\]/g, '{N} $1').replace(/\{Q\} \[\[([^\]|]*)\|[^\]]*\]\]/g, '{Q} $1');
  return t.replace(/\[\[(.*?)\|(.*?)\]\]/g, (_, i, j) => b[4] ? j : i).replace(/\[(.*?)\|(.*?)\]/g, (_, i, j) => a[4] ? j : i)
    .replace(/\{(\w+)\}/g, (m, k) => ({ N: p.d.name, s: a[0], S: cap(a[0]), o: a[1], p: a[2], P: cap(a[2]), r: a[3], Q: q?.d.name, qs: b[0], QS: cap(b[0]), qo: b[1], qp: b[2], QP: cap(b[2]), qr: b[3], ...x })[k] ?? m);
}
// prefer a line that fits the moment, and among those the ones read longest ago
const readAt = new Map(); let reads = 0;
const pick = (list, c) => {
  const ok = list.filter(x => typeof x === 'string' || x[0](c)), txt = x => typeof x === 'string' ? x : x[1], ago = x => reads - (readAt.get(txt(x)) ?? -999);
  const sp = ok.filter(x => typeof x !== 'string' && ago(x) > 60), from = (sp.length && c.k % 4 ? sp : ok).slice().sort((a, b) => ago(b) - ago(a)), top = from.filter(x => ago(x) > 200), y = txt((top.length ? top : from.slice(0, Math.max(1, from.length >> 1)))[c.k % (top.length || Math.max(1, from.length >> 1))]);
  readAt.set(y, ++reads); return y;
};

export const placeName = (at, p) => { if (!at.startsWith('h:')) return PLACES[at].name; const who = at.slice(2); if (who === 'car') return 'the car park above the river'; if (p && p.d.home === who) return 'home'; if (who === 'brandt') return 'the Brandts’ house'; return PEOPLE.find(x => x.home === who).name + '’s place'; };

const low = s => s[0].toLowerCase() + s.slice(1);
// ---------------------------------------------------------------- names of options
const VERB = {
  sleep: 'Go to bed', nap: 'Lie down for an hour', cook: 'Cook a meal', snack: 'Eat whatever’s in the fridge', coffee: 'Get a coffee', lunch: 'Sit down and eat at the Kettle', packed: 'Eat a packed lunch',
  drink: 'Have a drink', scroll: 'Scroll {p} phone', tv: 'Watch TV', bath: 'Run a bath', touchself: 'Masturbate', chores: 'Clean the kitchen and bathroom', read: 'Read a book', slots: 'Play the slot machine', dance: 'Dance', train: 'Lift weights', run: 'Go for a run', walk: 'Walk by the river', swim: 'Swim in the cold river',
  pray: 'Pray', service: 'Go to the service', paint: 'Paint a picture', music: 'Practise {p} songs', jam: 'Play two songs at the open mic', coast: 'Pretend to work', extra: 'Work unpaid extra hours',
  smoke: 'Have a cigarette', weed: 'Smoke a joint', pill: 'Take ecstasy', line: 'Snort a line in the toilets', sleeper: 'Take a sleeping pill', rave: 'Dance', set: 'Play a DJ set', cards: 'Play cards for money', steal: 'Shoplift something small', drive: 'Drive around in the dark', swipe: 'Swipe on the dating app', karaoke: 'Sing karaoke', spar: 'Box three rounds with someone', tattoo: 'Get a tattoo', watch: 'Watch someone get tied up', scene: 'Let someone blindfold and tie {o}', confession: 'Go to confession', callhome: 'Call {p} mother', fish: 'Fish', flicks: 'See the film', visit: 'Go to the dinner {s} agreed to',
};
// what a shift is made of, for each of them
const JOB = { nadia: 'Deal with teachers, parents and forms', tom: 'Build and fit doors and kitchens', iris: 'Serve behind the bar', elias: 'Visit parishioners and write the sermon', june: 'See patients', marcus: 'Make calls and sign leases', sofia: 'Make and serve coffee', ben: 'Answer emails and fix spreadsheets', ruth: 'Lend and shelve books', dev: 'Make coffee and do the accounts', kit: 'Deliver parcels', lena: 'Teach classes at the gym', vera: 'Check guests in and clean rooms', jonas: 'Work the till and fill shelves', priya: 'Take statements and patrol', oskar: 'Run the ferry' };
const SVERB = { chat: 'Chat with {Q}', joke: 'Tell {Q} a joke', confide: 'Admit to {Q}: “{topic}”', comfort: 'Put a hand on {Q}’s back', compliment: 'Tell {Q} {qs} [[was|were]] right about something', decide: 'Tell {Q} to sit down and stay a while', defer: 'Ask {Q} what they should do now', flirt: 'Flirt with {Q}', kiss: 'Kiss {Q}', hold: 'Put both arms round {Q}', bed: 'Go to bed with {Q}', bedLead: 'Go to bed with {Q} and tell {qo} what to do', bedYield: 'Go to bed with {Q} and do what {qs} [[says|say]]', gossip: 'Tell {Q} the news about {W}', confront: 'Tell {Q} {s}[’s|’re] angry with {qo}', apologise: 'Say sorry to {Q}', text: 'Text {Q}', invite: 'Ask {Q} out: ', round: 'Buy {Q} a drink', askdance: 'Ask {Q} to dance', smokewith: 'Share a cigarette with {Q}', threat: 'Ask {Q} for money to keep a secret', uup: 'Text {Q}: are you up?', photo: 'Send {Q} a photo of {r} undressed' };
const VENUE = { bar: 'a drink at the Anchor', river: 'a walk by the river', cafe: 'coffee at the Kettle', club: 'a night at the Undertow' };
// what exactly would be said: the belief, the question, the person the news is about
function about(p, q, id) {
  const x = {}; if (id === 'opinion' || id === 'confide') x.topic = BELIEFS[topicOf(p, q)]?.t || 'I’m not sure how I am, really';
  if (SAYN.includes(id) && id !== 'story') x.say = sayOf(p, id);
  if (id === 'gossip' || id === 'comeclean') { const e = id === 'gossip' ? pickNews(p, q) : p.scene && view(p.scene, p).hiding, w = e && e.who.map(k => p.w.by[k]).find(k => k !== p); x.W = w ? w.d.name : 'someone in town'; }
  return x;
}
export function label(p, o) {
  if (o.move) return fill(L[o.id].label, p, o.to, about(p, o.to, o.id));
  if (o.solo) { let t = o.id === 'work' ? JOB[p.id] : o.id === 'help' ? '' : fill(VERB[o.id], p); if (o.at !== p.at && o.id !== 'sleep') { const near = { run: 1, walk: 1, swim: 1, service: 1, drive: 1, confession: 1, flicks: 1, visit: 1, callhome: 1, sleeper: 1 }; if (!near[o.id]) t += o.at.startsWith('h:') ? ' at home' : t.includes(placeName(o.at, p)) ? '' : ' at ' + placeName(o.at, p); } if (o.id === 'music') t = p.proj.id === 'album' ? t.replace(fill('Practise {p} songs', p), 'Record a song for the album') : t; if (o.id === 'help') t = o.at === 'church' ? 'Stack chairs and sort food tins at St. Brannoc’s' : 'Shelve returned books at the library'; if (o.id === 'pray') t = 'Pray' + (o.at === 'church' ? ' at St. Brannoc’s' : ''); return t; }
  let t = fill(SVERB[o.id], p, o.to, about(p, o.to, o.id)); if (o.id === 'invite') t += o.venue[0] === 'h' ? 'dinner at ' + (p.d.spouse ? 'home' : fill('{p} place', p)) : VENUE[o.venue]; return t;
}
// what the option looks like from the receiving end
export const offer = (p, q, o) => o.move ? L[o.id].offer ? fill(L[o.id].offer, p, q, about(q, p, o.id)) : q.d.name + ' wants to ' + low(fill(L[o.id].label, q, p, about(q, p, o.id))) : fill({ round: '{Q} wants to buy {o} a drink', askdance: '{Q} holds out a hand and nods at the floor', smokewith: '{Q} offers {o} a cigarette', uup: '{Q}, at this hour: “are you up?”', photo: '{Q} has sent {o} a photo. The preview is very warm', chat: '{Q} wants to chat', joke: '{Q} is telling {o} a joke', confide: '{Q} wants to admit something to {o}', comfort: '{Q} puts a hand on {p} back', compliment: '{Q} says {s} [was|were] right about something', decide: '{Q} tells {o} to sit down and stay a while', defer: '{Q} asks {o} what they should do now', flirt: '{Q} is flirting with {o}', kiss: '{Q} leans in to kiss {o}', hold: '{Q} puts both arms round {o}', bed: '{Q} asks {o} to go to bed together', bedLead: '{Q} asks {o} to go to bed, and wants to tell {o} what to do', bedYield: '{Q} asks {o} to go to bed, and wants to be told what to do', gossip: '{Q} has news about {W}', threat: '{Q} wants money to keep a secret quiet', confront: '{Q} is angry with {o} and says so', apologise: '{Q} says sorry', text: '{Q} texts', invite: '{Q} asks {o} out for ' }[o.id] || '{Q} wants to talk', p, q, about(q, p, o.id)) + (o.id === 'invite' ? (o.venue[0] === 'h' ? 'dinner at ' + fill('{qp} place', p, q) : VENUE[o.venue]) : '');

// ---------------------------------------------------------------- why
const CH = [['bored', 'overexcited'], ['flat', 'high'], ['half asleep', 'on edge'], ['wound tight', 'too loose'], ['feeling small', 'full of {r}'], ['lonely', 'crowded']];
const ID = [.32, .34, .08, .3, .34, .3];
export function whyOne(p, w, o) {
  const q = o.to || o.from;
  switch (w.kind) {
    case 'need': return w.x === 'sleep' ? (w.v > 0 ? 'tired' : 'it would wear {o} out') : w.x === 'food' ? (w.v > 0 ? 'hungry' : 'hungry already') : 'wanting';
    case 'chem': { const f = felt(p, w.x), low = f < ID[w.x]; const far = Math.abs(f - ID[w.x]); if (w.v > 0) return far > .3 ? CH[w.x][low ? 0 : 1] : [low ? 'curious' : 'calming down', 'in the mood', low ? 'needs waking up' : 'wants quiet', low ? 'wants to unwind' : 'needs to focus', 'wants to feel useful', 'wants company'][w.x]; return ['it’s a bit much', 'no fun', low ? 'too drained' : 'nerves', 'it winds {o} up', 'it would make {o} feel worse', 'it’s lonely'][w.x]; }
    case 'pull': if (w.x[0] === 'a' && !KEYN[w.x] || q && w.x[0] === 'p') return ''; return pullName(w.x, p, q);
    case 'belief': return `“${BELIEFS[w.x].t}”`;
    case 'against': return `“${BELIEFS[w.x].t}”`;
    case 'identity': return `the ${IDENTITIES[w.x].name} in {o}`;
    case 'project': return `{s} want[s|] to ${PROJECTS[w.x].t}`.replace('want[s|]', '[wants|want]');
    case 'duty': return w.x === 'plan' ? '{s} promised' : w.v > 0 ? 'on shift' : 'should be working';
    case 'fear': return w.x === 'eyes' ? 'people are watching' : 'afraid of a no';
    case 'sated': return 'only just did'; case 'company': return keyName('w:' + w.x) + ' is there'; case 'again': return w.v < 0 ? 'done that tonight' : ''; case 'knows': return w.v > 0 ? 'knows it works' : 'didn’t go down well last time'; case 'loud': return w.v > 0 ? 'the music' : 'too loud to talk'; case 'moment': return w.v > 0 ? 'the moment is right' : 'the moment is wrong'; case 'later': return 'tomorrow will hurt'; case 'law': return 'it’s illegal'; case 'tired2': return w.v > 0 ? 'eyes closing' : 'wide awake'; case 'bed': return 'already in bed';
    case 'money': return 'money'; case 'trip': return 'the way there'; case 'tired': return 'too tired'; case 'hurt': return w.v > 0 ? 'still angry' : 'still hurt';
  }
  return '';
}
const KEYN = { 'a:sex': 'sex', 'a:coffee': 'coffee', 'a:drink': 'drink', 'a:scroll': 'the phone', 'a:slots': 'the slot machine', 'a:run': 'running', 'a:train': 'the gym', 'a:pray': 'prayer', 'a:paint': 'painting', 'a:music': 'music', 'a:swim': 'cold water', 'a:walk': 'walking', 'a:read': 'books', 'a:extra': 'extra hours', 'a:work': 'work', 'a:dance': 'dancing', 'a:tv': 'TV', 'a:bath': 'long baths', 'a:snack': 'snacking', 'a:cook': 'cooking', 'a:help': 'helping out', 'a:service': 'Sunday service', 'a:touchself': 'masturbating', 'a:chores': 'a tidy house', 'a:lunch': 'proper lunches', 'a:coast': 'coasting', 'a:sleep': 'sleep', 'a:smoke': 'cigarettes', 'a:weed': 'weed', 'a:pill': 'pills', 'a:line': 'lines', 'a:sleeper': 'sleeping pills', 'a:cards': 'cards', 'a:set': 'playing records', 'a:steal': 'stealing', 'a:drive': 'driving at night', 'a:swipe': 'the app', 'a:karaoke': 'singing', 'a:spar': 'the ring', 'a:tattoo': 'the needle', 'a:boathouse': 'the Boathouse', 'a:confession': 'confession', 'a:callhome': 'calling home', 'a:fish': 'fishing', 'a:flicks': 'the film night', 'a:visit': 'visiting', 'a:club': 'the Undertow',
  'q:night': 'the night', 'q:highs': 'being high', 'q:law': 'breaking rules', 'q:pain': 'pain', 'q:wanted': 'being wanted', 'q:spite': 'getting even', 'q:claim': 'jealousy', 'q:ritual': 'ritual', 'p:club': 'the Undertow', 'p:shop': 'the Nightlight', 'p:motel': 'the motel', 'p:boathouse': 'the Boathouse', 'p:station': 'the station',
  'q:indulge': 'little treats', 'q:idle': 'doing nothing', 'q:alone': 'time alone', 'q:crowd': 'crowds', 'q:effort': 'effort', 'q:risk': 'risk', 'q:body': 'using the body', 'q:nature': 'being outdoors', 'q:sacred': 'the sacred', 'q:care': 'looking after people', 'q:duty': 'duty', 'q:make': 'making things', 'q:mind': 'thinking', 'q:show': 'being watched', 'q:ambition': 'getting ahead', 'q:lead': 'telling people what to do', 'q:yield': 'being told what to do', 'q:taboo': 'the forbidden', 'q:lust': 'desire', 'q:tender': 'tenderness', 'q:open': 'being honest', 'q:talk': 'talking', 'q:play': 'playing', 'q:tattle': 'gossip', 'q:conflict': 'conflict', 'q:betrayal': 'cheating', 'q:casual': 'sex without ties',
  'p:home': 'being home', 'p:bar': 'the Anchor', 'p:cafe': 'the Kettle', 'p:river': 'the river', 'p:gym': 'the gym', 'p:church': 'St. Brannoc’s', 'p:library': 'the library', 'p:studio': 'the cannery', 'p:visit': 'other people’s houses', 'p:school': 'the school', 'p:office': 'the office', 'p:clinic': 'the clinic' };
export const keyName = k => k.startsWith('w:') ? PEOPLE.find(x => x.id === k.slice(2)).name : KEYN[k] || (k.startsWith('a:') && SVERB[k.slice(2)] ? fill(SVERB[k.slice(2)], { d: PEOPLE[0] }, { d: { name: 'someone', g: 'n' } }).toLowerCase() : k);
const pullName = (k, p, q) => k[0] === 'w' ? `keep[s|] thinking about ${q ? q.d.name : keyName(k)}` : `${keyName(k)} ${/s$/.test(keyName(k)) && !/^(St|being|making|doing|giving|looking|telling)/.test(keyName(k)) ? 'keep' : 'keeps'} pulling`;
export function whyText(p, o, sign = 1, n = 2) {
  const seen = new Set(), out = [];
  for (const w of o.why.filter(w => w.v * sign > .02).sort((a, b) => Math.abs(b.v) - Math.abs(a.v))) { const t = fill(whyOne(p, w, o), p, o.to || o.from); if (!t || seen.has(t)) continue; seen.add(t); out.push(t); if (out.length >= n) break; }
  return out;
}

// ---------------------------------------------------------------- what happened
// c: first, used (0..1 how accustomed), low/high chemistry before, d change, n times so far, h hour
const T = {
  sleep: [[c => c.worry > .35, '{N} lies awake with the ceiling for a long time.'], [c => c.drunk > .3, '{N} falls into bed with {p} shoes on.'], [c => c.tired > .75, '{N} is asleep before the light is off.'], '{N} turns the light off.', '{N} goes to bed.', 'Bed. The house ticks and settles.'],
  nap: ['{N} lies down for ten minutes and loses an hour.', '{N} sleeps with an arm over {p} eyes.', [c => c.drunk > .3, '{N} sleeps it off on the sofa.']],
  cook: [[c => c.hungry > .7, '{N} eats standing at the stove, straight from the pan.'], [c => c.h < 10, 'Eggs, toast, the radio on low.'], [c => c.S > .3, '{N} cooks something with three steps in it.'], '{N} cooks. The windows steam up.', 'Pasta again. It’s good.', 'Soup, bread, the good bowl.'],
  snack: ['{N} eats cold leftovers by the light of the fridge.', '{N} finishes the biscuits.', 'Crackers, then more crackers.', '{N} eats cheese off the knife.'],
  coffee: [[c => c.first, 'Coffee. The edges of the day come into focus.'], [c => c.need2 && c.n > 12, '{P} hands are steadier once the cup is half empty.'], [c => c.used > .11, 'Coffee. It gets {o} back to normal, and that’s about all.'], [c => c.today > 3, 'Another coffee. {N} has stopped counting.'], [c => c.h > 19, 'Coffee, this late. {S} [knows|know] what it’ll cost.'], [c => c.tiredN, 'Coffee, black. {N} feels {p} own face again.'], '{N} drinks a coffee looking out of the window.', 'Coffee. The first sip is the best one.'],
  lunch: ['The soup of the day at the Kettle, and ten minutes of peace.', '{N} takes the window seat and eats properly.', '{N} has the pie. Everyone has the pie.'],
  packed: ['{N} eats a sandwich over the keyboard.', '{N} eats out of a box, reading something else.', 'Lunch from a tub. It does the job.'],
  drink: [[c => c.against && c.first, 'The glass is cold and heavier than {s} expected. {N} drinks it.'], [c => c.against, '{N} said {s} wouldn’t. {S} [does|do].'], [c => c.today > 3, '{N} pours another. The bottle is lighter than {s} thought.'], [c => c.used > .16 && c.tight, 'The first drink used to feel like a door opening. Now it stops {p} hands shaking.'], [c => c.used > .14, 'It takes two now to feel what one used to do.'], [c => c.tight, 'Halfway down the glass {p} shoulders drop.'], [c => c.alone && c.h > 20, '{N} has a drink on {p} own, with the lamp off.'], [c => c.O < -.15 && !c.alone, '{N} drinks and lets the noise of the room keep {o} company.'], '{N} has a drink. The evening softens.', 'A glass of something. {N} takes {p} time over it.'],
  scroll: [[c => c.used > .1 && c.E < .1, '{N} scrolls. None of it is any good. {S} [keeps|keep] going.'], [c => c.h > 22, 'One more minute on the phone, five times over.'], '{N} looks at other people’s kitchens for an hour.', 'Thumb, thumb, thumb. Where did the hour go?', '{N} checks the phone, puts it down, checks the phone.'],
  tv: ['{N} watches a detective find out what {N} already knew.', 'Two episodes of something. {S} couldn’t say what.', '{N} watches the weather, then a programme about sheds.'],
  bath: [[c => c.tight, 'The water is too hot and exactly right. {N} breathes out for the first time today.'], '{N} lies in the bath until it goes cold.', 'Bath. Door locked. Nobody can ask {o} anything.'],
  touchself: ['{N} closes the bedroom door and masturbates.', '{N} masturbates, quickly, and feels better.', '{N} takes {p} time about it, with the light off.'],
  chores: ['{N} does the washing-up and feels like a person who has things in order.', 'The bins, the floor, the drawer that sticks.', '{N} cleans the bathroom. Small victory.'],
  read: ['{N} reads until the page goes dark.', 'Forty pages. {N} forgot {s} had a body.', '{N} reads the same paragraph twice, then falls in.', [c => c.used < .1 && c.proj, '{N} finds a flood from 1911 in the parish records, and writes three pages.']],
  slots: [[c => c.win >= 90, 'The machine goes mad. Ninety in coins. People turn round.'], [c => c.win > 20, 'Three cherries. The coins are still warm.'], [c => c.win > 0, 'A small win. Enough to put back in.'], [c => c.today > 3, '{N} is still at the machine. It has to pay out soon.'], [c => c.broke, 'That was the shopping money.'], 'Nothing. The reels stop one short.', 'Lemon, lemon, bell.'],
  dance: ['{N} dances until {p} shirt sticks to {p} back.', [c => c.S < 0, 'For two songs {N} forgets to be {r}.'], 'The floor shakes. {N} is in the middle of it.'],
  train: ['{N} lifts until {p} arms shake.', 'Last set. {N} does one more than planned.', [c => c.N > .35, '{N} loads the bar as if it had insulted {o}.']],
  run: [[c => c.tight, 'By the second bridge the knot in {p} chest has gone.'], '{N} runs the river path, breath showing.', 'Eight kilometres. {P} legs hate {o}, the rest of {o} doesn’t.', [c => c.tired > .6, '{N} runs badly, on no sleep, and finishes anyway.']],
  walk: ['{N} walks along the river. A heron, a trolley, two dogs.', 'The river is brown and busy. {N} walks until {p} head is quieter.', [c => c.O < -.2, '{N} walks by the river and says hello to somebody’s dog.']],
  swim: [[c => c.first, 'The cold takes {p} breath. For ten seconds there’s nothing else in the world.'], '{N} goes in up to the neck and shouts.', 'Cold water. Everything {s} [was|were] worrying about shuts up.'],
  pray: [[c => c.tight, '{N} prays without words, just hands.'], [c => c.S < 0, '{N} asks for a sign. The radiator clicks.'], '{N} prays. It’s quiet, and the quiet helps.', 'A short prayer, the one from childhood.'],
  service: ['{N} sings with everyone else, half a beat behind.', 'Sunday. The church is a third full and warm.'],
  help: [[c => c.at === 'church', '{N} stacks forty chairs. Somebody thanks {o}, and means it.'], [c => c.at === 'church', '{N} sorts the food tins by date. {P} own problems go quiet.'], [c => c.at === 'library', '{N} pushes the trolley round and puts back forty books.'], [c => c.at === 'library', '{N} shelves returns all afternoon. An old man asks {o} for a book about eels.'], '{N} carries boxes for people.'],
  paint: [[c => c.flow > .3, 'It comes out right the first time. {N} steps back and can’t stop looking.'], [c => c.flow < -.25, '{N} scrapes the whole thing off and starts again.'], '{N} paints until {s} can’t see the colours any more.', 'Blue, then less blue.'],
  music: [[c => c.flow > .3, 'There it is. The bit that’s been missing. {N} plays it eleven times.'], [c => c.flow < -.25, 'Every chord sounds like somebody else’s song.'], '{N} plays the same eight bars until they’re {p}s.'.replace('{p}s', 'right'), '{N} records a take, then another one.'],
  jam: [[c => c.flow > .1, 'Open mic. {N} plays, and the room goes quiet in the right place.'], 'Open mic. {N} loses the second verse and gets away with it.'],
  work: [[c => c.q < .45, '{N} reads the same line four times. Nothing goes in.'], [c => c.q > .9, 'Work goes well. {N} is ahead of it for once.'], [c => c.tight, '{N} works with {p} jaw set.'], '{N} works.', '{N} gets through the list. The list grows back.', 'Work. The usual, and one surprise.'],
  coast: ['{N} looks busy.', '{N} moves things from one pile to another.', '{N} spends twenty minutes looking for a pen.'],
  extra: [[c => c.q > .8, '{N} stays on. The building is empty and {s} [gets|get] more done in an hour than all day.'], [c => c.tired > .6, '{N} stays late again, running on nothing.'], '{N} stays late. The cleaner says goodnight.', '{N} puts the hours in where no one can see them.'],
  smoke: [[c => c.against, '{N} smokes it fast, as if that made it not count.'], [c => c.today > 6, 'The packet was full this morning.'], [c => c.used > .1, 'A cigarette, to feel the way {s} felt before {s} smoked.'], [c => c.h > 22, 'A cigarette at the window. The whole town with its lights off.'], '{N} smokes a cigarette and thinks about nothing at all.', 'Five minutes, one cigarette, no questions.'],
  weed: [[c => c.tight, 'Two puffs, and somebody turns the day down.'], [c => c.O < -.2, '{N} gets high alone and has an excellent conversation with nobody.'], '{N} gets high and listens to one song as if it were a building.', 'The kettle boils. {N} watches it do that. Amazing.'],
  pill: [[c => c.first, 'A small white pill in the dark. For forty minutes it’s a small white mistake. Then the roof comes off.'], 'It comes up from the knees. {N} loves the song, the floor, the man with the mop.', '{N} hugs a stranger, and means it more than most things {s}[’s|’ve] said this year.'],
  line: [[c => c.first, 'It burns, then it doesn’t. {N} has never been this right about everything.'], [c => c.today > 2, 'Another. The last one only lasted as long as the walk back.'], '{N} comes out of the toilets with somewhere to be.', 'Ten minutes of being the person {s} [tells|tell] people {s} [is|are].'],
  sleeper: ['One pill, half a glass of water. {N} waits for somebody to pull the plug.', '{N} takes the pill, and lies down before it can catch {o} standing.'],
  rave: [[c => c.first, 'The Undertow, one in the morning. So this is where everyone has been.'], [c => c.drunk > .5, '{N} dances with {p} eyes shut and the floor going round.'], [c => c.S < -.1, 'In here nobody knows what {N} does all day. {S} [dances|dance] like it.'], 'The bass gets into {N}’s ribs and does the breathing for {o}.', 'Red light, black light, red light. {N} has lost {p} coat and doesn’t mind.', '{N} dances until {p} thoughts can’t keep up.'],
  set: [[c => c.flow > .25, '{N} drops the bass out for eight bars and eighty people hold their breath. Then {s} [gives|give] it back.'], [c => c.flow < -.25, 'The second record skips. Somebody shouts for something with words in it.'], '{N} plays to a floor with its eyes shut. {S} [looks|look] awake for the first time today.', 'Half past one. {N} mixes a song nobody knows into a song everybody does.'],
  cards: [[c => c.win > 60, 'Three queens. {N} rakes it in with both arms and tries not to grin.'], [c => c.win > 0, '{N} takes a small pot off a man called Pike.'], [c => c.broke, '{N} puts in money that has a job to do on Friday.'], '{N} had a good hand. Somebody had a better one.', 'The back room, four faces, no clock. {N} loses politely.'],
  steal: [[c => c.caught, 'A hand on {p} shoulder, by the door. “Do you want to show me what’s in your pocket?”'], [c => c.first, 'A lighter. {S} [doesn’t|don’t] even need one. {P} heart is louder than the fridge.'], '{N} walks out of the Nightlight with a bottle under {p} coat, and nobody in the world knows.', 'It’s only batteries. It isn’t about the batteries.'],
  drive: ['{N} drives to the end of the harbour wall and back with the windows down.', 'Nobody on the road. {N} takes the bend by the quarry a little faster than last time.', 'Headlights, hedges, a fox. {N} doesn’t want to go home yet.'],
  swipe: [[c => c.flow > .3, 'A match. {N} reads the profile twice and laughs out loud, alone.'], [c => c.flow < -.25, '{N} swipes past half of Merrow and one cousin.'], '{N} looks at strangers’ holidays and tries to picture their kitchens.', 'Left, left, left. Somebody holding a fish. Left.'],
  karaoke: [[c => c.flow > .2, '{N} sings, and the whole bar sings back the chorus. {S} could live up here.'], [c => c.flow < -.25, '{N} comes in a bar early and has to live with it for three minutes.'], '{N} murders a ballad with great feeling.'],
  spar: [[c => c.first, 'The first punch lands on {p} cheekbone, and for a second everything is perfectly simple.'], '{N} takes one on the ribs, gives one back, and grins through the gumshield.', 'Three rounds. {N} will feel it in the morning, and is looking forward to it.'],
  tattoo: ['Two hours of a hot scratch on the inside of {p} arm. {N} keeps looking at it afterwards, like a new door in an old house.', 'The needle hums. {N} breathes the way {s} [was|were] told to. It hurts, and {s} chose it.'],
  watch: [[c => c.first, '{N} stands at the back of the Boathouse with a glass of water, watching a woman tie a man’s arms, knot by knot, very carefully. {S} [forgets|forget] to drink the water.'], '{N} watches the rope go round twice and through. Nobody in the Boathouse stares. {N} looks at the floor, then doesn’t.'],
  scene: [[c => c.first, 'Somebody asks {N} what {s} [wants|want], and waits for the whole answer. Then there’s a blindfold, and quiet, and not one decision left to make.'], 'Blindfold on, hands tied, for an hour. {N} went in with the whole week on {p} back and comes out with nothing on it.', 'Rope, breath, a voice counting. Afterwards someone gives {N} a blanket and a cup of sweet tea.'],
  confession: [[c => c.tight, '{N} says it to a wooden grille. The grille has heard worse.'], 'It takes four minutes to say and it’s been there four years.', '{N} says it out loud in a cold little box, and comes out lighter.'],
  callhome: [[c => c.flow > .2, '{N} calls home. They laugh about the neighbour’s hedge for twenty minutes.'], [c => c.flow < -.2, '“You sound tired.” “I’m not tired.” “You never say.” It goes on like that.'], '{N} calls home, and says everything’s fine in three different ways.'],
  fish: [[c => c.flow > .3, 'A perch, the size of a shoe. {N} looks it in the eye and puts it back.'], 'No fish. That was never the point.', '{N} sits by the water until {p} head is as slow as it is.'],
  flicks: ['Film night at the library. Folding chairs, a projector that ticks, somebody’s crisps.', 'Black and white, subtitles. {N} cries at the wrong bit.'],
  visit: ['{N} stands at the door with a bottle, and fixes {p} hair in the window.', '{N} is four minutes early, and walks round the block.'],
  awake: [''],
};
const WORK = { nadia: ['{N} settles a fight, a timetable and a father, before ten.', '{N} covers somebody’s maths class.', '{N} signs forty things.'], tom: ['{N} planes a door until it closes with one finger.', '{N} measures twice and hums.'], iris: ['{N} pulls pints and hears the whole town out.', '{N} throws somebody out, nicely.'], elias: ['{N} visits a man who doesn’t want visitors, and stays an hour.', '{N} writes a sermon and crosses out the good line.'], june: ['{N} finds the vein first time.', '{N} holds a stranger’s hand while the doctor talks.'], marcus: ['{N} wins an argument on the phone, standing up.', '{N} signs a lease and moves a wall on a drawing.'], sofia: ['{N} steams milk and draws a fern nobody notices.', '{N} serves forty coffees and thinks about blue.'], ben: ['{N} rewrites one email nine times.', '{N} fixes the spreadsheet and doesn’t tell anyone.'], ruth: ['{N} finds a book for someone who only knew the colour.', '{N} reads to six children and one tired mother.'], dev: ['{N} remembers fourteen orders.', '{N} does the sums again. They come out the same.'], kit: ['{N} takes the hill road with a parcel marked urgent.', '{N} delivers flowers to someone who cries.'], lena: ['{N} shouts at people who pay for it.', '{N} fixes a treadmill with a spoon.'], vera: ['{N} hands over a key and looks at the wall while they sign.', '{N} strips room four and asks no questions of it.', 'Two people check in ten minutes apart. {N} gives them the same key.'], jonas: ['{N} sells milk, matches and one other thing.', '{N} restacks the crisps in time to something only {s} can hear.'], priya: ['{N} takes a statement about a hedge.', '{N} drives round Merrow slowly, being seen.', '{N} rereads the cannery file. Page six is still missing.'], oskar: ['{N} takes the first boat over with nine people and a bicycle.', '{N} ties up, coils the rope, counts the lifejackets.'] };

const S = {
  chat: { y: [[c => c.topic, '“{topic},” says {A}. {agree}'], '{N} and {Q} talk about nothing much. It’s easy.', '{N} and {Q} catch up.', [c => c.rap < -.12, '{N} and {Q} talk about the weather, carefully.']], n: ['{N} tries to talk to {Q}. {QS} [[has|have]] to be somewhere.', '{Q} gives one-word answers.'] },
  joke: { y: ['{N} tells {Q} a joke. {Q} laughs, properly, head back.', '{N} does the voice. {Q} chokes on {qp} drink.', '{N} tells the one about the priest and the ferry. {Q} tells it back, better.'], n: ['{N} makes a joke. {Q} looks at {o}.', 'The joke lands on the floor between them.'] },
  confide: { y: [[c => c.topic, '{N} tells {Q} something {s} [doesn’t|don’t] say out loud: “{topic}.” {agree}'], '{N} says it: “I’m not sure how I am, really.” {Q} doesn’t look away.'], n: [[c => c.topic, '“{topic},” says {N}. {Q} changes the subject.'], '{N} starts to say it. {Q} changes the subject.'] },
  comfort: { y: ['{N} puts a hand on {Q}’s back and leaves it there.', '{N} puts a hand on {Q}’s back and says very little. {Q} breathes out.'], n: ['{N} puts a hand on {Q}’s back. {Q} says {qs}[[’s|’re]] fine, and moves.'] },
  compliment: { y: ['{N} tells {Q} {qs} [[was|were]] right about something. {Q} goes a little pink.', '“You were right, you know,” says {N}. {Q} keeps it.'], n: ['“You were right.” {Q} wonders what {N} wants.'] },
  decide: { y: ['“Sit,” says {N}. “Stay a while.” {Q} sits.', '“You’re not going anywhere yet,” says {N}, and points at the seat. {Q} seems glad somebody has decided it.'], n: ['“Sit down.” {Q} raises an eyebrow, and stays standing.', '“Stay a while,” says {N}. It sounds like an order, and {Q} hears that too.'] },
  defer: { y: ['“What do we do now?” says {N}. “Sit with me for a bit,” says {Q}.', '{N} asks what they should do. “Nothing,” says {Q}. “Stay here.” It’s a relief.'], n: ['“What do we do now?” says {N}. “I asked you,” says {Q}.'] },
  flirt: { y: [[c => c.first, '{N} says something that could be taken two ways. {Q} takes it the second way.'], '{N} holds {Q}’s look a second too long. {Q} holds it back.', '{Q} touches {N}’s arm while laughing. The arm notices.'], n: ['{N} flirts. {Q} answers the literal question.', '{N} tries a line. {Q} looks for {qp} coat.'] },
  kiss: { y: [[c => c.first, '{N} kisses {Q}. {Q} kisses {o} back.'], '{N} and {Q} kiss, and keep the conversation for later.', 'They kiss like people with somewhere to be.'], n: ['{N} leans in. {Q} turns {qp} head. Cheek.', '{N} tries to kiss {Q}. “No,” says {Q}, kindly, which is worse.'] },
  hold: { y: ['{N} puts both arms round {Q}, and they stay like that for a while.', '{N} holds {Q}. {Q} falls asleep on {p} shoulder.', '{N} puts both arms round {Q}. Nobody says anything.'], n: ['{N} puts an arm out. {Q} moves a cushion into the gap.'] },
  bed: { y: [[c => c.first, '{N} and {Q} spend the night together for the first time. The light stays on.'], '{N} and {Q} go to bed early and sleep late.', '{N} and {Q} find each other in the dark.'], n: ['{N} asks {Q} to stay. {Q} looks at the clock.', '“Not tonight,” says {Q}.'] },
  bedLead: { y: [[c => c.first, '“Do as I say,” says {N}, half joking. {Q} isn’t joking when {qs} [[says|say]] yes.'], '{N} tells {Q} where to lie and what to do with {qp} hands. {Q} does it.', '“Don’t move until I say so,” says {N}. {Q} doesn’t.'], n: ['{N} tells {Q} what they’d do. {Q} says no, and goes home.'] },
  bedYield: { y: [[c => c.first, '“Tell me what to do,” says {N}. {Q} does. {N} has never asked anyone that before.'], '{N} does what {s}[’s|’re] told, and feels lighter than all week.', '{Q} says where, and how, and when to stop. {N} does each thing.'], n: ['“Tell me what to do,” says {N}. {Q} isn’t sure. They leave it.'] },
  gossip: { y: ['“You didn’t hear this from me,” says {N}. {news}', '{N} leans over to {Q}. {news}'], n: ['{N} has news. {Q} doesn’t want it.'] },
  confront: { y: ['“I’m angry with you,” says {N}, and says why. Both of them say one thing too many.', '“Look at me when I’m talking to you,” says {N}. {Q} looks.'], n: [] },
  apologise: { y: ['{N} says sorry to {Q}, without the word “but”.', '“I was wrong,” says {N}. {Q} nods, slowly.'], n: ['{N} says sorry. {Q} says it’s fine, in the voice that means it isn’t.'] },
  text: { y: ['{N} and {Q} text back and forth.', '{N} sends {Q} a photo of a dog. {Q} sends one back.', '{N} types, deletes, types. {Q} answers in ten seconds.'], n: ['{N} texts {Q}. Seen. No answer.', '{N} texts {Q}. Three dots, then nothing.'] },
  invite: { y: ['{N} asks {Q} to {venue}. “Yes,” says {Q}. “{when}?”'], n: ['{N} asks {Q} to {venue}. {Q} has a thing that night.'] },
};
const VEN = { bar: 'the Anchor', river: 'walk by the river', cafe: 'the Kettle', club: 'the Undertow' };
Object.assign(S, {
  round: { y: ['{N} buys {Q} a drink. {Q} moves {qp} coat off the other stool.', '“What’s that you’re drinking?” says {N}. “Yours, apparently,” says {Q}.'], n: ['{N} offers a drink. {Q} lifts a full one.', '“I’m all right,” says {Q}, one hand over {qp} glass.'] },
  askdance: { y: ['{N} holds out a hand. {Q} lets {o} pull {qo} into the noise.'], n: ['{N} points at the floor. {Q} points at {qp} feet, sadly.'] },
  smokewith: { y: ['“Got a light?” says {N}, who has a light.', '{N} tips the packet at {Q}. They go and stand in the cold together.'], n: ['{N} offers {Q} a cigarette. “I’ve stopped,” says {Q}. “Good for you.” “No.”'] },
  threat: { y: ['“It would be a shame if people knew,” says {N}. {about} {Q} pays. {QP} hands aren’t quite steady.', '{N} says it very quietly, and names a price. {about}'], n: [] },
  uup: { y: ['“are you up?” {N} watches three dots appear. “come over”', '{N} sends it before {s} can think. {Q} answers in nine seconds.'], n: ['“are you up?” Seen, 1:12. Nothing.', '{N} sends it, and watches it sit there.'] },
  photo: { y: ['{N} takes eleven photos and sends the twelfth. {Q} answers with one word and a door key.', '{N} sends a photo {s} would never put in an album. {Q} sends one back.'], n: ['{N} sends the photo. A tick. A second tick. Nothing.', '{N} sends the photo. {Q} answers with a thumbs up. A thumbs up.'] },
});

export function newsLine(e, w) {
  const a = w.by[e.who[0]], b = w.by[e.who[1]];
  if (!a) return '';
  switch (e.kind) {
    case 'heat': return e.act === 'makeup' ? fill('{N} and {Q} had a screaming row, and then something else entirely.', a, b) : fill(e.heat > .9 ? '{N} and {Q} spent the night together.' : e.heat > .5 ? '{N} and {Q} were seen kissing' + (e.at.startsWith('h:') ? '.' : ' at ' + placeName(e.at) + '.') : '{N} and {Q} are up to something.', a, b);
    case 'fight': return fill('{N} and {Q} had a row at ' + placeName(e.at) + '.', a, b);
    case 'fired': return fill('{N} lost {p} job.', a);
    case 'secret': return fill('{N} said it {r}: “', a) + SECRETS[a.id][e.idx].t + '”';
    case 'photo': return fill('{N} sent {Q} a photo. A private one.', a, b);
    case 'threat': return fill('{N} threatened {Q}, and took money for keeping quiet.', a, b);
    case 'caught': return fill('{N} was caught ' + ({ steal: 'stealing from the Nightlight', breakin: 'climbing into the old lido' }[e.act] || 'breaking the law') + '.', a);
    case 'mile': return fill(e.mile === 100 ? DONE[a.proj.id] : '{N} is ' + (e.mile === 25 ? 'a quarter' : e.mile === 50 ? 'halfway' : 'most of the way') + ' to {p} goal: to ' + PROJECTS[a.proj.id].t + '.', a);
    case 'slip': return fill('{N}, who always says “' + BELIEFS[e.belief].t + '”: ' + SLIP(e.act) + '.', a);
  }
  return '';
}
const SLIP = act => 'seen ' + ({ drink: 'drinking', slots: 'at the slot machine', scroll: 'on the phone all evening', dance: 'dancing on a table', coast: 'doing nothing at work', swim: 'in the river in this weather', touchself: 'shutting the door', service: 'in church', pray: 'praying', extra: 'at work at all hours', smoke: 'smoking behind the Anchor', weed: 'smelling of weed', pill: 'at the Undertow with eyes like plates', line: 'coming out of the toilets very cheerful', rave: 'dancing at the Undertow at two in the morning', cards: 'in the back room, playing for money', steal: 'pocketing something at the Nightlight', swipe: 'on that app', karaoke: 'singing in public', spar: 'getting punched on purpose', tattoo: 'getting a tattoo', watch: 'going into the Boathouse', scene: 'going into the Boathouse', sleeper: 'taking pills to sleep', confession: 'at confession' }[act] || 'doing the opposite');
export const DONE = { head: '{N} is the new head teacher.', album: '{N} finished the album.', ownbar: '{N} owns the Anchor now.', roof: 'St. Brannoc’s has a roof again, thanks to {N}.', marathon: '{N} ran the valley marathon.', riverside: 'Riverside is going ahead. {N} got {p} signature.', show: '{N} has a show at the cannery. People came.', promotion: '{N} got the promotion.', history: '{N} finished the town’s history. Four hundred pages.', kettle: 'The Kettle is out of debt. {N} framed the letter.', gymtwo: '{N} has the keys to a second gym.', leave: '{N} sold the motel. There’s a one-way ticket in {p} coat.', record: 'Somebody played {N}’s record in the capital, at two in the morning, to a full floor.', case: '{N} knows who burned the cannery.', boat: 'The boat is {N}’s. {S} painted the name on {r}.' };

const has = (p, c) => felt(p, c);
export function ctx(b, p, mine = true) {
  const pre = mine ? b.pre : b.preQ, key = b.o.a.key || 'a:' + b.o.id;
  return { at: p.at, first: b.first, n: p.count[key] || 0, today: p.today[key] || 0, h: hourOf(p.w.t), D: pre[0], E: pre[1], N: pre[2], G: pre[3], S: pre[4], O: pre[5], tight: pre[3] < -.22, worry: Math.max(0, -pre[3]) + Math.max(0, pre[2] - .2), used: Math.max(p.opp[0], p.opp[3] * (key === 'a:drink' ? 1 : 0), p.opp[2] * (key === 'a:coffee' ? 1 : 0)), need2: pre[2] < -.05 && p.opp[2] > .1, tiredN: p.need.sleep > .45, tired: p.need.sleep, hungry: p.need.food + .6, drunk: drunk(p), against: b.guilt > .15, alone: !(b.others && b.others.length), win: b.note?.win || 0, caught: b.note?.caught, flow: b.note?.flow || 0, q: b.note?.q ?? .7, broke: p.money < 15, proj: p.proj.id === 'history', topic: b.note?.topic, rap: b.q ? p.w.rapport[p.i][b.q.i] : 0, k: Math.floor(rnd(p.w.seed, p.w.t, p.i, 'line') * 9973) };
}
export function tell(b, me) {
  const p = b.p;
  if (b.type === 'did') {
    if (b.note?.awake) return awakeLine(b, p);
    const c = ctx(b, p); let l = b.o.id === 'work' && c.q >= .45 && c.q <= .95 && c.k % 3 ? WORK[p.id] : T[b.o.id]; let t = fill(pick(l, c), p);
    if (b.mile === 100) t += ' ' + fill(DONE[p.proj.id], p);
    return t;
  }
  const q = b.q, c = ctx(b, p), set = S[b.o.id], l = b.yes ? set.y : set.n;
  const x = { A: p.d.name, topic: b.note.topic ? BELIEFS[b.note.topic].t : '', agree: '', news: b.note.news ? newsLine(b.note.news, p.w) : '', about: b.note.about ? newsLine(b.note.about, p.w) : '', venue: b.o.venue ? (b.o.venue[0] === 'h' ? 'dinner' : VEN[b.o.venue]) : '', when: b.o.when ? clock(b.o.when) : '' };
  if (b.note.topic) x.agree = fill(b.note.agree > .35 ? '{Q} feels exactly the same.' : b.note.agree > .08 ? '{Q} nods.' : b.note.agree < -.08 ? '{Q} doesn’t see it like that at all.' : '{Q} hadn’t thought about it.', p, q);
  let t = pick(l.length ? l : set.y, c).replace(/\{(topic|agree|news|about|venue|when|A)\}/g, (_, k) => x[k]);
  if (b.o.id === 'invite') t = t.replace('to walk by', 'to walk by').replace('asks {Q} to the', 'asks {Q} to the').replace('to dinner', 'to dinner');
  return fill(t, p, q);
}
// one line on what it did inside, taken from the largest actual change
const UP = [['{N} wants more of that.', 'That lit something up.', '{N} is already thinking about next time.'], ['It feels good.', 'It feels good right down to {p} feet.', 'Simple as that. It feels good.'], ['{P} heart is going.', '{N} is wide awake now.', 'Everything is a bit louder.'], ['Something in {o} lets go.', '{P} shoulders come down.', '{S} [breathes|breathe] out.'], ['{S} [stands|stand] a little taller.', '{N} likes {r} for a minute.', 'That counted for something.'], ['It’s warm, being near someone.', '{S} [feels|feel] less alone.', 'The warmth stays for a while.']];
const DN = [['The shine goes off things.'], ['It leaves {o} flat.'], ['{P} pulse comes down.'], ['{S} [tightens|tighten] up.', '{P} jaw sets.'], ['{S} [feels|feel] smaller.', '{N} doesn’t like {r} much just now.'], ['The room feels emptier.']];
export function inside(b, p, mine = true) {
  const d = mine ? b.d : b.dq, g = mine ? b.guilt : b.guiltQ, st = mine ? b.o.st : null;
  if (g > .2 && st?.topCon) return fill(`Afterwards: “${BELIEFS[st.topCon].t}.” So what was that?`, p);
  let bi = 0; d.forEach((x, i) => { if (Math.abs(x) * (i === 2 ? .8 : 1) > Math.abs(d[bi])) bi = i; });
  if (Math.abs(d[bi]) < .19 || (bi === 2 && d[2] < 0)) return ''; const l = (d[bi] > 0 ? UP : DN)[bi]; return fill(l[Math.floor(rnd(p.w.seed, p.w.t, p.i, 'ins') * l.length)], p, b.q);
}
export const clock = t => { const h = Math.floor(hourOf(t)), m = Math.round((hourOf(t) % 1) * 60); return `${h}:${String(m).padStart(2, '0')}`; };
export const DOW = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function changeLine(p, c) {
  const t = c.id && BELIEFS[c.id].t;
  switch (c.kind) {
    case 'new': return ['A new belief', `“${t}”`, fill('Nobody told {o}. It came out of what {s} [has|have] been living.', p)];
    case 'pulled': return ['A new belief', `“${t}”`, fill(`It came with being more and more of ${/^[aeiou]/i.test(IDENTITIES[c.ident].name) ? 'an' : 'a'} ${IDENTITIES[c.ident].name}.`, p)];
    case 'lost': return ['Gone', `“${t}”`, fill('{S} [doesn’t|don’t] believe it any more.', p)];
    case 'up': return ['Stronger', `“${t}”`, fill('{S} [is|are] surer of it than {s} [was|were].', p)];
    case 'down': return ['Weaker', `“${t}”`, fill('It’s wearing thin.', p)];
    case 'became': return ['Someone new', cap((/^[aeiou]/i.test(IDENTITIES[c.ident].name) ? 'an ' : 'a ') + IDENTITIES[c.ident].name), fill('Enough of {p} beliefs now belong to one name.', p)];
    case 'fired': return ['Fired', fill('{N} has lost {p} job.', p), 'Too many missed shifts.'];
  }
}
// what one person does to another's chemistry, in words
const RW = [['excites', 'bores'], ['delights', 'deadens'], ['unsettles', 'calms'], ['relaxes', 'tightens'], ['lifts', 'shrinks'], ['warms', 'chills']];
export function relWords(p, q) {
  const T = p.tr['w:' + q.id], r = T.rel; const l = r.map((x, i) => [Math.abs(x) * (i === 5 ? .75 : 1), i, x > 0 ? 0 : 1]).filter(x => x[0] > .12).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => RW[x[1]][x[2]]);
  if (T.hurt > .3) return l.length ? `${cap(q.d.name)} hurt ${PR[p.d.g][1]}, and still ${l[0]} ${PR[p.d.g][1]}` : `${q.d.name} hurt ${PR[p.d.g][1]}`;
  return l.length ? `${q.d.name} ${l.join(' and ')} ${PR[p.d.g][1]}` : `${q.d.name} is a face ${PR[p.d.g][0]} ${p.d.g === 'n' ? 'know' : 'knows'}`;
}
export const pron = p => PR[p.d.g];
void closeness; void isBed; void has; void dayOf; void TPD; void SOLO; void SOCIAL;

const PAST = { chat: ['talked', 'didn’t want to talk'], joke: ['laughed together', 'a joke fell flat'], confide: ['admitted something personal', 'didn’t want to hear it'], comfort: ['a hand on the back', 'didn’t want a hand on the back'], compliment: ['“you were right”', '“you were right”, and an odd look'], decide: ['“sit down and stay”', '“sit down”, and a no'], defer: ['“what do we do now?”', 'nobody could decide what to do'], flirt: ['flirted', 'a flirt that went nowhere'], kiss: ['kissed', 'a kiss refused'], hold: ['held each other', 'moved away'], bed: ['spent the night', 'said no to the night'], bedLead: ['spent the night, one telling the other what to do', 'said no to the night'], bedYield: ['spent the night, one doing as the other said', 'said no to the night'], gossip: ['shared gossip', 'didn’t want gossip'], confront: ['had a row', ''], apologise: ['said sorry', 'said sorry, not accepted'], text: ['texted', 'a text left unanswered'], invite: ['made a plan', 'turned down a plan'], round: ['had a drink', 'said no to a drink'], askdance: ['danced', 'didn’t want to dance'], smokewith: ['shared a cigarette', 'didn’t want a cigarette'], threat: ['a threat, and money', ''], uup: ['“are you up?”', '“are you up?”, unanswered'], photo: ['a private photo', 'a photo that got no answer'] };
// the same for moments inside a scene
const MP = { brag: ['one of them boasted', 'one of them boasted, and it fell flat'], complain: ['complained about the week', 'complained, and nobody listened'],  opinion: ['said what they thought', 'didn’t want to hear it'], gossip: ['passed on some news', 'didn’t want the news'], dark: ['talked in the dark', 'pretended to be asleep'], come: ['had sex', ''], join: ['had sex', '“not yet”'], press: ['had sex', '“not yet”'], anal: ['tried anal sex', '“no”, and that was settled'], oral: ['went down on the other', ''], limp: ['stopped being turned on halfway', ''], hurts: ['sex that hurt', ''], fake: ['faked an orgasm', ''], enough: ['stopped without coming', ''], again: ['twice in one night', ''], didnt: ['said what didn’t work', ''], nocondom: ['didn’t use anything', '“with, or not at all”'], tie: ['tied hands', '“not today”'], deep: ['a very personal question', 'a personal question, dodged'], confess: ['told a secret', 'nearly told a secret'], comeclean: ['the truth came out', ''], lie: ['a lie', 'a lie that didn’t work'], askwhere: ['“where were you?”', '“where were you?”'], heard: ['brought up something they’d heard', ''], needle: ['said something cruel', ''], love: ['said “I love you”', 'said “I love you”, and got “oh”'], kiss: ['kissed', 'a kiss refused'], wallkiss: ['kissed against a wall', '“slow down”'], beltkiss: ['pulled in by the belt and kissed', '“not like this”'], grind: ['danced very close', 'danced out of reach'], asknice: ['“say please”', '“say please”, and a no'], stopkiss: ['stopped just before a kiss', 'stopped just before a kiss, and it broke the mood'], handstill: ['“keep your hands still”', '“keep your hands still”, and a no'], kneel: ['one of them knelt', 'knelt, and wished they hadn’t'], rules: ['agreed on a safe word', 'didn’t want to talk about limits'], youdecide: ['“tonight you decide everything”', '“tonight you decide”, and a laugh'], wristsout: ['held out both wrists', 'held out both wrists, and got a handshake'], pill: ['took a pill together', 'no pills'], toilet: ['two in one cubicle', 'no lines'], jumpin: ['jumped in the river', 'didn’t jump in the river'], breakin: ['climbed the lido fence', 'didn’t climb the fence'], gomine: ['went home together', '“I’d better not”'], gonight: ['went to the Boathouse', 'said no to the Boathouse'], accuse: ['accused each other', ''], shout: ['shouted', ''], plate: ['a plate got thrown', ''], glassfloor: ['a glass got thrown', ''], keys: ['keys got thrown', ''], cry: ['one of them cried', ''], makeup: ['a fight that ended in a kiss', 'a fight that didn’t end in a kiss'], reach: ['a hand in the dark', 'a hand in the dark, patted'], further: ['said yes to sex', '“not tonight”'], howlie: ['“on your back”', '“on your back”, and a no'], keepstill: ['“keep still”', '“keep still”, and a no'], kisshere: ['“kiss me here”', '“kiss me here”, and a no'], hippace: ['one set the pace with both hands', '“hey, slower”'], asknext: ['asked to be told what to do', 'asked to be told, and nobody knew'], handsup: ['kept both hands above the head', 'both waited'], wrists: ['held wrists down', '“no”, and it stopped'], stop: ['stopped, and it was all right', ''], finish: ['a night nobody else knows about', 'it didn’t quite happen'], askstay: ['stayed till morning', 'didn’t stay'], wasthat: ['asked what it was', 'asked what it was'] };
export function memLine(p, m) {
  const q = m.who && p.w.by[m.who];
  if (m.kind === 'flood') return 'carried sandbags together in the flood';
  if (m.kind === 'stood') return 'stood {o} up'.replace('{o}', PR[p.d.g][1]);
  if (m.kind === 'hurt') return fill('{N} found out: ', p) + newsLine(p.w.events[m.about], p.w);
  if (m.kind === 'fired') return 'lost the job';
  if (m.kind === 'move') return (MP[m.act] || [low(fill(L[m.act].label, m.me ? p : q, m.me ? q : p)), ''])[m.yes ? 0 : 1] || 'a no';
  if (m.kind === 'scene') return (m.worth > .1 ? 'a good hour together' : m.worth < -.05 ? 'an hour that went wrong' : 'time together') + (MP[m.act]?.[m.yes ? 0 : 1] ? ', and ' + MP[m.act][m.yes ? 0 : 1] : '');
  if (m.kind === 'leak') return fill('{N} found out {Q} had talked', p, q);
  if (m.kind === 'caught') return 'got caught';
  if (m.kind === 'social') return fill((PAST[m.act] || ['', ''])[m.yes ? 0 : 1], p, q) + (m.topic && m.yes ? ' (“' + BELIEFS[m.topic].t + '”)' : '');
  return keyName(SOLO[m.act]?.key || '');
}

// what this moment taught the person, compared with what they expected
const ADJ = ['exciting', 'enjoyable', 'nerve-racking', 'relaxing', 'good for {p} pride', 'warm'];
export function lessonLine(p, l) { if (!l || l.size < .012) return ''; const k = l.key[0] === 'a' && !KEYN[l.key] ? '' : keyName(l.key); if (!k) return ''; return fill(`${cap(k)}: ${l.up ? 'more' : 'less'} ${ADJ[l.c]} than {s} expected.`, p); }
// a few words for routine, shown while the day runs past
const SHORT = { smoke: 'Smokes', weed: 'Gets high', pill: 'Takes ecstasy', line: 'Snorts a line', sleeper: 'A sleeping pill', rave: 'Dances at the Undertow', set: 'Plays the Undertow', cards: 'Cards', steal: 'Steals something', drive: 'Drives around', swipe: 'The dating app', karaoke: 'Karaoke', spar: 'Boxes', tattoo: 'A tattoo', watch: 'Watches rope at the Boathouse', scene: 'Gets tied up at the Boathouse', confession: 'Confession', callhome: 'Calls home', fish: 'Fishes', flicks: 'Film night', visit: 'Waits at a door', awake: 'Awake', sleep: 'Sleeps', nap: 'Naps', cook: 'Cooks', snack: 'Eats something', coffee: 'Coffee', lunch: 'Eats at the Kettle', packed: 'Packed lunch', drink: 'A drink', scroll: 'Phone', tv: 'TV', bath: 'Bath', touchself: 'Masturbates', chores: 'Cleans the house', read: 'Reads', slots: 'The slot machine', dance: 'Dances', train: 'Lifts weights', run: 'Runs', walk: 'Walks by the river', swim: 'Swims', pray: 'Prays', service: 'Church service', help: 'Volunteers', paint: 'Paints', music: 'Practises songs', jam: 'Open mic', work: 'Works', coast: 'Pretends to work', extra: 'Works late' };
export const shortLine = (b, me) => b.type === 'did' ? SHORT[b.o.id] : fill(b.yes ? { chat: 'Talks with {Q}', joke: 'Laughs with {Q}', text: 'Texts with {Q}', gossip: 'Gossips with {Q}', compliment: b.p === me ? 'Tells {Q} {qs} [[was|were]] right' : '{Q} says {s} [was|were] right', decide: b.p === me ? 'Tells {Q} to sit and stay' : '{Q} tells {o} to sit and stay', defer: b.p === me ? 'Asks {Q} what to do' : '{Q} asks {o} what to do', flirt: 'Flirts with {Q}', comfort: b.p === me ? 'A hand on {Q}’s back' : '{Q}’s hand on {p} back', hold: 'Holds {Q}', confide: b.p === me ? 'Admits something to {Q}' : '{Q} admits something', invite: 'Makes a plan with {Q}', apologise: 'Makes up with {Q}' }[b.o.id] || 'Sees {Q}' : b.p === me ? '{Q} isn’t in the mood' : 'Not in the mood for {Q}', me, b.p === me ? b.q : b.p);

// ---------------------------------------------------------------- the second layer, in words
// a line that mentions a glass needs a glass, one that mentions tonight needs a night
const PROPS = [[/\b(glass|glasses|drink|table|stool|bill|beer mat|plate)\b/, c => ['bar', 'club', 'cafe', 'motel'].includes(c.place) || c.home && !c.bed], [/tonight|evening|the night\b|the lamp/i, c => !c.day], [/beer mat/, c => c.place === 'bar'], [/finish(es|ing)? .*(glass|drink)|the bill|across the noise/i, c => ['bar', 'club'].includes(c.place)], [/\bcoat|stand there|lamp post|“Sit|all right standing|turns left|Lead the way|chair/, c => !c.bed], [/too dark|to the lamp|in the dark|lamp to the wall/, c => c.h > 18 || c.h < 7.5], [/lamp post/, c => !c.day && ['river', 'bar', 'club'].includes(c.place)], [/by the bins/, c => ['bar', 'club', 'cafe'].includes(c.place)], [/shirt|collar|buttons/, c => !c.bed], [/wall\.|shelf/, c => c.place !== 'river']];
const fits = (l, c) => { const f = l.filter(x => { const t = typeof x === 'string' ? x : x[1]; return PROPS.every(([re, ok]) => !re.test(t) || ok(c)); }); return f.some(x => typeof x === 'string' || x[0](c)) ? f : l; };
const crowdAt = s => s.a.w.people.some(x => x !== s.a && x !== s.b && x.at === s.at && !x.asleep);
function sctx(e, p, q) {
  const s = e.s, v = e.view, h = hourOf(p.w.t), pre = e.p === p ? e.pre : e.preQ, preQ = e.p === p ? e.preQ : e.pre, home = v.at.startsWith('h:') && v.at !== 'h:car';
  return { g: p.d.g, first: e.first, heat: v.heat, tense: v.tense, depth: v.depth, lead: s.a === p ? v.lead : -v.lead, near: v.near, pose: v.pose, bed: v.pose === 'bed', place: v.at, home, crowd: crowdAt(s), h, day: h < 17 && h > 5, drunk: Math.max(drunk(p), drunk(q)), married: p.d.spouse === q.id, known: closeness(p, q), S: pre[4], qlow: preQ[4] < -.12 || preQ[3] < -.3, nod: e.guilt > .15, to: e.note?.to, after: v.after, topic: e.note?.topic, secret: e.note?.secret, sn: s.n - s.skinAt, joined: s.x?.joined, qcame: s.x?.came[s.a === p ? 1 : 0], recent: s.x && s.n - s.x.cameAt < 5, qfaked: s.x?.faked[s.a === p ? 1 : 0], prev: s.prev && s.n > 1 ? { id: s.prev.id, like: MOVES[s.prev.id]?.like, yes: s.prev.yes, mine: s.prev.p === p } : null, k: Math.floor(rnd(p.w.seed, p.w.t * 7 + s.n, p.i, 'mline') * 9973) };
}
const used = {}, SAYN = ['story', 'deep', 'dark', 'brag', 'complain'];
// their own lines first, each at most twice, then ones that anybody could say
const ANY = { brag: ['I haven’t been late once this month.', 'Somebody told me I looked well. A stranger.'], complain: ['I haven’t had one proper day off this month.', 'My phone bill’s doubled, and they put me on hold for an hour.'], deep: ['Why did you never leave?', 'What do you regret?', 'Are you happy here?', 'Who do you miss?'], dark: ['I don’t want tomorrow to start.', 'I was a bit unfair today. I know.', 'Sometimes I forget to be happy, and then I remember.', 'What if this is it?'] };
function sayOf(p, id) { const bank = SAYS[p.id][id], u = used[p.id + id] || 0, more = ANY[id]; return u < bank.length * 2 ? bank[u % bank.length] : more ? more[(u + p.i) % more.length] : null; }
export function tellMove(e, me) {
  const p = e.p, q = e.q, id = e.o.id, c = sctx(e, p, q), set = L[id]; let l = e.yes || !set.n.length ? set.y : set.n;
  if (SAYN.includes(id)) { c.say = sayOf(p, id); used[p.id + id] = (used[p.id + id] || 0) + 1; }
  const n = e.note, x = { say: c.say, topic: n.topic ? BELIEFS[n.topic].t : '', secret: n.secret?.t || '', told: n.told || 'this', news: n.news ? newsLine(n.news, p.w) : '', about: n.about ? newsLine(n.about, p.w) : '', leak: n.leak ? `“Who told you?” Only ${p.w.by[n.leak].d.name} knew.` : '', agree: n.topic ? fill(n.agree > .35 ? '“Exactly,” says {Q}. “Exactly that.”' : n.agree > .08 ? '{Q} nods.' : n.agree < -.08 ? '“Do you really believe that?” says {Q}.' : '{Q} had never thought about it.', p, q) : '' };
  let t = fill(pick(fits(l, c), c).replace(/\{(say|topic|secret|news|about|leak|agree|told)\}/g, (_, k) => x[k] || ''), p, q).replace(/ +/g, ' ').trim();
  if (n.meh && e.yes && c.k % 5 < 2 && (e.o.a.heat || e.o.a.cat === 'power')) t += ' ' + fill(MEH[c.k % MEH.length], p, q);
  if (n.caught) t += ' Then a torch, and a voice: “Evening.”';
  void me; return t;
}
export const resetUsed = () => { for (const k in used) delete used[k]; readAt.clear(); reads = 0; };
export function tellEnd(e) {
  const s = e.s, owns = x => s.at === 'h:' + x.d.home, by = e.by || s.a, oth = by === s.a ? s.b : s.a, swap = owns(by) && !owns(oth), p = swap ? oth : by, q = swap ? by : oth, h = hourOf(p.w.t), c = { own: owns(p), married: p.d.spouse === q.id, home: s.at.startsWith('h:') && s.at !== 'h:car', after: s.after, tense: s.tense, heat: s.heat, warm: s.warm, n: s.n, near: s.near, day: h < 17 && h > 5, k: Math.floor(rnd(p.w.seed, p.w.t, p.i, 'endl') * 9973) };
  return fill(pick(fits(ENDS[e.why] || ENDS.leave, { ...c, place: s.at, bed: s.pose === 'bed' }), c), p, q);
}
export function whereLine(s, me) {
  const q = s.a === me ? s.b : s.a, h = hourOf(me.w.t), k = Math.floor(rnd(me.w.seed, me.w.t, me.i, 'wh') * 97), at = s.at === 'h:car' ? 'car' : s.at; if (!s.at.startsWith('h:') || at === 'car') return PLACE_IN[at] ? PLACE_IN[at][k % PLACE_IN[at].length] : '';
  const c = { bed: s.pose === 'bed', married: me.d.spouse === q.id, h, k }, own = me.d.home === s.at.slice(2); if (own && !c.married) return s.pose === 'bed' ? 'The bedroom. One lamp on.' : fill('{Q} is standing in {o} kitchen, looking at the fridge magnets.'.replace('{o}', PR[me.d.g][2]), me, q);
  return fill(pick(HOME_IN, c).replace('{H}', q.d.name + '’s').replace('{Q}', '{N}'), me, q);
}
// what the other one looks like, for somebody paying attention
const f0q = q => feltAll(q);
export function tellClue(q, s, me) {
  if (s.skin && s.x) { // in bed the clues are about the body, and they say what is worth doing next
    const i = s.a === q ? 0 : 1, r = s.x.ar[i], l = [[s.x.limp[i], '{Q} is embarrassed.'], [s.x.came[i], '{Q} is done, and a bit dazed.'], [r > .82, '{Q} is very close.'], [r < .3 && s.n - s.skinAt > 4, '{Q}’s mind is somewhere else.'], [f0q(q)[2] > .5, '{Q} is tense.'], [q.need.sleep > .8, '{Q} is very tired.'], [r > .6, '{Q} is breathing hard.'], [r > .4, '{Q} is getting into it.']].find(x => x[0]);
    return l ? fill(l[1], me, q) : '';
  }
  const f0 = feltAll(q), f = f0.map((x, i) => x - (q.avgN ? q.avg[i] / q.avgN : 0) * .75), a = s.a === me ? s.lead : -s.lead, l = [
    [drunk(q) > .7, '{Q}’s eyes are half a second behind.'], [f[2] > .55, '{Q}’s knee won’t keep still.'], [f[3] < -.4, '{Q} is holding on to {qp} glass with both hands.'.replace('glass', 'sleeves')], [s.heat > .55 && s.near > .5, '{Q}’s breathing has changed.'], [f[4] < -.35, '{Q} keeps apologising with {qp} face.'], [q.need.sleep > .7, '{Q} is blinking slowly.'], [a > .35 && s.heat > .3, '{Q} waits to see what {s} [does|do] next.'], [a < -.35 && s.heat > .3, '{Q} has stopped asking and started telling.'], [s.tense > .4, '{Q} isn’t looking at {o}.'], [f[0] > .45, '{Q} is leaning in with {qp} whole body.'], [f[5] > .45, '{Q} looks at {o} as if {s} [was|were] a warm window.'], [f[1] > .4, '{Q} can’t stop smiling.'], [s.warm < 0, '{Q} looks at the door.'], [f[3] > .4, '{Q} has gone soft and slow.']].filter(x => x[0]); if (!l.length) return '';
  return fill(l[Math.floor(rnd(me.w.seed, me.w.t * 7 + s.n, me.i, 'clue') * Math.min(3, l.length))][1], me, q);
}
// the inside of a small step, scaled up because the step is small
export const insideMove = (e, me) => { const mine = e.p === me, d = (mine ? e.d : e.dq).map(x => x / .36); return inside({ ...e, d, dq: d }, me, mine); };

// one line for a whole scene, when it runs past
export function sceneShort(s, me) {
  const q = s.a === me ? s.b : s.a; if (s.sex) return `${hourOf(s.start) >= 7 && hourOf(s.start) < 18 ? 'In bed' : 'The night'} with ${q.d.name}`; const m = {}; for (const x of s.ids) if (!x.endsWith('!')) { const id = x.slice(2); m[id] = 1; }
  const w = [['makeup', 'A row with {Q} that ended in a kiss'], ['shout', 'A shouting match with {Q}'], ['accuse', 'A row with {Q}'], ['wallkiss', 'Kisses {Q} against a wall'], ['beltkiss', 'Kisses {Q}'], ['kiss', 'Kisses {Q}'], ['confess', 'A secret, with {Q}'], ['jumpin', 'In the river with {Q}'], ['askdance', 'Dances with {Q}'], ['reach', 'In bed with {Q}'], ['spoon', 'In bed with {Q}'], ['hand', 'Holds hands with {Q}'], ['deep', 'A personal talk with {Q}'], ['round', 'Drinks with {Q}'], ['cookwith', 'Cooks with {Q}'], ['film', 'A film with {Q}'], ['needle', 'A few sharp words with {Q}'], ['smoke', 'A cigarette with {Q}'], ['gossip', 'Gossips with {Q}'], ['joke', 'Laughs with {Q}'], ['tease', 'Laughs with {Q}']].find(x => m[x[0]]);
  return fill(w ? w[1] : 'Talks with {Q}', me, q);
}
// ---------------------------------------------------------------- lying awake, dreams, the morning after
function awakeLine(b, p) {
  const m = b.note.about, n = b.note.awake, q = m?.who && p.w.by[m.who], h = hourOf(p.w.t), L2 = [];
  if (!m) L2.push('{N} lies there. The dark has a shape and it’s the shape of the wardrobe.', '{N} turns the pillow over. The other side is warm too.');
  else if (q) { const x = memLine(p, m); L2.push(m.worth < 0 || m.yes === false ? `${clock(p.w.t)}. It’s ${q.d.name} again. ${cap(x)}. {N} says what {s} should have said, to the ceiling, very well.` : `${clock(p.w.t)}. {N} can’t sleep. ${q.d.name}: ${x}. {S} [plays|play] it again, from the start.`, `{N} was nearly gone. Then: ${q.d.name}. ${cap(x)}. Wide awake.`); }
  else L2.push(m.win ? `${clock(p.w.t)}. The reels are still turning on the inside of {p} eyelids.` : m.guilt > .1 ? `${clock(p.w.t)}. {N} lies there with it. ${cap(keyName(SOLO[m.act]?.key || ''))}. Again. What for?` : `${clock(p.w.t)}. {P} body is tired. {P} head is doing ${keyName(SOLO[m.act]?.key || 'a:work')}.`);
  if (n > 3) L2.push(`${clock(p.w.t)}. {N} does the sum: if {s} [falls|fall] asleep now, ${Math.max(1, Math.round(7 - (h < 12 ? h : h - 24)))} hours.`);
  return fill(L2[Math.floor(rnd(p.w.seed, p.w.t, p.i, 'aw') * L2.length)], p, q);
}
const DREAM_AT = { coffee: 'the cup has no bottom', drink: 'the river is wine and nobody minds', slots: 'every door in town has a handle you pull', cards: 'the cards all have the same face', run: '{p} legs run on ahead without {o}', swim: 'the whole town is under water, and it’s fine', work: '{s} [is|are] at work in {p} pyjamas', extra: 'the office has no doors', pray: 'the church is full of birds', service: 'everyone is singing except {o}', paint: 'the paint keeps moving', music: 'the piano has too many keys', dance: 'the floor goes on for miles', rave: 'the floor goes on for miles', cook: 'the kitchen has too many drawers', walk: 'the river runs uphill', steal: '{p} pockets are full of other people’s keys', drive: 'the car has no brakes and doesn’t need them', scroll: 'every face is a very small screen', read: 'the book is about {o}, and it’s nearly finished', smoke: 'there’s smoke coming out of {p} sleeves', train: 'the weights weigh nothing', pill: 'everyone’s heart is on the outside', line: '{p} teeth are ringing', kiss: 'somebody is kissing {o} and has no face', confront: '{s} [shouts|shout] and only moths come out', shout: '{s} [shouts|shout] and only moths come out', kneel: 'the floor is warm and {s} [is|are] not allowed to get up, and it’s wonderful', scene: 'somebody is counting, very slowly', confess: 'everybody in town knows, and nobody minds', bed: 'the bed is in the middle of the high street', finish: 'the bed is in the middle of the high street' };
const DREAM_X = ['the house has a room {s} never noticed', 'it’s snowing indoors', 'the clocks all say Thursday', '{s} [has|have] an exam in a language that doesn’t exist', 'the stairs only go up', 'somebody has moved the river', 'all the street names are {p} own', 'there’s a horse in the kitchen, and it’s polite about it', '{p} phone keeps ringing underwater', 'the town is the size of a table', '{s} [is|are] nine years old and driving', 'every window has the same person in it'];
export function dreamLine(p, d) {
  const q = d.who && p.w.by[d.who], K = d.k + dayOf(p.w.t) * 7, wa = [d.a.who, d.b.who].map(x => x && p.w.by[x]).find(x => x && x !== q), a = DREAM_AT[d.a.act] || DREAM_X[K % DREAM_X.length]; let b = DREAM_AT[d.b.act] || DREAM_X[(K * 5 + 3) % DREAM_X.length]; if (b === a) b = DREAM_X[(K * 5 + 4) % DREAM_X.length];
  const W2 = [' {W} is there, but smaller.', ' {W} is selling tickets.', ' {W} says “finally”, and won’t say why.', ' {W} is in every photograph.', ' {W} has the wrong voice.'], good = d.d[0] + d.d[1] > .05, bad = d.d[4] < -.03, Q2 = good ? [' {Q} takes {p} hand as if it had always been like that.', ' {Q} says {p} name, once, correctly.', ' {Q} opens a door and it’s summer.'] : bad ? [' {Q} is walking away, not fast.', ' {Q} looks at {o} and doesn’t know who {s} [is|are].', ' {Q} is on the other bank, talking to someone else.'] : [' {Q} is there too, saying something {s} can’t hear.', ' {Q} is asleep in the dream as well.', ' {Q} is counting something. {S} never [finds|find] out what.'];
  return fill(`{N} dreams that ${a}, and ${b}.` + (wa && K % 3 ? W2[K % 5].replace('{W}', wa.d.name) : '') + (q ? Q2[K % 3] : ''), p, q);
}
export function afterLine(p, a, wth) {
  if (!a) return ''; const q = wth?.find(id => id !== p.d.spouse), w = q && p.w.by[q].d.name, out = [];
  if (a.blur) out.push('The end of last night is missing. It had a bus shelter in it, and shouting, or singing.'); else if (a.hang > .35) out.push('{P} tongue has been replaced. The light is doing something personal.'); else if (a.hang > .05) out.push('There’s a small hammer behind {p} left eye.');
  if (a.crash > .5) out.push('Everything {s} loved at two in the morning has gone back in its box. {N} feels like the box.');
  if (w) out.push(`${w} is still here, asleep, one arm across the bed as if holding it down.`);
  if (a.awake > 5 && !out.length) out.push('{N} slept, technically.');
  return fill(out.slice(0, 2).join(' '), p);
}
