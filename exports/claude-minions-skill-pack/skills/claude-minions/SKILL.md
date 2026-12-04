---
name: claude-minions
description: Make "AI-minion explainer" shorts: a small original mascot (the AI tool, glossy cube or low-poly creature) and a viewer character (pink cubie or a round-faced low-poly person) talk in dialogue on a lit 3D stage, with big set pieces, plaques, counters, emoji reactions and step-card overlays. Joke (the AI is over-literal) then the tool/setup then a comment-keyword CTA. Use for AI-tool, dev-tool and tech-news explainers with a playful, hype-but-honest voice. Our own mascots, wording and sets, never a copy of a reference.
---

# Claude-minions explainer (3D mascot + viewer dialogue)

Two variants of one family. Both: a mascot who IS the AI/tool, a human-like partner who is the viewer, dialogue captions, a floating story object or UI card above/over them, a camera that is never static.

- **Variant A: neon-stage cubies** (our pack `style-packs/claude-minions`, ready in the engine): orange cube = the doer, pink cube with a bow = the viewer, on a dark neon stage.
- **Variant B: low-poly mascot + round-faced person** (reference style 7, from two new user references: a graduation "zero offers" short and a cafe "typo / notes" short; frames in `docs/variantB-ref-frames-*.jpg`): faceted low-poly mascot (orange block creature, orange flower blob) with a round-faced low-poly human in a lit room, speaker-tag captions and a browser-window step card. Not built in the engine yet: see section 7.

## 0. What is in this pack
| need | where |
|---|---|
| style pack A | `style-packs/claude-minions/{style.json,STYLE.md,preview/}` |
| 3D engine | `remotion-template/src/three/*` (`cube.js`, `neonprops.js`, `worlds.js` neon-stage, `cast.js`, `cinema.js`, `critter.js`, `human.js`, `toon*.js`, `blocky.js`, `voxel*.js`), `components/Stage3D.tsx`, `Scene3D.tsx` |
| overlays (plaque, counter, bubble, burst, impact, remocn, label) | `remotion-template/src/engine/Overlays.tsx`, `OverlaysV3.tsx`, `Captions.tsx`, `Effects.tsx` |
| storyboard scaffold and critics | `tools/scaffold_storyboard.mjs`, `critique.mjs`, `check_storyboard.mjs`, `check_cinematography.mjs`, `storyboard_review.mjs`, `layout_probe.mjs` (stills) |
| overlay thinking | `docs/OVERLAY-BRAIN.md`, `OVERLAY-GRAMMAR.md`, `skills/overlay-design`, `tools/overlay_director.mjs` |
| camera | `skills/camera-grammar`, `docs/CAMERA-GRAMMAR.md`, `CINEMATOGRAPHY.md`, `foundation/playbooks/camera.json` |
| voice, sound, captions | `skills/audio-production`, `music-sfx`, `captions`, `caption-chooser`, `tools/audio/*`, `docs/AUDIO-MUSIC.md` |
| script | `skills/script-writing`, `viral-script`, `hook-writer`, `cta-writer` |
| proof | `examples/claude-minions`, `experiment-cubes`, `experiment-critter`, `storyboard-tests/7-minion-3d`, `docs/styles/STYLE-SPECS-27.md` (Style 7) |

