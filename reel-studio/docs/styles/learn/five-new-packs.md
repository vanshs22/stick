# Five new reference packs: what they are, what is measured, what we took

Third-party material (user-supplied, never committed): `zack-blender-pack.zip` (Zack D style, Blender), `Roblox Story Kit AI.zip` (Flashloop edition kit), `blocky-3d-story-video` skill and `blocky-shorts` kit, kreelux.com "SensBlox" pipeline page + files, `town-story-engine` (GitHub), the Lumenstick plugins (Vox collage, 2D Vintage, 2D Modern) and `VintageDossier-Pack`. We learn rules and numbers; no asset or code is copied into the repo.

## 1. Zack D realistic 3D (zack-3d-short, blender-walk-example, blender-render-farm)
- **Engine:** real Blender (MPFB2 humans with 52 ARKit face keys, Poly Haven scans), Cycles/EEVEE render, Colab/Kaggle farm. Not available in this sandbox (no Blender), so no side-by-side render was possible; the comparison below is from its own reference frames (`onion_short_all_15_shots.jpg`).
- **What the 15 frames show:** the story is carried by FACES: 8 of 15 shots are face close-ups or extreme close-ups (head fills the frame, shallow DOF on the eyes), 3 are medium/wide to place the characters, 3 are macro inserts (math test with an F, hand cutting the onion, a tear). The opposite of the Rick's-Clips stickman budget (head > 30 % of the frame only 2-4 % of the time).
- **Camera (measured by the author on Zack's own shorts):** zero sideways pan; one eased dolly or push-in per shot; the small motion keeps going during a hold; about 1 in 7 transitions is a hard cut, the rest are whip pans or zoom-throughs; 15 shots in 31.5 s (about 2 s each); speech 2.77 words/s. His first test camera had 8x the jerk of the reference: lock to one dolly axis, ease every move, no orbit.
- **Method worth copying:** measure the reference with the same pipeline as your render, the difference is the to-do list; one frame per shot into a contact sheet and zoom on faces, hands, feet, text and window before any full render; a separate judge scores stills.
- **Craft details:** expressions blended over 6-10 frames (never snapped), blinks every 2-5 s, jaw bone driven by loudness, tears as glassy curves, props placed from the hand every frame (check floating knives), matte SSS skin, camera flaws (soft lens, bloom, vignette, grain), room tone under everything and stacked hits on the exact word frame.

## 2. Roblox "In this world" family (kreelux SensBlox page, Roblox Story Kit, blocky-3d-story-video, blocky-shorts, town-story-engine)
These are one genre with two cadences. Measured by the authors from 9 popular videos (Roblox Story Kit PLAYBOOK):
| metric | gold standard | target |
|---|---|---|
| length | 111-123 s | 60-120 s |
| words per second | 4.3 | 4.3 (255-280 wpm after silence trim) |
| words in first 15 s | 67-74 | 68-75 |
| cuts per minute | 46-60 | 50-60 |
| average shot | 1.0-1.3 s | 0.9-1.3 s |
| cuts in first 15 s | 11-19 | 14-18 |
| pauses > 0.6 s | 0-2 | 0 |
Town-story-engine variant: 20-35 s, 60-110 words, a cut or camera change at least every 3 s; blocky-3d-story-video: about 2 minutes, 370-435 words, 188 wpm, a measured QA score against a target video profile.
- **Story formula (identical across the five):** result-first hook (ordinary action + impossible vivid consequence), "You see, in this world, RULE", 2-3 society examples each in its own place, "But" pivot with a number, escalation ladder doubling every 8-12 s with onomatopoeia, "Then I noticed something" (win using the rule), payoff, 2-6 word button that reopens the loop. Town engine's 9 beats: rule hook, exploit, rule of three, turn, chaos, authority reacts, tension, trigger, payoff + callback button.
- **Hook rules:** word 1 at 0.00 s, a cut by 0.6 s, 3-4 cuts in the first 3 s, frame 0 mid-action and mid-camera-move, the weird thing ON SCREEN in the first 2 s, a big reaction close-up within 4 s; hook framing is close and tight, no establishing wide; a check passes the hook only if something moves 2.5+ studs in the first second.
- **Camera numbers (town-story-engine `camera/shots.py`, measured on reference frames):** head top 34 % from the top at settle (30-41 % range); sizes as body span / frame height: wide 0.25, medium 0.52, close 0.85, xclose 1.45; group wides span 90 % of the width; zoom is mostly lens (dolly share 0.15, punches pure lens); push drift 0.35 %/frame, pull 0.30, orbit 0.22; ease-out decay 0.85 per frame; punch +12 % over 10 frames with a bell [0.03,0.08,0.16,0.21,0.17,0.14,0.11,0.08,0.04,0.01]; shout = 15 % anticipation over 4 frames then +25 % in 3; impact kick = back 20 % in 2 frames, drop 7 % of frame height, 4 degree roll, recover to 65 % by frame 11; slap +14 % then out over 8 frames; whip = old shot ramps 0.25/0.70/1.0 of peak over its last 3 frames, cut, one landing step 0.33; follow = c += 0.15 (subject - c) per frame with a dead zone.
- **Rules we also keep:** never put a table between two characters shot side-on (over-the-shoulder, close-up, front two-shot with the table low); a push-in on a close-up ends on a torso (cap at 8 %, check the LAST frame); at least six distinct places for two minutes, each opened with a wide or high shot; chin above 62 % of the frame in a close-up (captions own the lower third); keys end one frame early (never key the cut frame); the camera sits on the side the character faces; day scenes need haze plus a blue sky with cumulus; sound: every on-screen thing has a recorded sound (17 to 120 sounds fixed "very few sfx").
- **QA loop worth copying:** `qa_score.py` compares colour/detail/pacing with a target profile, `verify_final` checks caption sync/cuts/sound end, a fresh-eyes reviewer scores the contact sheet, and `lab/lessons.md` is re-read before every stage ("open lessons override defaults").

## 3. Vox paper collage and 2D Vintage/Modern (Lumenstick plugins) 
Remotion kits: paper textures + grain, `CutOut` with white border and shadow, `Tape`, `Grid`, `Slam` headline on its word with highlighter, self-drawing `Arrow`/`Circle`; every sentence gets a visual idea; scenes 2-9 s; cue sheet for sound (pizzicato, drone, hard stop at the reveal). Useful for our explainer styles, not the story shorts.

## 4. Vintage Dossier (VintageDossier-Pack)
Locked motion numbers (glide 0.5-0.9 s ease (0.65,0,0.35,1), push 3-7 % per beat, print drop spring {15,140,0.9}), bans (hard cuts, captions, music beds, cartoon people), nation colour map, per-chapter continuous desk world. Calm documentary cadence.

## 5. What this changes for us (done in this round)
1. New cadence profiles in `skills/camera-grammar/profiles.json`: world-story-3d (Roblox merged), realistic-3d-story (Zack), stickman-world-story (our measured kit numbers).
2. Two style packs only (as asked): `zack-realistic-3d` and `world-story-blocky` (ALL the Roblox sources merged into one style). The Vox collage and Dossier files were in the same Drive folder but are not Roblox: their notes stay above for reference only, no pack was made.
3. **Budgets are per style, not global.** Rick's-Clips stickman: place/prop/car/POV >= 40 % of the film, character close-ups <= 12 %. Zack realistic: face close-ups are the content (>= 45 %) but need a macro insert every 3-4 shots. Roblox world story: shots 0.9-3 s, close and tight hook. `kit_scaffold.mjs` reads `meta.style` from the beat sheet and applies the matching budget.
4. The framing model and move constants of the town engine are the reference for any beat-driven camera we write (punch, shout, kick, slap, whip); `skills/camera-grammar` links here.
5. Honest limits: no Blender here (Zack pack cannot be rendered); the blocky engine is a separate three.js renderer; our kit engine keeps flat character cards, 2-bone arms and low-poly scenery.
