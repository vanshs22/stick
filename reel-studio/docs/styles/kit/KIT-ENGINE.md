# Style 2 on the kit engine (decision, measured)

Why: the animated-shorts-kit engine (shared by the user, 60-80 % of the reference) rendered UNTOUCHED looked far closer to the references than our own three.js stage: shaded ball faces, thick limbs, lit clothes and hat, rich shop fronts with signs, tiled floors, real shadows. Our engine stayed flat and desaturated after the ink pass, accumulation, takes and look numbers. So new style-2 stories are built as kit videos; our director keeps story, voice and QA.

## A kit video = 5 files in `src/videos/<id>/` (copy `01_example`)
- `timeline.ts`: `python3 src/engine/tools/timeline.py script.txt words.json voice.wav out` (script.txt with `[shot]` markers before the first word of each beat; words.json from our Kokoro pipeline `data/words.json` is accepted as is).
- `stage.ts`: `stage(f)` returns people, cars, clock per frame from `shotAt(f)`: `seq(lf, [[frame,'act','expr'],...])`, `pathAt(keys,lf)` for walking, `gaze` (world point or 'cam'), `autoGaze`. Acts: idle walk talk push point cross flex shrug slump bounce cheer tired tiredWalk wink lookSide think present proud eureka pull wave. A run is `walk` with `pace` 2.3. Door of the grocery is propped open (walk in).
- `takes.ts`: one continuous take per beat: `K(time|T(shot,'word'), subject(s), size ECU..EWS, az, el, fov, {push, move:'arc'|'pullpush'|'pan'|'dolly'|'whip', lead, dur})`; subjects: character id, `arms:id`, `prop:name`, `pos:x,y,z,r`.
- `set.tsx`, `look.ts`, `solids.ts` (kits: grocery interior and shop front, downtown street with cars, hydrants, lamps, mailbox).
## Gates before any render (`npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts`, env VIDEO=<id>)
LOGIC FLOOR CAMIN CAMFACE CROP OCCL FGBLOCK must be 0. Typical fixes found on The Last Loaf: a camera framing two far-apart people sits inside a building (frame one subject, arc to the other); a person behind a lamp post or car (change az, move the runner off the lamp line z), a passer in the foreground covering the hero (walk her behind him), a counter hiding the grocer (stand beside it), parked cars removed from camera paths (x +-17).
## Render
Local stills: `REMOTION_LOOK=full VIDEO=<id> npx remotion still src/index.ts Preview out/s.png --frame=N --gl=swangle --browser-executable=<chrome-headless-shell>`.
GPU: `KAGGLE_API_TOKEN=... node tools/kaggle_run.mjs <kitDir> --user <u> --kit <kitDir> --video <id> --look full --concurrency 4 [--frames a-b] [--no-race]` (pack `tools/kaggle_kit_pack.mjs`, kernel `kaggle/kernel_kit.py`): measured 60 frames at 1080x1920 in 44 s on the T4 (about 0.7 s/frame, audio muxed), kernel setup about 25 s, whole film about 10 minutes.
## Our own look numbers did not make the old engine competitive; keep them only as documentation (docs/styles/learn).
