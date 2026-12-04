#!/usr/bin/env node
// One command: example (or script dir) -> performed voice -> plan retimed to the real voice -> draft video (proof tier: half size, half frame rate) with voice, music and sound.
//   node tools/render_draft.mjs <example> <name> [--dir /tmp/drafts] [--tier proof|preview|final]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const a = process.argv.slice(2), [ex, name] = a, TK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), opt = (k, d) => (a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : d);
if (!ex || !name) { console.error('usage: render_draft.mjs <example> <name> [--dir d] [--tier proof]'); process.exit(2); }
const dir = path.resolve(opt('dir', '/tmp/drafts')), env = { ...process.env, REEL_TEST_MODE: '1' }, sh = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'inherit', 'inherit'], env, ...o }); if (r.status) { console.error(`FAILED: ${cmd} ${args.join(' ')}`); process.exit(1); } };
fs.rmSync(path.join(dir, name), { recursive: true, force: true });
sh('node', ['--no-warnings', path.join(TK, 'tools/run_example.mjs'), ex, name, '--dir', dir]); const P = path.join(dir, name);
fs.copyFileSync(path.join(P, 'script/script.json'), path.join(P, 'script.json'));
sh('node', ['--no-warnings', path.join(TK, 'tools/voice_direction.mjs'), path.join(P, 'script/script.json'), path.join(P, 'voice-direction.json')]);
sh('python3', [path.join(TK, 'tools/audio/perform.py'), P]);
const lines = JSON.parse(fs.readFileSync(path.join(P, 'data/lines.json'), 'utf8')).lines, durs = lines.map((l, i) => ({ id: l.id, start: l.start, end: i < lines.length - 1 ? lines[i + 1].start : l.end + 0.6 })); fs.writeFileSync(path.join(P, 'data/line-durations.json'), JSON.stringify(durs));
sh('node', ['--no-warnings', path.join(TK, 'tools/plan_scenes.mjs'), path.join(P, 'script/script.json'), path.join(P, 'storyboard-planned'), '--lines', path.join(P, 'data/line-durations.json')]);
fs.copyFileSync(path.join(P, 'storyboard-planned/storyboard.json'), path.join(P, 'storyboard/storyboard.json'));
sh('node', ['--no-warnings', path.join(TK, 'tools/direct_shots.mjs'), P, '--write']);
sh('node', ['--no-warnings', path.join(TK, 'tools/check_cinematography.mjs'), P]);
fs.writeFileSync(path.join(P, 'data/.voice.hash'), '');   // build_video re-checks the hash; the performed voice is kept (see build_video --perform)
sh('node', ['--no-warnings', path.join(TK, 'tools/build_video.mjs'), P, '--tier', opt('tier', 'proof'), '--perform', '--skip-readiness', '--name', name + '-draft'], { timeout: 14400000 });
console.log(`done: look in ${P}/renders and ${P}/out`);
