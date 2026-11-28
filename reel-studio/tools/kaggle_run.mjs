#!/usr/bin/env node
// Send a finished project to a Kaggle GPU kernel and bring the video back. Wraps tools/kaggle_pack.mjs (pack) + the kaggle CLI (create dataset, push kernel, poll, download).
//   node tools/kaggle_run.mjs <project> --user <kaggle-username> [--tier proof|final] [--probe-only] [--dry]
// Needs for the live path: the `kaggle` CLI (pip install kaggle) and KAGGLE_USERNAME + KAGGLE_KEY in the environment (create the key at kaggle.com/settings -> API; never put it in a file).
// With a Kaggle MCP server instead of the CLI: run this with --dry, it prints the pack folder and the exact steps for the MCP calls.
// Honest limits: GPU type, hours and WebGL backend on Kaggle are unknown until the probe kernel has run (--probe-only first); the kernel has no internet, so the pack includes node_modules and the voice is already rendered into data/.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const a = process.argv.slice(2), TK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), opt = (k, d) => (a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : d), P = path.resolve(a[0] || ''), user = opt('user', process.env.KAGGLE_USERNAME || ''), tier = opt('tier', 'final'), out = path.resolve(opt('out', 'kaggle-pack'));
if (!a[0] || !user) { console.error('usage: kaggle_run.mjs <project> --user <name> [--tier proof|final] [--probe-only] [--dry]'); process.exit(2); }
const sh = (cmd, args, o = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...o }), say = (s) => console.log(s);
if (!fs.existsSync(path.join(P, 'data/narration.wav'))) { console.error('render the voice first (node tools/render_draft.mjs or build_video.mjs): the kernel has no internet and no Kokoro'); process.exit(1); }
const pk = sh('node', [path.join(TK, 'tools/kaggle_pack.mjs'), P, '--user', user, '--out', out, '--tier', tier, '--with-node-modules', ...(a.includes('--probe-only') ? ['--probe-only'] : [])], { stdio: 'inherit' }); if (pk.status) process.exit(pk.status);
const slug = JSON.parse(fs.readFileSync(path.join(out, 'dataset/dataset-metadata.json'), 'utf8')).id.split('/')[1], kid = JSON.parse(fs.readFileSync(path.join(out, 'kernel/kernel-metadata.json'), 'utf8')).id;
const haveCli = !sh('kaggle', ['--version']).error, haveKey = !!(process.env.KAGGLE_KEY || process.env.KAGGLE_API_TOKEN || fs.existsSync(path.join(process.env.HOME || '', '.kaggle/kaggle.json')));
if (a.includes('--dry') || !haveCli || !haveKey) {
  say(`\nPack ready in ${out}. ${!haveCli ? 'The kaggle CLI is not installed. ' : ''}${!haveKey ? 'No Kaggle credentials found. ' : ''}Next steps (MCP or CLI, same calls):\n  1. create dataset: kaggle datasets create -p ${out}/dataset --dir-mode tar      (MCP: dataset create from ${out}/dataset, id ${user}/${slug})\n  2. push kernel (GPU on, internet on for the first probe run only): kaggle kernels push -p ${out}/kernel      (kernel ${kid})\n  3. poll: kaggle kernels status ${kid}      until complete\n  4. download: kaggle kernels output ${kid} -p ${P}/kaggle-out      (the mp4 is in out/)\nThen look at gpu-probe.json in the output before trusting any speed.`); process.exit(0);
}
const run = (args, label) => { say(`$ kaggle ${args.join(' ')}`); const r = sh('kaggle', args, { stdio: 'inherit' }); if (r.status) { console.error(`${label} failed`); process.exit(1); } };
run(['datasets', 'create', '-p', path.join(out, 'dataset'), '--dir-mode', 'tar'], 'dataset create'); run(['kernels', 'push', '-p', path.join(out, 'kernel')], 'kernel push');
for (let i = 0; i < 360; i++) { const s = sh('kaggle', ['kernels', 'status', kid]).stdout || ''; say(s.trim()); if (/complete/i.test(s)) break; if (/error|cancel/i.test(s)) { console.error('kernel failed'); process.exit(1); } await new Promise((r) => setTimeout(r, 30000)); }
run(['kernels', 'output', kid, '-p', path.join(P, 'kaggle-out')], 'download'); say(`downloaded to ${P}/kaggle-out (open gpu-probe.json first, then out/*.mp4)`);
