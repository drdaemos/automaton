// Turns what the simulation did into words. Every line is picked by the values
// of that moment (how it felt, how used to it the body is, what it was compared
// with). Nothing in here feeds back into the simulation.
import { SOLO, SOCIAL, PLACES, BELIEFS, IDENTITIES, PROJECTS, PEOPLE } from './content.js';
import { hourOf, dayOf, felt, isBed, drunk, closeness, TPD, rnd } from './engine.js';

const PR = { f: ['she', 'her', 'her', 'herself', 0], m: ['he', 'him', 'his', 'himself', 0], n: ['they', 'them', 'their', 'themselves', 1] };
const cap = s => s[0].toUpperCase() + s.slice(1);
// {N} name {s} she {S} She {o} her {p} her {r} herself, the same with Q for the other
// person ({Q} {qs} ...). [is|are] follows the pronoun of N, [[is|are]] that of Q.
export function fill(t, p, q, x = {}) {
  const a = PR[p.d.g], b = q ? PR[q.d.g] : a;
  return t.replace(/\[\[(.*?)\|(.*?)\]\]/g, (_, i, j) => b[4] ? j : i).replace(/\[(.*?)\|(.*?)\]/g, (_, i, j) => a[4] ? j : i)
    .replace(/\{(\w+)\}/g, (m, k) => ({ N: p.d.name, s: a[0], S: cap(a[0]), o: a[1], p: a[2], P: cap(a[2]), r: a[3], Q: q?.d.name, qs: b[0], QS: cap(b[0]), qo: b[1], qp: b[2], QP: cap(b[2]), qr: b[3], ...x })[k] ?? m);
}
const pick = (list, c) => { const ok = list.filter(x => typeof x === 'string' || x[0](c)); const sp = ok.filter(x => typeof x !== 'string'); const get = y => typeof y === 'string' ? y : y[1];
  // prefer a line that fits the moment and has not been read lately
  const order = [...sp, ...ok.filter(x => typeof x === 'string')].map(get), fresh = order.filter(x => !recent.includes(x)); const from = fresh.length ? (sp.length && fresh.some(x => sp.map(get).includes(x)) ? fresh.filter(x => sp.map(get).includes(x)) : fresh) : order;
  const y = from[c.k % from.length]; recent.push(y); if (recent.length > 26) recent.shift(); return y; };
const recent = [];

export const placeName = (at, p) => { if (!at.startsWith('h:')) return PLACES[at].name; const who = at.slice(2); if (who === 'car') return 'the car park above the river'; if (p && p.d.home === who) return 'home'; if (who === 'brandt') return 'the Brandts’ house'; return PEOPLE.find(x => x.home === who).name + '’s place'; };

