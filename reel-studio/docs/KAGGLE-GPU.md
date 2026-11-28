# Rendering on a Kaggle GPU (draft here, final there)

Why: this sandbox renders style 2 at about 15 s per frame on CPU (software WebGL). A GPU kernel renders the same project at 30 fps, 1080x1920, in minutes if Kaggle gives a WebGL-capable GPU. Whether it does is unknown until the probe has run once: `gpu_probe.mjs` reports it, and we do not claim speed before that.

## One-time setup (on your side)
1. kaggle.com -> Settings -> API -> "Create New Token" (a kaggle.json). Keep it private.
2. Either
   - **CLI**: `pip install kaggle`, then `export KAGGLE_USERNAME=<name> KAGGLE_KEY=<key>` (or put kaggle.json in `~/.kaggle/`, chmod 600).
   - **MCP**: add a Kaggle MCP server to Claude Code (`claude mcp add kaggle -- <command from the server's README>`), authenticate it, restart. I then call its dataset and kernel tools with the exact steps `kaggle_run.mjs --dry` prints.
3. In a cloud session the network must allow `www.kaggle.com` and `storage.googleapis.com` (environment settings, or I request it with your approval) and the key goes in through the credential prompt, never into a file.

## Every video
```bash
node tools/render_draft.mjs <example> <name>                      # voice + planned scenes + 15 fps half-size draft, locally
node tools/kaggle_run.mjs /tmp/drafts/<name> --user <you> --probe-only   # first time: learn what the GPU can do
node tools/kaggle_run.mjs /tmp/drafts/<name> --user <you> --tier final   # 30 fps 1080x1920 on the GPU
```
`kaggle_run.mjs` packs the toolkit and the project (with node_modules; the voice is already in `data/`, because the kernel has no internet), creates the dataset, pushes the kernel (GPU on), polls, and downloads `out/*.mp4` and `gpu-probe.json`.

## Tiers (`--tier`)
| tier | size | frame rate | use |
|---|---|---|---|
| preview | 0.25 | half | does the story read |
| proof | 0.5 | half (15 fps) | draft with voice, check logic and timing |
| final | 1.0 | full (30 fps) | delivery |

## What is verified
The packer, shard split and probe are tested (`node tools/selftest_gpu.mjs`). Not verified: anything on Kaggle itself (GPU model, session limit, whether headless Chrome reaches the GPU). If the probe says software only, the kernel still renders, only slowly; then use a local GPU machine with the same commands.
