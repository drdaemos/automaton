// Some moves are really several: "touch somebody" can be a collar, a wrist or a
// back. Every entry here splits one rule from moves.js or intimate.js into things
// a person could be seen doing. All of them keep the effects of the rule they come
// from, and together they are chosen as often as that rule would be on its own.
//
// when   what has to be true on top of the rule's own conditions
// label / offer / y / n   the words, as in lines.js
const pub = v => ['bar', 'club', 'cafe'].includes(v.place), bed = v => v.pose === 'bed';
const low = c => c.S < -.1, wed = c => c.married, first = c => c.first, hot = c => c.heat > .5, after = (...ids) => c => c.prev && c.prev.yes && !c.prev.mine && (ids.includes(c.prev.id) || ids.includes(c.prev.like));
const toldMe = v => v.last && v.last.yes && !v.last.mine && ['story', 'brag', 'complain', 'confess'].includes(v.last.id);

export const SPLIT = {
  askabout: {
    askweek: { label: 'Ask {Q} how {qp} week went', offer: '{Q} asks how {p} week went', y: ['“What’s the best thing that happened this week?” {Q} counts on {qp} fingers, and gets to one. It’s a good one.', '“How was the week?” says {N}. {Q} opens {qp} mouth to say “fine” and says something else.', '{N} asks about the week. “Start at the beginning.” {Q} starts in the middle and it’s better.', '{N} remembers what {Q} was dreading on Monday, and asks how it went. {Q} notices.', [c => c.qlow, '“How was your week? You’re not all right, are you,” says {N}. {Q} laughs, a bit too long.'], [wed, '“What did you do today? Really.” {Q} has to think about it.']], n: ['“How was your week?” “Long,” says {Q}, and that’s the whole answer.', '{N} asks. {Q} answers with a question.'] },
    askchild: { label: 'Ask {Q} about {qp} childhood', offer: '{Q} asks what {s} [was|were] like as a child', y: ['{N} asks what {Q} was like at ten. “Short,” says {Q}, and then tells {o} the rest.', '“What did your parents do?” {Q} talks for longer than the question needed.', '{N} asks about the house {Q} grew up in. {Q} draws the rooms in the air with one finger.'], n: ['“That’s a long time ago,” says {Q}, and changes the subject.'] },
    askwhystay: { label: 'Ask {Q} why {qs} [[stays|stay]] in this town', offer: '{Q} asks why {s} [stays|stay] in this town', y: ['{N} asks why {Q} stays in this town. Neither of them has a good answer.', '“Why are you still here?” says {N}. “The river,” says {Q}. Then: “No. Laziness.”', '“Would you ever leave?” says {N}. {Q} has looked at flats in the capital. Twice.'], n: ['“Why do you want to know?” says {Q}.'] },
    askmore: { when: toldMe, share: true, label: 'Ask {Q} what happened next', offer: '{Q} wants to know what happened next', y: ['“And then what?” says {N}, and means it. The second half is better, and less flattering.', '“What did you say?” says {N}. {Q} tells {o}. Then {qs} [[says|say]] what {qs}’d wanted to say.', [after('complain'), '“How long has it been like that?” says {N}. Longer than {Q} thought, it turns out.'], [after('confess'), '“And who else knows?” says {N}. “You,” says {Q}.']], n: ['“And then?” “That’s it, that’s the whole thing,” says {Q}.'] },
  },
  dare: {
    daretext: { label: 'Dare {Q} to hand over {qp} phone', offer: '{Q} dares {o} to hand over {p} phone', y: ['“Give me your phone. I’m texting the third person in it.” {Q}, unbelievably, hands it over.', '{N} gets {Q}’s phone and reads out the last thing {qs} searched for.'], n: ['“Give me your phone.” {Q} puts it in an inside pocket.'] },
    daresay: { label: 'Dare {Q} to say what {qs}[[’s|’re]] thinking', offer: '{Q} dares {o} to say what {s}[’s|’re] thinking right now', y: ['{N} dares {Q} to say what {qs}[[’s|’re]] thinking. {Q} says it. It’s filthy, and very short.', '“Say what you’re thinking. No editing.” {Q} says it, and then has to look at the ceiling.'], n: ['“Say what you’re thinking.” “That it’s late,” says {Q}.'] },
    daredrink: { when: v => v.place === 'bar' || v.place === 'club', label: 'Dare {Q} to finish {qp} drink in one go', offer: '{Q} dares {o} to finish {p} drink in one go', y: ['“In one. You won’t.” “Watch me,” says {Q}, and does it.', '{Q} empties the glass in one go and puts it upside down on {N}’s hand.'], n: ['“In one go.” “How old are we?” says {Q}.'] },
  },
  arm: {
    collar: { when: v => !bed(v), label: 'Fix {Q}’s collar', offer: '{Q} fixes {p} collar', y: ['{N} fixes {Q}’s collar. It didn’t need fixing.', '{N} straightens {Q}’s collar and picks a thread off {qp} shoulder. {Q} would like there to be more threads.'], n: ['{N} reaches for {Q}’s collar. {Q} fixes it {qr}.'] },
    wrist: { label: 'Touch {Q}’s wrist', offer: '{Q} touches {p} wrist', y: ['{N} touches {Q}’s wrist to make a point, and forgets the point.', 'It was going to be a hand on the sleeve. It turns out to be {N}’s fingers on {Q}’s wrist.', '{N} turns {Q}’s wrist over to see what time it is. {Q} isn’t wearing a watch.'], n: ['{N} touches {Q}’s wrist. {Q} looks at the hand until it leaves.'] },
    smallback: { when: v => !bed(v), label: 'Put a hand on {Q}’s back', offer: '{Q} puts a hand on {p} back', y: ['A hand on the small of {Q}’s back, to get past. Nobody needed to get past.', '{N} puts a hand between {Q}’s shoulder blades and leaves it there a bit too long.'], n: ['{N} puts a hand on {Q}’s back. {Q} moves, just enough.'] },
    handneck: { when: v => v.heat > .5, label: 'Put a hand on {Q}’s neck', offer: '{Q} puts a hand on {p} neck', y: ['{N} puts a hand on {Q}’s neck. {Q} closes {qp} eyes for a second.', '{N} runs a thumb along {Q}’s neck, up to the ear.'], n: ['{N} touches {Q}’s neck. {Q} lifts {qp} shoulder.'] },
    fingerarm: { when: bed, label: 'Run a finger along {Q}’s arm', offer: '{Q} runs a finger along {p} arm', y: ['{N} draws a slow line along {Q}’s arm with one finger, and back.'], n: ['{N} runs a finger along {Q}’s arm. “That tickles,” says {Q}, and moves it.'] },
  },
  wall: {
    wallkiss: { when: v => v.place !== 'river' && v.place !== 'car', label: 'Push {Q} against the wall and kiss {qo}', offer: '{Q} pushes {o} against the wall and kisses {o}', y: ['{N} pushes {Q} against the wall and kisses {qo}. Something falls off a shelf. Nobody picks it up.', '“Here?” says {Q}, with {qp} back against the wall. “Here.”', [c => c.place === 'bar' || c.place === 'club', 'The wall by the toilets has seen worse, but not by much.']], n: ['{N} walks {Q} back towards the wall. “Slow down,” says {Q}, and means stop.'] },
    beltkiss: { label: 'Pull {Q} in by the belt and kiss {qo}', offer: '{Q} pulls {o} in by the belt', y: ['{N} pulls {Q} in by the belt and kisses {qo}. {Q} has forgotten {qp} coat, {qp} plans, and the word for “coat”.', '{N} has one hand in {Q}’s belt and the other in {qp} hair.'], n: ['{N} takes hold of {Q}’s belt. “Not like this,” says {Q}.'] },
  },
  away: {
    stepback: { when: v => !bed(v), label: 'Take a step back from {Q}', y: ['{N} moves back. Half a metre. You could drive a truck through it.', '{N} takes a step back and folds {p} arms. It’s cold, {s} [says|say].'], n: [] },
    moveover: { when: bed, label: 'Move to the other side of the bed', y: ['{N} finds a cooler part of the bed.', '{N} moves over until no part of them is touching.'], n: [] },
  },
  order: {
    orderdrink: { when: v => pub(v), label: 'Order {Q}’s drink for {qo}', offer: '{Q} orders {p} drink without asking {o}', y: ['{N} orders for both of them. {Q} opens {qp} mouth, and closes it, and likes it.', '“You’re having the dark one,” says {N}. {Q} has the dark one.', [after('youpick'), '“Right,” says {N}. “Then you’re having what I’m having.” {Q} looks as if somebody took a bag off {qo}.']], n: ['{N} orders for {Q}. “Actually, I’ll have the other one,” says {Q}, to the bar.', '“I can order my own drink,” says {Q}.'] },
    sitdown: { when: v => v.pose === 'stand', label: 'Tell {Q} to sit down', offer: '{Q} tells {o} to sit down', y: ['“Sit,” says {N}. {Q} was going to anyway. Wasn’t {qs}?', '{N} points at the seat. {Q} sits, and {qp} shoulders drop two centimetres.'], n: ['“Sit.” “I’m all right standing,” says {Q}.'] },
    phoneaway: { label: 'Tell {Q} to put {qp} phone away', offer: '{Q} tells {o} to put {p} phone away', y: ['“Phone away,” says {N}. {Q} puts it away.', '{N} holds out a hand for the phone. {Q} gives it to {o}, and feels oddly looked after.'], n: ['“Phone away.” “In a minute,” says {Q}, still typing.'] },
    stayhour: { when: v => v.place === 'home' || v.place === 'bar', label: 'Tell {Q} to stay another hour', offer: '{Q} tells {o} to stay another hour', y: ['“You’re staying another hour,” says {N}. {Q} was only half planning to go.', '“You’re not going yet,” says {N}. It isn’t a question, and {Q} doesn’t answer it like one.'], n: ['“Stay another hour.” “I’ll go when I go,” says {Q}.'] },
    lookatme: { when: v => v.heat > .4, label: 'Tell {Q} to look at {o}', offer: '{Q} tells {o} to look at {qo}', y: ['“Look at me,” says {N}. {Q} looks, and doesn’t look away until {N} [says|say] so.', '“Eyes up,” says {N}, low. {Q} looks up.'], n: ['“Look at me.” {Q} looks at the clock.'] },
  },
  youpick: {
    pickdrink: { when: v => pub(v), label: 'Let {Q} choose {p} drink', offer: '{Q} asks {o} to choose {qp} drink', y: ['“You choose what I’m drinking,” says {N}. {Q} does, in half a second, as if {qs}’d been waiting years.', '{N} gives {Q} the menu back, closed. {Q} orders for both of them.'], n: ['“You choose for me.” “No, you,” says {Q}. They could die here.'] },
    picknext: { label: 'Ask {Q} what they should do next', offer: '{Q} asks {o} what they should do next', y: ['“What do we do now?” says {N}. “Nothing. We stay here,” says {Q}. {N} nods, relieved.', '“I don’t want to think any more tonight. What’s next?” “Another half an hour of this,” says {Q}.', [after('order'), '“And what do I do now?” says {N}, only half joking. “Stay,” says {Q}.']], n: ['“What next?” “I asked you first,” says {Q}.'] },
    giveorder: { when: v => v.heat > .4, label: 'Ask {Q} to tell {o} what to do', offer: '{Q} asks {o} to tell {qo} what to do', y: ['“Tell me to do something,” says {N}. “Come here,” says {Q}. {N} [comes|come] there.', '“Tell me what to do,” says {N}, and holds {Q}’s eye while saying it. “Stay exactly there,” says {Q}. {N} [stays|stay].'], n: ['“Tell me what to do.” “Drink some water,” says {Q}.'] },
  },
  notyet: {
    stopkiss: { label: 'Stop just before kissing {Q}', offer: '{Q} stops just before kissing {o}', y: ['{N} stops a centimetre from {Q}’s mouth and stays there. {Q} counts to nothing.', '“Not yet,” says {N}, almost touching. {Q} makes a small sound of complaint that isn’t one.', [after('kiss', 'wall'), '{N} pulls back. “Not yet,” {s} [says|say], to {Q}’s open mouth.'], [after('asknice'), '“That was very nicely said,” says {N}, a centimetre away. “No.”']], n: ['{N} stops just short. “Fine,” says {Q}, and turns away, which wasn’t the idea.'] },
    handstill: { label: 'Tell {Q} to keep {qp} hands still', offer: '{Q} tells {o} to keep {p} hands still', y: ['“Hands where they were.” {Q} puts them where they were.', '{N} takes {Q}’s hands off and puts them back at {qp} sides. “They stay there.” They stay there, just.'], n: ['“Hands still.” “No, thank you,” says {Q}.'] },
  },
  handover: {
    youdecide: { label: 'Tell {Q}: “tonight you decide everything”', offer: '{Q} says that tonight {s} [decides|decide] everything for both of them', y: [[first, '“I want you to decide tonight,” says {N}. “Everything.” It’s out now. The ceiling stays up.'], '“Whatever you say, I’ll do it. Till morning,” says {N}. “I know,” says {Q}.', [low, '{N} has made decisions all day. “You do it,” {s} [says|say]. “All of it.” {Q} nods.']], n: ['“Tonight you decide.” “Decide what?” says {Q}.', '{N} says it. {Q} laughs, kindly, and it closes again.'] },
    wristsout: { label: 'Hold out both wrists to {Q}', offer: '{Q} holds out both wrists to {o}', y: ['{N} holds out both wrists, half as a joke. {Q} takes them, and it’s not the joke half.', '{N} holds out both wrists and says nothing. {Q} closes one hand round both.'], n: ['{N} holds out both wrists. {Q} shakes one of them, like a handshake.'] },
  },
  throw: {
    plate: { when: v => v.place === 'home', label: 'Throw a plate at the wall', y: ['A plate hits the wall. They both look at it. It had been a wedding present, or a cheap plate, it hardly matters now.'], n: [] },
    glassfloor: { when: v => v.place !== 'river' && v.place !== 'car', label: 'Throw a glass on the floor', y: ['{N} throws a glass at the floor, hard. It bounces. That’s nearly funny. Nobody laughs.', 'The glass goes everywhere. {Q} is still holding {qp} own.'], n: [] },
    keys: { when: v => v.place === 'river' || v.place === 'car', label: 'Throw {p} keys on the ground', y: ['{N} throws {p} keys on the ground, and then has to look for them. {Q} doesn’t help.'], n: [] },
  },
  // ---- in bed
  redirect: {
    softer: { label: 'Tell {Q} to be gentler and slower', offer: '{Q} asks {o} to be gentler and slower', y: ['“Softer,” says {N}. {Q} does it, and that’s it.', '“Slower,” says {N}. {Q} slows down.'], n: ['“Slower.” {Q} hears it as a complaint.'] },
    higher: { when: v => !v.joined, label: 'Move {Q}’s hand to a better spot', offer: '{Q} moves {p} hand to a better spot', y: ['“A bit higher.” {N} moves {Q}’s hand. There.', '{N} moves {Q}’s hand a few centimetres to the left. Much better.'], n: ['{N} moves {Q}’s hand. {Q} hears it as a complaint.'] },
  },
  lead: {
    howlie: { when: v => !v.joined, label: 'Tell {Q} to lie on {qp} back', offer: '{Q} tells {o} to lie on {p} back', y: ['“On your back,” says {N}. {Q} lies down on {qp} back.', [first, '“Lie down. On your back.” {N} is surprised by {p} own voice. {Q} does it at once.']], n: ['“On your back.” “I’m comfortable like this,” says {Q}.'] },
    keepstill: { label: 'Tell {Q} to keep still', offer: '{Q} tells {o} to keep still', y: ['“Don’t move,” says {N}. {Q} doesn’t.', '“Keep still.” {Q} tries. {N} [makes|make] it difficult.'], n: ['“Keep still.” “No,” says {Q}, and moves.'] },
    kisshere: { when: v => !v.joined, label: 'Tell {Q} where to kiss {o}', offer: '{Q} tells {o} where to kiss {qo}', y: ['“Here,” says {N}, and points. {Q} kisses {o} there. “Now here.”', '{N} says where, and {Q} goes there with {qp} mouth.'], n: ['“Kiss me here.” “Say please,” says {Q}, and doesn’t.'] },
    hippace: { when: v => v.joined, label: 'Hold {Q}’s hips and set the pace', offer: '{Q} holds {p} hips and sets the pace', y: ['{N} holds {Q}’s hips and sets the pace. {Q} lets {o}.', '{N} takes {Q}’s hips and slows it down, then speeds it up again.'], n: ['{N} takes hold of {Q}’s hips. “Hey. Slower,” says {Q}.'] },
  },
  yield: {
    asknext: { label: 'Ask {Q} what to do next, and do it', offer: '{Q} asks what {s} [wants|want] {qo} to do', y: ['“What do you want me to do?” says {N}. “That, but slower,” says {Q}. {N} slows down.', '“Tell me what to do next.” “Lie down,” says {Q}. {N} lies down.', [first, '{N} has never asked for orders before. {S} [goes|go] quiet, does as {s}[’s|’re] told, and [is|are] calm.']], n: ['“What should I do?” “I don’t know,” says {Q}. “You choose.”'] },
    handsup: { label: 'Keep {p} hands above {p} head for {Q}', offer: '{Q} puts {qp} hands above {qp} head and leaves them there', y: ['{N} puts {p} hands above {p} head and leaves them there. {Q} does the rest.', '“Can I move my hands?” says {N}. “No,” says {Q}. {N} [doesn’t|don’t].'], n: ['{N} puts {p} hands above {p} head and waits. {Q} waits too.'] },
  },
};