// ---------------------------------------------------------------- names of options
const VERB = {
  sleep: 'Go to bed', nap: 'Lie down for an hour', cook: 'Cook something', snack: 'Eat whatever’s in the fridge', coffee: 'Get a coffee', lunch: 'Sit down to a proper lunch', packed: 'Eat a packed lunch',
  drink: 'Have a drink', scroll: 'Scroll {p} phone', tv: 'Watch TV', bath: 'Run a bath', touchself: 'Take care of {r}', chores: 'Do the chores', read: 'Read', slots: 'Play the machine', dance: 'Dance', train: 'Train', run: 'Go for a run', walk: 'Walk by the river', swim: 'Swim in the cold river',
  pray: 'Pray', service: 'Go to the service', help: 'Help out', paint: 'Paint', music: 'Play music', jam: 'Play at the open mic', work: 'Get on with work', coast: 'Coast through work', extra: 'Put in extra hours',
};
const SVERB = { chat: 'Talk to {Q}', joke: 'Make {Q} laugh', confide: 'Tell {Q} something true', comfort: 'Comfort {Q}', compliment: 'Say something kind to {Q}', decide: 'Take charge with {Q}', defer: 'Let {Q} decide', flirt: 'Flirt with {Q}', kiss: 'Kiss {Q}', hold: 'Hold {Q}', bed: 'Go to bed with {Q}', bedLead: 'Take {Q} to bed and be in control', bedYield: 'Go to bed with {Q} and hand over control', gossip: 'Pass on some news to {Q}', confront: 'Have it out with {Q}', apologise: 'Say sorry to {Q}', text: 'Text {Q}', invite: 'Ask {Q} out: ' };
const VENUE = { bar: 'a drink at the Anchor', river: 'a walk by the river', cafe: 'coffee at the Kettle' };
export function label(p, o) {
  if (o.solo) { let t = fill(VERB[o.id], p); if (o.at !== p.at && o.id !== 'sleep') { const near = { run: 1, walk: 1, swim: 1, service: 1 }; if (!near[o.id]) t += o.at.startsWith('h:') ? ' at home' : ' at ' + placeName(o.at, p); } if (o.id === 'music') t = p.proj.id === 'album' ? t.replace('Play music', 'Work on the album') : t; if (o.id === 'help') t = o.at === 'church' ? 'Help out at St. Brannoc’s' : 'Help out at the library'; if (o.id === 'pray') t = 'Pray' + (o.at === 'church' ? ' at St. Brannoc’s' : ''); return t; }
  let t = fill(SVERB[o.id], p, o.to); if (o.id === 'invite') t += o.venue[0] === 'h' ? 'dinner at ' + (p.d.spouse ? 'home' : fill('{p} place', p)) : VENUE[o.venue]; return t;
}
// what the option looks like from the receiving end
export const offer = (p, q, o) => fill({ chat: '{Q} wants to talk', joke: '{Q} is being funny', confide: '{Q} wants to tell {o} something', comfort: '{Q} puts an arm round {o}', compliment: '{Q} says something kind', decide: '{Q} starts deciding for both of them', defer: '{Q} leaves it up to {o}', flirt: '{Q} is flirting with {o}', kiss: '{Q} leans in to kiss {o}', hold: '{Q} reaches for {o}', bed: '{Q} wants to spend the night together', bedLead: '{Q} wants {o} tonight, and wants to be the one in control', bedYield: '{Q} wants {o} tonight, and wants {o} to take control', gossip: '{Q} has news', apologise: '{Q} says sorry', text: '{Q} texts', invite: '{Q} asks {o} out for ' }[o.id] || '{Q} wants something', p, q) + (o.id === 'invite' ? (o.venue[0] === 'h' ? 'dinner at ' + fill('{qp} place', p, q) : VENUE[o.venue]) : '');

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
    case 'sated': return 'only just did';
    case 'money': return 'money'; case 'trip': return 'the way there'; case 'tired': return 'too tired'; case 'hurt': return w.v > 0 ? 'still angry' : 'still hurt';
  }
  return '';
}
const KEYN = { 'a:coffee': 'coffee', 'a:drink': 'drink', 'a:scroll': 'the phone', 'a:slots': 'the machine', 'a:run': 'running', 'a:train': 'the gym', 'a:pray': 'prayer', 'a:paint': 'painting', 'a:music': 'music', 'a:swim': 'cold water', 'a:walk': 'walking', 'a:read': 'books', 'a:extra': 'extra hours', 'a:work': 'work', 'a:dance': 'dancing', 'a:tv': 'TV', 'a:bath': 'long baths', 'a:snack': 'snacking', 'a:cook': 'cooking', 'a:help': 'helping out', 'a:service': 'Sunday service', 'a:touchself': 'time alone in the dark', 'a:chores': 'a tidy house', 'a:lunch': 'proper lunches', 'a:coast': 'coasting', 'a:sleep': 'sleep',
  'q:indulge': 'little treats', 'q:idle': 'doing nothing', 'q:alone': 'time alone', 'q:crowd': 'crowds', 'q:effort': 'effort', 'q:risk': 'risk', 'q:body': 'using the body', 'q:nature': 'being outdoors', 'q:sacred': 'the sacred', 'q:care': 'looking after people', 'q:duty': 'duty', 'q:make': 'making things', 'q:mind': 'thinking', 'q:show': 'being watched', 'q:ambition': 'getting ahead', 'q:lead': 'being in control', 'q:yield': 'giving up control', 'q:taboo': 'the forbidden', 'q:lust': 'desire', 'q:tender': 'tenderness', 'q:open': 'being honest', 'q:talk': 'talking', 'q:play': 'playing', 'q:tattle': 'gossip', 'q:conflict': 'conflict', 'q:betrayal': 'cheating', 'q:casual': 'sex without ties',
  'p:home': 'being home', 'p:bar': 'the Anchor', 'p:cafe': 'the Kettle', 'p:river': 'the river', 'p:gym': 'the gym', 'p:church': 'St. Brannoc’s', 'p:library': 'the library', 'p:studio': 'the cannery', 'p:visit': 'other people’s houses', 'p:school': 'the school', 'p:office': 'the office', 'p:clinic': 'the clinic' };
