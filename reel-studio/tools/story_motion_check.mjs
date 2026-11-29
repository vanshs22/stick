#!/usr/bin/env node
// Is the story alive? Objective checks learned from the references (r21: 36 set-ups in 60 s, many characters, vehicles, travel, a hero object, places change):
//   node tools/story_motion_check.mjs <storyboard.json|projectDir> [--seconds 21] [--video renders/x.mp4]      exit 1 on any FAIL
// Storyboard checks: set-ups per 10 s, distinct (place, subject, framing) triples, actors who travel (path length) or change pose and mood, enter-a-door is followed by an inside shot, two or more characters, a hero object.
// Video check (optional): per-second pixel motion split in camera-driven (whole frame) and actor-driven (centre region); a clip whose centre barely changes is "stuck".
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const a = process.argv.slice(2), f = a[0]; if (!f) { console.error('usage: story_motion_check.mjs <storyboard.json|projectDir> [--seconds n] [--video file]'); process.exit(2); }
const sbf = fs.existsSync(path.join(f, 'storyboard/storyboard.json')) ? path.join(f, 'storyboard/storyboard.json') : f, sb = JSON.parse(fs.readFileSync(sbf, 'utf8')), shots = sb.shots.filter((s) => s.props), opt = (k, d) => (a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : d);
export const REF = { setups_per_10s: 4.5, travel_share: 0.4, pose_changes_per_shot: 1.5 };
const out = [], add = (sev, rule, msg) => out.push({ sev, rule, msg });
let secs = +opt('seconds', 0); if (!secs) { try { const tl = JSON.parse(fs.readFileSync(path.join(path.dirname(path.dirname(sbf)), 'data/timeline.json'), 'utf8')); secs = tl.duration; } catch { secs = shots.length * 2.2; } }
const setups = shots.reduce((n, s) => n + new Set((s.props.camera?.movement?.keys || [{}]).map((k) => `${k.subject}|${k.framing}`)).size, 0), per10 = (setups / secs) * 10;   // a take that travels between subjects counts each new picture, not each cut (references: one camera move every 2.2 s) if (per10 < REF.setups_per_10s) add('FAIL', 'density', `${per10.toFixed(1)} set-ups per 10 s, the reference moves to a new picture about every 2.2 s (4.5 per 10 s), minimum ${REF.setups_per_10s}: one new picture per beat`);
const trip = new Set(shots.map((s) => `${s.props.world}|${s.props.camera?.movement?.keys?.[0]?.subject || s.props.camera?.subject}|${s.props.camera?.framing}`)); if (trip.size < shots.length * 0.8) add('FAIL', 'variety', `only ${trip.size} distinct (world, subject, framing) set-ups in ${shots.length} shots`);
const plen = (c) => (c.path || []).reduce((t, p, i, A) => (i ? t + Math.hypot(p[1] - A[i - 1][1], p[2] - A[i - 1][2]) : 0), 0);
let travel = 0, posed = 0; for (const s of shots) { const cast = s.props.cast || []; if (cast.some((c) => plen(c) >= 2)) travel++; const ch = cast.reduce((t, c) => t + Math.max(0, (c.pose?.length || 1) - 1) + Math.max(0, (c.mood?.length || 1) - 1), 0); posed += ch; }
if (travel / shots.length < REF.travel_share) add('FAIL', 'travel', `characters travel (2 m or more) in ${(100 * travel / shots.length) | 0}% of shots, want ${REF.travel_share * 100}% or more: stuck characters read as a slideshow`);
if (posed / shots.length < REF.pose_changes_per_shot) add('FAIL', 'acting', `${(posed / shots.length).toFixed(1)} pose or mood changes per shot, want ${REF.pose_changes_per_shot} or more`);
const ids = new Set(shots.flatMap((s) => (s.props.cast || []).map((c) => c.id))); if (ids.size < 2) add('FAIL', 'cast', 'one character in the whole film: the references use 2-6');
shots.forEach((s, i) => { const doors = (s.props.props3d || []).filter((p) => p.kind === 'shopdoor'); for (const c of s.props.cast || []) { const e = c.path?.[c.path.length - 1]; for (const d of doors) if (e && (d.face ?? 1) * (e[1] - d.at[0]) < -0.3 && !s.props.worldOpts?.hollow) add('FAIL', 'enter', `${s.id}: ${c.id} goes through door ${d.id} but the world has no interior (worldOpts.hollow): he would walk into a wall`); } if (doors.length && (s.props.cast || []).some((c) => (c.path || []).some((p) => p[1] < doors[0].at[0] - 0.3)) && !shots.slice(i + 1).some((n) => n.props.worldOpts?.hollow && (n.props.cast || []).some((c) => c.at[0] < doors[0].at[0] - 0.5))) add('FAIL', 'enter-cut', `${s.id}: someone enters a door but no later shot shows him inside`); });
const pairs = shots.slice(1).filter((s, i) => { const p = shots[i], k = (x) => `${x.props.camera?.movement?.keys?.[0]?.subject}|${x.props.camera?.framing}|${x.props.camera?.angle}`; return k(p) === k(s); }).length; if (pairs) add('FAIL', 'repeat', `${pairs} neighbouring shot pair(s) with the same subject, framing and angle`);
if (!shots.some((s) => (s.props.props3d || []).some((p) => !p.id.startsWith('fill')))) add('WARN', 'hero', 'no hero object');
if (opt('video', '')) { const v = path.resolve(opt('video', '')), r = spawnSync('python3', ['-c', `import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]);fps=c.get(5);p=None;cam=[];ctr=[]
while True:
    ok,f=c.read()
    if not ok:break
    g=cv2.cvtColor(cv2.resize(f,(135,240)),cv2.COLOR_BGR2GRAY).astype(float)
    if p is not None:
        d=np.abs(g-p);cam.append(d.mean());ctr.append(d[60:200,30:105].mean())
    p=g
s=int(fps);import json;print(json.dumps({'cam':[round(float(np.mean(cam[i:i+s])),2) for i in range(0,len(cam),s)],'ctr':[round(float(np.mean(ctr[i:i+s])),2) for i in range(0,len(ctr),s)]}))`, v], { encoding: 'utf8' }); try { const m = JSON.parse(r.stdout), still = m.ctr.filter((x) => x < 1.5).length; if (still / m.ctr.length > 0.2) add('FAIL', 'stuck', `${still} of ${m.ctr.length} seconds have almost no motion in the centre of the frame`); console.log('per-second motion (frame / centre):', m.cam.join(' '), '|', m.ctr.join(' ')); } catch { add('WARN', 'video', 'could not read the video'); } }
for (const o of out) console.log(`${o.sev.padEnd(4)} ${o.rule.padEnd(10)} ${o.msg}`); console.log(`${shots.length} shots in ${secs.toFixed(1)} s, ${per10.toFixed(1)} set-ups per 10 s, ${ids.size} characters, travel in ${travel} shots. ${out.filter((o) => o.sev === 'FAIL').length} fail.`); process.exit(out.some((o) => o.sev === 'FAIL') ? 1 : 0);
