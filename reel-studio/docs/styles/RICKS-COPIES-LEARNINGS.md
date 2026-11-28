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