export const keyName = k => k.startsWith('w:') ? PEOPLE.find(x => x.id === k.slice(2)).name : KEYN[k] || (k.startsWith('a:') && SVERB[k.slice(2)] ? fill(SVERB[k.slice(2)], { d: PEOPLE[0] }, { d: { name: 'someone', g: 'n' } }).toLowerCase() : k);
const pullName = (k, p, q) => k[0] === 'w' ? `keep[s|] thinking about ${q ? q.d.name : keyName(k)}` : `${keyName(k)} ${/s$/.test(keyName(k)) && !/^(St|being|making|doing|giving|looking)/.test(keyName(k)) ? 'keep' : 'keeps'} pulling`;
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
  touchself: ['{N} closes the bedroom door for a while.', '{N} has a few minutes that are nobody else’s business.', '{N} lets {p} mind go where it likes.'],
  chores: ['{N} does the washing-up and feels like a person who has things in order.', 'Laundry, bins, the drawer that sticks.', '{N} cleans the bathroom. Small victory.'],
  read: ['{N} reads until the page goes dark.', 'Forty pages. {N} forgot {s} had a body.', '{N} reads the same paragraph twice, then falls in.', [c => c.used < .1 && c.proj, '{N} finds a flood from 1911 in the parish records, and writes three pages.']],
  slots: [[c => c.win >= 90, 'The machine goes mad. Ninety in coins. People turn round.'], [c => c.win > 20, 'Three cherries. The coins are still warm.'], [c => c.win > 0, 'A small win. Enough to put back in.'], [c => c.today > 3, '{N} is still at the machine. It has to pay out soon.'], [c => c.broke, 'That was the shopping money.'], 'Nothing. The reels stop one short.', 'Lemon, lemon, bell.'],
  dance: ['{N} dances until {p} shirt sticks to {p} back.', [c => c.S < 0, 'For two songs {N} forgets to be {r}.'], 'The floor shakes. {N} is in the middle of it.'],
  train: ['{N} lifts until {p} arms shake.', 'Last set. {N} does one more than planned.', [c => c.N > .35, '{N} takes the day out on the heavy bag.']],
  run: [[c => c.tight, 'By the second bridge the knot in {p} chest has gone.'], '{N} runs the river path, breath showing.', 'Eight kilometres. {P} legs hate {o}, the rest of {o} doesn’t.', [c => c.tired > .6, '{N} runs badly, on no sleep, and finishes anyway.']],
  walk: ['{N} walks along the river. A heron, a trolley, two dogs.', 'The river is brown and busy. {N} walks until {p} head is quieter.', [c => c.O < -.2, '{N} walks by the river and says hello to somebody’s dog.']],
  swim: [[c => c.first, 'The cold takes {p} breath. For ten seconds there’s nothing else in the world.'], '{N} goes in up to the neck and shouts.', 'Cold water. Everything {s} [was|were] worrying about shuts up.'],
  pray: [[c => c.tight, '{N} prays without words, just hands.'], [c => c.S < 0, '{N} asks for a sign. The radiator clicks.'], '{N} prays. It’s quiet, and the quiet helps.', 'A short prayer, the one from childhood.'],
  service: ['{N} sings with everyone else, half a beat behind.', 'Sunday. The church is a third full and warm.'],
  help: ['{N} stacks chairs, sorts tins, carries boxes for people.', 'Somebody thanks {N}, and means it.', '{N} spends the time on other people’s problems. {P} own go quiet.'],
  paint: [[c => c.flow > .3, 'It comes out right the first time. {N} steps back and can’t stop looking.'], [c => c.flow < -.25, '{N} scrapes the whole thing off and starts again.'], '{N} paints until {s} can’t see the colours any more.', 'Blue, then less blue.'],
  music: [[c => c.flow > .3, 'There it is. The bit that’s been missing. {N} plays it eleven times.'], [c => c.flow < -.25, 'Every chord sounds like somebody else’s song.'], '{N} plays the same eight bars until they’re {p}s.'.replace('{p}s', 'right'), '{N} records a take, then another one.'],
  jam: [[c => c.flow > .1, 'Open mic. {N} plays, and the room goes quiet in the right place.'], 'Open mic. {N} loses the second verse and gets away with it.'],
  work: [[c => c.q < .45, '{N} reads the same line four times. Nothing goes in.'], [c => c.q > .9, 'Work goes well. {N} is ahead of it for once.'], [c => c.tight, '{N} works with {p} jaw set.'], '{N} works.', '{N} gets through the list. The list grows back.', 'Work. The usual, and one surprise.'],
  coast: ['{N} looks busy.', '{N} moves things from one pile to another.', '{N} does the easy half of the job.'],
  extra: [[c => c.q > .8, '{N} stays on. The building is empty and {s} [gets|get] more done in an hour than all day.'], [c => c.tired > .6, '{N} stays late again, running on nothing.'], '{N} stays late. The cleaner says goodnight.', '{N} puts the hours in where no one can see them.'],
};
const WORK = { nadia: ['{N} settles a fight, a timetable and a father, before ten.', '{N} covers somebody’s maths class.', '{N} signs forty things.'], tom: ['{N} planes a door until it closes with one finger.', '{N} measures twice and hums.'], iris: ['{N} pulls pints and hears the whole town out.', '{N} throws somebody out, nicely.'], elias: ['{N} visits a man who doesn’t want visitors, and stays an hour.', '{N} writes a sermon and crosses out the good line.'], june: ['{N} finds the vein first time.', '{N} holds a stranger’s hand while the doctor talks.'], marcus: ['{N} wins an argument on the phone, standing up.', '{N} signs a lease and moves a wall on a drawing.'], sofia: ['{N} steams milk and draws a fern nobody notices.', '{N} serves forty coffees and thinks about blue.'], ben: ['{N} rewrites one email nine times.', '{N} fixes the spreadsheet and doesn’t tell anyone.'], ruth: ['{N} finds a book for someone who only knew the colour.', '{N} reads to six children and one tired mother.'], dev: ['{N} remembers fourteen orders.', '{N} does the sums again. They come out the same.'], kit: ['{N} takes the hill road with a parcel marked urgent.', '{N} delivers flowers to someone who cries.'], lena: ['{N} shouts at people who pay for it.', '{N} fixes a treadmill with a spoon.'] };

