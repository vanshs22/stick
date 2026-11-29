#!/usr/bin/env node
// Story craft + choreography proofs: the lint rejects AI-sounding and too-long scripts and passes the Pull short; the choreography checker catches every planted logic defect and passes a correct one.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { checkChoreo, compileStage, posAt } from './lib/choreo.mjs';
import { planScenes, checkLedger } from './lib/scene_planner.mjs';
const TK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), run = (args) => spawnSync('node', ['--no-warnings', ...args], { encoding: 'utf8' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'story-')), w = (name, o) => { const f = path.join(tmp, name); fs.writeFileSync(f, JSON.stringify(o)); return f; };
// lint
const good = path.join(TK, 'examples/stickman-pull-story/script.json'); if (run([path.join(TK, 'tools/script_lint.mjs'), good]).status) throw new Error('lint rejects the Pull short');
const bad = w('bad.json', { title: 'x', lines: [{ id: 'L01', text: "Today we're going to delve into the ever-evolving journey of shortcuts — and why it matters — for you.", beat: 'hook', emotion: 'neutral' }, { id: 'L02', text: 'Shortcuts are important. Shortcuts are useful. Shortcuts are great.', beat: 'step' }, { id: 'L03', text: 'Like and subscribe.', beat: 'cta' }] });
const r = run([path.join(TK, 'tools/script_lint.mjs'), bad]); if (!r.status || !/ai-phrase/.test(r.stdout) || !/cta-generic|cta /.test(r.stdout) || !/hook-setup/.test(r.stdout)) throw new Error('lint missed planted defects: ' + r.stdout);
// choreography: a correct pull-door scene passes
const door = { id: 'door', kind: 'shopdoor', at: [-7.72, 0], face: 1, swing: 'out', hinge: 'far' }, mk = () => ({ id: 'S1', props: { world: 'city-street', cast: [{ id: 'a', at: [-7.0, 0.35], pose: [[0, 'idle']] }], props3d: [{ ...door }] } });
const okShot = mk(); okShot.props.cast[0].pose.push([0.5, 'reach']); okShot.props.props3d[0].open = [1.0, 0.8]; okShot.props.cast[0].path = [[0, -7.0, 0.35], [1.2, -7.0, 0.35], [2.3, -6.0, 0.4]];
if (checkChoreo(okShot, 4, { roadHalf: 4.5 }).length) throw new Error('a correct choreography was rejected: ' + checkChoreo(okShot, 4, { roadHalf: 4.5 }).join('; '));
const planted = [['no reach before open', (s) => { s.props.cast[0].pose = [[0, 'idle']]; }, /handle/], ['person inside the swing', (s) => { s.props.cast[0].path = [[0, -7.2, 0.0], [4, -7.2, 0.0]]; s.props.cast[0].at = [-7.2, 0]; }, /swing/], ['walks through before open', (s) => { s.props.cast[0].path = [[0, -6.3, 0.4], [0.3, -6.3, 0.4], [0.8, -8.2, 0.4]]; }, /before it is open/], ['two overlap', (s) => { s.props.cast.push({ id: 'b', at: [-7.0, 0.45] }); }, /overlap/], ['walks into a hydrant', (s) => { s.props.props3d.push({ id: 'h', kind: 'hydrant', at: [-7.0, 0.35] }); }, /walks into/], ['stands on the road', (s) => { s.props.cast[0].path = null; s.props.cast[0].at = [0.5, 0.4]; }, /road/]];
for (const [name, mutate, re] of planted) { const s = mk(); s.props.cast[0].pose.push([0.5, 'reach']); s.props.props3d[0].open = [1.0, 0.8]; mutate(s); const out = checkChoreo(s, 4, { roadHalf: 4.5 }).join(' | '); if (!re.test(out)) throw new Error(`choreography missed "${name}": ${out}`); }
// compile: walk + pose + open become keys
const cast = [{ id: 'a', at: [-5, 2], pose: [[0, 'idle']], mood: [[0, 'neutral']] }], pr = [{ id: 'd', kind: 'shopdoor', at: [-7.72, 0], face: 1 }]; compileStage({ actions: [{ who: 'a', do: 'walk', to: [-6, 0.4], at: 0.1, dur: 0.4 }, { who: 'a', do: 'pose', pose: 'reach', at: 0.5 }, { prop: 'd', do: 'open', at: 0.6, dur: 0.2 }] }, cast, pr, 4);
if (cast[0].path.length < 3 || !cast[0].pose.some((k) => k[1] === 'reach') || !pr[0].open) throw new Error('compileStage did not produce paths, poses and the door timing'); const mid = posAt(cast[0], 2); if (!(mid[0] < -5)) throw new Error('posAt does not follow the path');
// planner: ledger passes for the Pull short and the camera never sits in traffic
const sc = JSON.parse(fs.readFileSync(good, 'utf8')), { shots, ledger, choreo } = planScenes(sc, { ink: 0.8 }); if (choreo.length || checkLedger(ledger).length) throw new Error('planner reported problems for the Pull short: ' + [...choreo, ...checkLedger(ledger)].join('; '));
if (!shots.every((s) => s.props.camera.movement.type === 'take' && s.props.camera.movement.keys.length >= 2)) throw new Error('every shot should be a keyed take');
// voice direction runs
if (run([path.join(TK, 'tools/voice_direction.mjs'), good, path.join(tmp, 'vd.json')]).status) throw new Error('voice_direction failed'); const vd = JSON.parse(fs.readFileSync(path.join(tmp, 'vd.json'), 'utf8')); if (vd.lines.length !== 11 || !(Math.max(...vd.lines.filter((l) => /^(He pulled|It opened)/.test(l.text)).map((l) => l.delivery.pause_before)) > vd.lines[1].delivery.pause_before)) throw new Error('the pause before the twist should be longer');
// story motion check: the alive Pull passes; the old static street story and a door-without-interior fail
const mc = (f, sec = '21') => spawnSync('node', ['--no-warnings', path.join(TK, 'tools/story_motion_check.mjs'), f, '--seconds', sec], { encoding: 'utf8' });
if (mc(path.join(TK, 'examples/stickman-pull-story/storyboard.json')).status) throw new Error('story_motion_check rejects the alive Pull');
const stat = mc(path.join(TK, 'examples/stickman-street-story/storyboard.json'), '40'); if (!stat.status || !/density|variety/.test(stat.stdout) || !/travel/.test(stat.stdout)) throw new Error('story_motion_check missed the static story: ' + stat.stdout);
const nb = JSON.parse(fs.readFileSync(path.join(TK, 'examples/stickman-pull-story/storyboard.json'), 'utf8')); nb.shots.forEach((x) => { if (x.props.worldOpts) delete x.props.worldOpts.hollow; }); const nbf = w('nohollow.json', nb); const nh = mc(nbf); if (!nh.status || !/enter/.test(nh.stdout)) throw new Error('story_motion_check missed a door with no interior: ' + nh.stdout);
// every engine file must parse (a // comment in the middle of a line once swallowed the rest of it and blanked every render)
for (const f of fs.readdirSync(path.join(TK, 'remotion-template/src/three')).filter((x) => x.endsWith('.js'))) { const r = spawnSync('node', ['--check', path.join(TK, 'remotion-template/src/three', f)], { encoding: 'utf8' }); if (r.status) throw new Error(`syntax error in three/${f}: ${r.stderr.split('\n').slice(0, 4).join(' ')}`); }
console.log('ok: story lint, choreography proofs (6 planted defects caught), compile, planner ledger and voice direction');
{   // takes: lines sharing a take id become ONE shot with the camera keys of both parts on one clock
  const { planScenes } = await import(new URL('./lib/scene_planner.mjs', import.meta.url));
  const r = planScenes({ lines: [{ id: 'L01', text: 'He walked in.', take: 'A', beat: 'hook' }, { id: 'L02', text: 'The man looked at the door.', take: 'A' }, { id: 'L03', text: 'Then it opened.' }] }), ks = r.shots[0].props.camera.movement.keys.map((k) => k.t);
  if (r.shots.length !== 2 || r.shots[0].line_ids.length !== 2 || ks.some((t, i) => i && t < ks[i - 1])) throw new Error('mergeTakes: two lines of one take must be one shot with ordered camera keys');
  console.log('ok: takes merge into one shot');
}
