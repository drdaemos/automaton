# Automaton design board

Play one person in a town where everyone else has a life of their own. The player discovers stories by observing and intervening.

**Pick up here** — [After the gig](After-the-gig.md). Will Kit remember to text Jo when the show ends? Compare two explanations, then try changing what the player does.

## Open in Obsidian

Clone the repository. In Obsidian, choose **Open folder as vault** and select the existing **docs** folder inside **automaton**. Open [Automaton.canvas](../Automaton.canvas) at the top of the vault. The cards are Markdown notes in `board/` that you can edit directly. This page also works on GitHub.

Follow the arrows clockwise from **World**. The right side covers what matters to Kit and what he has decided. The bottom row holds two competing explanations and the scene that could distinguish them.

| Question | Notes |
| --- | --- |
| What can Kit notice? | [World](World.md) · [Attention](Attention.md) · [Memory](Memory.md) |
| Why might another person act differently? | [Motivation](Motivation.md) · [Identity](Identity.md) |
| What changes when Kit decides? | [Choice](Choice.md) · [Intentions](Intentions.md) · [Activity](Activity.md) |
| What should we try next? | [After the gig](After-the-gig.md) · [Open questions](Questions.md) |

## Working model

An agent can do one thing, think about another and remember a plan for later.

```mermaid
flowchart TD
    world[World and other agents] -->|What I can perceive| cues[Things I notice]
    body[Physical needs] --> cues
    past[Memories and intentions] --> cues
    cues --> focus[Current focus]
    motives[Interests and identity] --> focus
    focus --> explore[Look closer or imagine an action]
    explore -->|A new association| cues
    explore -->|A choice matters| decide[Weigh the alternatives]
    decide -->|Make or revise a plan| past
    decide --> activity[Continue or change activity]
    activity -->|Consequences| world
    activity -->|Changes in my body| body
```

## Decisions to keep

- Each agent controls their actions. The town keeps moving when the player leaves.
- People act on their own knowledge and can be mistaken about each other.
- Physical needs change often. Treat identity as fairly stable over the stories we want to explore.
- Motivation gives a reason to act. Commitment keeps a decision alive. Reasoning helps someone follow through.
- Favor believable behavior in the chosen setting. Ordinary life and fantasy are both in scope.

## A scene to reason with

Kit is eating before a gig. A stranger in a Fender shirt reminds him of a band he played in with Jo.

| Change one thing | What to look for |
| --- | --- |
| The stranger pauses to chat | Kit has an opening to ask about the shirt. She decides how to respond. |
| She leaves before he can speak | The opening disappears. The thought of Jo can stay with him. |
| Kit decides to text Jo after the gig | The show ends hours later. Does the intention come back to mind? |
| Jo is working a late shift | She might read it in the morning. Kit sees the delay and can only guess why. |

## Earlier sketches

[Original Excalidraw file](Automaton.excalidraw) · [Full preview](Automaton.png)

[Three ways to model attention](attention.png) · [One shared attention system](one-system.png) · [The full agent loop](agent-cycle.png)

The examples illustrate proposals. The scores are experiments. The agent loop still needs a playtest.

## How to update this board

Edit the linked note when an idea changes. Record agreed decisions here, with the scene that led to each one. Keep competing explanations with their test until we have a result. Commit `docs/Automaton.canvas` together with `docs/board/`. The earlier sketches are snapshots.
