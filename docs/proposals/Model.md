# Earlier proposal · How agents act

**Unconfirmed.** This model groups ideas into three topics. The grouping, the arrows and the example scenes are exploratory. [Project direction](../board/Direction.md) records agreed decisions.

The three rows describe different aspects of an agent. The [early hypothesis about simulation detail](../board/Direction.md) concerns how closely to simulate an interaction.

## Three topics

| Topic | What it explains | Terms |
| --- | --- | --- |
| 1 · Shared world | How people affect each other while time passes | [World](World.md) · [Agent](Agent.md) · [Activity](Activity.md) |
| 2 · One agent | How a thought changes what someone does now or later | [Attention](Attention.md) · [Choice](Choice.md) · [Intentions](Intentions.md) |
| 3 · Individual differences | Why the same event can lead to different choices | [Motivation](Motivation.md) · [Memory](Memory.md) · [Identity](Identity.md) |

### How the levels fit together

**Working proposal.** What someone is doing, what holds their attention and what they intend to do later can change independently. The world keeps moving while someone thinks.

```mermaid
flowchart TD
    world[World] -->|Available cues| attention[Attention]
    motives[Motivation] --> attention
    memory[Memory] --> attention
    identity[Identity] -->|Priorities| choice[Choice]
    attention -->|Another thought| attention
    attention -->|A decision matters| choice
    choice -->|Act now or continue| activity[Activity]
    choice -->|Decide for later| intentions[Intentions]
    intentions -->|When relevant| attention
    activity -->|Consequences| world
    activity -->|Changes in needs| motives
```

## Earlier invented examples

These are possible outcomes to discuss. Each scene gives the player a way to change one thing and see what follows.

| Scene | What the player can learn |
| --- | --- |
| [A · The wrong pier](scenarios/Ferry.md) | What does someone need to learn before they change course? |
| [B · The borrowed key](scenarios/Key.md) | Does a decision survive a distraction? |
| [C · The festival portrait](scenarios/Portrait.md) | Would a tired person turn back for a chance to belong? |

[Open questions](../research/Questions.md) · [Compare the examples](scenarios/Comparisons.md) · [Selected band scenario](../research/Band.md)
