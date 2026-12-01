---
name: board-explainer
description: Make 2D BOARD explainer shorts (no host): the whole frame is a near-white or black board, one headline per sentence, and one animated infographic per sentence built from overlay devices (counters, dials, device lists, hub-and-spoke, price tag to FREE, calendar cross-out, terminal typing, comment box, verdict banners). Use for software, tool, money, health, science or "how it works" explainers where the visuals do the explaining. Our own look, never a copy of a reference.
---

# Board explainer (no host)

The frame IS the board. No character. The picture changes by what happens INSIDE the frame: a card changes state, a number counts, a circle is drawn, an object arrives around one that stays. Learned from five reference explainers (kept as numbers and methods, never layouts, brands, wording): see `docs/styles/STYLE-SPECS-27.md` "Style 4" and `docs/OVERLAY-BRAIN.md`.

## 0. What is in this pack (everything needed)
| need | where |
|---|---|
| overlay thinking + the word→device table | `docs/OVERLAY-BRAIN.md`, `docs/OVERLAY-GRAMMAR.md`, `skills/overlay-design/` (skins.json) |
| overlay engine (what can be drawn) | `remotion-template/src/engine/{Overlays,OverlaysV3,Captions,Effects,Transition,SafeZones,ShotRouter}.tsx`, `anim.ts`, `tokens.ts`, `types.ts` |
| cards/blocks | `remotion-template/src/components/*` (`manifest.json` = props and anchors of every component) |
| mechanical overlay pass | `tools/overlay_director.mjs` + `tools/lib/overlay_brain.mjs` + `tools/lib/concepts.mjs` (about 700 words → picture) |
| storyboard scaffold, edit, review, critics | `tools/scaffold_storyboard.mjs`, `storyboard_edit.mjs`, `storyboard_review.mjs`, `critique.mjs`, `check_storyboard.mjs`, `layout_lab.mjs`, `other_layout.mjs` |
| captions | `skills/captions`, `caption-chooser`, `tools/caption_choose.mjs`, `docs/CAPTIONS-TYPOGRAPHY.md` |
| voice + timing + sound | `tools/render_draft.mjs`, `tools/audio/*`, `docs/AUDIO-MUSIC.md`, `skills/music-sfx` |
| story/script | `skills/script-writing`, `viral-script`, `hook-writer`, `cta-writer`, `docs/STORY-BRAIN.md` |
| style packs to start from | `style-packs/neon-dashboard` (black board), `editorial-notebook` and `doodle-explainer` (white board; ignore their host), `_template` |
| proof | `storyboard-tests/4-board/` (storyboard + frames), `examples/overlay-brain-demo`, `examples/accept-motion-explainer` |

## 1. Our own look (not the reference)
Two boards, one system. Pick ONE board per film; a second board colour is allowed only as a deliberate section change (e.g. dark section for the problem).
| token | white board | black board |
|---|---|---|
| bg | #FAF9F5 (paper) or #FFFFFF with faint grid | #0D0C12 |
| ink | #141413 | #F2F2EE |
| muted | #8C8A82 | #8A8D95 |
| card | #FFFFFF, soft shadow | #141C1F glass, 1 px border |
| accent (ONE) | pick your own: coral #E8481C, teal #0E9F8E, violet #6B4EFF | pick your own: lime #C8F848, cyan #38D5FF, amber #FFB020 |
| bad / good | #C94A3A / #3F9A5B | #FF5A4E / accent |
Rules: one accent per film (never two); sans for headlines (Inter or your own), ONE serif-italic for the accent word, mono for labels and terminals. To make it OURS: choose your own accent, your own mono-label wording (`// 03 - how it works`), your own sticker/chip shapes, your own icon drawings; never reuse a reference's wording, brand or layout.

## 2. Layout roles (9:16 at 1080x1920; 16:9 gets the same roles, see `docs/LONGFORM-LANDSCAPE.md`)
- Top band y 70-190: mono label row (`// 05 · step one` left, counter or keyword in the accent right).
- Headline: one sentence at y 190-420, 56-70 px, the one accent word in serif italic; either "kicker + headline" (small grey lead-in + huge punch line) or "sentence + big number".
- Stage y 420-1250: ONE main card or diagram, max 4 graphics at once, under 15 % of the frame unless the card is the shot.
- Caption band y about 1230-1440 (pack `safe_zone.caption_y`): 1-3 words word-pop, or a rounded pill with the keyword in the accent. Nothing important below y 1380.
- Text at least 28 px; labels 1-3 words; a card 25 words max.

