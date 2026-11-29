# What the Ricks-copy kits teach (and where we go past them)

Read: MASTER_PROMPT v6 + animated-shorts-kit v2, Claude 3D Animation Master Prompts (PDF),
animated-story-video skill, cartoon-shorts-kit. They reach about 70-80 % of the look. They are strong on
look and process, weak on story logic (doors, walking, camera motive), which is our edge.

## Adopt (numbers and rules)
- Method: a number, then a comparison, then a prompt. Measure ~20 reference frames vs ~20 of ours
  (brightness, shadow area, saturation, contrast, outline width), fix the most-off column, keep every version.
  Ours: `tools/reference/camera_logic.py` (motion), `story_motion_check.mjs` (staging); `style_table.py` still to do.
- Premium light: shadow covers the whole frame (bottom in shade, middle lit); no milky bloom, only real lights glow;
  face shading follows the sun (warm grey, not purple); brush outline thicker bottom-right; deep sunsets.
- House style: one ink colour (#351f22), 3-band toon, depth of field with fore/mid/background split, labels inside the world.
- Camera plan per shot (start, end, speed ~10 % of frame width per second) before stills; a 0.4 s cream dip at location changes.
- A door opening reads as a notch in the outline. 12-20 readable story objects per frame, signs with words, one theme prop.
- Look numbers (day): mean 135-160, darks 45-90, highs 200-235, saturation 20-37.
- Effects clear in 1 s or less. Stills of each shot are checked before any video: camera inside geometry, blocked faces,
  cropped characters, poles crossing the subject.
- "Fix what can be seen": no weak-spots lists, a mistakes file with timestamp, shot, severity.
- Make it feel real: foot placement, cause and effect, background people who react.

## Where we are already ahead
- Story logic is machine-checked: `world_sim` (door plane, opening centre, cars, walkers), `checkChoreo`
  (reach within 1 m of the handle, walk speed 0.6-1.9 m/s), `story_motion_check` (cut density, travel, enter needs interior).
- Camera is measured against the references, one dominant move per shot, monotonic.

## Still to build (not done)
`still_check.mjs`, `style_table.py`, `look.light: lite|full`, the mistakes file, foot-slide check from frames.


## mromidev/claude-animated-shorts (the closest match: 2D characters in a colourful 3D world), numbers we adopted
- World ink near-black (#0b0a0c), about 3 px at 1080 wide, nearly constant with distance; silhouettes, depth jumps and normal creases only, no line on wall/floor joins. Character cards carry their own plum ink and are never outlined by the world ink. Ink is its own pass BEFORE the blur.
- No film grain (the reference has none). Bloom only on HDR emissives (threshold 1.0). Fog = horizon colour.
- Depth of field on about a third of the screen time: close-ups, mediums and inserts soft (focus on the eyes), establishing and wides sharp.
- Camera: hard cuts on big jumps; everything else a smootherstep glide of 18-40 frames; EVERY hold creeps in (0.15-0.35 % per frame); impacts get decaying flip kicks; rolls of 4-5 degrees; no hand-held float; foreground props in about a third of the shots; props nearer than 2 m to the lens become unreadable blobs.
- Characters: bean head, 3.5 head-heights tall, legs 1.4 head-heights, walk bob 3-7 %, lean 1-7 degrees, planted feet, blinks every 0.5-2.3 s lasting 4 frames, no blush or eye highlights.
- Light: day has cool tint ONLY in the shade; golden is a backlit low sun with violet-blue shadows (never brown). Sub-pixel passes: MSAA 4.
- Process: measure the reference first (numbers, not adjectives), one owner per file, side-by-side sheets vs reference frames, a score and numbered fix list per round, `short_qa` on every frame (black, white, frozen, pop frames). Frozen spans of 12 frames or more are flagged: a flat hold must creep.
- Our additions on top: sub-frame accumulation (16 passes: AA, soft ink, depth of field, shutter motion blur) rendered on the Kaggle T4 at 30 fps, and the machine-checked logic gates (door crossing, walking speed, camera clearance).
