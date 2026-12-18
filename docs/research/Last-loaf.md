# The last loaf

[Overview](Overview.md) · [Sources](Systems.md) · [Story examples](Stories.md)

**Assistant thought experiment.** This example explores a fully rule-based simulation. Its proposed concepts and rules are separate from the [owner's candidates](../board/Direction.md).

## Starting conditions

- **Mira** usually closes the bakery. For the past four Fridays she has put aside a loaf for her neighbour Jo, who finishes work just before closing.
- **Jo** has come to rely on that loaf for dinner. They have never discussed a standing order.
- **Sam** wants extra hours. Mira wants Friday evenings free for choir practice. Sam agrees to take the next four Friday shifts.
- **Lee** buys whatever bread is left on the walk home. The bakery sells unmarked stock to anyone.

Each person has something to do even if the player spends Friday elsewhere.

## One possible Friday

| Time | What happened | Who can know what |
| --- | --- | --- |
| Morning | Mira and Sam swap shifts. | Both know about the swap. Jo still expects Mira. |
| 17:50 | Sam sells the last loaf to Lee. | Sam knows it was unmarked. Jo recognises Lee through the window and sees the handover. |
| 17:55 | Jo asks for the usual loaf. Sam says the last one just sold. | Jo learns Sam is covering. Sam learns that Jo expected bread. Neither knows what Mira intended for today. |
| 18:00 | Jo goes to another shop. Sam sends Mira a message asking whether Jo has a standing order. | Mira can learn about the mix-up when she reads the message. Lee may remain unaware of it. |
| Next Friday | Jo goes straight to the other shop. Sam has set aside a loaf after speaking with Mira. | Now Sam is the one waiting for someone who usually turns up. |

The last row is the most useful test. Jo and Sam each take a sensible step to solve last week's problem. Taken together, those steps can produce a second misunderstanding. A quick exchange of messages could also settle everything.

## What the world must be able to express

| Concept | Example | Why keep it distinct? |
| --- | --- | --- |
| Entity | A person, bakery, choir, loaf or message | Any of these can take part in several events. |
| Relationship | Mira works at the bakery. Jo trusts Mira to remember. | Employment grants permissions. Trust belongs to the person doing the trusting. |
| Activity and role | Friday closing has a time, place and assigned closer. | Someone else can take the role. Personal history stays with the person. |
| Intention | Mira plans to attend choir. | A personal plan can change privately. |
| Expectation | Jo predicts a loaf will be available by closing. | A pattern can create reliance without any agreement. |
| Commitment | In one variant, Mira agrees to hold a loaf for Jo until closing. | The agreement has parties, terms and a deadline. Transferring the shift alone leaves open who takes responsibility. |
| Event | Sam sells a loaf to Lee. | A single action can change stock, possession and several people's plans. |
| Belief and evidence | Jo saw the sale and suspects Mira forgot. | The sale was visible. Mira's state of mind is an inference. |

**When should a relationship become a thing of its own?** Start with a simple link for “Mira knows Jo.” Give an agreement its own identity once someone can refer to it, change its terms, fulfil it or dispute it. Two promises between the same people can have different deadlines and outcomes.

## A possible decision loop

1. Wake a person when an activity starts, a need matters, a message is read or an expected event becomes overdue.
2. Collect options from the person's current plans, roles, surroundings and relationships. Use what they believe when they choose. Check actual stock and permissions when they act.
3. Compare the options by the outcomes that person cares about. Sam wants a paid shift, a completed sale and a smooth close. A visible reservation would give Sam a reason to ask before selling.
4. Record the action, what it changed and the reasons the agent used. Give each witness only the details they could notice. A sent message and a read message are separate events.
5. Let the consequences change later choices. Jo may ask for a reservation, return as usual or switch shops. Record which option was chosen and why.

The action vocabulary can stay small here. People can request, accept, decline, reserve, transfer, tell and ask. A shortfall becomes a problem only when it matters to someone's plans.

## Change one fact

| Change | What should follow |
| --- | --- |
| Two loaves remain at 17:50. | The sale still happens. Jo can buy bread. Any grievance needs another cause. |
| Mira explicitly promised Jo a loaf in private. | Jo has grounds to hold Mira responsible. Sam's information at the point of sale stays the same. |
| Sam sees a reservation label. | Sam can hold the loaf or query the reservation. Selling it now needs a reason. |
| Jo misses the handover. | Jo can learn the shop sold out. Identifying Lee requires another source. |
| Jo tells Sam about switching shops. | If Sam learns this in time, the reason to hold a loaf next week disappears. |
| The player observes from Lee's viewpoint instead of Jo's. | With identical actions and random choices, the sale is unchanged. The available evidence differs. |

## Does it transfer?

Try a regular lift to work. A driver gives a colleague a lift every Friday. A change of shift creates a conflict. Another passenger takes the last seat.

| Shared rule | Bakery | Carpool |
| --- | --- | --- |
| Limited capacity | Remaining loaves | Available seats for this trip |
| Recurring reliance | A loaf at closing | A ride at pickup time |
| Evidence of a commitment | Named reservation | Accepted ride request |
| Visible evidence | Someone carrying bread | Someone in the passenger seat |
| Adaptation | Buy elsewhere | Take the bus |

Bread changes owners. A seat becomes free again when the passenger leaves. Reuse the rules for expectations, communication and commitments. Let the object or activity define how capacity works.

## How to evaluate a first prototype

Run the same starting week with and without a player observing. Compare the full event history with the evidence available to each person. Check whether an uninvolved observer can discover a change, whether each belief has a source, and whether removing the cause removes the dependent consequence.

Then give someone only Jo's account. Ask what they think happened and what they would do next. A useful sign is a concrete follow-up they can actually pursue, such as asking Mira what she told Sam.
