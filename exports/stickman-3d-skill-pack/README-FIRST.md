# Stickman-in-a-3D-world skill pack (Rick's-Clips style) — hand-off

Only the 2D stickman cards in a stylised 3D world style. No Roblox, Zack, Vox or other styles are in here. No tokens or cookies are included.

## Goal of the new session
Build ONE skill for this style: a script goes in, a 45-60 s vertical short comes out (cut-out stickman cards in a real 3D street/world, cinematic camera, readable props, voice + sound), without repeated fixes by the user. Reference channel: youtube.com/@ricksclips3000 (4 shorts already analysed: Roller Coasters, The Instinct That Makes You Crash, Why Perfect Railroads Don't Work, Grave Bell).

## What is here (all ours, written in this project)
| path | what |
|---|---|
| `tools/kit_scaffold.mjs` | the generator: `beats.json` (beat sheet) + script + word timings → kit files (`timeline.ts`, `stage.ts`, `takes.ts`, `solids.ts`, `look.ts`, `set.tsx`), runs gates, writes `PLAN.md`. Contains the LINT (shot sizes, motive per camera key, axis, continuity, noun→camera, verb grammar, key length ≥ 1.0 s, shot-size budget, moving-prop and kick rules) |
| `tools/kit_patch_look.mjs` | patches the kit rig: cloth/face shading, IK hands (`PersonP.hands`), `kick` act (both `chars` and `chars_full` tiers) |
| `tools/lib/motions.ts` | human hand motions as functions of time: `coinInsert`, `writeTicket`, `tearPlace`, `crank` (min-jerk, arcs, object states) |
| `tools/lib/kit_verbs.json`, `world_scale.json` | verb→action grammar; real-world scale table (car 4.3 m, tree 6-12 m, ...) |
| `tools/kit_story_lint.mjs` | story gate (hook shape, beats, numbers on props, no question/CTA...) |
| `tools/kit_sound.py` | numpy SFX/music bed mix (music 50 % of voice, stings, SFX on words) |
| `tools/kaggle_run.mjs`, `kaggle_kit_pack.mjs`, `kaggle/kernel_kit.py` | one-submission Kaggle T4 render (Remotion + three.js, `angle-egl`), auto-clean of kernel+dataset on every exit, stale `reel-*` sweep, `--max-queue` |
| `tools/qa_head_ratio.py`, `ref_perframe.py`, `tools/reference/camera_logic.py`, `analysis/*` | measuring: head size per frame, per-frame motion/zoom/sharpness, shot detection. `analysis/ref-data/*.json` = the numbers for the 4 references |
| `skills/kit-director`, `story-writer`, `camera-grammar` | the current skill text (kit-director is the one to rewrite as THE skill) |
| `docs/styles/learn/four-refs-analysis.md` | frame-level analysis of the 4 references + round logs 2-4 of our renders |
| `docs/styles/kit/REFERENCE-GRAMMAR.md`, `KIT-ENGINE.md` | measured grammar, how the kit engine works |
| `examples/first-meters/` | the 45 s TRUE first-parking-meters story: `script.txt`, `beats.json`, `PLAN.md`, `story.json` (true vs invented), voice timing inputs |
| `examples-kit/lastloaf`, `_engine_checks` | hand-written kit video example + the engine gate scripts (`check_slide`, `check_walkview`, `check_camz`, `check_holds`) |

## NOT included (you must supply)
- The engine **A = animated-shorts-kit** (user's Google Drive zip; Remotion + three.js cut-out rig; folders `src/engine/{chars,camera,look,core,check,kits/downtown,kits/grocery}`). Our scaffold writes into its `src/videos/<id>/`. Working copy was `/tmp/kits2/kitrun` (`npm install` done). Run our patch on it: `node tools/kit_patch_look.mjs <kit dir>`.
- Reference mp4s (user's uploads), Kaggle token (`KAGGLE_API_TOKEN` env, user `vnshhh`), Kokoro voice (`node tools/render_draft.mjs` in the old toolkit; any TTS + word timings works: `words.json` = `[[word, start_s, end_s], ...]`).

## Commands that worked
```bash
# generate + check (gates, slide, walkview, camz, holds, PLAN.md)
node tools/kit_scaffold.mjs <kitdir> examples/first-meters/beats.json --script examples/first-meters/script.txt --words <words.json> --voice <narration.wav> --plan examples/first-meters/PLAN.md
# render on Kaggle T4 (single submission; runner cleans kernel+dataset)
KAGGLE_API_TOKEN=... node tools/kaggle_run.mjs <kitdir> --user vnshhh --kit <kitdir> --video fm --comp Video --look full --concurrency 4 --max-queue 5400 --result-dir out/
# measure a render
python3 tools/qa_head_ratio.py out/video.mp4
```
Notes: run the render command in the background with a long timeout (batch GPU queue sometimes waits 25+ min, often starts in seconds). Kaggle MCP is unusable; the CLI works.

## Reference numbers (7,418 frames, 30 fps; 4 shorts)
- Setups ≥ 0.5 s: median 1.6-3.5 s, max 4.7-8.3 s (Grave Bell has one 18 s travelling reveal); cuts per 10 s: 1.8-4.7.
- Camera: moving 89-99 % of time; push 50-73 %, pull 18-39 %; push speed 7-15 %/s of image scale (20-45 % per setup), starts slightly fast, decelerates; 9-13 % of frames fully still; pan 2-4 %w/s median.
- Characters: **no character head in 45-56 % of frames**; head wider than 30 % of frame only 2-4 %; median head 0.08-0.12 of frame width. (Our round 3/4: 18-28 % no head, 13-18 % big heads.)
- Edge sharpness 0.55-0.71 of centre = depth of field in every shot. Luminance 104-117, warm/cool per scene, one complementary colour pair per scene.
- Story→picture: every phrase shows the named thing at the moment of the word; readable in-world text on props (sign, newspaper, banner, certificate); macro insert on the mechanism; dissolves at place/time jumps, hard cuts inside a place; impact VFX; POV/ground-level shots; cross-section cutaway.

## Lessons from 4 render rounds (what to bake into the new skill)
1. Plan by SEQUENCE, not per line: place wide (tiny figures) → action medium → mechanism insert → reaction small → next place. Close-up is punctuation.
2. Shot-for-shot copying works better than inventing rules: extract the reference's shot list (size, move, duration, subject, transition) and rebuild it on our engine.
3. A camera key must not target a prop that a motion moves (it frames the old spot); a kick needs an MS-or-wider key; the camera on the shop side needs a wide fov (CAMZ ≥ 4.4); az changes over 40° must be hard cuts (a glide swings through the character).
4. **Known bug found last: scenery (trees, benches, lamps) is not an occluder in the camera gates**, so a street-side wide had a tree trunk filling the frame. Add scenery to OCCL/FGBLOCK and fail keys where the subject is < 80 % visible.
5. Street geometry: sidewalk z 4.2-8.3, curb meters z 8.6, parked cars z ≈ 10.7, moving lane z 13.6, far sidewalk z 19-21.5; shop-side cameras look +z (az 180); hands/billboard sides mirror with az (holds authored for az ≈ 180).
6. Review: every 5th frame as contact sheets for the whole film, every frame (30 fps) around contact moments (coin, pen, tear/tuck, kick, crank); machine-check blank frames.

## Open defects of the last render (round 4)
Tree blocks the frame in the "nickel" wide; ticket tuck on the car window hidden behind the cop; reveal line shows a mostly empty street (needs time-lapse/macro mechanism shot); medium shots too tight (kit MS vs reference medium); one flat purple frame at a dissolve; characters still flat cards with 2-bone arms (no run cycle); scenery low-poly vs the references' stylised-photoreal assets.

## Suggested plan for the new session
1. Download the channel's shorts (public, no login needed first) and extract per-video shot lists with `analysis/shots.py` + `ref_perframe.py`; write them as JSON "shot templates" (size, move, duration, subject type, transition, on-screen prop text).
2. Make the generator accept a template (`beats.json` derived from a template + new script words), keep the lint as the safety net.
3. Fix scenery occlusion; widen MS; add macro/time-lapse/POV shot types.
4. Render on Kaggle, compare head-ratio/motion numbers to `analysis/ref-data`, review contact sheets, iterate.