const S = {
  chat: { y: [[c => c.topic, '“{topic},” says {A}. {agree}'], '{N} and {Q} talk about nothing much. It’s easy.', '{N} and {Q} catch up.', [c => c.rap < -.12, '{N} and {Q} talk about the weather, carefully.']], n: ['{N} tries to talk to {Q}. {QS} [[has|have]] to be somewhere.', '{Q} gives one-word answers.'] },
  joke: { y: ['{N} makes {Q} laugh, properly, head back.', '{N} does the voice. {Q} chokes on {qp} drink.', '{N} and {Q} have a joke now that only works for them.'], n: ['{N} makes a joke. {Q} looks at {o}.', 'The joke lands on the floor between them.'] },
  confide: { y: [[c => c.topic, '{N} tells {Q} something {s} [doesn’t|don’t] say out loud: “{topic}.” {agree}'], '{N} tells {Q} the thing. {Q} doesn’t look away.'], n: ['{N} starts to say something real. {Q} changes the subject.'] },
  comfort: { y: ['{N} puts a hand on {Q}’s back and leaves it there.', '{N} says very little, and it’s enough. {Q} breathes out.'], n: ['{N} reaches out. {Q} says {qs}[[’s|’re]] fine.'] },
  compliment: { y: ['{N} says something kind, and {Q} keeps it.', '{N} tells {Q} {qs} [[was|were]] right about something. {Q} goes a little pink.'], n: ['{N} says something nice. {Q} wonders what {s} [wants|want].'] },
  decide: { y: ['“Sit,” says {N}, and orders for both of them. {Q} sits.', '{N} decides. {Q} seems glad somebody has.'], n: ['{N} starts giving orders. {Q} raises an eyebrow.', '{N} takes over. {Q} takes it back.'] },
  defer: { y: ['“You choose,” says {N}, and means it. {Q} chooses.', '{N} lets {Q} run the evening. It’s a relief.'], n: ['“You choose,” says {N}. “I asked you,” says {Q}.'] },
  flirt: { y: [[c => c.first, '{N} says something that could be taken two ways. {Q} takes it the second way.'], '{N} holds {Q}’s look a second too long. {Q} holds it back.', '{Q} touches {N}’s arm while laughing. The arm notices.'], n: ['{N} flirts. {Q} answers the literal question.', '{N} tries a line. {Q} looks for {qp} coat.'] },
  kiss: { y: [[c => c.first, '{N} kisses {Q}. {Q} kisses {o} back.'], '{N} and {Q} kiss, and keep the conversation for later.', 'They kiss like people with somewhere to be.'], n: ['{N} leans in. {Q} turns {qp} head. Cheek.', '{N} tries to kiss {Q}. “No,” says {Q}, kindly, which is worse.'] },
  hold: { y: ['{N} and {Q} hold on to each other for a while.', '{Q} falls asleep on {N}’s shoulder.', '{N} leans into {Q}. Nobody says anything.'], n: ['{N} moves closer. {Q} moves the cushion.'] },
  bed: { y: [[c => c.first, '{N} and {Q} spend the night together for the first time. The light stays on.'], '{N} and {Q} go to bed early and sleep late.', '{N} and {Q} find each other in the dark.'], n: ['{N} asks {Q} to stay. {Q} looks at the clock.', '“Not tonight,” says {Q}.'] },
  bedLead: { y: [[c => c.first, '“Do as I say,” says {N}, half joking. {Q} isn’t joking when {qs} [[says|say]] yes.'], '{N} sets the rules tonight. {Q} keeps every one of them.', '{N} is in charge, and {Q} asks {o} to be.'], n: ['{N} tells {Q} how the night will go. {Q} says no, and goes home.'] },
  bedYield: { y: [[c => c.first, '{N} asks {Q} to take over. Completely. Something in {o} lets go that has never let go before.'], '{N} hands {Q} the reins and stops thinking.', '{N} does what {s}[’s|’re] told, and feels lighter than all week.'], n: ['{N} says what {s} would like. {Q} isn’t sure. They leave it.'] },
  gossip: { y: ['“You didn’t hear this from me,” says {N}. {news}', '{N} leans over to {Q}. {news}'], n: ['{N} has news. {Q} doesn’t want it.'] },
  confront: { y: ['{N} has it out with {Q}. Both of them say one thing too many.', '“Look at me when I’m talking to you,” says {N}. {Q} looks.'], n: [] },
  apologise: { y: ['{N} says sorry to {Q}, without the word “but”.', '“I was wrong,” says {N}. {Q} nods, slowly.'], n: ['{N} says sorry. {Q} says it’s fine, in the voice that means it isn’t.'] },
  text: { y: ['{N} and {Q} text back and forth.', '{N} sends {Q} a photo of a dog. {Q} sends one back.', '{N} types, deletes, types. {Q} answers in ten seconds.'], n: ['{N} texts {Q}. Seen. No answer.', '{N} texts {Q}. Three dots, then nothing.'] },
  invite: { y: ['{N} asks {Q} to {venue}. “Yes,” says {Q}. “{when}?”'], n: ['{N} asks {Q} to {venue}. {Q} has a thing that night.'] },
};
const VEN = { bar: 'the Anchor', river: 'walk by the river', cafe: 'the Kettle' };

