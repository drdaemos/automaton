# Automaton · Project direction

This note records what we agreed to, what we are considering and what remains speculative. Only explicit agreement changes an idea's status.

[Player fantasies](Fantasies.md) · [Working glossary](README.md) · [Research](../research/Overview.md)

## Agreed direction

**Social simulation and emergent narrative.** The player lives as one person. They can observe, experiment, get involved and explore situations they might prefer to experience in fiction. Other people's lives and stories develop independently of the player.

**Player fantasies.** Balance what players can pursue themselves with what comes their way through other people's choices and events in the world. The [ten player fantasies](Fantasies.md) describe the experiences we want to support. Their relative emphasis remains open.

**Player intervention.** The player intervenes mainly by choosing actions. If an action is physically possible, the player can always make their character attempt it, even when it goes against their inclinations. The character may fail in the attempt. The player deals with the consequences either way.

**Attention.** The character normally directs their own attention. The player can override that focus by choosing an action.

**Motivation beyond homeostasis.** Use a common model for what draws an agent towards something beyond regulating physical needs. It should cover pulls that vary in how readily the agent can resist them. The name, specific dimensions and relationship to identity remain open.

**Start small.** Seek the smallest set of general rules that covers the chosen scenarios and allows later expansion. When a scenario exposes a gap, revisit the model and the scope before adding a special case.

**Believable everyday life.** Focus on modern, everyday situations. Prioritise immersion and believable behaviour. Simplify where useful. Social norms and situations can be different from real life, more pronounced or easier to read. This is an option for the setting.

## Agreed exploration method

Use representative scenarios from existing fiction to explore what the system needs to support. We selected [joining a band](../research/Band.md) from *Bocchi the Rock!* as our first reference. The [requirements analysis](../research/Band-requirements.md) and [other scenarios](../research/Fiction.md) remain assistant proposals.

## Design candidates

These are current preferences, open to revision.

### Player and character

- At creation, the player chooses the character's starting identity, interests and other personal characteristics.
- Between interventions, the character acts as autonomously as any other agent. The player can step in at any time.
- The current preference is to keep direct editing of those traits to character creation. Repeated actions and experiences can gradually change the character. The player lives with the consequences of those actions in the world.

### Agents

- An agent is an autonomous entity that largely determines its own path. Its interactions and life course emerge during play.
- Each agent acts within its own awareness.
- Personality may independently shape which actions an agent chooses and how they carry them out. Its influence on execution still applies when the player chooses the action.
- Most behaviour comes from deterministic rules, probabilistic choices or a combination of both, independent of language models.

| Possible influence | What it contributes | Expected pace of change |
| --- | --- | --- |
| Homeostasis | Mostly physical needs that sustain everyday activity | Rapid |
| Interests | Differences in life paths and opportunities, possibly shaped by individual characteristics | Can evolve through experience |
| Identity | Longer-term goals, belonging, attraction and aversion. Includes self-image, self-presentation and others' perceptions. | Possibly quite stable over the simulated period |

All three may influence attention and the priority of possible next actions. How they interact remains open.

## Early hypotheses

The simulation might use at least two levels of detail.

- Broad activity would cover movement, decisions and actions involving many people at once.
- A closer view might cover a conversation or another detailed interaction, perhaps between two participants. A language model could narrate it.

The number of levels, participant limits and use of narration are open questions.

## Work under review

The [recognition experiment](../research/Recognition.md) explores how someone might spot a possible bandmate. The [earlier model](../proposals/Model.md) explores how attention, activity and intentions might interact. Both are proposals. The architecture remains open.
