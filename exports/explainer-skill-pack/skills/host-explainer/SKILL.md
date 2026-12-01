---
name: host-explainer
description: Make 2D HOST explainer shorts: the same board explainer (near-white or black board, card and overlay animations) with a drawn character at the bottom of the screen who gestures and explains. Use for tutorials, tool/repo explainers, "you pay $0" reveals and how-to shorts where a friendly presenter carries the voice. Our own host, palette and wording; never a copy of a reference.
---

# Host explainer (character at the bottom)

= the board explainer + a presenter. Read `skills/board-explainer/SKILL.md` for the board, overlay logic and device table (same engine, same tools); this file adds the host, the doodles and the section colours. Learned from reference styles 1 and 8 in `docs/styles/STYLE-SPECS-27.md` and our packs `doodle-explainer`, `editorial-notebook`, `editorial-sticker`, `neon-dashboard` (`style-packs/`).

## 0. What is in this pack
Everything of `board-explainer` plus: host engine `remotion-template/src/engine/Presenter.tsx`, `character-map.js` (pose + mood + speech → sprite), sprites `remotion-template/public/characters/{x,y}/{neutral,talking,explaining,pointing,thinking,surprised,approval}.png` (our own characters x and y, cut from the project owner's character sheet), packs `style-packs/{doodle-explainer,editorial-notebook,editorial-sticker,neon-dashboard}`, test storyboards `storyboard-tests/{1-face-overlay,8-split-host}`, frames `docs/editorial-frames.jpg`, `docs/styles/DOODLE-EXPLAINER.jpg`.

## 1. Layout (9:16, 1080x1920)
- Top band y 70-190: mono label row (`// 03 - what it does` left, keyword/counter in the accent right).
- Headline y 190-420 (one sentence, accent word in serif italic).
- ONE card in the upper 60 % (y 232-1185): terminal, browser window, notebook page, repo card, big stat, checklist, comment box. It changes state each beat instead of cutting away.
- Caption band about y 1208-1280 (pack `caption_y`): headline text IS the caption; accent word in a selection box / pill.
- Host bottom-right or bottom-centre: pack `tokens.presenter {x, y, scale}` (e.g. x 640-760, y 1830-1920, scale 1; size 560 px × scale; landscape 0.85 and x = 20 % of width). Host never overlaps the card; nothing drawn on the host's face.
- 16:9: roles instead of pixels (dock, strip, card, free) in `docs/LONGFORM-LANDSCAPE.md`.

## 2. The host (ours)
- Characters: `x` and `y` from `public/characters/` (swap per shot with `presenter.look.character`, or the pack default `tokens.presenter.character`). To make a NEW host: either draw with the code presenter (`tokens.presenter`: skin, hair, beard, hat, curly, glasses, jacket, shirt, x, y, scale) or supply 7 same-named PNG poses at 600+ px (the shipped ones are about 200 px wide and soft when large).
- Pose follows the sentence: explaining = a concept, pointing = at the card ("here"), thinking = a question, surprised = a twist, approval = the payoff, talking = default speech. `character-map.js` picks the sprite from pose + mood + whether the voice is speaking; the sprite pops on each swap with breathing and sway.
- Change pose about every 1.2 s (neon-dashboard rule) and always on a key word; a pose list per shot `[[t, name], ...]`; arms reach toward the card they explain (a drawn arrow may run from the host to the card).
- The host is a recurring brand object: it returns every few seconds and stays on screen the whole film (the board changes, the host stays).

## 3. Our own look (not the reference)
Pick one board per film (white or black), one accent, your own mono labels, your own sticker shape. Starting tokens: white #FAF9F5 / #F0EFEA, ink #131311, coral #E8481C; black #0D0C12, ink #F2F2EE, lime #C8F848; sticker chrome = 4 px black outline + hard offset shadow + three dots; glass chrome = 1 px border + blur. Optional section colours (editorial-sticker `bgs`: dark #111412, green #0E2A22, red #E8381A, slate #B7BEC9, paper #E9E8E0, navy #1b2150): the background changes colour per section; one film may use 3-4 of them. Never two accent colours. Choose your OWN accent hex and host so the film is not a lookalike.

## 4. Doodles and overlays (the explaining layer)
- Every beat gets at least one doodle that draws itself on a spoken word: `scribble` (circle, underline, box) around what matters, `doodle` (arrow, check, spark, icon) for what it means. Max 3 on screen; sit on the card, never on the host; red pen colour for proof circles around numbers/prices/stars.
- All the board devices apply (counter, price-tag, calendar cross-out, step-chip, Devices, RadialMenu, dial, hub, verdict, CommentBox...): table in `board-explainer` section 4 and `docs/OVERLAY-BRAIN.md`. Procedure: skin → underline concrete words → one device per word → persist objects → one hero per moment → `node tools/overlay_director.mjs <project> --apply` → think → critics.
- Structures that work (pack `variation_space`): claim → three doodled proofs → comment prompt; before/after of one workflow with a drawn arrow; a list checked off line by line with drawn checks. Openings: the host points at the claim card; a doodled question mark over the title; the result number first, circled. Endings: approval pose with sparks; comment-keyword card with a drawn arrow; a looped first card.

## 5. Timing and sound
New visual inside the frame every 1.4-3 s; cuts rare (cut + wipe only); camera locked (motion = host pose swaps, card state changes, doodles drawing on). Voice 3.2-4 words/s; music -22 dB under voice; soft pen scratch under each doodle; tick on each card change; pop on card entry; swish on slides; thud on stamps; loudness -14 LUFS. End card = comment-keyword CTA (`CommentBox` types the keyword, flips to Posted) then `EndCard`.

## 6. Pipeline
brief (`style_pack` = one of the four packs, or your own via `style-packs/_template`) → script (hook in 2 s with a number/stake/rule-break) → voice (`tools/render_draft.mjs`) + timeline → `scaffold_storyboard.mjs` (hook/step/stakes shots with presenter poses and moods per beat) → `overlay_director.mjs --apply` → `critique.mjs`, `check_storyboard.mjs` → stills in both shapes (`layout_lab.mjs --aspect both`) → render → final QA. Start with `START-HERE.md`, `RUNBOOK.md`, `node tools/next.mjs <project>`.

## 7. Checks
Host visible every shot, pose changes on key words, nothing over the host's face or hands, one card in the upper 60 %, ≤ 3 doodles at once, accent used once per beat, every overlay anchored to a real word, text ≥ 28 px, new visual at least every 3 s, contact sheet viewed in both shapes, no reference wording, brand or layout reused, character art is ours.

## 8. Limits
Sprites are small (200 px) and have 7 poses; a richer host needs new art. Overlay metaphors need the AI's napkin test. No 3D, no camera moves: that is a different skill.