export function newsLine(e, w) {
  const a = w.by[e.who[0]], b = w.by[e.who[1]];
  if (!a) return '';
  switch (e.kind) {
    case 'heat': return fill(e.heat > .9 ? '{N} and {Q} spent the night together.' : e.heat > .5 ? '{N} and {Q} were seen kissing' + (e.at.startsWith('h:') ? '.' : ' at ' + placeName(e.at) + '.') : '{N} and {Q} are up to something.', a, b);
    case 'fight': return fill('{N} and {Q} had a row at ' + placeName(e.at) + '.', a, b);
    case 'fired': return fill('{N} lost {p} job.', a);
    case 'mile': return fill(e.mile === 100 ? DONE[a.proj.id] : '{N} is ' + (e.mile === 25 ? 'a quarter' : e.mile === 50 ? 'halfway' : 'most of the way') + ' to {p} goal: to ' + PROJECTS[a.proj.id].t + '.', a);
    case 'slip': return fill('{N}, who always says “' + BELIEFS[e.belief].t + '”: ' + SLIP(e.act) + '.', a);
  }
  return '';
}
const SLIP = act => 'seen ' + ({ drink: 'drinking', slots: 'at the slot machine', scroll: 'on the phone all evening', dance: 'dancing on a table', coast: 'doing nothing at work', swim: 'in the river in this weather', touchself: 'shutting the door', service: 'in church', pray: 'praying', extra: 'at work at all hours' }[act] || 'doing the opposite');
export const DONE = { head: '{N} is the new head teacher.', album: '{N} finished the album.', ownbar: '{N} owns the Anchor now.', roof: 'St. Brannoc’s has a roof again, thanks to {N}.', marathon: '{N} ran the valley marathon.', riverside: 'Riverside is going ahead. {N} got {p} signature.', show: '{N} has a show at the cannery. People came.', promotion: '{N} got the promotion.', history: '{N} finished the town’s history. Four hundred pages.', kettle: 'The Kettle is out of debt. {N} framed the letter.', gymtwo: '{N} has the keys to a second gym.' };

