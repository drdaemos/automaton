# Merrow

A playable prototype of the character simulation: one town, 16 people, 28 days. You are the voice in the back of one person's head. No language model is involved; every action comes out of the rules in `js/engine.js`.

Run it: `python3 -m http.server 8123` in this folder, then open http://localhost:8123.

- `js/content.js`: the world as data (places, activities, beliefs, identities, people)
- `js/engine.js`: the rules, no text and no screen
- `js/together.js`, `js/moves.js`: what two people do together, five minutes at a time
- `js/intimate.js`, `js/intimatelines.js`: sex, as 89 small actions, and their words
- `js/concrete.js`: moves that split into several concrete actions, with their words
- `js/secrets.js`: what each person hides
- `js/lines.js`, `js/text.js`: wording, picked from what happened and the state behind it
- `js/game.js`, `faces.js`, `scenes.js`: the screen
- `lab/`: tools to run many months and print what happened. `sh lab/table.sh` runs 48 months; `sh lab/table.sh noPull` runs them with one rule off; `sh lab/ablate.sh` runs all of them. `node lab/readscene.mjs 5 iris 5 10` prints shared moments. `node lab/bedlist.mjs 100 24` prints the list of actions in bed with how often each happened, `node lab/labels.mjs 1 iris` prints every action the way its button reads, `node lab/consent.mjs 3 16` checks that a no and a stop always hold. `node lab/tellall.mjs 3` looks for broken sentences.

What was agreed, what was assumed and what the runs showed: [ASSUMPTIONS.md](ASSUMPTIONS.md).
