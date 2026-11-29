# Scene planning for style 2 (2D toon character in a real 3D world): the director's full procedure

Used by the director for every film in the `stickman-world` style. Code: `tools/lib/scene_planner.mjs` (rules as code), `tools/plan_scenes.mjs` (CLI), `remotion-template/src/three/cinema.js` (camera `take`), critic `tools/check_cinematography.mjs`. Numbers come from the measured camera grammar (docs/references/drive-kits/03_CAMERA_GRAMMAR.md) and the playbooks (`camera`, `acting`, `hook-cta`, `audio`). Learned from the supplied kits (Stick3D pack, animated-shorts kit, cartoon-short kit) and the 27 references.

## 0. Run order
1. `node tools/plan_scenes.mjs <script.json> <dir> --ink 0.8` writes `storyboard.json` and `ledger.md`. It exits 1 when the ledger check fails.
2. Read `ledger.md`. Fix by editing the script (place words, emphasis) or the planner rules, never by hand-editing one shot and forgetting why.
3. Make the project (`run_example` or the normal pipeline), then `node tools/check_cinematography.mjs <project>`: no blocker and no major.
4. Render stills (`tools/preview_shots.mjs` or `storyboard_test.mjs`), LOOK at every one against the checklist in section 7, fix, repeat. Only then render video.

## 1. One shot = one line = one continuous take
- Average shot 4.2 s (3.4-5.0). Between two edits one camera runs; it moves about 75 percent of the time and drifts almost always (a 1.2 percent creep-in is built into every take).
- A take is a list of keys `{t, framing, angle, subject, az, roll, distScale}` in `props.camera.movement` with `type: "take"`. `t` is the fraction of the shot. Between keys the camera eases with its velocity peak at 40 percent of the leg (measured), never linear.
- The key word of the line decides where the main move lands: `t` = position of the emphasised word (else the last long word) in the line, clamped 0.25-0.8. The move lands ON the noun or verb.
- Move mix over a film: push-in 53 percent, pull-back 22 percent, tilt or crane 13 percent, arc or pan 12 percent.
- Edits: one hard cut per film at most. A place or time change gets a 3-6 frame dissolve on the shot BEFORE the change (`transition_out: {type: dissolve, why}`). A reveal arrives on a whip (`type: whip`, sound whoosh) or as a pull-back inside the take. White flash for a time jump or shock.