const has = (p, c) => felt(p, c);
export function ctx(b, p, mine = true) {
  const pre = mine ? b.pre : b.preQ, key = b.o.a.key || 'a:' + b.o.id;
  return { first: b.first, n: p.count[key] || 0, today: p.today[key] || 0, h: hourOf(p.w.t), D: pre[0], E: pre[1], N: pre[2], G: pre[3], S: pre[4], O: pre[5], tight: pre[3] < -.22, worry: Math.max(0, -pre[3]) + Math.max(0, pre[2] - .2), used: Math.max(p.opp[0], p.opp[3] * (key === 'a:drink' ? 1 : 0), p.opp[2] * (key === 'a:coffee' ? 1 : 0)), need2: pre[2] < -.05 && p.opp[2] > .1, tiredN: p.need.sleep > .45, tired: p.need.sleep, hungry: p.need.food + .6, drunk: drunk(p), against: b.guilt > .15, alone: !(b.others && b.others.length), win: b.note?.win || 0, flow: b.note?.flow || 0, q: b.note?.q ?? .7, broke: p.money < 15, proj: p.proj.id === 'history', topic: b.note?.topic, rap: b.q ? p.w.rapport[p.i][b.q.i] : 0, k: Math.floor(rnd(p.w.seed, p.w.t, p.i, 'line') * 9973) };
}
export function tell(b, me) {
  const p = b.p;
  if (b.type === 'did') {
    const c = ctx(b, p); let l = b.o.id === 'work' && c.q >= .45 && c.q <= .95 && c.k % 3 ? WORK[p.id] : T[b.o.id]; let t = fill(pick(l, c), p);
    if (b.mile === 100) t += ' ' + fill(DONE[p.proj.id], p);
    return t;
  }
  const q = b.q, c = ctx(b, p), set = S[b.o.id], l = b.yes ? set.y : set.n;
  const x = { A: p.d.name, topic: b.note.topic ? BELIEFS[b.note.topic].t : '', agree: '', news: b.note.news ? newsLine(b.note.news, p.w) : '', venue: b.o.venue ? (b.o.venue[0] === 'h' ? 'dinner' : VEN[b.o.venue]) : '', when: b.o.when ? clock(b.o.when) : '' };
  if (b.note.topic) x.agree = fill(b.note.agree > .35 ? '{Q} feels exactly the same.' : b.note.agree > .08 ? '{Q} nods.' : b.note.agree < -.08 ? '{Q} doesn’t see it like that at all.' : '{Q} hadn’t thought about it.', p, q);
  let t = pick(l.length ? l : set.y, c).replace(/\{(topic|agree|news|venue|when|A)\}/g, (_, k) => x[k]);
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

const PAST = { chat: ['talked', 'didn’t want to talk'], joke: ['laughed together', 'a joke fell flat'], confide: ['told {o} something true', 'didn’t want to hear it'], comfort: ['comforted', 'didn’t want comfort'], compliment: ['a kind word', 'an awkward compliment'], decide: ['one of them took charge', 'an argument over who decides'], defer: ['one let the other decide', 'nobody decided'], flirt: ['flirted', 'a flirt that went nowhere'], kiss: ['kissed', 'a kiss refused'], hold: ['held each other', 'moved away'], bed: ['spent the night', 'said no to the night'], bedLead: ['spent the night, one of them in control', 'said no to the night'], bedYield: ['spent the night, one of them giving up control', 'said no to the night'], gossip: ['shared gossip', 'didn’t want gossip'], confront: ['had a row', ''], apologise: ['said sorry', 'said sorry, not accepted'], text: ['texted', 'a text left unanswered'], invite: ['made a plan', 'turned down a plan'] };
export function memLine(p, m) {
  const q = m.who && p.w.by[m.who];
  if (m.kind === 'flood') return 'carried sandbags together in the flood';
  if (m.kind === 'stood') return 'stood {o} up'.replace('{o}', PR[p.d.g][1]);
  if (m.kind === 'hurt') return fill('{N} found out: ', p) + newsLine(p.w.events[m.about], p.w);
  if (m.kind === 'fired') return 'lost the job';
  if (m.kind === 'social') return fill((PAST[m.act] || ['', ''])[m.yes ? 0 : 1], p, q) + (m.topic && m.yes ? ' (“' + BELIEFS[m.topic].t + '”)' : '');
  return keyName(SOLO[m.act]?.key || '');
}

// what this moment taught the person, compared with what they expected
const ADJ = ['exciting', 'enjoyable', 'nerve-racking', 'relaxing', 'good for {p} pride', 'warm'];
export function lessonLine(p, l) { if (!l || l.size < .012) return ''; const k = l.key[0] === 'a' && !KEYN[l.key] ? '' : keyName(l.key); if (!k) return ''; return fill(`${cap(k)}: ${l.up ? 'more' : 'less'} ${ADJ[l.c]} than {s} expected.`, p); }
// a few words for routine, shown while the day runs past
const SHORT = { sleep: 'Sleeps', nap: 'Naps', cook: 'Cooks', snack: 'Eats something', coffee: 'Coffee', lunch: 'Lunch at the Kettle', packed: 'Packed lunch', drink: 'A drink', scroll: 'Phone', tv: 'TV', bath: 'Bath', touchself: 'Some time alone', chores: 'Chores', read: 'Reads', slots: 'The machine', dance: 'Dances', train: 'Trains', run: 'Runs', walk: 'Walks by the river', swim: 'Swims', pray: 'Prays', service: 'Church service', help: 'Helps out', paint: 'Paints', music: 'Plays music', jam: 'Open mic', work: 'Works', coast: 'Coasts through work', extra: 'Works late' };
export const shortLine = (b, me) => b.type === 'did' ? SHORT[b.o.id] : fill(b.yes ? { chat: 'Talks with {Q}', joke: 'Laughs with {Q}', text: 'Texts with {Q}', gossip: 'Gossips with {Q}', compliment: 'A kind word with {Q}', decide: b.p === me ? 'Takes charge with {Q}' : 'Lets {Q} decide', defer: b.p === me ? 'Lets {Q} decide' : 'Takes charge with {Q}', flirt: 'Flirts with {Q}', comfort: b.p === me ? 'Comforts {Q}' : '{Q} comforts {o}', hold: 'Holds {Q}', confide: 'Talks honestly with {Q}', invite: 'Makes a plan with {Q}', apologise: 'Makes up with {Q}' }[b.o.id] || 'Sees {Q}' : b.p === me ? '{Q} isn’t in the mood' : 'Not in the mood for {Q}', me, b.p === me ? b.q : b.p);
