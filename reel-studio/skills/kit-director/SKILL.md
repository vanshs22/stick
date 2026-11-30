---
name: kit-director
description: Make a high-quality 3D-world animated story short (2D toon characters with shaded faces in a real lit 3D street/shop, Ricks style) with the animated-shorts-kit engine, checked by code and rendered at 1080x1920 30 fps on a Kaggle T4. Use for style 2 stories.
---
# kit-director: a story as a kit video, gated by code, rendered on the GPU
Why this path: the kit engine rendered untouched is far closer to the references (shaded ball faces, thick limbs, lit clothes, rich sets, real shadows, golden light) than our own three.js stage. Our director writes story, voice and QA; the kit renders. Details and lessons: `docs/styles/kit/KIT-ENGINE.md`. The kit itself (the user's shared Drive zip) is NOT part of this repo; its licence is unstated, so never commit or publish its files.

## What each source contributes (A + D + C + the Drive cartoon-audio-short skill + ours)
| source | what we use | what we corrected |
|---|---|---|
| A animated-shorts-kit | the engine: rig, sets, camera take API, gates, timeline tool | its gates know nothing of awnings, held props, verbs, scale |
| D mromidev/claude-animated-shorts | numbers: DOF per size, grade, kicks, creep, glides, ink rules | its code is not ported |
| C cartoon-shorts-kit | measuring scripts, detail rules (12-20 objects), one set per location | |
| Drive cartoon-audio-short (+ Master Playbook v2) | per-shot PLAN table, reactions 0-3 frames before the word, illustrate every sentence literally, props carry jokes, size ladder, light per beat, twist sting, music 50 % of voice, characters never freeze, a visual change every 2-4 s | |
| ours | beat sheet + scaffold, IK holds, verb grammar, motive/axis lint, scenery + scale table, sound, checks (slide walkview camz holds), Kaggle runner | |

## Human motion by construction (v15)
- `tools/lib/motions.ts` (copied into every video): hand motions as functions of time with min-jerk easing, curved paths, and prop STATES: `coinInsert` (coin pinched in the fingers, lifted on an arc, pushed to the slot, released: it drops into the slot, the meter's own nickel animates and its dial swings), `writeTicket` (pad in the off hand at the chest; the pen hand follows the SAME lines the pad draws, pen lifts between lines), `tearPlace` (reach the corner, pull the sheet off with a recoil, carry it hanging from the pinched corner, tuck it on the car window, retract), `crank` (wrench rocks on an arc around the bolt). Beat sheet: `motions: [{who, name, t0, dur, meter?, params}]` (seconds inside the beat). The owner must stand within about 0.35 m (x) of every target: the IK reach is about 0.4 m; `check_holds.ts` fails otherwise.
- Standing beside a car to touch it: stand in the strip between the curb (z 8.6) and the car side (z 9.75), at z 9.3.
- Camera is MOTIVE-ONLY: no automatic push or orbit. A push needs why emphasis/reveal/hook (lint FAIL otherwise), an orbit needs follow/reveal/establish; every other key only breathes (1.02). A new subject = hard cut on its word.
- Cars never cross each other: a car that arrives or leaves uses `drive.path` through the moving lane (z 13.6) and pulls in/out at the end; cars that appear or disappear in the story carry `dyn: true` (excluded from the continuity check). Cars lie along x: ry 0 or PI.
- Walkers toward or away from the lens flicker: keep a walk toward the camera under 1 s or shoot it from the side; mark extra walkers `bg: true`.

## Logic by construction (v14)
- HOLDS: a prop in a hand is a `holds` entry (`who, prop, side, at[dx,dy,dz] from the owner's feet, t0..t1`). The stage gives the hand a WORLD target (`PersonP.hands`, our `applyHands` IK in the rig patch); the prop mesh is drawn at the same point; `check_holds.ts` fails when the hand is more than 7.5 cm from it. Reach is about 0.4 m from the shoulder: keep targets near the body. Writing = pad in one hand (`prop: pad`) + pen in the other with a small `wander`.
- VERBS (`tools/lib/kit_verbs.json`): a line that says fed/kicked/wrote/begged/shrugged/pointed/waved/cheered/paid needs the matching act or hold in that beat (questions to the viewer are exempt). The rig has a `kick` act (our patch).
- MOTIVE: every camera key has `why` (hook, establish, reveal, emphasis, reaction, follow, pov, transition, geography). High angle only for establish/geography/follow/reveal, low angle only for reveal/emphasis/hook/reaction, a reveal frames an object, a reaction is MS or closer, two-person beats stay on one side of the action axis (warn), a NEW SUBJECT is a hard cut (own take) on its word, the same subject glides.
- SCENERY with real scale (`tools/lib/world_scale.json`): trees 5-12 m in sidewalk pits at least 6 m apart, benches, traffic lights, extra cars in the near and far lanes (long axis along x: `ry` 0 or PI; a driving car is `ry` 0), background people on the far sidewalk (`extras`, bg: exempt from the walk-view gate), all validated against the table.
- SOUND (`sheet.sound`): music at -6 dB of the voice (gated RMS), SFX on words (coin, thunk, scribble, whoosh, ting, car, sting), music stops before the twist and a sting hits; mixed into `public/<id>/voice.wav`, the dry voice untouched.
- PLAN.md is generated from the sheet (beat, line, set, camera motive/size/angle, cast acts, holds, sfx).
- The FULL look (what the GPU renders) swaps `engine/chars_full` in for `engine/chars`: patch BOTH (the patch script does). Our first shading patch had no effect on renders for this reason; the dark halo on faces was a pad touching the chin, not the shading.

## Step 0 (once per kit copy): `node tools/kit_patch_look.mjs <kitDir>`
Adds OUR form-shading pass to every character card: key light upper left, cool shadow on the right, neck and belly shadow, soft cloth folds, rim light, sphere shading on heads (references: clothes carry fold shadows, heads read as spheres). Idempotent; inserts only our lines (kit files are never committed).

## Fast path: beat sheet -> scaffold (use this first)
Write `beats.json` (format in the header of `tools/kit_scaffold.mjs`: per beat cast with routes/acts, camera keys, cars, meters) and `script.txt` with `[beat]` markers, then:
`node tools/kit_scaffold.mjs <kitDir> beats.json --script script.txt --words words.json --voice voice.wav`
It first LINTS the sheet (no camera, three equal shot sizes in a row = FAIL; no close-up, no wide, under 3 azimuth sectors, no low/high angle, parked cars behind the lens, no `atmos`, no kick = warnings: fix every warning), then writes timeline/stage/takes/solids/look/set and runs gates + slide + walkview.
Beat-sheet features: `cars[].drive` (a car crossing the street for parallax), `pad` (sketch pad whose drawing is drawn by a moving pen, progress `from`..`to` per beat), `atmos` (floating dust + light shafts = the depth cues every reference frame carries), key option `cut:true` (hard cut: never arc a camera across a walker's travel axis, it flips the walk view). Fix the beat sheet until all three print PASS; never hand-edit generated files. Proven on a random script (`examples/stickman-meter`, parking-meter story): 0 gate failures needed engine edits; 6 beat-sheet edits, all now rules below.

## What the references do that the sheet must copy (measured by eye on 5 refs: grave bell, coasters, crash instinct, railroads, silent town)
- Characters: ball head with soft sphere shading, thick ink outline, clothes with fold shadows and rim light, props held in hand (shovel, lantern, notebook), clear emotion face every beat.
- World: every frame has 3 depth layers (foreground blur/prop, subject, backdrop with real buildings or hills) plus particles/light shafts; colour mood changes per scene (warm interior, blue night); signs and props carry the story words.
- Camera: wide establishing, then push to MS/CU; low and high angles; POV/over-shoulder and car-interior views for set pieces; a prop reveal is a close-up of the prop.
- Reveals: show the object (drawing, sign, ticket) big and readable for 1-2 s; draw it live if the line says "drawing".

## Reference grammar (measured, `docs/styles/kit/REFERENCE-GRAMMAR.md`)
- One visual idea per line; the picture shows the line's key noun, readable (a sign with words). Scale ladder per idea: wide > mid > face > macro on the object. Cause-effect chain that escalates, ironic twist, calm last image.
- Camera: moving 52-70 % of the time, median setup 2.7 s, 2.7 cuts per 10 s for cut-heavy shorts; follows the story object; angle and size change every shot; a hold creeps in at least 0.15 % per frame (the scaffold derives every key's push from its duration).
- The scaffold lint enforces: macro on the object, no equal neighbours, camera key per 3 s, poses every 1.6 s, low/high angle, atmos, kick.

## Continuity and logic rules (user review of v6: "the car changes colour and shape, nothing is calculated")
- Hero objects are defined ONCE and are identical in every beat (the scaffold lint fails otherwise). Give the hero car a saturated colour (red survives fog and depth of field; grey-blue read as a different car every shot), show it WHOLE in an establishing key (`car:0`, size MS, fov 80+, az 180, car at z 11.6 so the lens stays out of the shop front) before any close-up, and put the camera on it again whenever the line says "car".
- The camera lands on every named object: sheet `nouns` maps word -> camera subject (`car:0`, `meter:0`, `prop:pad`); the lint fails when a line names it and no key frames it.
- Carried props follow their owner every frame (`carry`) and sit at hand height (hanging hand about y 0.55), never at face height.
- A background car that drives past must keep at least 3 m from every parked car (LOGIC gate).
- Rosa "sprints": the rig has no run cycle; a pace-2.6 walk is the fastest honest motion. Say "hurried" in the story or accept the limit.

## Gates the kit does not have (ours)
- `check_camz.ts`: the lens must stay at z >= 4.4 on the street side; shop fronts and awnings are not solids, so a camera at z 3.5 renders a full-screen orange slab and still passes CAMIN. Car keys use size MCU with fov 90+ (MS at fov 80 asks for 8 m of distance).
- Never filter `warn` lines out of the gate output; and look at stills at the END of each key, not mid-move.
- Beat sheet `things` (placards with any text = readable sign and a foreground pole, ticket on a car), `meters[].coinCycle` (coin drops into the slot), `padKind: ticket` (live-written ticket), lint FAIL for a beat over 3.4 s with fewer than ceil(secs/3.4) camera keys.

## Staging rules learned from the random script
- A held prop (pad, sign) must sit at waist height, never touching the chin: the kit's ink/depth pass draws a dark halo on the face where a near object meets it (found by bisecting stills: shading off, atmos off, still there).
- SET FIT: the story may only use places and props the kit has (downtown street with cars, meters, hydrants, clock; grocery front/interior; 20 characters). Re-stage the story, not the kit.
- Parked cars sit at z 9.45 on the LENS side of the sidewalk: any camera at az near 0 with el under about 14 looks through them (CAMIN/OCCL). Use el 13-16 for street-side shots or keep the car beyond the action (x 11, cop at 7.6). A car can never be framed from the sidewalk looking along the street (it is behind the lens): tell car stories through the meter/placard insert instead, or accept the car out of frame.
- A second subject keyed while a walker is still moving in frame turns that walker head-on (WALKVIEW). Cut to the second subject only after the walker has stopped: split into two beats (sprint | cop).
- Sprint length: pace 2.6 is the top (1.6 m/s): 3 s of line = 5 m of route. Start the walker close, not 12 m away.
- Meter posts and lamps between lens and face fail OCCL: place them off the lens line (x offset of 2 m or more from the face).
- Run `remotion still` with at most 3 in parallel (8 in parallel was killed for memory).

## Workflow (in order; no render before the checks pass)
1. Story: one want, one obstacle, one twist, props-justified action, 20-30 s, 9-12 short lines (hook of 16 words or fewer). Group lines into 5-7 BEATS (kit shot names); each beat is one continuous camera take of 2-6 s.
2. Voice: our Kokoro pipeline (`tools/render_draft.mjs` up to `data/narration.wav` and `data/words.json`), then `python3 src/engine/tools/timeline.py script.txt words.json voice.wav src/videos/<id>/timeline.ts` (script.txt has `[beat]` markers).
3. Copy `src/videos/01_example` to `src/videos/<id>`; set `AUDIO.voice`, `look.ts` (golden hour for evening stories), `solids.ts`.
4. `stage.ts`: people per frame. Use the constant-speed `route(points, pace, lf)` helper of `examples-kit/lastloaf/stage.ts` (speed = 0.62 x pace m/s, no easing). Acts keyed on word frames; something visibly changes every 0.5 s (pose, expression, gaze, camera). Enter shops through the opening centre.
5. `takes.ts`: `K(time|T(beat,'word'), subjects, size, az, el, fov, {push, move, lead, dur})`. Walkers are shot from 55-125 degrees off their travel direction (side or three-quarter), never head-on. Frame ONE subject and arc to the next (two far-apart people put the lens inside a building). Hard cut at most once; every hold creeps in.
6. SET COLLIDERS: every set piece a person or the camera can touch goes into `solids.ts` (door leaves, counter, boards, barrel, crates, shelves). The kit gates only know the street.
7. CHECKS (all must pass; copy `examples-kit/_engine_checks/*.ts` into the kit's `src/engine/check/`): `gates.ts` (LOGIC FLOOR CAMIN CAMFACE CROP OCCL FGBLOCK), `check_slide.ts` (feet match ground speed, no walking in place, no gliding), `check_walkview.ts` (no head-on walking over 1 s, no view/mirror flicker). A waiver needs a written reason in `GATE_WAIVERS`.
8. Stills per take (start, middle, end): `REMOTION_LOOK=full VIDEO=<id> npx remotion still src/index.ts Preview out/s.png --frame=N --gl=swangle --browser-executable=<chrome-headless-shell>`; look at them BEFORE the GPU run.
9. GPU: `node tools/kaggle_run.mjs <kitDir> --user <u> --kit <kitDir> --video <id> --look full --concurrency 4` with `KAGGLE_API_TOKEN` in the environment (one submission (two with --race), auto-clean). About 5 minutes for 25 s.
10. Eye review of the mp4: contact sheet at 1 fps plus 10 fps crops of every walk, door and cut; write the mistakes, fix the story files (not the engine), re-run from step 7.

## Two small edits we made to the kit copy (describe, do not commit the kit)
- `chars/rig.tsx`, front-view walk: sway `p.x` 0.018 to 0.009, `p.tilt` -0.035 to -0.018, head `p.hd` 0.045 to 0.02 (a head-on step read as a left-right glitch).
- `look/draw.ts` `drawClock`: hands set to 5:50 (story specific).

- `camera/camera.ts` DOF table: `{ECU 20, CU 14, MCU 12, MS 8, FS 3, WS 0, EWS 0}` px (reference: depth of field on about a third of the screen time, wides sharp; the kit default 30/28/22/17/12/7/3 was far too blurry).
- `look/look.ts` golden grade: saturation `[0.82, 0.98, 0.9]`, curve `[0, .15, .32, .55, .77, .89, .965]` (both golden entries). Measured against reference frames r21/r26 with `measure_look.py` (kit scripts): mean/darks/highs/sat from 109/35/203/53 to 116/44/204/42 against refs 102/48/188/40. Highlights are still about 15 high: next tweak is the top two knots of the curve.
- Kicks: `KICKS = [{t: T('door','burst'), a: 1.0, z: 0.03}, ...]` on impacts (reference: 7 frames, decaying), small roll on the door take.

## Look measuring (from the cartoon-shorts-kit scripts, kept outside the repo)
`measure_look.py frame...` prints mean, darks (p10), highs (p95), saturation per frame; `detail_check.py` prints empty%, fine/mid/coarse detail and a heat map. Compare 10 of our frames with 10 reference frames, fix the biggest column first. On The Last Loaf the detail was already in the reference range (score 29-38 vs 23-41).

## Known limits
Fixed character bank (20) and sets (grocery interior and front, downtown street of 28 shops); the shop door is propped open; a run is a fast walk; the kit has no foreground-overlap objects.

## Rules from the four-reference frame analysis (Coasters, Crash, Railroads, Grave Bell; details `docs/styles/learn/four-refs-analysis.md`)
- 10-12 setups per 45 s, 2-4 s each; one slow reveal may run 8 s+ only while the camera travels; about 10 % pure holds (reaction/joke); every move has a motive (push = emphasis, pull = reveal, tilt = geography, travel = follow).
- Motive vocabulary also has `macro` (insert on the mechanism: coin slot, dial, rail gap) and `crosssection`; low angles are allowed for `pov` and `macro`.
- Every number in the script appears READABLE on a world prop (sign, newspaper, ticket, meter dial).
- Depth stack in each shot: out-of-focus foreground, sharp mid, hazy far. Location/time jump = dissolve; same place = hard cut.
- Colour per beat: one complementary pair, warm key + cool shade, night = cold base + warm practical lights.
- Acting = eyes, brows, mouth, sweat/steam FX, hat as identity; a push-in scales the same card to a face fill.
- Review rule: contact moments (coin, pen, tear, tuck, kick, crank) are viewed at EVERY frame (30 fps); everything else at 10 fps.

## Styles and budgets (five new reference packs, `docs/styles/learn/five-new-packs.md`)
- Pick the cadence first (`skills/camera-grammar/profiles.json`): `stickman-world-story` (this kit), `world-story-3d` (Roblox "In this world", 0.9-3 s shots, close tight hook), `realistic-3d-story` (Zack: faces are the content, one eased dolly per shot, no pan), `paper-collage-explainer`, `archival-dossier`. Packs: `world-story-blocky`, `zack-realistic-3d`, `vox-paper-collage`, `archival-dossier`.
- Shot-size budgets are PER STYLE: set `meta.style` in `beats.json`; the scaffold lint applies the matching budget. Stickman default: character close-ups <= 12 % of the film, place/prop/wide >= 40 %.
- After every render run `python3 tools/qa_head_ratio.py out.mp4`: references have no character head in 45-56 % of frames and a head wider than 30 % of the frame in only 2-4 %. First-meters round 3 had 18 % no-head and 18 % big heads: that is the "too much zoom on characters" defect.
- Never aim a camera key at a prop that a motion moves (it frames the old spot); a kick needs an MS-or-wider key; the first key of every beat establishes the place (wide, high or street-side lens; CAMZ needs a wide fov on the shop side).