## 1. Characters (original: make your own)
- A: ORANGE cubie left (the doer / the AI tool), PINK cubie with a bow right (the viewer, asks the questions); `kind: "cube"` in the `neon-stage` world. Glossy rounded cube, gradient-mapped body, darker back-face rim shell, eye sockets, soft contact-shadow blob; glow scales with body lightness. The pair stay in the bottom third; the story object floats above them.
- B: mascot = angular low-poly creature with square eyes and tiny legs (block octopus / flower blob / spiky fruit: choose your own animal or object, never a reference's); partner = round-faced low-poly person (big glasses or cheeks, costume that fits the joke: graduate gown, barista apron).
- Do NOT use anyone's logo or character. Our wording calls the doer "the AI tool" / "the orange cubie"; the references name a real product: keep any real product name out of the art, and say "not affiliated" on a CTA card if one is named.
- Face = the acting: eyes/brows/mouth change on beat words (wide eyes surprised, flat eyes deadpan, smile on payoff); blink 2-4 s; mascot bounces on its line; partner reacts when mascot talks.

## 2. Stage and set pieces (A)
World `neon-stage`: dark violet #120A24, bokeh city, purple and orange spot beams, translucent mirror floor (`reflect: true`), stage disc, shadow-casting spot + pink rim light, bloom 0.7 / threshold 0.68. ONE warm accent #FF9A4D; pink and violet only as light. Characters are the brightest things; set pieces glow but never outshine them.
Set pieces (`props3d` kinds): `laptop` (lines type real text), `trophy` (number), `keywall`, `pricestack` (free-text labels), `neonring`, `podium`, `screen` (a real capture with highlight). Every beat has ONE big set piece or ONE big number above the duo: never an empty stage.

## 3. Overlays (the HUD of this style)
`plaque` (dark headline plate, y about 170, 2-5 UPPERCASE words, small kicker tag like `SCENE 03`; `texts: [{at, text} | {anchor, text}]` changes it inside the beat), `counter` (numbers spin up, y 330 or beside the object), `bubble` (emoji thought bubble over the pink cubie: `$0?!`, `FROM WHERE?`, `WHICH ONE?`), `burst` (neon streaks on the impact word only), `impact` (one giant slammed word, KILLED / FREE / #1, at most once), `remocn` (a UI block floating over the stage, scale 0.7, y -250), `label`. Real evidence sits on the stage as a `screen` prop with an automatic highlight, plaque names the source; never a made-up UI presented as real.

## 4. Beat grammar and script template
Joke → tool → CTA. The joke is the AI being literal or over-eager (a one-letter typo becomes a 200-file change); the payoff is the real setup (a rules file, a test flow, a context limit); the CTA is a comment keyword.
1 Hook 0-3 s: the claim as a plaque + loud set piece + burst on the impact word. 2 Question beat: viewer cubie asks (bubble). 3 Proof beat: real screenshot or number in a plaque, counters spin. 4 How-it-works: laptop / key wall / flow, each step lights on its spoken word. 5 Payoff: trophy / #1 podium with the counter. 6 CTA: both face camera, plaque with the keyword (gradient end card in B).
Change something every 1-2 s inside a beat (plaque texts, a counter tick, laptop line, a bubble). Voices: two clearly different voices (mascot cheerful, partner deadpan or grumbly), recorded clean; 2.5-3.6 cuts per 10 s.

## 5. Camera (measured on the references)
Median shot 1.7-2.5 s; camera moving in 85 % of shots; never frozen on a talk beat: alternate slow orbit 8-14 degrees, push-in, orbit the other way, pull-back (the critic refuses the same move twice in a row; each move needs its own `why`). Push-in on the reveal word, whip between topics. Duo stays in the lower third: `wide` offset [0,-0.2] and `extreme-wide` distScale 0.62 offset [0,-0.25], alternated between consecutive shots (the framing step); never `medium-wide` for a duo. `camera.distScale` is absolute; `movement.from/to.distScale` relative. Close-up only for a reaction (pink cubie, medium-close-up, slight three-quarter: cube faces look flat head-on). B: shallow depth of field, slow push on the speaker, mascot hero shot with rim light, tilt-up for a gag.

## 6. Captions, sound, look numbers
Captions preset `caps-plate`: small, low (y about 1480-1520 in A; sentence captions at y 45-50 % in B), one phrase at a time, key word in the accent; speaker-tag pill above the caption in B (`YOU` blue, mascot name orange). Headline plaque at 5-15 % of frame height. Loudness about -14 LUFS; about 4 sounds per 10 s (A: upbeat synth bed at -22 dB under voice; pop on every plaque, whoosh on whips, ding on counters, sparkle on trophies, thud on price boxes, each on its visual event; about 20 audio onsets per 10 s in the references). Palette: near-black violet, violet, ONE orange accent, white; saturation about 0.5.

## 7. Variant B: what to build (gaps in the engine)
Faceted low-poly character kit (mascot + round-faced person, rim-lit, soft shadows); `step-card` overlay (macOS-style window with step title "STEP 2/4", code or form rows, progress bar and counter like "86/200", over a blurred plate of the characters); speaker-tag pill; DOF blur plate behind cards; pastel gradient CTA end card with the mascot, a button, a handle and a wording line of our own. Start from `three/critter.js`, `human.js`, `toon_cast.js`, `cast_designs.js` and the `Scene3D` creatures.

## 8. Pipeline and checks
`new_project` → brief (style_pack `claude-minions`) → script (joke→tool→CTA) → voices + word timeline → `scaffold_storyboard.mjs` (duo shots with a set piece, plaque, counters, bubbles) → raise every beat by hand → `overlay_director.mjs --apply` → `critique.mjs`, `check_storyboard.mjs`, `check_cinematography.mjs` → stills (`layout_probe.mjs`) → render (3D is slow: use the GPU path) → final QA. Checks: both characters in frame every shot, one big object per beat, plaque changes every 1.5-3 s, accent used once, no overlay over a face or caption, reaction shot every 4th shot, camera moves differ in a row, evidence labelled, no reference wording/brand/character reused.

## 9. Pitfalls
Cubes look flat at close-up (use medium-close-up, three-quarter); bloom can wash the plaque (keep text white on dark, threshold above 0.68); keywall and trophy glow too hot (cubies stay brightest); a full-frame card on a 3D pack leaves the lower half empty (use the `remocn` overlay or `screen` prop); never copy another creator's characters, logos or scripts.
