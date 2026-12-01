# 2D explainer skill pack (board explainer + host explainer)

Two skills in `skills/`: **board-explainer** (no host: near-white or black board, one headline per sentence, one animated infographic per sentence) and **host-explainer** (the same boards with a drawn character at the bottom explaining). Both are written so the result is OUR style (own accent, host, labels, props, wording), not a copy of the references.

Everything the skills point to is in this folder: Remotion engine and components (`remotion-template/`), overlay brain and director (`tools/`, `docs/OVERLAY-*.md`), storyboard/critic tools, captions/typography/audio skills, style packs, schemas, test storyboards and frames. No videos and no credentials are included.

Start: read `skills/board-explainer/SKILL.md` or `skills/host-explainer/SKILL.md`, then `START-HERE.md` and `RUNBOOK.md`.

Setup: `cd remotion-template && npm install` (not included: node_modules); Node 20+, Python 3 with numpy/opencv for the QA scripts, ffmpeg. Honest limits: host sprites are small (about 200 px, 7 poses); 3D tilted card array and unit-comparison blocks are not built yet; metaphor props need the AI to choose them (the director only knows word lists).
