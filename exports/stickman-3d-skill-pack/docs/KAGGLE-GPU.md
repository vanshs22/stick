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


## VERIFIED on a free Kaggle T4 (Nov 2026)
- Command: `KAGGLE_API_TOKEN=<token> node tools/kaggle_run.mjs <project> --user <kaggle-username> --tier proof` (token from kaggle.com Settings -> API; never in a file). The run packs the project (no node_modules), uploads the dataset, pushes the kernel on an explicit `NvidiaTeslaT4` with a hard time cap, waits, downloads `out/*.mp4`, then deletes the kernel and the dataset (`--keep` to skip, `--cleanup` to delete leftovers). The kernel removes its own working copy, so nothing is left cached.
- GPU WebGL works: Chrome `--use-gl=angle --use-angle=gl-egl` (Remotion `angle-egl`) reports `NVIDIA Tesla T4` once `__EGL_VENDOR_LIBRARY_FILENAMES` points at a vendor json for the mounted `libEGL_nvidia` and `LD_LIBRARY_PATH` has `/usr/local/nvidia/lib64` plus the helper libraries extracted from NVIDIA's `.run` of the same driver version (8 s). Every other backend (swiftshader, vulkan, `--use-gl=egl`) falls back to software. Kaggle has 2 x T4 and NVENC; this setup uses one render process.
- Measured: Pull v5 proof tier, 11 shots: 121 s of rendering on the T4 (about 8.6 min on the sandbox CPU), 333 s for the whole kernel including setup (dataset copy about 2 min, `npm ci`, NVIDIA libraries, Chromium).
- Traps found: a dataset with node_modules takes about 19 min to copy from `/kaggle/input` (leave it out; the kernel runs `npm ci`); Kaggle unpacks the uploaded tarball itself (the kernel copes with both); `--no-run` saves a version without running; a kernel cancelled by the time cap keeps no log, so the kernel enforces its own budget and prints the build log; two GPU sessions at once is the limit, a kernel stuck in QUEUED is best replaced by a fresh push under a new name; free GPU quota is 6 h per week here.
