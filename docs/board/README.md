# Automaton · Agent model

Open the repository’s **docs** folder as an Obsidian vault, then open [Automaton.canvas](../Automaton.canvas). Read down the left side for the model. Each row has a separate scene on the right. Follow a linked term in a scene to read its definition.

## The model at three levels

| Level | What it explains | Terms |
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

## Situations to try

These are possible outcomes to discuss. Each scene gives the player a way to change one thing and see what follows.

| Scene | What the player can learn |
| --- | --- |
| [A · The wrong pier](../scenarios/Ferry.md) | What does someone need to learn before they change course? |
| [B · The borrowed key](../scenarios/Key.md) | Does a decision survive a distraction? |
| [C · The festival portrait](../scenarios/Portrait.md) | Would a tired person turn back for a chance to belong? |

[Open questions and comparisons](Questions.md) · [Earlier sketches](../archive/README.md)

## Design decisions

- The player controls one character. Other people choose their own actions and continue their lives elsewhere.
- Each person acts on their own information and can be mistaken.
- Physical needs change often. Treat self-image as fairly stable over a short story.
- The setting can be ordinary or fantastical. Players should be able to learn why an action made sense to the person who took it.

## Adding a case

Keep definitions in `board/` and scenes in `scenarios/`. Describe what the player sees first. Link each interpretation to a model term, then give the player one change to try. Put unresolved alternatives in [Questions](Questions.md).
