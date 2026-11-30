---
name: story-writer
description: Write 10-20 second (and longer series) story shorts that read like a person wrote them and play like a small film. Hook, escalation, turn, open question, CTA, voice direction, and the choreography of what happens on screen. Use before storyboarding any story short; run tools/script_lint.mjs and tools/voice_direction.mjs after writing.
---
# Story writer (human, not AI)

Goal: a viewer should not be able to tell a machine wrote it. Every line is a thing a specific person did, said or noticed. Nothing is a lesson, a summary or a slogan until the very last line, and even then it is a question, not a moral.

## 1. The shape of 10-20 seconds (about 40-50 words, 4-6 lines)
| line | job | example (the "Pull" short) |
|---|---|---|
| 1 hook | a person, a goal and a clock, in 14 words or fewer, starting mid-action | "One job. Get the cake through that door before six." |
| 2 trouble | the first attempt fails, with a concrete detail the camera can show | "The door said pull. He pushed. Twice." |
| 3 witness | someone else sees it; a reaction is funnier than an explanation | "A man walked past. Slowly. Like he'd seen this before." |
| 4 turn | the real mechanism arrives as an action, not a statement | "He pulled. It opened like it had been waiting all day." |
| 5 open loop + CTA | one question the viewer can answer in the comments | "Dumbest thing you've ever pushed? Comment it." |
Longer: add a second failed attempt (rule of three, each worse) and a cost line with one exact number.

