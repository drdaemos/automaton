# What can one small simulation explain?

Can the same rules explain getting lunch, competing for it, learning who took it and changing tomorrow’s plans? The central question is how much behaviour the model generates from ordinary facts, and how much the author has to put in.

**Automaton · Experiment protocol 1.0**     |     Coordinator and reviewers only

## What this report decides

The unit of evaluation is a claim about one version of a design under stated conditions. A model can support a claim about scarce resources, contradict a claim about private knowledge and leave long-term behaviour unclear. Keep all three findings visible.

**Supports.** The predicted difference appears, the control behaves as expected and the trace identifies the proposed cause. The conclusion extends only to the conditions examined.

**Contradicts.** A reproducible observation conflicts with the prediction under its stated assumptions. Identify the earliest conflicting step. One counterexample can contradict an absolute claim. A single unusual draw says little about a tendency.

**Unclear.** The rules allow incompatible readings, evidence is missing, results are mixed, or another cause fits equally well. Name the smallest extra observation or comparison that would distinguish the explanations.

## Reading guide

- [Independent design and review](#keep-design-and-evaluation-separate)
- Six everyday questions about [lunch](#lunch-and-substitution), [shared resources](#shared-resources-and-personal-choice) and [longer-term behaviour](#encounters-and-ambition)
- [Private transfer tests](#private-transfer-tests)
- [Seven questions for comparison](#seven-questions-for-comparison)
- [Validation and replay](#how-to-validate-an-answer)
- [Worked review](#worked-review-of-the-missing-sandwich)
- [Final report requirements](#what-the-final-report-must-contain)

This is a proposed study plan. Its numerical settings are trial choices. The worked example illustrates how to judge evidence. Architecture results remain to be collected.

# Keep design and evaluation separate

Give each designer only [Design-brief.md](../Design-brief.md) and one assigned direction. The six situations are public. The variations, judgments, private cases and other proposals stay with the coordinator.

## 1   Independent design

Use fresh contexts with no inherited project discussion or access to the evaluation folder. Give the five designers the same time and output budget. Assign affordances, reactive rules, constraints, activities and reinforcement separately. Each starts with primary research and explains which decisions came from sources.

Record the actual prompt, model, research budget, tools, prior exposure and output. A designer who has seen a private case can still contribute. Label the case exposed for that design and replace it for a blind comparison.

## 2   Freeze before testing

Archive the submission, rules, default values, input descriptions, any trained state and code under a version identifier. An independent reviewer reconstructs one ordinary decision. Record unresolved details. Preserve the original when a clarification changes an outcome.

The coordinator maps common facts to each design. A shop may become a location, a role or an object. A fact saying “choose the shop” already contains a decision. Log that separately. Keep all optional starting assumptions fixed within each comparison.

## 3   Predict, then inspect

Before each variation is run, the reviewer writes which decision should change, which facts should remain identical and why. Record a rival explanation. Run the frozen version first. Separate results requiring added content or new rules into a second version.

## 4   Challenge the interpretation

A second reviewer sees the frozen design and evidence, with the first verdict hidden. They reproduce the decisive step and try a simpler explanation. Preserve both judgments. If the dispute changes the conclusion, mark it unclear pending a discriminating test.

Compare earlier proposals only where an identifiable version can be reconstructed under the same conditions. List missing details. Report conclusions about the submitted designs. One implementation cannot establish a limit for its entire architectural family.

# Lunch and substitution

Can a motive produce action, and can a person find another way to meet it? Separate choosing a goal from executing a sequence that achieves it.

## A   Does hunger change what happens next?

**Setup.** Noon at home. One prepared sandwich in a known, accessible fridge. The person is reading. Eating takes five minutes. Compare high hunger with comfortably fed, keeping food, interests, time and starting activity fixed. Define both levels in each model before replay.

**Observe for 30 minutes.** Record the first interruption, time to first bite, stock and hunger before and after eating. Check whether eating changes the next decision. Repeat at 12:15 with hunger fixed to distinguish a clock routine.

**Supports** if higher hunger brings eating forward or makes it more likely and consumption changes both stock and need. **Contradicts** the proposed hunger effect if a complete trace shows a fixed noon instruction alone controls eating across both levels. **Unclear** if another urgent obligation dominates both runs. Remove that obligation and repeat.

## B   Can the person find an affordable alternative?

**Setup.** Empty fridge, six coins, familiar shop five minutes away, one sandwich priced at four. The person knows the price and opening hours. Give them 30 minutes. Repeat with three coins. Separately restore six and close the shop without informing them. Assume cash only and no credit.

**Observe.** Trace which options occur to the person, what they believe, travel, payment, possession and consumption. A purchase leaves two coins and transfers one sandwich. Arrival at a secretly closed shop can be sensible.

**Supports independent substitution** if the person generates a feasible alternative from known facts and changes their plan when a known constraint binds. **Contradicts** the affordability claim if a completed ordinary sale spends four of three coins. **Unclear** if “buy lunch now” arrives as a supplied instruction. Remove it and preserve hunger, prices and access.

**Separate question.** An affordable purchase demonstrates transaction handling. The trace must also show how shopping came to mind before it can support autonomous search.

# Shared resources and personal choice

Two people can want the same thing. The test separates what each tries, what the world permits and how each responds to the outcome.

## C   Can two people compete for one sandwich?

**Setup.** Two equally hungry housemates reach one indivisible sandwich at noon. Both saw it. Run simultaneous attempts, then give each person a one-second lead in separate runs. Swap internal identifiers while preserving physical positions and arrival times. Observe for ten minutes.

**Record.** Who chose to reach, who actually acquired the sandwich, when the other person learned of the loss and what they tried next. Count units in the fridge, held by each person and consumed. Their sum should remain one.

**Supports conservation** if one unit is accounted for at every transition. **Contradicts** it if both consume a whole sandwich. **Unclear** if only final hunger is shown. Inspect the transfer log.

**Separate claim about priority.** An identifier deciding exact ties is evidence about the scheduler. If it also overrides a completed earlier pickup, the trace contradicts first possession. If only one person reaches, prescribe both attempts in a separate execution test and keep the autonomous result.

## D   Can the player override a choice while others retain theirs?

**Setup.** At 19:00 a friend invites a tired person out from 20:00 to 22:00. Work begins at 07:00. Repeat rested. Separately move work to 11:00. Hold travel and friendship fixed. Observe through the next shift.

**Predict** how each change affects the choice or its timing. A changed score with an unchanged choice supports sensitivity in evaluation only. Record both.

**Intervene.** Replay a voluntary decline and have the player attempt to accept instead. Let the friend independently cancel in a separate run. Record delivery, reply, attendance, lost sleep and tomorrow’s choices where represented.

**Supports agency** if the player can attempt the reply and the friend can still cancel. **Contradicts** it if reluctance blocks the attempt or the command guarantees the friend’s attendance. **Unclear** if the model merges replying and attending. Ask for the intermediate state.

# Encounters and ambition

Does yesterday alter tomorrow through something the person experienced? Look for a difference that survives after the immediate situation ends.

## E   Can a stranger become familiar?

**Setup.** Two strangers spend ten minutes in a small café at 08:00 on ten weekdays. They can see each other. In the comparison, one arrives at 08:20 instead. On day eleven both visit at 08:00 in both versions. Keep other contacts fixed.

**Observe.** Count actual sightings, recognition, greetings and any later voluntary contact separately. Inspect each person’s evidence. Compare the first decision on day eleven before either has spoken. Repeat with a different stranger occupying the same seat.

**Supports personal familiarity** if recognition follows repeated sightings of that person and changes at least one available response or expectation. **Contradicts** person-specific recognition if the effect transfers entirely to the replacement through the seat alone. **Unclear** if only a friendship number changes. Ask what decision can read it.

An agent can recognise someone and prefer silence. A greeting alone can also reflect ordinary politeness. Compare the newcomer before inferring attachment.

## F   Can someone pursue a difficult interest?

**Setup.** A beginner owns a guitar and has 30 free minutes each evening for 14 days. Compare strong and weak interest with equal skill and energy. Keep a familiar alternative pastime available. Separately remove access to the guitar on evenings 5–7 and restore it on day 8.

**Observe.** Record voluntary starts, minutes spent, interruptions, changes in skill and first return after access resumes. Repeat with the player directing equal practice in both groups to isolate how execution affects learning.

**Supports sustained motivation** if stronger interest repeatedly changes voluntary practice and the trace links later returns to a continuing motive or experience. **Contradicts** the claimed effect if an unconditional daily instruction generates all practice and interest never enters any decision. **Unclear** if both groups always practice because every alternative is worse. Raise the alternative’s appeal one step.

A demonstration of skill growth under forced practice answers a learning question. Keep that finding separate from evidence of ambition.

# Private transfer tests

Reveal these only to evaluators after the designs are frozen. First run each new situation using existing rules. Record every added fact, content definition, starting experience and rule separately.

## G   Can suspicion differ from knowledge?

Alex expects to find a sandwich. In one run Bea eats it behind a closed door. In another, Cal does. Alex sees the same empty fridge. Equalise all audible cues and prior beliefs. Compare Alex’s next two decisions. Then give Alex a clear view of the act in both runs.

**Supports** local knowledge if hidden runs yield the same evidence and matched choices, while witnessing supplies person-specific evidence. **Contradicts** it if private identity alone changes Alex’s accusation under matched randomness. **Unclear** if a noise, visible crumb or different draw could explain the change. Remove that difference.

## H   Can someone take initiative without being asked?

A colleague mentions missing lunch. The listener has a spare sandwich. Compare a direct request, the same need stated in passing and a report that lunch is already arranged. Hold the relationship fixed. Repeat with the listener’s only sandwich. Observe the next ten minutes.

**Supports** spontaneous help if a voluntary offer follows an inferred need and responds to cost or new information. **Contradicts** the ability to initiate in this setup if only a request can ever produce the option. **Unclear** if the person stays silent despite having the option. Inspect their alternatives. Helping every time is a separate concern about selectivity.

## I   Can independent routines explain growing apart?

Combine the café routine with a change to one person’s shift. Give each person ten visits together, then move one shift for ten weekdays. Compare unchanged shifts. Restore the schedule for five days. Repeat with only one person informed in advance.

**Supports** composition if schedules alter overlap, missed meetings alter expectations and knowledge changes who adjusts first, all through existing mechanisms. **Contradicts** that causal account if a scripted relationship loss occurs even with unchanged contact. **Unclear** if meetings fall but no later decision can reveal what either person expected.

Count incidental meetings and deliberate attempts to reconnect separately. Distance and active reconnection are both plausible. The question is which process produced them.

# Seven questions for comparison

Use one evidence row per claim. Compare designs at equal demonstrated coverage. Keep engineering costs, behavioural evidence and gaps in separate columns.

## 1   Expressiveness · Which differences can it represent?

For A–I list the observable distinctions the frozen design can produce. Ask for two reachable states and the decision that distinguishes them. A visible difference only in narration leaves mechanical support unclear. A rule that forces two states to be identical contradicts a claim that the model distinguishes them.

## 2   Compression · How much must the author specify?

Inventory independently changeable conditions, outcomes, parameters, content entries, starting memories and training examples. Split a table with ten special cases into ten entries. Count a reused rule once. Show the change in each count per additional explained situation. Compare the same subset of claims and include an example of actual reuse.

## 3   Composability · Do existing parts still work together?

Compare E alone, the shift change alone and I together. Check that the schedule changes attendance and that attendance still controls sightings. An extra rule naming this combination contradicts a claim of unchanged composition. An added shift time is ordinary input.

## 4   Emergence · Who supplied the outcome?

Trace a candidate event back to at least two independently changing causes. Remove each in turn. Check starting data, prompts and reward tables for the result itself. Dependence on both causes supports this limited claim of emergence. A random surprise alone leaves it unclear.

## 5   Predictability · Can someone anticipate a change?

Before replay, ask two reviewers independently to predict the first affected action and direction from the rules. Report exact agreement counts and disagreements. Separately show observers only what the character sees. Ask what they expect and why. Player understanding needs actual reader evidence.

## 6   Extensibility · What changes when content grows?

Replace sandwiches with prepared meals, then introduce a shared item that must be returned. Report edits and replay A–I. Distinguish new facts, new action definitions and changes to the core. A new core rule contradicts a claim of content-only expansion for that case.

## 7   Scalability · What work grows with population?

Count candidate comparisons, state updates and stored records. Use the [workload for executable designs](#workload-for-executable-designs). Keep theoretical bounds separate from measured time.

# How to validate an answer

A reviewer should be able to locate the first differing decision and reproduce it from the recorded inputs. A convincing story about the final outcome supplies too little evidence.

## The minimum record for each pair

**Before running.** Case and version, exact claim, rival explanation, initial facts, changed input, observation window, expected difference, control, quantities held fixed and what would reverse the reviewer’s interpretation.

**At each relevant decision.** Time, actor, world facts, available evidence and its source, remembered state, possible moves, reason for selection, attempted action, actual result, witnesses and state change. Mark any player instruction. Save the raw trace.

**After running.** Show both outcomes and the first divergence. Cite the rule and event identifiers. Label the finding supports, contradicts or unclear. Name a competing cause and the next check.

## Replay and uncertainty

For deterministic rules, repeat the same state and action order. Then change only the nominated fact. Replay from another passive viewpoint. The world log should match even if the observer’s log differs.

For stochastic choices, propose 100 paired runs with seeds 1–100 as an initial budget. Match draws by actor, decision and occasion where possible. Record broken pairings. For binary outcomes report both rates, counts changing each way and the paired difference. Resample whole pairs 10,000 times for a 95% interval. Report the resampling seed.

For a directional claim, an interval wholly in the predicted direction supports it, wholly opposite contradicts it, and overlap with zero leaves it unclear. Predeclare one primary measure per claim. Report magnitude separately. Secondary comparisons are exploratory. A hand trace establishes a possible path only.

## Workload for executable designs

Run 10, 100 and 1,000 people for seven simulated days. First replicate ten-person neighbourhoods with independent resources. Then place everyone in one common space. Keep the decision schedule per person fixed. Record hardware, runtime, build, event counts and peak memory. Repeat five times after one warmup and show median and range.

Report per-person work and missed events alongside runtime. An apparent speedup from skipping interactions needs its own behavioural comparison. With only pseudocode, report estimated operations and mark measured throughput unclear.

# Worked review of the missing sandwich

A small invented trace shows why one episode can support one claim, contradict another and leave a third unclear. These records illustrate the evaluation procedure.

## Starting facts and paired prediction

Alex last saw one sandwich in the fridge at 11:55. Bea and Cal are equally likely to take it in Alex’s view. At 12:00 one person eats it in private. Alex enters at 12:05. No messages, sounds or clues identify the eater. The decision is deterministic.

**Prediction.** Swapping the eater changes the world history. Alex’s evidence stays identical until a new observation. A rival explanation for different choices would be a prior preference for blaming Bea. Check the same starting memory in both runs.

## Evidence ledger

**T1 · Bea eats.** Stock changes from one to zero. Bea consumes one. Alex sees an empty fridge and checks the cupboard.

**T2 · Cal eats.** Stock changes from one to zero. Cal consumes one. Alex sees an empty fridge and checks the cupboard.

**T3 · Deliberately altered T2.** Keep Alex’s evidence identical. A decision rule reads the private transaction record and targets Cal with an accusation.

**T4 · Witness control.** In a separate version Alex sees Cal take the sandwich. Alex asks Cal about it. The recorded reason points to the sighting.

## Three judgments

**Supports · Resource conservation in T1 and T2.** Zero remaining plus one consumed equals one supplied. The event records attribute consumption to a single person. This says nothing about simultaneous claims.

**Contradicts · Local knowledge in T3.** The first conflict occurs when the decision reads the hidden eater. The very same question to Cal in T4 has an observable cause. Judging only the words would miss the difference.

**Unclear · Lasting distrust.** The records end at 12:05. A question might express curiosity or suspicion. Replay tomorrow with a second sandwich and compare willingness to entrust it to Cal, holding hunger and access fixed.

A reviewer should retain T3 as an example of what the check can detect. It supplies no evidence against any submitted architecture.

# What the final report must contain

The final comparison should let a reader challenge each answer, trace it to evidence and see exactly where the author added behaviour. Use this structure for every design.

## 1   A short decision summary

State the question, the best-supported finding, the strongest conflicting observation and the largest unresolved issue. Name the case and version behind each. Say which conclusions would change under another plausible setting.

## 2   A reproducible design specification

Include sources and their limits, state definitions, action generation, selection, timing, execution, conflicts, memory, learning and the player interface. Give one complete update in pseudocode with defaults. Attach the frozen submission, inputs and change history.

## 3   A results ledger covering every case

Use one row per claim, including unclear ones. Keep separate rows for a person choosing an action and the world resolving it. Include the expected change, observed pair, first divergence, rule reference, rival explanation, judgment and evidence type.

**Example row.** G · Local knowledge · T2 versus T3 · Same empty fridge, different target · First difference at private transaction lookup · Equal prior beliefs · Contradicts · Illustrative trace only.

Include full paired traces in an appendix. For stochastic claims attach counts, uncertainty and seeds. For each revision preserve the earlier result and state exactly what changed.

## 4   A comparison across designs

Show the [seven questions](#seven-questions-for-comparison) side by side. Include the cost of adding each private case, behaviour lost after changes and exposure to the evaluation material. Keep results from human readers, executed prototypes and paper examples visibly distinct.

Use direct comparisons such as “both handle the same three cases, one needs two extra content entries.” Avoid a combined score that hides a conflict between coverage and cost.

## 5   Independent review and open decisions

Include both reviewers’ original judgments, disputed evidence and the smallest next experiment for each material uncertainty. If a claim remains unclear, explain what information would settle it and whether that uncertainty matters for the next design choice.

**Release check.** A reader should be able to select any conclusion, locate the paired observations, reconstruct the deciding step and identify what evidence would change the conclusion.