## 2. Camera recipe by purpose (what the planner emits)
| purpose | keys | why it is there |
|---|---|---|
| hook | medium low-angle -> close-up (at the key word) -> close-up other side | the claim lands on the face |
| establish | extreme-wide high-angle -> wide eye-level (t 0.55+) -> medium-wide | show the place, then travel down to the hero |
| explain | medium -> medium-close-up at the key word -> medium-close-up other angle | push on the noun, drift to a new side |
| explain with an object in the line | wide -> close-up or medium-wide on the object (az 35-45 degrees off the hero's line) | the insert: the thing the sentence is about |
| reveal | medium -> medium-close-up -> pull-back wide on the partner or object, whip out | the new thing arrives by camera move |
| emotion | medium-close-up -> close-up, 2-3 degrees roll, eye-level | the reaction is the picture |
| payoff | medium -> medium-wide -> wide | the result as one readable picture |
| cta | medium-close-up -> close-up, eye-level | last frame on the character |
Rules the planner enforces (ledger): neighbouring shots differ in start framing AND angle; the az sign alternates; place changes dissolve; a film of 6+ shots has at least one hero-object insert.

## 3. 9:16 framing facts (the mistakes we actually made)
- The frame is narrow: at `close-up` a ball head is WIDER than the frame. Every close-up key carries `distScale 1.65`, every medium-close-up `1.3`. Never use `extreme-close-up` on a ball-head toon character (cap-only frames).
- Toon sprites: `height` in the cast entry is the VISUAL height (soles to head top, 2.0 m); the card is 12 percent taller. The subject exposes `cyScale 0.91` so close-ups centre on the face, not the cap.
- Low angle plus a close lens puts the camera under the chin: use low angle on medium and wide keys, eye-level on close keys.
- Keep the camera at least 0.3 m above the ground and 0.5 m from any head (critic gate). Foreground lamp posts and poles blocking a face: move the az or the prop.
- The face stays in the upper 65 percent: captions own the lower third.

## 4. Real scene: layers, props and light
- Every shot has three depth layers: foreground element (post, bin, grass blades, bench) at 1.5-2.5 m from the lens, the subject at 3-5 m, background (buildings, bus, trees, hills) beyond. The world adds buildings, trees, parked cars; the planner adds `fill_*` props (bin, hydrant, bench, car, stump, signs) with STABLE ids so they never move between shots.
- 15-20 purposeful things in view for city shots (shopfronts with signs, awnings, lamps, traffic light, cars, bus, trees, billboard); country shots: fence, sign, stump, oak, treeline, barn, wires, road.
- Light: ONE sun from the front-right, 35-45 degrees up, warm key and a blue sky fill, shadows that read: `look.ink` 0.8 for the inked 3D look, shadow map 4096, fog tinted by the sky, split-tone grade. Time of day follows the story: day for normal, golden for the payoff, night for danger.
- Characters stand ON surfaces (sidewalk height is looked up per world: `groundAt`), shadow follows the sun, soft contact blob under the feet. A character never floats or sinks (critic: feet on a surface).

## 5. Staging and acting
- Cast of 1-3 per shot: hero `otto` (cap + overalls), partner `mabel` or `rex` when the line has "he/she/farmer/driver/looked/said", `gus` for crowd/traffic lines. Positions are fixed per place (the stage anchor) with small jitter; the same character is at the same place in neighbouring shots unless the story walks him.
- Pose by sentence function (hook point, establish idle, explain hip, reveal shock, reaction shrug, emotion slump, payoff cheer). The pose changes at the key word. Moods map to the kit faces (neutral, smile, grin, laugh, shock, nervous, stern, pained, stubborn).
- Anticipation, overshoot, breathing, blink are built into the renderer; do not hold a pose dead still for 4+ frames.

## 6. Story logic
- One arc: looks smart, goes wrong, gets worse, the turn, the cost; one exact small number; the twist is the last line; CTA keyword last (hook-cta playbook).
- Cause and effect must be visible: if the line says the road ended at a gate, a gate (hero object) is in the shot; if it says traffic cleared, the street is empty of cars.
- Geography is continuous: same street, same bench, same bus position unless time passes.

## 7. Stills checklist (look at every frame)
Face in frame and not cropped by the sides; hero or hero object readable in 0.3 s; three depth layers; no pole across the face; no rectangular patches or black frames; shadow on the ground under every actor; ink only on the world (never across a character); caption area free; neighbouring shots clearly different; place changes dissolve; the hero object appears at least once.

## 8. Failure log (so we do not repeat it)
Cap-only frames (extreme close-up + low angle + wrong face height); camera under the ground (black frame); sharp rectangle behind a sprite from the depth-of-field pass (keep aperture <= 0.0015); focus subject outside the frame because the critic used the start framing for the whole take (fixed: it checks the active key); fill props moving between shots (ids now stable); characters jumping between shots (keep the stage anchor).

## 9. World life and logic (added after the "Pull" short)
- The city world is alive and safe: two traffic lanes (x = -1.35 moving -z at 5.0 m/s, x = +1.35 moving +z at 5.6 m/s), five vehicles per lane 21 m apart (no overlap possible), parked cars only at the kerb (x = +-3.45, hatch and pickup), wheels spin with distance; pedestrians walk three sidewalk lanes (one direction per lane, spaced 6 m+) with a 4-frame walk cycle. A shot that uses a lane for the cast turns that walker lane off: `worldOpts.walkers: [1,2]`.
- Props that act: `shopdoor` (opens about a hinge, swing in or out, rattles when stuck, sign), `parcelbox` (follows an actor's hand), `cone`, `crate`, `planter`, `mailbox`, `bench`, `hydrant`, `bin`, `car` (parked or on a path).
- Painted wood (grain, knots, seams, nails) on fences and the door frame; facades with window modules, shopfronts and awnings; ink pass on everything in the world.
- Acting effects drawn with the character: sweat drops (worried/scared), a bang mark (shock), anger marks (angry/annoyed), dust puffs at the feet on steps. Moods map to open-eyed faces (calm, curious, worried, excited, proud) and the kit's lidded faces only for deadpan beats.
- Every film is proven with `plan_scenes.mjs` (ledger + choreography) and `check_cinematography.mjs` BEFORE a still is rendered.

## 10. What the references actually do (measured on r21, 36 set-ups in 60 s; kit rules) and why our first "Pull" failed
Our first Pull draft was called "stuck, no logic" by the user, and it was: 5 set-ups in 21 s, one place, one character who walked 3 m and stood still, and an "enter" that ended OUTSIDE the shop because the building was a solid box with a door decal. The camera moved; the story did not.
What the reference does instead:
- **Density**: a new set-up about every 1.7 s (6 per 10 s). Minimum for us: 4.5 per 10 s, one picture per beat, so write one image per line (6+ lines per 15 s).
- **Cast**: 3-6 characters in 60 s (farmer, tow driver, sheriff). Minimum: 2 per film, a witness or counterpart in every second shot.
- **Travel**: people and vehicles go somewhere (walk, drive, crash, tow). Minimum: a path of 2 m or more in 40 percent of shots, 1.5 pose or mood changes per shot.
- **Escalation chain with a hero object**: the same object (the tree sign) appears in 6+ shots, getting bigger consequences each time (crash, sign, tow truck, sheriff, tornado). Cause then effect, always on screen.
- **Place changes**: road, garage, office, night road, POV from inside a car. A place change is a cut or dissolve, and the door or road that leads there is shown first.
- **POV and inserts**: inside-the-car shots, object close-ups, reaction faces; never two neighbouring shots with the same subject, framing and angle.
Hard rules (enforced by `tools/story_motion_check.mjs`, run it on every storyboard; add `--video` on the render):
1. Set-ups per 10 s >= 4.5; distinct (world, subject, framing) >= 80 percent of shots; no neighbouring pair with the same subject+framing+angle.
2. Characters travel in >= 40 percent of shots; >= 1.5 pose or mood changes per shot; >= 2 characters.
3. A door or gate someone passes through needs a real interior in the world (`worldOpts.hollow`, hollow shop: door opening, floor, counter, shelves, lamps) and a LATER shot that shows him inside. A building with a decal door is a wall: the checker fails it.
4. The rendered video must not have more than 20 percent of seconds with almost no motion in the centre of the frame.
5. The camera never sits inside a character or a wall: key distances are fitted (`distScale`), interior shots use `stage.interior` and a camera inside the hollow shop (x -12.8..-7.95).
Use the density table: a 15-20 s short = 8-12 shots, each 1.2-2.5 s.

## 11. Camera, body and face logic (rewritten after the "unnatural camera, wrong-side faces, door never entered" review)
Measured in docs/styles/CAMERA-LOGIC-MEASURED.md (`tools/reference/camera_logic.py`). The first Pull moved 95 percent of the time at 19 percent width/s with the speed peak at the end; references and the kit move about half the time at 6-12 percent with the peak at 40 percent.
1. **One intent per shot** (`stage.camera: {intent: hold|push|pull|follow, subject, framing | from_, to, at, az, inside}`, compiled by `camFromIntent`): `hold` = still plus a 5 percent creep, `push`/`pull` = one framing step landing on the key word, `follow` = the live subject. No az sign flips, no orbit over 35 degrees, no subject hops inside a shot (critic `camera reverses`, `orbits`, `hops`). New angle = new shot (cut).
2. **Camera side by framing class**: wide, medium-wide, and two-shots of an interaction are shot from ACROSS the street (az 80, long lens 16-30 degrees so a medium stays a medium at 13 m, cars and walkers in the lens line cleared with `worldOpts.clearZ`); close-ups along the sidewalk (az 38); interior shots from inside (az 0-75, camera x inside the shop). Door subjects are turned 90 degrees (planner compensates).
3. **Interactions need both parties in frame**: the person and the thing (door, partner, object) are in the same shot; reach, push, pull happen within arm reach (1.0 m of the handle; critic).
4. **Walking**: speed 0.9-1.5 m/s (choreo `compileStage` sets duration = distance / speed; the planner reports a walk that does not fit the real line duration; critic flags running/crawling), stride and foot phase from distance, lead room toward the walking side, the passer-by crosses the whole frame.
5. **Faces**: every character faces where he walks, else his `lookAt` target (door, partner, camera); the sprite flips by the target direction projected on the camera's right vector, so a face can never point away from the action. Set `lookAt` for every standing actor in the line's cast and with `do: look`.
6. **Enter means the cut inside** (section 10): the walk continues through the opening, the next shot is inside.
7. Check order: `plan_scenes` (ledger, choreography, world_sim, walk and reach proofs) -> `check_cinematography` (0 major) -> `story_motion_check` -> stills of every shot -> render -> `camera_logic.py` on the video and compare with the table.



## 12. TAKES: how the 80 % copies and the references really cut (learned from ALL shared kits, docs/styles/learn/*.md)
Measured in the references (animated-shorts-kit 03_CAMERA_GRAMMAR, mromidev reports): average shot 4.2 s, about ONE hard cut per film, every other edit a 3-6 frame dissolve at a place or time change, the camera moving 77 % of the time, a move to a new picture about every 2.2 s (push-in 53 %, pull-back 22 %, tilt 13 %, lateral 12 %), velocity peak at about 40 % of the move, moves land ON the key word. Subject-to-subject travel happens INSIDE one take (push on the speaker, pull back and arc to the next); it is never a cut.
- Script: mark consecutive lines of one place with the same `take` id (`"take": "T2"`). `tools/lib/scene_planner.mjs mergeTakes` turns them into ONE shot: one continuous staging (actions retimed onto the take clock, the cast persists, later parts' poses and moods appended) and the camera keys of every part joined into one glide (the closing key of a part is dropped, the next part's opening framing lands 20 % into its line). Aim for takes of 3-6 s covering 2-3 lines; keep a single line as its own shot only for a punchline or a place change.
- Transitions: `dissolve` (0.17 s) at place and inside/outside changes (it used to render as a hard cut: fixed), at most one hard cut elsewhere, whip only to hide a staging change or on a reveal.
- Ledger: the cut joins the LAST picture of a take to the FIRST of the next; flag only the same framing + angle + subject across that join.
- Depth of field on about a third of the screen time (reference): wides and mediums sharp, MCU/CU/insert soft with the focus on the eyes (`cinema.js` `opts.ref`, set by the style-2 worlds only).
- Every hold creeps in (about 5 % per second, capped at 20 %); a static hold reads as a freeze.
- `story_motion_check` density now counts pictures (distinct subject+framing keys), not cuts: at least 4.5 per 10 s.

## 13. Look numbers to match (reference, 1080x1920; full list docs/styles/learn/mromidev-measured.md and drive-kits.md)
World ink #0b0a0c, 3.1 px (2.2 px at 90 m), strength 1.0, silhouettes + depth jumps + creases only, no line on wall/floor joins; no film grain; neutral tone map (whites reach 0.97); bloom only above 1.0; vignette day 0.14, golden 0.25, night 0.54; character ink #241726 with the heavy side bottom-right; heads luma 0.93; walk bob 3-7 %, lean 1-7 degrees, step 9-12 frames; blinks every 0.5-2.3 s lasting 4 frames; fog = horizon colour; golden = backlit low sun with violet-blue shadows. Gate every look pass by numbers (mean, p10, p95, saturation of 20 reference frames vs 20 of ours, fix the biggest column) and by an eye review of a contact sheet before any critic script.


## 14. Eye review of the first GPU render of "Closing Time" (round 1, before any critic ran)
Findings and the rule each one became:
1. The opening 5.6 s had him standing beside a bin in a tiny wide shot: a take must have the hero MOVE through it (the walk now spans the whole first take). Rule: no take longer than 2 s with every actor standing still.
2. "A man strolled past" showed a 1.6 m shuffle: a line whose verb is a motion (strolled, walked, ran, crossed, passed) needs visible travel of at least 3 m (about 2.3 s at 1.3 m/s); across a take the walk can run through several lines.
3. "He pulled the door" was framed along the street with the door out of shot (my own rule "one side of the street per take" moved the camera to the sidewalk). New critic gate `check_cinematography`: the door must be inside the safe frame while it opens (`the door is out of frame while it opens`). For door actions frame the door itself (subject `door`, medium-wide).
4. During the travel from the hero to the passer the hero left the frame on his own beat ("twice"): the key word of a part must be on its own subject; start the move after the word, not before.
5. Good and kept: long receding sidewalk with props, warm world ink, takes that glide subject to subject, dissolve into the shop.
Speed of the GPU path (measured): 826 frames at 1080x1920, 16 passes, 588 s of rendering on a T4; kernel setup 24 s with the single-file payload.
