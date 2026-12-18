# Games and research

> Research notes. The design suggestions are the assistant's. [Owner's position](../board/Direction.md)

[Overview](Overview.md) · [Story examples](Stories.md) · [Try the model](Last-loaf.md)

## Two surveys to keep nearby

[Azad and Martens](https://sashazad.me/publication/2021-azad-little/) compare social behaviour, communication, knowledge flow and relationship change. [Johnson-Bey, Nelson and Mateas](https://shijbey.github.io/publications/SocialPhysicsEngines.pdf) compare twelve projects through three questions. What does the system represent about people and their relationships? How do relationships change? How do people choose and carry out actions?

For Automaton, add **who could have noticed, where and when?** The second survey deliberately leaves time and space outside its core model. A missed encounter depends on both.

## 1. How strangers become familiar

| Source                                                                                                             | Evidence                                                                                               | Idea to test                                                                     |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| [Feld on social ties](https://smg.media.mit.edu/library/Feld.SocialTies.pdf)                                       | Workplaces, families and hangouts organise repeated joint activity.                                    | Give each person overlapping circles. A bakery employee also plays in a band.    |
| [Sun et al. on urban encounters](https://pmc.ncbi.nlm.nih.gov/articles/PMC3752247/)                                | Transit records show repeated encounters at regular intervals. The data measure shared journeys.       | Let people recognise a face before they learn a name.                            |
| [Randomised classroom seating experiment](https://pubmed.ncbi.nlm.nih.gov/34379633/)                               | In 182 classrooms, sitting together raised average mutual friendship probability from 15% to 22%.      | Give proximity a chance to matter. Adult neighbours need separate calibration.   |
| [Shadows of Doubt, early development notes](https://colepowered.com/shadows-of-doubt-devblog-8-simulating-a-city/) | The prototype planned daily journeys in advance, revised them after disruptions and tracked sightings. | Changing one shift should change who meets whom and which events have witnesses. |

**Failure to watch for** — If every encounter increases friendship, everyone on the morning bus eventually becomes a close friend. Track recognition, conversation and trust separately.

## 2. Who decides what to do?

| Source | Mechanism | Idea to test |
| --- | --- | --- |
| [The Sims, Forbus and Wright](https://www.qrg.northwestern.edu/papers/Files/Programming_Objects_in_The_Sims.pdf) | Objects carry behaviours, checks for availability and estimates of needs they can satisfy. | A new object can introduce actions. A locker adds storing and collecting. |
| [Versu, Evans and Short](https://cs.uky.edu/~sgware/reading/papers/evans2014versu.pdf) | A social practice offers actions to participants according to their roles. Characters weigh the options. | Closing a shop gives staff and waiting customers different choices. A friend in the queue still has both roles. |
| [Intention reconsideration in BDI agents](https://www.cs.ox.ac.uk/people/michael.wooldridge/pubs/jetai2004.pdf) | An agent has beliefs, desires and intentions. It must decide when to reconsider a plan. | Keep a chosen errand until completion, new evidence or an interruption worth acting on. |
| [Comme il Faut](https://cdn.aaai.org/ojs/12454/12454-52-15982-1-2-20201228.pdf) and [Prom Week](https://promweek.soe.ucsc.edu/about/) | Rules weigh relationships, traits, status and social history when initiating and responding to exchanges. | Deciding to ask for a favour and deciding to grant it require two separate judgements. |

The [Prom Week design paper, sections 3–4](https://mtreanor.com/publications/promWeek-FDG2013.pdf) reports two useful cautions. Playtesters struggled to connect early need-driven choices to visible motivations. Later, 5,425 completed level traces helped the team examine variety. The authors point out that different sequences alone say little about satisfaction.

**Test** — Ask a reader why the clerk gave away the loaf. Compare their explanation with the information the clerk actually had. A plausible wrong answer can be good drama if the reader can discover what they missed.

## 3. What lasts between encounters?

| Source | Mechanism or finding | Idea to test |
| --- | --- | --- |
| [Neighborly relationships](https://neighborly.readthedocs.io/en/stable/relationships.html) | Each direction of a relationship can hold its own traits and values. | Someone can like a colleague and distrust their punctuality. The colleague can feel differently. |
| [Singh on social commitments](https://www.csc2.ncsu.edu/faculty/mpsingh/local/SOC/f19/slides/commitments.pdf) | A commitment records who owes what to whom and under what condition it comes due. | A private intention, another person's expectation and an accepted promise can diverge. |
| [Tarn Adams on Dwarf Fortress, pp. 157–159](https://wileywiggins.com/documents/dorf/Adams%20-%20Characterization%20and%20Emergent%20Narrative%20in%20Dwarf%20F.pdf) | A ruined masterwork can produce different emotions. Selected memories resurface, and some lasting memories change personality. | Retain the incident and each person's interpretation. Recall can affect a future choice. |
| [Talk of the Town, chapter 37](https://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter37_Simulating_Character_Knowledge_Phenomena_in_Talk_of_the_Town.pdf) | Observations and testimony support beliefs. Characters can misremember or forget. Evidence retains its source. | Track who saw the handover, who heard about it and who inferred a motive. |
| [Kim et al. on repairing trust](https://pubmed.ncbi.nlm.nih.gov/14769123/) | Across two studies, the effect of a response varied with the alleged fault and subsequent evidence. | Distinguish a suspected mistake from suspected dishonesty. An explanation may change one judgement and leave another intact. |

**Trade-off** — [Prom Week](https://promweek.soe.ucsc.edu/about/) gives the school shared information about social events. This makes consequences easy to follow. Private information allows secrecy and misunderstanding, but requires a believable way for people to learn about events.

## 4. What needs to happen offscreen?

- [The Sims 4, Neighborhood Stories](https://www.ea.com/games/the-sims/the-sims-4/news/neighborhood-stories-system?setLocale=en-us) gives other households life changes and lets the player check recent news at a mailbox. Separate the change from the way it becomes visible.
- [Neighborly life events](https://neighborly.readthedocs.io/en/latest/life_events.html) records selected life events in world and personal histories. Useful for generating a neighbourhood's past. A job change still needs finer rules to explain a missed handover at work.
- [GTA VI, comments from Steven Messinger](https://www.techradar.com/gaming/gta-6-dev-says-its-complex-world-design-is-like-this-big-machine-is-always-running-even-when-players-arent-there-our-gang-compounds-have-a-complex-drug-network-weve-fully-mapped-out) describes consistent background histories and mapped supply routes. The interview leaves the exact offscreen simulation detail open.

**Proposed shortcut** — Resolve who worked, what changed hands and who could see it even when the player is away. Generate incidental movement and small talk locally. If an incidental line conveys news, record the exchange. Someone can now act on it.

## 5. How does a story reach the player?

| Approach | Example | What the author supplies |
| --- | --- | --- |
| Choose the next dramatic moment | [Façade](https://www.gamedeveloper.com/design/the-story-of-facade-the-ai-powered-interactive-drama) | A drama manager sequences authored beats. This gives the author influence over pacing. |
| Cast an existing character in a scene | [Wildermyth](https://wildermyth.com/wiki/Writer%27s_Guide) | Character history and hooks help select suitable scenes. |
| Find patterns in events that already happened | [Ryan's dissertation](https://escholarship.org/uc/item/1340j5h2) and [Felt](https://mkremins.github.io/publications/Felt_SimpleStorySifter.pdf) | The designer specifies which combinations of events to look for. This is called *story sifting*. |
| Let people search history themselves | [Why Are We Like This?](https://mkremins.github.io/publications/WAWLT_ELO2020.pdf) | Two players use a simulated history to help write a story. For a single character, limit searches to accessible memories and records. |
| Improvise around simulated facts | [Bad News](https://www.badnewsgame.com/overview) | A professional actor plays the residents. The demonstration depends on human performance for dialogue. |

**First experiment** — Use a story search as a development tool. Compare what happened with what a player in the shop could discover. If the only way to understand a dispute is to read the developer log, improve the visible evidence. If the log has no connected events, improve the decisions and consequences.

## Software worth inspecting

- [Viv](https://viv.sifty.studio/) links causes to actions, supports delayed reactions and can search individual memories. Its [repository](https://github.com/siftystudio/viv) describes a JavaScript runtime and a commercial licensing requirement. This is the closest match here for connecting simulation to story discovery.
- [Ensemble](https://github.com/ensemble-engine/ensemble) is a rules-based social simulation framework. Inspect how it separates social data from rules and available actions.
- [Neighborly](https://github.com/ShiJbey/neighborly) is a Python reference for population history. Its maintainer marks it as archived research.

The [Slice of Life prototype](https://www.kmjn.org/publications/SliceOfLife_FDG24.pdf) explores an adjacent option. Symbolic rules drive the game and a language model voices dialogue. For the proposed experiment, a short template can render each spoken action from its speaker, recipient and claim. This keeps the full test independent of a language model.
