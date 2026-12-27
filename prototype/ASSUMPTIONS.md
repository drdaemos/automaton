# Assumptions and results

## Taken from the agreed design

Autonomous characters; bodily needs; six chemicals (dopamine, endorphins, noradrenaline, GABA, serotonin, oxytocin); beliefs, some preset and some distilled from memory; a predefined list of identities, where alignment is worked out from beliefs and never stored; relationships built from memories; inhibition that can stop an impulse that contradicts a belief; everyone knows how things work ("coffee wakes you up").

## Assumed, because the design leaves it open

- **Felt level** of a chemical = temperament + recent pushes − what the body has got used to. Each person has their own receptivity and tolerance.
- **Choice**: every chemical has a level that feels right. An option is worth more the closer it is expected to bring them there. Needs, beliefs, projects, promises and costs add to that, plus a little chance.
- **Taste**: how strongly a body takes to a thing is drawn at random for each town. The person finds out by trying.
- **Wanting is separate from liking.** Dopamine bursts build a pull towards what was there. The pull can outlive the pleasure.
- **Beliefs** have a strength from 0 to 1. Each night, memories that keep pointing the same way can form, strengthen or remove one.
- **Identity** pulls slowly towards its missing beliefs, faster when the person's own memories agree.
- **Inhibition** weakens with tiredness, drink, very high GABA or dopamine, and low serotonin.
- **Serotonin** stands for patience and for reward from long projects.
- **Attraction** = a random spark per pair + learned pull + bodily need.
- **Giving up control** calms only with trust, and how much depends on taste.

- **Shared moments** run in five-minute steps. The moment has a state: closeness, warmth, honesty, tension, and who is steering. Each step, one person picks a small move with the same rules as any other choice, and the other answers.
- **Sex** is a shared moment in steps of a minute and a half, with 89 small actions (`js/intimate.js`). Each body has its own level of arousal; clothes, a condom, lubricant and position are tracked. The order comes from what an action needs, how far along both are, each person's taste, and what partners have learned about each other. All characters are 25 or older. Text only: the picture stays outside the window.
- **Sleep**: everyone has their own clock. Noise, nerves and company hide tiredness. A tense or wound-up person lies awake.
- **Secrets** come out when a conversation is honest enough. Whoever heard one can pass it on.
- **Jealousy**: people who keep ending up in bed together notice a night away, may ask, and may get a lie.
- **You** are a voice that can push. The person can refuse. A push cannot turn a no to sex into a yes, saying no or stopping always works, and nobody goes further when very drunk.

## Written by hand

The 16 people, their secrets, starting beliefs and temperaments, the places, 50 solo activities, 103 small moves and 89 actions for sex with their average effects and how common they are in general, the wording, one flood and one power cut. No outcome is written: nothing in the code says who drinks, falls for whom, tells a secret or changes their mind.

The sentences are written in advance and picked to fit the state of the moment and the move before it. They describe a choice that was already made. They never influence it.

Every action names something you could see or hear a person do. Vague ones ("take control", "touch", "let them decide") are split into several concrete ones in `js/concrete.js`. The concrete ones share the effects of the original, and together they are about as likely as it was.

## What the runs showed

48 months for each row, nobody pushing, 16 people each. The first row is from the current version. The rows with one rule off are from the version before the actions were reworded and split. "Habit" means the use of something rose well above where it began.

| Rules | Drinking habits per month | Coffee | Smoking | Phone | Slot machine |
|---|---|---|---|---|---|
| All rules | 2.83 | 2.31 | 4.40 | 5.58 | 0.63 |
| Body does not get used to things | 0.33 | 0.81 | 4.21 | 9.52 | 0.21 |
| No wanting | 0.96 | 2.81 | 1.38 | 0.73 | 0 |
| No beliefs from memory | 2.06 | 0.81 | 3.73 | 6.06 | 0.54 |
| No identity pull | 2.96 | 2.21 | 4.29 | 6.23 | 0.69 |
| No inhibition | 2.71 | 2.38 | 4.13 | 5.79 | 0.63 |

- Drinking depends mostly on the body adapting and on wanting. Smoking, phone and gambling depend on wanting.
- "I'm freest when someone else decides" formed about 0.6 times per month among 16 people.
- A month holds about 500 to 550 shared moments in the whole town, 6 steps each on average. About 39 of them lead to bed.
- Sex, 24 months, 944 times: 551 different orders, 22 actions in the median. Both came in 81%, one in 11%, nobody in 8%; one of them stopped it in 3%.
- Pushing test, 16 months: 15 pushes against a no in bed, none worked. 209 refusals and 158 stops by the player, all held (`node lab/consent.mjs 3 16`).

## Weak spots

- Inhibition and identity pull hardly change how many habits form. Inhibition mostly changes single moments.
- Temperament still decides a lot. Some beliefs come almost every time: Sofia's "I'm better on my own" and Elias's "I keep my promises in love".
- Some moves are rare without a push: pills, breaking in, lying to a lover, confessing an affair.
- How common each action in bed is was set by hand from general knowledge. Both people probably come more often than in real life, and talking about it afterwards is rare.
- The club is thinly filled: about 3 of the 16 at eleven on a weekend night.
- Conversations react to the previous step. They have no topic that carries through a whole evening.
- Lines repeat within a month, mostly for everyday things such as eating and smoking.
- The numbers were tuned by playing and reading runs. They are not taken from studies.
- Every activity comes from a fixed list. People cannot invent new ones.
