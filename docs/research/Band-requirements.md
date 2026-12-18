# What would make the band invitation possible?

**Assistant proposal for discussion.** We agreed to study the [band scenario](Band.md). The following requirements and tests are open for review.

## Start just before the encounter

Hitori wants to play with others. She carries a guitar where people can see it. Nijika has a gig today and needs someone to play guitar. **Each has already done something that matters to the other before they meet.**

For a first pass, take the gig, the missing guitarist, Hitori's practice history and the two characters' presence in the same place as given. Leave it to the agents to notice, approach, ask and respond. This isolates the invitation. How often the world brings people together is a separate question.

## What each person can act on

| Person | What they have to go on | What remains uncertain |
| --- | --- | --- |
| Hitori | Her own ambitions, solo practice and difficulty approaching people | Who needs a musician, whether anyone will ask, how she will play in a group |
| Nijika | The upcoming gig, the vacancy and a stranger carrying a guitar | Whether the stranger can play, wants to help or will fit in |
| Kita | Her earlier claim, her actual ability and why she left | How the others will respond if she returns |

The first invitation only needs Hitori and Nijika to make decisions. Kita's earlier choice has already changed their options. The later encounter lets us examine how that history becomes known.

## Proposed minimum capabilities

| What happens in the reference | What the simulation needs to express | Simplest version worth trying |
| --- | --- | --- |
| Nijika needs a guitarist today. | An activity can depend on someone doing a particular job by a particular time. | Track the gig time and who is expected to play. A missing participant gives someone a reason to act. |
| The guitar attracts different reactions at school and in the park. | The same visible detail matters differently to people with different priorities. | Carrying a guitar makes someone plausible to ask. Seeking a guitarist makes asking worthwhile. |
| Nijika asks whether Hitori plays. | A person can act on a guess and seek better information. | Distinguish what someone saw, what they were told and what they witnessed someone do. |
| Hitori has to respond. | Each participant controls their own part of an interaction. | A request can be accepted, declined or left unanswered. The gig still approaches. |
| Hitori struggles to play with the group. | A person's ability and the circumstances of an attempt both affect performance. | Let solo practice help and difficulty coordinating with others matter independently. |
| Hitori later approaches Kita on the band's behalf. | Participating can give someone a reason to act for others later. | Remember who still needs help and what Hitori has learned about the opening. |
| The band recognises Kita before Hitori understands the connection. | People can associate the same person with different past events. | Keep track of who knew Kita and when Hitori learns about her departure. |

## Where player control fits

The player can choose to approach, ask, answer or attempt to perform. Each choice replaces that character's autonomous choice for that action. Other people still decide how to respond. The character's ability to play with the group still matters.

Accepting one gig, being invited back and feeling that you belong are three different outcomes. The first encounter only has to settle the first one.

## How to test the proposal

These are changes to the starting conditions for testing. The [episode summaries](Band.md) describe what actually happens in the fiction.

| Change one thing | What to check |
| --- | --- |
| Hitori stays home. | Nijika still faces the deadline. She can pursue another lead she knows about, or reach the gig with the role unfilled. |
| The guitarist is already confirmed. | The urgent reason to recruit disappears. Nijika could still have a different reason to talk about music. |
| Hitori carries the same guitar but has much less skill. | With identical visible evidence, Nijika's initial judgement should be the same. Differences can emerge once Hitori answers or plays. |
| Hitori declines. | Nijika still needs someone. The refusal gives her information that should affect her next choice. |
| The player watches without intervening, then watches from another character's perspective. | With the same starting state and random choices, the underlying events should match. Each observer can learn different things. |

## What to leave open

The first pass can treat a question and its answer as separate actions. We can revisit conversational detail when a specific choice depends on wording, hesitation or interruption. The encounter also leaves open how to model lasting membership, identity change and the frequency of chance meetings.
