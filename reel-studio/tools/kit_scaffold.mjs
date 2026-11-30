#!/usr/bin/env node
// Kit scaffold: script + words + BEAT SHEET -> the five files of an animated-shorts-kit video (timeline.ts, stage.ts, takes.ts, solids.ts, look.ts, set.tsx), then the checks.
//   node tools/kit_scaffold.mjs <kitDir> <beats.json> --script script.txt --words words.json --voice voice.wav [--no-check]
// beats.json: { id, tod: 'day'|'golden', beats: { <name>: { cars?, meters?, cast: [{ who, at:[x,z] | route:[[x,z],..], pace?, start?, after?:[act,expr], acts?: [[frame|"word", act, expr]], expr?, gaze?:[x,y,z]|"cam" }], camera: [{ at: "start"|"word", sub, size, az?, el?, fov?, opts? }] } }, kicks?: [{ beat, word, a, z }] }
// Defaults that encode the skill (docs/styles/kit/KIT-ENGINE.md): constant-speed routes (0.62 m/s x pace), walkers filmed from the side (az 12-25 for travel along x), el 6, fov 40, every key pushes 1.05, DOF comes from the engine size table.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const a = process.argv.slice(2), TK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), opt = (k, d) => (a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : d);
const kit = path.resolve(a[0] || ''), sheet = a[1] && fs.existsSync(a[1]) ? JSON.parse(fs.readFileSync(a[1], 'utf8')) : null;
if (!sheet || !fs.existsSync(path.join(kit, 'src/engine'))) { console.error('usage: kit_scaffold.mjs <kitDir> <beats.json> --script s.txt --words w.json --voice v.wav'); process.exit(2); }
const id = sheet.id, V = path.join(kit, 'src/videos', id), names = Object.keys(sheet.beats);
const BEATSECS = (() => { const sc = fs.existsSync(opt('script', '')) ? fs.readFileSync(opt('script', ''), 'utf8') : '', per = {}; for (const m of sc.matchAll(/\[(\w+)\]([^\[]*)/g)) per[m[1]] = m[2].trim().split(/\s+/).length / 2.7; return per; })();   // about 2.7 words per second
// 0. BEAT-SHEET LINT (cinematography rules from the references; fail = fix the sheet before anything is generated)
{ const bad = [], warn = [], keys = names.flatMap((n) => (sheet.beats[n].camera || []).map((c) => ({ n, ...c }))), sizes = keys.map((k) => k.size), rank = { ECU: 0, CU: 1, MCU: 2, MS: 3, FS: 4, WS: 5, EWS: 6 };
  for (const n of names) if (!(sheet.beats[n].camera || []).length) bad.push(`beat ${n}: no camera key`);
  for (let i = 2; i < sizes.length; i++) if (sizes[i] === sizes[i - 1] && sizes[i] === sizes[i - 2]) bad.push(`three ${sizes[i]} keys in a row (${keys[i].n}): vary the shot size`);
  if (!sizes.some((z) => rank[z] <= 1)) warn.push('no close-up (CU/ECU): the emotional beat needs one');
  if (!sizes.some((z) => rank[z] >= 4)) warn.push('no wide (FS/WS): open the film with an establishing shot if the set allows (street cars force MS from the shop side)');
  if (new Set(keys.map((k) => Math.round((k.az ?? 15) / 45))).size < 3) warn.push('fewer than 3 distinct camera azimuth sectors: add angle variety');
  if (!keys.some((k) => (k.el ?? 6) <= 0 || (k.el ?? 6) >= 14)) warn.push('no low (el<=0) or high (el>=14) angle in the film');
  for (const n of names) { const b = sheet.beats[n]; if ((b.cars || []).some((c) => !c.drive) && (b.camera || []).every((k) => Math.abs(k.az ?? 15) < 120 && (k.el ?? 6) < 14 && !String(k.sub).startsWith('prop:') === false ? false : Math.abs(k.az ?? 15) < 120 && (k.el ?? 6) < 14)) warn.push(`beat ${n}: parked cars sit behind the street-side lens; use az 150-180 (turn-around) so the car shows, or el >= 14`); }
  { const sc = fs.existsSync(opt('script', '')) ? fs.readFileSync(opt('script', ''), 'utf8') : '', per = {}; for (const m of sc.matchAll(/\[(\w+)\]([^\[]*)/g)) per[m[1]] = m[2].trim().split(/\s+/).length;   // words per beat (about 2.7 words/s)
    for (const n of names) { const secs = (per[n] || 0) / 2.7, b = sheet.beats[n], acts = (b.cast || []).reduce((a, c) => a + (c.acts ? c.acts.length : c.route ? 2 : 1), 0), ks = (b.camera || []).length;
      if (secs > 3.4 && ks < Math.ceil(secs / 3.4)) bad.push(`beat ${n} (~${secs.toFixed(1)} s) has ${ks} camera key: add a push or an angle change every 3 s`);
      if (secs > 2.5 && (b.cast || []).filter((c) => !c.route).length && acts < Math.ceil(secs / 1.6)) warn.push(`beat ${n} (~${secs.toFixed(1)} s): only ${acts} acts for standing cast; the references change pose/expression every 0.5-1.5 s`); } }
  if (!keys.some((k) => String(k.sub).startsWith('prop:'))) warn.push('no macro on the story object (prop: key): the references cut to the key noun (bell, sign, drawing) in a close-up');
  for (const n of names) { const ks = sheet.beats[n].camera || []; for (let i = 1; i < ks.length; i++) if (ks[i].size === ks[i - 1].size && Math.abs((ks[i].az ?? 15) - (ks[i - 1].az ?? 15)) < 25) warn.push(`beat ${n}: keys ${i} and ${i + 1} share size and angle: climb the scale ladder (WS>MS>CU>macro) or change the angle`); }
  { const ser = (a) => JSON.stringify((a || []).filter((q) => !q.drive)); const ref = ser(sheet.beats[names[0]].cars), serm = (a) => JSON.stringify((a || []).map((q) => q.p)), refm = serm(sheet.beats[names[0]].meters);
    for (const n of names) { if (ser(sheet.beats[n].cars) !== ref) bad.push(`beat ${n}: parked cars differ from beat ${names[0]} (colour/position/shape must be identical in every shot: continuity)`); if (serm(sheet.beats[n].meters) !== refm) bad.push(`beat ${n}: meters differ from beat ${names[0]}`); } }
  { const lex = sheet.nouns || {}, sc = fs.existsSync(opt('script', '')) ? fs.readFileSync(opt('script', ''), 'utf8') : '';   // every named object must get a camera key on it in its beat (the camera lands on the noun)
    for (const m of sc.matchAll(/\[(\w+)\]([^\[]*)/g)) for (const [w, sub] of Object.entries(lex)) if (new RegExp('\\b' + w + 's?\\b', 'i').test(m[2]) && sheet.beats[m[1]] && !(sheet.beats[m[1]].camera || []).some((k) => String(k.sub) === sub || (Array.isArray(k.sub) && k.sub.includes(sub)))) bad.push(`beat ${m[1]}: the line says "${w}" but no camera key frames ${sub}`); }
  if (!sheet.atmos) warn.push('no atmos (dust/light shafts): references carry depth cues in every shot');
  if (!sheet.kicks || !sheet.kicks.length) warn.push('no camera kick on an impact word');
  for (const w of warn) console.log('LINT warn', w); if (bad.length) { for (const w of bad) console.log('LINT FAIL', w); process.exit(1); } }
fs.rmSync(V, { recursive: true, force: true }); fs.cpSync(path.join(kit, 'src/videos/01_example'), V, { recursive: true });
// 1. timeline from the real voice (the kit's own tool)
fs.mkdirSync(path.join(kit, 'public', id), { recursive: true }); fs.copyFileSync(path.resolve(opt('voice', '')), path.join(kit, 'public', id, 'voice.wav'));
const tl = spawnSync('python3', [path.join(kit, 'src/engine/tools/timeline.py'), path.resolve(opt('script', '')), path.resolve(opt('words', '')), path.join(kit, 'public', id, 'voice.wav'), path.join(V, 'timeline.ts')], { encoding: 'utf8' }); if (tl.status) { console.error(tl.stderr); process.exit(1); }
const when = (beat, x) => (typeof x === 'number' ? String(x) : `W('${beat}', '${x}')`);   // frame number or a word of the beat
const num = (v) => (typeof v === 'number' ? +v.toFixed(3) : v);
// 2. stage.ts
let sw = '';
for (const n of names) {
  const b = sheet.beats[n]; sw += `    case '${n}': {\n`;
  for (const c of b.cast || []) {
    const id2 = c.who, pace = c.pace ?? 1.4, exprMove = c.exprMove ?? 'worried', after = c.after ?? ['idle', c.expr ?? 'neutral'];
    const gaze = c.gaze === 'cam' ? `'cam'` : c.gaze ? JSON.stringify(c.gaze) : 'undefined';
    const cy = c.carry?.coins ? (pv) => `T.coins = [{p: [${pv}[0] + ${c.carry.coins[0]}, ${c.carry.coins[1]}, ${pv}[2] + ${c.carry.coins[2]}], n: 5, t: lf / 30}]; ` : () => '';   // carried prop follows its owner every frame
    if (c.route) {
      sw += `      { const r = route(${JSON.stringify(c.route)}, ${pace}, lf, ${c.start ?? 0}); ${cy('r.p')}P.push({who: '${id2}', p: r.p, act: r.moving ? 'walk' : '${after[0]}', pace: ${pace}, expr: r.moving ? '${exprMove}' : '${after[1]}', gaze: ${gaze}}); }\n`;
    } else {
      const acts = (c.acts || [[0, 'idle', c.expr ?? 'neutral']]).map(([t, ac, ex]) => `[${when(n, t)}, '${ac}', '${ex}']`).join(', ');
      sw += `      ${cy(`[${c.at[0]}, 0, ${c.at[1]}]`)}P.push({who: '${id2}', p: [${c.at[0]}, 0, ${c.at[1]}], ...seq(lf, [${acts}]), gaze: ${gaze}});\n`;
    }
  }
  for (const k of b.cars || []) sw += k.drive ? `      K.push({p: [${k.drive.from[0]} + (${k.drive.to[0]} - ${k.drive.from[0]}) * s.t, 0, ${k.drive.from[1]}], ry: ${k.ry ?? 1.5708}, col: '${k.col ?? '#a8443a'}'});\n` : `      K.push(${JSON.stringify(k)});\n`;   // drive: a car crossing the street in the background (parallax)
  for (const m of b.meters || []) { const { coinCycle, ...mm } = m; sw += coinCycle ? `      Mt.push({...${JSON.stringify(mm)}, coin: (lf / 30 * ${coinCycle}) % 1});\n` : `      Mt.push(${JSON.stringify(mm)});\n`; }   // coinCycle: a coin drops into the slot every 1/coinCycle seconds
  if (b.things) sw += `      Object.assign(T, ${JSON.stringify(b.things)});\n`;
  sw += `      break; }\n`;
}
const stage = `// GENERATED by tools/kit_scaffold.mjs from beats.json (${id}). Edit the beat sheet, not this file.
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
// constant-speed routes: a walker covers 0.62 x pace metres per second (leg swing 0.44 rad on 0.36 m legs), so the feet never slide
const STEP = 0.62;
type Pt = [number, number];
function route(pts: Pt[], pace: number, lf: number, start = 0): {p: V3; moving: boolean} {
  let d = Math.max(0, lf - start) / 30 * STEP * pace;
  for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L) { const u = d / L; return {p: [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, 0, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u], moving: true}; } d -= L; }
  const e = pts[pts.length - 1]; return {p: [e[0], 0, e[1]], moving: false};
}
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [], T: Things = {};
  switch (s.name) {
${sw}  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: T, clock: ${sheet.clock ?? 5.8}, nStoryCars: K.length};
}
`;
fs.writeFileSync(path.join(V, 'stage.ts'), stage);
// 1b. KEY DURATIONS from the real word times: a move needs time to arrive and hold (a 0.8 s key never settled: the sign CU was a blur of the car next to it)
{ const t = fs.readFileSync(path.join(V, 'timeline.ts'), 'utf8'), WORDS = JSON.parse(t.match(/export const WORDS: [^=]*= (\[.*\]);/)[1]), SR = JSON.parse(t.match(/export const SHOT_REAL: [^=]*= (\{.*\});/)[1]), nm = (x) => x.toLowerCase().replace(/[^a-z0-9']/g, ''), order = Object.keys(SR), end = (n) => { const i = order.indexOf(n); return i + 1 < order.length ? SR[order[i + 1]] : WORDS[WORDS.length - 1][2]; }, short = [];
  for (const n of names) { const ks = sheet.beats[n].camera || [], ts = ks.map((c) => { if (c.at === 'start' || c.at == null) return SR[n]; const w = WORDS.find((q) => q[1] >= SR[n] - 0.01 && nm(q[0]) === nm(c.at)); return w ? w[1] : null; });
    ts.forEach((a, i) => { const b = i + 1 < ts.length ? ts[i + 1] : end(n); if (a != null && b != null && b - a < 1.0) short.push(`beat ${n} key ${i + 1} (${ks[i].sub}) holds ${(b - a).toFixed(2)} s < 1.0 s: move the key earlier, drop it, or merge`); }); }
  for (const m of short) console.log('LINT FAIL', m); if (short.length) process.exit(1); }
// 3. takes.ts
let tk = '';
for (const n of names) {
  const b = sheet.beats[n], keys = (b.camera || []).map((c, i) => {
    const sub = Array.isArray(c.sub) ? (c.sub.length === 1 ? `'${c.sub[0]}'` : JSON.stringify(c.sub)) : `'${c.sub}'`, at = c.at === 'start' || c.at == null ? `R.${n}` : `T('${n}', '${c.at}')`;
    const kd = Math.max(1.2, (BEATSECS[n] || 3) / Math.max(1, (b.camera || []).length)), auto = +Math.min(1.22, Math.max(1.05, 1 + 0.045 * kd)).toFixed(3);   // reference creep: 0.15 %/frame at least, so a 2 s hold needs about 1.09
    const o = { ...(c.opts || {}) }; o.push = Math.max(o.push ?? 0, auto); if (o.arc === undefined && !o.move) { const kd2 = Math.max(1.5, kd); o.arc = +((c.az ?? 15) >= 90 ? 1 : -1) * Math.min(14, 4 + 3 * kd2) * ((i + n.length) % 2 ? 1 : -1); }   // translation, not only zoom: the references orbit/drift the camera (push alone reads as a still) const cutKey = o.cut; delete o.cut; if (i && !o.move && !cutKey) { o.move = 'dolly'; o.dur = o.dur ?? 0.8; o.lead = o.lead ?? 0.3; }
    return `    K(${at}, ${sub}, '${c.size}', ${c.az ?? 15}, ${c.el ?? 6}, ${c.fov ?? 40}, ${JSON.stringify(o).replace(/"([a-z0-9]+)":/gi, '$1:').replace(/"/g, "'")})`;
  });
  tk += `  {name: '${n}', why: ${JSON.stringify(b.why || n)}, keys: [\n${keys.join(',\n')}]},\n`;
}
const props = Object.entries(sheet.props || {}).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ');
const kicks = (sheet.kicks || []).map((k) => `{t: T('${k.beat}', '${k.word}'), a: ${k.a ?? 1}, z: ${k.z ?? 0.03}}`).join(', ');
fs.writeFileSync(path.join(V, 'takes.ts'), `// GENERATED by tools/kit_scaffold.mjs (${id})
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {${props}};
export const TAKES: Take[] = [
${tk}];
export const KICKS: Kick[] = [${kicks}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
`);
// 4. solids (street + the grocery set, so people and cameras cannot pass through the shop door leaves, counter, boards) and look
const gp = fs.readFileSync(path.join(TK, 'examples-kit/lastloaf/solids.ts'), 'utf8'); fs.writeFileSync(path.join(V, 'solids.ts'), gp);
const lk = fs.readFileSync(path.join(V, 'look.ts'), 'utf8').replace(/export const TOD: \[number, Tod\]\[\] = \[\[0, '[a-z]+'\]\];/, `export const TOD: [number, Tod][] = [[0, '${sheet.tod || 'golden'}']];`); fs.writeFileSync(path.join(V, 'look.ts'), lk);
// 5. set.tsx: voice + cars + meters
let st = fs.readFileSync(path.join(V, 'set.tsx'), 'utf8').replace(/voice: null/, `voice: '${id}/voice.wav'`).replace("({d, f, st, tod}) =>", "({d, f, st, tod, cam}) =>").replace("import {Car} from '../../engine/kits/downtown/street';", "import {Car, ThingsView} from '../../engine/kits/downtown/street';");
if (!/Meter/.test(st)) st = st.replace("import {Car, ThingsView} from '../../engine/kits/downtown/street';", "import {Car, Meter, ThingsView} from '../../engine/kits/downtown/street';").replace('{st.cars.map((c, i) => <Car key={i} c={c} />)}', '{st.cars.map((c, i) => <Car key={i} c={c} />)}\n  {st.meters.map((m, i) => <Meter key={i} c={m} />)}\n  <ThingsView t={{...st.things, coins: undefined}} f={f} cam={cam} />');
// own 3D props: sheet.pad = [{beat, p, ry, s, from, to}] a sketch pad whose drawing is DRAWN by a moving pen (progress from..to over the beat); sheet.atmos = {dust, shafts} depth cues of the references (floating particles, light beams)
if ((sheet.pad || sheet.atmos) && !/PadProp|Atmos/.test(st)) {
  st = st.replace("import type {Stage} from './stage';", "import type {Stage} from './stage';\nimport {shotAt} from './stage';\nimport {oldF} from '../../engine/camera/camera';");
  st += `
const PADS: any[] = ${JSON.stringify(sheet.pad || [])};
const KIND = '${sheet.padKind || 'car'}', TITLE = ${JSON.stringify(sheet.padTitle || 'ROSA CAR')};
const STROKES: [number, number][][] = KIND === 'ticket' ? [0, 1, 2, 3, 4, 5].map((i) => Array.from({length: 22}, (_, j) => [70 + j * 17, 200 + i * 52 + Math.sin(j * 1.3 + i) * 7] as [number, number])) : (() => { const L = (a: [number, number], b: [number, number], n = 10) => Array.from({length: n + 1}, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n] as [number, number]);
  const arc = (cx: number, cy: number, r: number, n = 18) => Array.from({length: n + 1}, (_, i) => [cx + Math.cos(i / n * 6.3) * r, cy + Math.sin(i / n * 6.3) * r] as [number, number]);
  return [[...L([60, 380], [60, 330]), ...L([60, 330], [150, 270]), ...L([150, 270], [300, 270]), ...L([300, 270], [395, 330]), ...L([395, 330], [455, 340]), ...L([455, 340], [455, 380]), ...L([455, 380], [60, 380], 20)], [...L([170, 280], [150, 330]), ...L([150, 330], [380, 330], 14), ...L([380, 330], [330, 282]), ...L([330, 282], [170, 280], 12)], arc(145, 388, 38), arc(145, 388, 12, 10), arc(385, 388, 38), arc(385, 388, 12, 10), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => L([80 + i * 40, 470], [100 + i * 40, 500], 3))]; })();
const NSEG = STROKES.reduce((a, q) => a + q.length, 0);
const padCache = new Map<number, {tx: THREE.CanvasTexture; tip: [number, number]}>();
const padAt = (p01: number) => { const k = Math.round(Math.min(1, Math.max(0, p01)) * 24); const hit = padCache.get(k); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d')!;
  g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, 512, 640); g.strokeStyle = '#241726'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  g.font = '900 34px Impact, sans-serif'; g.fillStyle = '#241726'; g.textAlign = 'center'; g.fillText(TITLE, 256, 90); g.fillRect(70, 105, 372, 5);
  let left = Math.round(NSEG * k / 24), tip: [number, number] = [60, 380];
  for (const q of STROKES) { if (left <= 0) break; const n = Math.min(left, q.length); g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < n; i++) g.lineTo(q[i][0], q[i][1]); g.stroke(); tip = q[n - 1]; left -= n; }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const r = {tx, tip}; padCache.set(k, r); return r; };
export const PadProp: React.FC<{f: number}> = ({f}) => {
  const sh = shotAt(oldF(f / 30)), pd = PADS.find((q) => q.beat === sh.name); if (!pd) return null;
  const u = Math.min(1, sh.lf / Math.max(1, sh.len)), pr = (pd.from ?? 1) + ((pd.to ?? pd.from ?? 1) - (pd.from ?? 1)) * u, {tx, tip} = padAt(pr), sc = pd.s ?? 1, writing = pr < 0.999;
  const px = (tip[0] / 512 - 0.5) * 0.3 * sc, py = (0.5 - tip[1] / 640) * 0.375 * sc;
  return (<group position={pd.p} rotation={[0, pd.ry ?? 0, 0]}>
    <mesh scale={[0.3 * sc, 0.375 * sc, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={tx} side={THREE.DoubleSide} /></mesh>
    {writing && <group position={[px, py, 0.012 * sc]} rotation={[0, 0, -0.75]}><mesh position={[0, 0.07 * sc, 0]}><cylinderGeometry args={[0.011 * sc, 0.011 * sc, 0.14 * sc, 10]} /><meshBasicMaterial color="#c23a2b" /></mesh><mesh position={[0, 0.005 * sc, 0]}><coneGeometry args={[0.011 * sc, 0.03 * sc, 10]} /><meshBasicMaterial color="#241726" /></mesh></group>}
  </group>); };
export const CoinsProp: React.FC<{st: Stage}> = ({st}) => { const cs = (st.things as any).coins; if (!cs) return null;
  return (<>{cs.map((c: any, i: number) => Array.from({length: c.n}, (_, j) => <mesh key={i + '_' + j} position={[c.p[0] + (j % 3 - 1) * 0.07, c.p[1] + Math.floor(j / 3) * 0.05, c.p[2] + Math.sin(c.t * 5 + j) * 0.008]} rotation={[1.2, 0, j]}><cylinderGeometry args={[0.055, 0.055, 0.012, 14]} /><meshToonMaterial color="#f2c23a" /></mesh>))}</>); };
const AT: any = ${JSON.stringify(sheet.atmos || null)};
const dustGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; g = new THREE.BufferGeometry(); const n = 220, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = Math.sin(i * 12.9898) * 43758.5453; a[i * 3] = (s - Math.floor(s)) ; a[i * 3 + 1] = (Math.sin(i * 78.233) * 43758.5453) % 1; a[i * 3 + 2] = (Math.sin(i * 39.346) * 43758.5453) % 1; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g; }; })();
const shaftTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,235,190,0)'); gr.addColorStop(0.5, 'rgba(255,235,190,1)'); gr.addColorStop(1, 'rgba(255,235,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = v; g.fillRect(0, 0, 64, 256); t = new THREE.CanvasTexture(c); return t; }; })();
export const Atmos: React.FC<{f: number}> = ({f}) => {
  if (!AT) return null; const geo = React.useMemo(() => dustGeo(), []), tx = React.useMemo(() => shaftTex(), []); const dot = React.useMemo(() => { const k = document.createElement('canvas'); k.width = k.height = 32; const q = k.getContext('2d')!; const r = q.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(k); }, []); const c = AT.c ?? [5, 1.8, 7], r = AT.r ?? [9, 4, 9];
  const pos = geo.getAttribute('position') as THREE.BufferAttribute, base = React.useMemo(() => Float32Array.from(pos.array as Float32Array), []);
  for (let i = 0; i < pos.count; i++) { const bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2]; const fx = ((bx % 1) + 1) % 1, fy = ((by % 1) + 1) % 1, fz = ((bz % 1) + 1) % 1; pos.setXYZ(i, c[0] + (fx - 0.5) * r[0] + Math.sin(f * 0.013 + i) * 0.25, c[1] + (((fy - f * 0.0018 * (1 + (i % 3) * 0.4)) % 1 + 1) % 1 - 0.5) * r[1], c[2] + (fz - 0.5) * r[2] + Math.cos(f * 0.011 + i * 2) * 0.25); }
  pos.needsUpdate = true;
  return (<>
    {AT.dust !== false && <points geometry={geo} frustumCulled={false}><pointsMaterial color="#fff0d0" map={dot} alphaMap={dot} size={0.07} sizeAttenuation transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></points>}
    {(AT.shafts ?? []).map((q: any, i: number) => <mesh key={i} position={q.p} rotation={[0, 0, q.rz ?? -0.5]} scale={[q.w ?? 1.4, q.h ?? 9, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={tx} transparent opacity={(q.o ?? 0.16) * (0.85 + 0.15 * Math.sin(f * 0.02 + i))} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>)}
  </>); };
`;
  st = st.replace('{st.meters.map((m, i) => <Meter key={i} c={m} />)}', '{st.meters.map((m, i) => <Meter key={i} c={m} />)}\n  <PadProp f={f} />\n  <CoinsProp st={st} />\n  <Atmos f={f} />');
}
fs.writeFileSync(path.join(V, 'set.tsx'), st);
// 6. checks (the kit's gates + our slide and walk-view checks)
fs.mkdirSync(path.join(kit, 'src/engine/check'), { recursive: true }); for (const f of ['check_slide.ts', 'check_walkview.ts', 'check_camz.ts']) fs.copyFileSync(path.join(TK, 'examples-kit/_engine_checks', f), path.join(kit, 'src/engine/check', f));
console.log(`wrote ${V}: timeline.ts stage.ts takes.ts solids.ts look.ts set.tsx (${names.length} beats)`);
if (a.includes('--no-check')) process.exit(0);
const run = (f) => new Promise((res) => { const p = spawnSync('npx', ['tsx', '--tsconfig', `src/videos/${id}/tsconfig.json`, `src/engine/check/${f}`], { cwd: kit, env: { ...process.env, VIDEO: id }, encoding: 'utf8', timeout: 290000 }); res((p.stdout + p.stderr).trim().split('\n').filter((l) => /FAIL|PASS|WALKVIEW|SLIDE|CAMZ|WAIVED|warn/.test(l)).slice(-12).join('\n')); });
const out = await Promise.all(['gates.ts', 'check_slide.ts', 'check_walkview.ts', 'check_camz.ts'].map(run));
console.log(out.join('\n')); process.exit(/FAIL/.test(out.join('\n')) ? 1 : 0);