## 3. The method: one sentence = one infographic
1. Read the script. Choose a SKIN (`skills/overlay-design/skins.json`: game-hud, dev-terminal, finance-ticker, news-desk, creator-studio, explainer-notebook) or write one: what is a step, a win, a failure, a price, a list, a result in this topic's own world?
2. Underline every concrete word (number, price, date, duration, place, platform, tool, action, list, comparison, failure, win, absence). Give each ONE device (table below). No device? Napkin test: what would I draw to make this obvious?
3. Objects persist and transform: the terminal that opens stays, gets a $0 tag at "free", a cursor at "paste". New things arrive AROUND it. A main card carries 3-6 events before it is replaced.
4. One hero per moment (accent + motion); everything else neutral and still. A ring/circle says where to look.
5. Rhythm: something new inside the frame every ~2 s (every 1.4 s fast); never more than 6 s apart; cuts about 0.3 per 10 s (the frame holds, the content changes). Plates stay `0.9 s + 0.28 s per word`.
6. Run the tools: `node tools/overlay_director.mjs <project> --apply`, then THINK and add what a word list cannot (metaphors), then `node tools/critique.mjs <project> storyboard`.

## 4. Word → device (our infographic block library)
| the script says | device (existing in engine/components) | behaviour |
|---|---|---|
| a number / count | `counter` overlay or `BigStat` | counts up on the word, caps unit caption; sound tick per 10 % |
| money earned | `rain` of bills onto a counter | on the word |
| free / $0 | `price-tag` hung on the object, then FREE stamp | swings on the word |
| no monthly fee | `calendar` + crossed `scribble` | cross draws on "no" |
| a date | `calendar` page | on the month |
| first / next / last | `step-chip` / `step-card` ("STEP 2/4", in the skin's words) | top band |
| platforms | `Devices` (one phone per platform lights on its name) | per name |
| a list of 3-6 | `RadialMenu`, `KineticList`, `Checklist` | one slot per spoken item, tick per item |
| a command/action | `Terminal` typing, cursor, `CommentBox`, `FileList` | on the verb |
| a tool/brand/repo | label plate, `RepoCard`, hub node | stars/licence only if real |
| speed/size/level | `dial` 0→10x, bar steps `BarChart`, `Ledger` | on the word |
| network/relations | `hub` hub-and-spoke (`FlowDiagram`) | spokes draw per name |
| problem / win | `verdict` bad (FAILED + RETRY) / good (PASSED) | on the word |
| comparison | `Versus`, before/after state of the SAME card with a drawn arrow | on the contrast word |
| a question | `bubble` | at the question mark |
| claim about a real page | `ProofCard` / `Footage` circled on the claim, source named small | on the claim |
| device list with status tags | `device-list` ("Blocked", "Not recognized") | rows tag one by one |
| idea metaphor | `prop` (emoji/SVG, anim pop/drop/spin/shake/float/stack) from `concepts.mjs` | on the word |
GAPS to build (not in the engine yet): tilted 3D card array ("1,000,000 views"), unit-comparison template ("10 football stadiums"), follow card, bar-steps with count-up ledger, kicker+headline caption mode. Build them as components (one line in `registry.ts` AND one entry in `manifest.json`).

## 5. Motion and sound numbers
Card enter: scale from 0.88 + 28 px rise over 7 frames, overshoot at most 6 %, tilt 1-4 degrees, soft shadow, 2-3 px border or glass; leaves in 4 frames; background dims 25 % behind it. Doodles (circle, underline, arrow, check, spark) draw themselves on the spoken word, max 3 at once, never over text that matters. Stamps slam with a 6 degree tilt. Camera: none (locked) or slow 2 % push on the main card. Sound: one entry sound per overlay (tick/pop gain 0.3-0.5, swish for slides, thud for stamps), pen scratch under doodles, bed -22 dB under voice, voice 3.5-4 words/s (our TTS: `render_draft.mjs`), loudness -14 LUFS.

## 6. Pipeline (see `START-HERE.md`, `RUNBOOK.md`)
brief → script (hook in 2 s: number, stake or rule-break shown on screen at once) → voice + word timeline → storyboard (one shot per sentence, each shot names a component, its overlays with `anchor` words) → overlay director → critics → stills in both frame shapes → render → final QA. Commands: `node tools/new_project.mjs`, `next.mjs` (what to do next), `validate.mjs`, `gallery.mjs`, `layout_lab.mjs --aspect both`.

## 7. Checks before delivery
Every overlay has an `anchor` that is a real word; ≤ 4 at once; one hero; nothing over a face/text; text ≥ 28 px; each claim about the world has real evidence or is labelled "illustration"; new visual at least every 3 s (never > 6 s); contact sheet viewed in 9:16 and 16:9; accent used once per beat; no reference wording/brand/layout survived.

## 8. Limits (say them)
The overlay director finds what a word list finds; metaphors are the AI's job. Drawn props (a PC, paper stack) need an illustration (Remotion card, `remocn` block, SVG). The 3D tilted card array and unit-comparison blocks are still to build.