## 2. Sounding human
- Write for the ear. Say every line out loud. If you would not say it to a friend, cut it.
- Mix rhythm: at least one beat of 1-3 words ("Twice."), one run of 8-12 words. Never five sentences of the same length.
- Contractions ("he'd", "didn't"). Fragments are fine. A comma or full stop where you would breathe; no em dashes.
- Specific over general: a cake, not "a package"; six o'clock, not "soon"; "the door said pull", not "the instructions were clear".
- Let the joke sit in what is NOT said (the passer-by's slow walk), not in explaining it.
- No stock phrases (the lint lists them: delve, journey, game-changer, "did you know", "in today's world", "let's dive in", "not just X but Y", "at the end of the day").
- No lists of three unless it is a joke about lists. No "In conclusion". No moral.
- A real person has one slightly odd opinion or word choice: keep it.

## 3. Hook craft
One sentence, no greeting, no year, no "today". Pick one engine: a strange action ("He paid strangers to push empty carts"), a deadline ("before six"), a contradiction ("The sign said pull. He pushed."), a number ("Eleven minutes late"). It names a person or a thing, not a topic. First spoken word lands on frame 0-6 with the picture already in motion.

## 4. Questions and open loops (for continuous story videos)
- Every video plants ONE open loop and does NOT close it: the question the viewer will answer in the comments, or the thing that happens next.
- Series: end each part on a question the next part answers ("What was behind the second door?"); start the next part by answering it in the first 3 seconds, then open a new one. Keep a `series_ledger` of open loops in the project notes.
- Ask questions that are cheap to answer and personal ("Dumbest thing you've ever pushed?"), never "What do you think?". A question has a keyword for the comment (PUSHED) so replies can be counted.
- Inside the story, questions are for the character, not the narrator ("Why is nobody helping?" is better as a look).

## 5. CTA craft
One specific small action, in the character's voice, last 1-2 seconds, warm and slow: comment a word, name a thing, vote A or B. Never "like and subscribe". The last frame is the character looking at the viewer.

## 6. Voice direction (real human tone, pauses, emotion)
Run `node tools/voice_direction.mjs script.json`. It writes per line: speed, energy, pitch (rising on questions), pause_before and pause_after, breath, stress words, hesitation, and the gestures those stress words drive. Rules it applies: the beat of silence goes BEFORE the punchline (0.3 s), not after; short lines get longer pauses after them; the hook is said like it just happened to the speaker; the CTA is slower and warmer; nobody breathes between every sentence; a question ends rising and leaves room.
- Each line carries an `emotion`; the voice, the face (kit faces) and the body pose all follow that one tag. Change emotion inside a line only at a comma or a full stop.
- With a real performer or a better TTS: give them the performance sheet (not the raw script). Record one line per take, keep the breaths, trim silences to the pauses in the sheet, never "clean" every breath away.
- Captions: 1-3 words, never the whole sentence.

## 7. Choreography: what happens on screen (the human director's job)
Write `stage` for every line: where the characters stand, what they do, what the props do, in fractions of the line (0-1). Actions: walk, pose, mood, rattle, open, enter, carry. The planner compiles it and PROVES the logic (tools/lib/choreo.mjs):
- a door opens only after someone reaches for it; nobody walks through before it is open; a pulled door swings TOWARD the street, so the person steps back first; a pushed door swings away.
- two people never overlap; nobody walks into a car, bench, hydrant, crate; nobody stands on a live road unless the story crosses it; a carried box stays at the hand.
- passers-by, parked and moving cars, and lanes are part of the world: they follow lanes, keep their spacing and never touch the cast.
- every beat has anticipation (look, reach), the action, and a reaction (mood change). The reaction lands on the word, not after.
- one hero object per shot at most; one change per beat; a camera move for each beat (SCENE-PLANNING.md).

## 8. Checks before storyboarding
1. `node tools/script_lint.mjs script.json` (0 fail). 2. Read it aloud once. 3. `node tools/voice_direction.mjs script.json`. 4. `node tools/plan_scenes.mjs script.json <dir>` (ledger and choreography proofs pass). 5. Look at the stills.

## 9. Failure log
Hooks over 14 words; stats instead of one exact detail; a moral in the last line; five equal-length sentences; a CTA that asks for nothing specific; explaining the joke; characters standing on the road; a door that opens by itself; a pedestrian lane running through the hero.

## 10. One image per line (added after the stuck first Pull)
Write 6+ lines per 15 s, each line a different picture (new place, character, object or angle). Give every line a `stage` with something that MOVES: a walk of 2 m or more, a pose change, a prop acting. A film where people stand and talk is a slideshow. A door someone enters needs an interior and an inside shot. Gate: `node tools/story_motion_check.mjs storyboard.json`.



## 11. Takes and the references' pace (added from the Drive kits and GitHub repos)
- Write for TAKES: group 2-3 consecutive lines of one place under one `take` id; the staging must be continuous across them (one cast, one door state, actions in order) so the camera can travel subject to subject in one shot. Average shot 4.2 s; one hard cut at most; dissolve at a place change.
- Hook: one sentence of 16 words or fewer built on a contradiction or a strange action ("He pushed a door that said pull."), no intro. Arc: someone does something that looks stupid, it gets worse, the turn, a deadpan last line; end 0.1-0.5 s after the last word, no goodbye. Small exact numbers, things in threes.
- Pick a NEW structure, opening, signature shot and ending for every story (at least 4 of the 6 must differ from the previous film).
- Props that justify the action must be on screen (a loaf for a bakery run, a box for a delivery): nothing is mimed.

## 11. Set fit (style 2, kit engine)
Before writing, check the world exists: kit places are a downtown street (cars, Park-O-Meters, hydrants, street clock, 28 shops) and a grocery (front, interior, counter, clock). Cast is the 20-person bank. Props the story needs must be in that list; a parked car is never visible from the sidewalk, so make the meter, door or clock the visual. If a place or prop is missing, change the story, not the engine. Group lines into 6-8 beats; never key a second subject while a walker is still moving.

## 12. Reference story grammar (3 shorts re-measured)
One visual idea per line (the key noun must be drawable and readable: a sign, a bell, a drawing). Chain cause and effect and escalate each beat; the twist reframes the first image; end on a calm, ironic image. Plan the scale ladder (wide, mid, face, macro on the object) and where the camera follows the object. Details: `docs/styles/kit/REFERENCE-GRAMMAR.md`.

## 13. Escalating-gag template for kit stories (used for The Meter v2)
Hook = a contradiction in one line ("Rosa fed the meter. It still said expired."). Then escalate in threes: again / again / five coins; then the worst moment (a kick, a cop); conflict (ticket, begging, a shrug); the PIVOT line "You see, ..." that reveals the rule (the sign said no parking); consequence (the red car was not hers); twist shown in a wide image (hers was the blue one, ticket on the windshield); CTA question. Each line = one drawable noun the camera lands on (meter, coins, ticket pad, sign, red car, blue car). Props the kit can draw: meter (flag, coin drop), cars, ticket, placards with any text, newspaper, coins, card table, horse, rope, bulb.

## 14. Master Prompt v3 as a gate (`node tools/kit_story_lint.mjs script.txt story.json`)
Adopted from a creator's "Rick's Clips Master Prompt v3" (we keep what is good, we do not copy its chat flow): the story is TRUE (story.json states what is true with sources and what is invented: doubters, rivals, small scenes may be invented, facts may not); length 30 / 45 / 60 s = about 100 / 150 / 205 words (our Kokoro voice reads 3.3 words/s at per-line `delivery.speed` 1.3, so check the real duration); hook = a statement of 5-18 words that opens on a person named by role doing the strange action with one specific number, never starting with How/What/Why/Did you/Imagine/Ever or So/But/Then; beats in order HOOK, SETUP (both sides and the prize in sentence 2), DOUBT (a doubter laughs, quote <= 14 words, the hero stays silent), ESCALATE (2-3 steps), TURN (the big threat), REVEAL (the NARRATOR says "You see," + the real mechanism), BUTTON (the doubters get what they laughed at); >= 2 jokes by doubters, >= 2 odd specific numbers the viewer can read on a prop, no years ("back then"), sentences of 10-17 words plus one 3-6 word punch, NO question to the viewer, no CTA, no moral; the last sentence is the payoff image (<= 25 words); one sentence = one shot of 4-6 s (a 4-word punch rides on the reveal shot). Verified example: `examples/first-meters` (Carl Magee and the first parking meters; sources in story.json).
