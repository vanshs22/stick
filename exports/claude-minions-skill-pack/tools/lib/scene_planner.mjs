// Scene planner for style 2 (2D character in a real 3D world): turns script lines into a full shot plan.
// Rules come from foundation/playbooks (camera: measured-move-mix, move-envelope-on-the-word, one-take-travels-between-subjects, dissolve-at-place-or-time-change;
// acting; hook-cta) and skills/reel-director/SCENE-PLANNING.md. Pure functions: same script in, same plan out.
import { compileStage, checkChoreo } from './choreo.mjs';
import { simShot } from './world_sim.mjs';
import { solvePose } from '../../remotion-template/src/three/cinema.js';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const LOCATIONS = {
  city: { world: 'city-street', test: /\b(street|city|town|traffic|bus|buses|car|cars|truck|store|shop|office|building|crowd|sidewalk|bench|market|cafe|corner|highway|stop)\b/i, stage: [-5.4, 1.0], subjects: { wide: 'street', far: 'skyline' } },
  country: { world: 'country-field', test: /\b(farm|farmer|field|fence|wind|tree|road|barn|gate|hat|grass|wheat|meadow|village|hill|rural|empty)\b/i, stage: [0, 0.6], subjects: { wide: 'field', far: 'horizon' } },
};
const OBJECTS = [  // a noun in the line becomes a hero object (insert shot) when the world can show it
  { re: /\bsign\b/i, kind: 'roadsign', city: [-7.2, -3], country: [2.6, -1.8], opts: { text: 'DETOUR', w: 1.6, h: 0.9 } },
  { re: /\bfence\b/i, ins: 'wide', kind: 'plankfence', country: [0, -1.8], opts: { len: 5.5, h: 1.2 } },
  { re: /\bhat\b/i, kind: 'hat3d', country: [0, -1.5], city: [-5.2, -1.5], opts: {} },
  { re: /\b(car|truck|bus|buses)\b/i, ins: 'wide', kind: 'car', city: [3.4, -4], country: [4.5, -3], opts: { carKind: 'pickup', color: '#C0392B' } },
  { re: /\bbench\b/i, kind: 'bench', city: [-7.4, -2], country: [3, -2], opts: { rotY: 1.57 } },
  { re: /\bgate\b/i, ins: 'wide', kind: 'plankfence', country: [0, -2.2], opts: { len: 3.2, h: 1.1 } },
];
const FILL = {   // set dressing that gives foreground / midground / background layers around the stage (the world adds buildings, trees, parked cars)
  city: [{ kind: 'bin', at: [-6.9, 4.2] }, { kind: 'hydrant', at: [-6.6, -5.5] }, { kind: 'bench', at: [-7.5, -9], opts: { rotY: 1.57 } }, { kind: 'car', at: [3.4, -18], opts: { carKind: 'hatch', color: '#2E6FB5', rotY: 3.14159 } }],
  country: [{ kind: 'stump', at: [-2.8, 2.6] }, { kind: 'roadsign', at: [3.4, -6], opts: { text: 'FARM', w: 1.2, h: 0.7 } }, { kind: 'plankfence', at: [-9, -6], opts: { len: 7, h: 1 } }],
};
const MOOD = { shock: 'shock', calm: 'neutral', sarcastic: 'smug', whisper: 'neutral', curious: 'neutral', fear: 'scared', anger: 'angry', joy: 'happy', surprise: 'shock', sad: 'sad', proud: 'smug', neutral: 'neutral', smug: 'smug', determined: 'determined', worry: 'scared', excited: 'happy' };
const POSE_BY_FN = { hook: 'point', establish: 'idle', explain: 'hip', 'list-item': 'point', reveal: 'shock', reaction: 'shrug', emotion: 'slump', payoff: 'cheer', cta: 'point', contrast: 'shrug', question: 'think', warning: 'hold', 'payoff-line': 'cheer' };
const wordsOf = (t) => String(t).replace(/[^\w' -]/g, ' ').split(/\s+/).filter(Boolean);
/** estimated spoken length, the same model as tools/audio/estimate.py (2.8 words/s, pauses at commas and full stops, 0.32 s gap) so actions land on the same clock as the timeline; real durations (data/lines.json) replace it via opts.durations */
const durOf = (t, l, d) => { if (l?._dur) return l._dur; if (d && d[l?.id]) return d[l.id]; const w = wordsOf(t).length, pa = (String(t).match(/[,;:]/g) || []).length * 0.18 + (String(t).replace(/[.!?]\s*$/, '').match(/[.!?]\s/g) || []).length * 0.35; return Math.max(1.6, w / (2.8 * (l?.delivery?.speed || 1)) + pa + (l?.delivery?.pause_after ?? 0.32) + (l?.delivery?.pause_before ?? 0)); };
/** fraction through the line where the key word lands (an emphasised word, else the last noun-like word, else 0.6) */
function keyFrac(line) {
  const w = wordsOf(line.text), emph = (line.emphasis || []).map((x) => String(x).toLowerCase());
  let i = w.findIndex((x) => emph.includes(x.toLowerCase())); if (i < 0) { for (let k = w.length - 1; k >= 0; k--) if (w[k].length > 4) { i = k; break; } } if (i < 0) i = Math.floor(w.length * 0.6);
  return Math.max(0.25, Math.min(0.8, (i + 0.5) / w.length));
}
export function detectPlace(text, prev) { const c = LOCATIONS.city.test.test(text), f = LOCATIONS.country.test.test(text); if (c && !f) return 'city'; if (f && !c) return 'country'; if (c && f) return prev || 'city'; return prev || 'city'; }
export function timeOf(text, i, n) { if (/\b(night|dark|midnight|evening)\b/i.test(text)) return 'night'; if (/\b(sunset|dusk)\b/i.test(text)) return 'dusk'; if (/\b(morning|dawn|early)\b/i.test(text)) return 'day'; return i >= n - 2 ? 'golden' : i === 0 ? 'day' : 'day'; }
const FN = (text, i, n, beat) => (i === 0 || beat === 'hook' ? 'hook' : i === n - 1 || beat === 'cta' ? 'cta' : /\?\s*$/.test(text) ? 'question' : /\b(suddenly|turns out|then|until|but|looked)\b/i.test(text) ? 'reveal' : /\b(each|every|first|second|third|again)\b/i.test(text) ? 'list-item' : beat === 'proof' || i === n - 2 ? 'payoff' : 'explain');
const PURPOSE = { hook: 'hook', question: 'explain', reveal: 'reveal', 'list-item': 'explain', payoff: 'payoff', explain: 'explain', cta: 'cta' };

/** One camera intent per shot (measured grammar: one dominant, monotonic move, subject-led, the camera side fixed per framing class so it never orbits).
 *  intent: hold | push | pull | follow; camera: { intent, subject, framing | from, to, at (fraction where the move lands), inside }.
 *  Walking subjects are followed automatically (poses are solved against the live subject position); lead room is added on the side the subject walks toward. */
const STEP = ['extreme-wide', 'wide', 'medium-wide', 'medium', 'medium-close-up', 'close-up'], WIDE = new Set(['extreme-wide', 'wide', 'medium-wide', 'establishing']);
const azFor = (fr, inside) => (inside ? 75 : WIDE.has(fr) ? 80 : 38);   // across the street for wides, along the sidewalk for closes; interior looks out toward the door
export function camFromIntent(c, cast, key, props3d = []) {
  const subj = c.subject, fr0 = c.from_ || c.from || c.framing, fr1 = c.to || (c.intent === 'push' ? STEP[Math.min(STEP.length - 1, STEP.indexOf(fr0) + 1)] : c.intent === 'pull' ? STEP[Math.max(0, STEP.indexOf(fr0) - 1)] : fr0), at = c.at ?? Math.max(0.35, Math.min(0.8, key)), dq = props3d.find((q) => q.id === subj && q.kind === 'shopdoor'), adj = dq ? ((dq.face ?? 1) > 0 ? 90 : -90) : 0, az0 = (c.az ?? azFor(fr0, c.inside)) - adj, az1 = (c.az ?? azFor(fr1, c.inside)) - adj;   /* a door's subject frame is turned 90 degrees: aim from the street side */
  const a = cast.find((x) => x.id === subj), path = a?.path, dz = path && path.length > 1 ? path[path.length - 1][2] - path[0][2] : 0, dx = path && path.length > 1 ? path[path.length - 1][1] - path[0][1] : 0, A = (az0 * Math.PI) / 180, right = [Math.cos(A), -Math.sin(A)], lead = path ? (dx * right[0] + dz * right[1] > 0 ? -0.14 : 0.14) : 0;   // he walks toward screen-right: put him on the left
  const TELE = { wide: 30, 'medium-wide': 22, medium: 16, 'medium-close-up': 14 }, mk = (t, fr, az, ds) => ({ t, framing: fr, angle: c.angle || 'eye-level', subject: subj, az, ...(az + adj >= 70 && !c.inside && TELE[fr] ? { fov: TELE[fr] } : {}),   /* from across the street use a longer lens (cinema habit): a medium stays a medium at 13 m */ ...(ds || fr === 'medium-wide' ? { distScale: (ds || 1) * (fr === 'medium-wide' ? 1.06 : 1) } : {}),   /* a walking subject in a medium-wide needs room above the head */ ...(lead ? { offset: [lead, 0] } : {}), ...(c.inside ? { distScale: (ds || 1) * (c.ds ?? 0.8) } : fr === 'close-up' ? { distScale: (ds || 1) * 1.65 } : fr === 'medium-close-up' ? { distScale: (ds || 1) * 1.3 } : {}) });
  const keys = c.intent === 'hold' || c.intent === 'follow' || fr0 === fr1 ? [mk(0, fr0, az0), mk(1, fr0, az0, 0.98)] : [mk(0, fr0, az0), mk(at, fr1, az0 === az1 ? az0 : az0 + Math.sign(az1 - az0) * Math.min(12, Math.abs(az1 - az0)), 1), mk(1, fr1, az0 === az1 ? az0 : az0 + Math.sign(az1 - az0) * Math.min(12, Math.abs(az1 - az0)), 0.97)];
  return keys;
}
const shots_wo = () => ({});
/** the lens must not sit in live traffic or inside a building: shrink the distance (or raise the camera) until it stands on a sidewalk */
function fitCityCamera(keys, cast, props3d) {
  const subj = {}; for (const c of cast) subj[c.id] = { pos: [c.at[0], 0.16, c.at[1]], height: c.height || 2.0, rotY: 0 }; for (const q of props3d) subj[q.id] = { pos: [q.at?.[0] ?? 0, 0, q.at?.[1] ?? 0], height: q.kind === 'shopdoor' ? 2.15 : 0.8, rotY: q.kind === 'shopdoor' ? (q.face >= 0 ? Math.PI / 2 : -Math.PI / 2) : 0 };
  subj.street = { pos: [0, 0, -10], height: 2, rotY: 0 }; subj.skyline = { pos: [0, 12, -60], height: 30, rotY: 0 };
  const ok = (pos) => pos[1] > 5 || (Math.abs(pos[0]) > 4.75 && Math.abs(pos[0]) < 7.4);
  const subjEnd = Object.fromEntries(Object.entries(subj).map(([id, v]) => { const c = cast.find((x) => x.id === id), e = c?.path?.length ? c.path[c.path.length - 1] : null; return [id, e ? { ...v, pos: [e[1], v.pos[1], e[2]] } : v]; })), both = (k, s) => { try { const a = solvePose({ framing: k.framing, angle: k.angle, subject: k.subject, az: k.az, roll: k.roll, distScale: s, offset: k.offset, fov: k.fov }, subj), b = solvePose({ framing: k.framing, angle: k.angle, subject: k.subject, az: k.az, roll: k.roll, distScale: s, offset: k.offset, fov: k.fov }, subjEnd); return [a, b]; } catch { return null; } };
  for (const k of keys) { if (!subj[k.subject]) continue; const s0 = k.distScale ?? 1; let done = false;
    if ((k.az ?? 0) + (subj[k.subject]?.rotY ? Math.round((subj[k.subject].rotY * 180) / Math.PI) : 0) >= 70) { for (let s = 0.4; s <= 6 && !done; s *= 1.04) { const pr = both(k, s); if (!pr) break; if (pr.every((q) => q.pos[0] > 5.0 && q.pos[0] < 7.0 && ok(q.pos))) { k.distScale = +s.toFixed(2); done = true; } } if (done) continue; }   // across-street camera: stand on the far sidewalk
    for (let s = s0, i = 0; i < 14 && !done; i++, s *= 0.9) for (const az of [k.az || 0, (k.az || 0) * 0.6, (k.az || 0) * 0.3, 0, 12, 22, 35]) { const pr = both({ ...k, az }, s); if (!pr) { done = true; break; } if (pr.every((q) => ok(q.pos))) { k.az = +az.toFixed(1); k.distScale = +s.toFixed(2); done = true; break; } }   // keep the lens distance, give up azimuth first
    if (!done) { k.angle = 'high-angle'; } }
}
/** sound events that follow the choreography: a rattle is a knock (thud), an opening door is a whoosh, a shock is a pop; each says what happens on screen */
function sfxOf(st, dur) { const out = []; for (const a of st.actions || []) { const off = +((a.at ?? 0) * dur).toFixed(2); if (a.do === 'rattle') out.push({ type: 'thud', at: 'start', offset: off, gain: 0.5, why: 'the stuck door rattles under his push' }); else if (a.do === 'open') out.push({ type: 'whoosh', at: 'start', offset: off, gain: 0.45, why: 'the door swings open toward the street' }); else if (a.do === 'mood' && a.mood === 'shock') out.push({ type: 'pop', at: 'start', offset: off, gain: 0.45, why: 'the character is shocked: a pop under the bang mark' }); } return out; }
/** plan the shots: returns { shots, ledger } */
/** TAKES (measured grammar, docs/styles/learn): the references hold one camera for about 4 s and travel between subjects INSIDE the take (push on the speaker, pull back and arc to the next), one hard cut per film at most. A script marks consecutive lines of one place with the same `take` id; they become ONE shot: one continuous staging (actions retimed onto the take clock, the cast stays), and the camera keys of every part joined into one glide that lands on each part's key word. */
export function mergeTakes(lines, durations) {
  const out = []; let i = 0;
  while (i < lines.length) {
    const t = lines[i].take; let j = i + 1; if (t) while (j < lines.length && lines[j].take === t) j++;
    out.push(j - i < 2 ? lines[i] : mergeGroup(lines.slice(i, j), durations)); i = j;
  }
  return out;
}
const shiftKeys = (arr, o) => arr.map(([t, v], i) => [i === 0 ? 0 : +(o + t).toFixed(3), v]);
function mergeGroup(parts, durations) {
  const d = parts.map((p) => durOf(p.text, p, durations)), total = d.reduce((a, b) => a + b, 0), off = d.map((_, k) => d.slice(0, k).reduce((a, b) => a + b, 0)), st0 = parts[0].stage || {};
  const cast = [], props = [], actions = [], cams = [];
  parts.forEach((p, k) => {
    const st = p.stage || {};
    for (const c of st.cast || []) {
      const ex = cast.find((x) => x.id === c.id);
      if (!ex) { const n = JSON.parse(JSON.stringify(c)); if (k) for (const key of ['pose', 'mood', 'lookAt']) if (Array.isArray(n[key])) n[key] = shiftKeys(n[key], off[k]); cast.push(n); }
      else for (const key of ['pose', 'mood', 'lookAt']) if (Array.isArray(c[key])) ex[key] = [...(Array.isArray(ex[key]) ? ex[key] : [[0, ex[key] || 'idle']]), ...c[key].map(([t, v]) => [+(off[k] + t).toFixed(3), v])];
    }
    for (const q of st.props3d || []) if (!props.some((x) => x.id === q.id)) props.push(JSON.parse(JSON.stringify(q)));
    for (const a of st.actions || []) actions.push({ ...a, at: +((off[k] + (a.at ?? 0) * d[k]) / total).toFixed(4) });
    cams.push({ cam: st.camera, part: p });
  });
  return { id: parts[0].id, _ids: parts.map((p) => p.id), text: parts.map((p) => p.text).join(' '), beat: parts[0].beat, emotion: parts[0].emotion, emphasis: parts.flatMap((p) => p.emphasis || []), _dur: total,
    stage: { place: st0.place, time: st0.time, worldOpts: st0.worldOpts, interior: st0.interior, cast, props3d: props, actions, _takeCams: cams, _off: off, _d: d, _total: total, camera: { why: cams.map((c) => c.cam?.why).filter(Boolean).join(' Then ') } } };
}
/** the keys of every part on the take clock; between two parts the earlier part's closing key is dropped, so the camera travels from its last framing to the next part's opening framing (landing 20 percent into that part's line) */
function takeKeys(st, cast, props3d) {
  const keys = [];
  st._takeCams.forEach(({ cam, part }, k) => {
    const f = keyFrac(part), ks = cam?.intent ? camFromIntent(cam, cast, f, props3d) : (cam?.keys || [{ t: 0, framing: 'medium', subject: cast[0]?.id }, { t: 1, framing: 'medium', subject: cast[0]?.id }]).map((x) => ({ ...x })), w = st._d[k] / st._total, t0 = st._off[k] / st._total;
    const m = ks.map((x) => ({ ...x, t: +(t0 + x.t * w).toFixed(4) }));
    if (k > 0) { if (keys.length > 1) keys.pop(); m[0].t = +(t0 + 0.2 * w).toFixed(4); }
    keys.push(...m);
  });
  // one side of the street per take: an arc from the sidewalk to the far kerb would sweep the lens through the traffic lanes
  const adjOf = (k) => { const q = props3d.find((x) => x.id === k.subject && x.kind === 'shopdoor'); return q ? ((q.face ?? 1) > 0 ? 90 : -90) : 0; }, across = (k) => (k.az ?? 0) + adjOf(k) >= 70;
  if (!st.interior && keys.some(across) && keys.some((k) => !across(k))) for (const k of keys) if (across(k)) { k.az = 38 - adjOf(k); delete k.fov; }
  return keys;
}
export function planScenes(script, opts = {}) {
  const lines = mergeTakes(script.lines, opts.durations), n = lines.length, shots = [], ledger = []; let prevPlace = null, prevFrame = '', prevAngle = '', sign = 1;
  lines.forEach((l, i) => {
    const st = l.stage || {}, place = st.place || detectPlace(l.text, prevPlace), L = LOCATIONS[place], time = st.time || timeOf(l.text, i, n), fn = FN(l.text, i, n, l.beat), changed = prevPlace && place !== prevPlace;
    let purpose = PURPOSE[fn] || 'explain'; if (i === 1 && !changed && n >= 6) purpose = 'establish'; if (/^(fear|anger|sad|shock)$/.test(l.emotion || '') && purpose === 'explain') purpose = 'emotion';
    const obj = OBJECTS.find((o) => o.re.test(l.text) && o[place]); const dur = durOf(l.text, l, opts.durations), f = keyFrac(l), [ax, az] = L.stage;
    const hero = 'otto', needPartner = /\b(he|she|they|farmer|driver|man|woman|boss|friend|neighbou?r|officer|looked|said|asked|paid)\b/i.test(l.text) && i > 0, partner = i % 2 ? 'mabel' : 'rex', crowd = /\b(crowd|everyone|people|buses|traffic)\b/i.test(l.text);
    const cast = [{ id: hero, kind: 'sprite', char: hero, height: 2.0, at: [ax + (rnd(i) - 0.5) * 0.5, az + (place === 'city' ? rnd(i + 3) * 1.2 : 0)], pose: [[0, 'idle'], [+(f * dur).toFixed(2), POSE_BY_FN[fn] || 'idle']], mood: [[0, MOOD[l.emotion] || 'neutral']], speaks: false, ...(place === 'city' ? { gaze: [0.4, 0] } : {}) }];
    if (needPartner && !st.cast) cast.push({ id: partner, kind: 'sprite', char: partner, height: 2.0, at: place === 'city' ? [ax - 1.35, az - 0.9] : [ax + 1.9, az - 0.7], flip: place !== 'city', pose: [[0, 'idle'], [+(f * dur).toFixed(2), fn === 'reveal' ? 'point' : 'hip']], mood: [[0, MOOD[l.emotion] || 'neutral']], speaks: false });
    if (crowd && place === 'city' && !st.cast) cast.push({ id: 'gus', kind: 'sprite', char: 'gus', height: 2.0, at: [ax - 0.9, az - 3.3], flip: true, pose: [[0, 'idle']], mood: [[0, 'neutral']], speaks: false });
    const props3d = []; if (obj) props3d.push({ id: 'hero_' + obj.kind, kind: obj.kind, at: obj[place], ...obj.opts });
    for (const fl of FILL[place]) if (!props3d.some((p) => p.kind === fl.kind && Math.hypot(p.at[0] - fl.at[0], p.at[1] - fl.at[1]) < 3)) props3d.push({ id: `fill_${fl.kind}_${FILL[place].indexOf(fl)}`, kind: fl.kind, at: fl.at, ...(fl.opts || {}) });
    let notes = [];
    if (st.cast) for (const o of st.cast) { const c = cast.find((x) => x.id === o.id); if (c) Object.assign(c, o); else cast.push({ kind: 'sprite', height: 2.0, pose: [[0, 'idle']], mood: [[0, 'neutral']], speaks: false, char: o.id, ...o }); }
    if (st.props3d) { for (const sp of st.props3d) { const k = props3d.findIndex((x) => x.id === sp.id || (x.kind === sp.kind && x.kind !== 'car' && Math.hypot((x.at?.[0] ?? 0) - (sp.at?.[0] ?? 9), (x.at?.[1] ?? 0) - (sp.at?.[1] ?? 9)) < 2)); if (k >= 0) props3d.splice(k, 1); props3d.push({ ...sp }); } }
    if (st.actions) notes = compileStage(st, cast, props3d, dur);
    // camera: one take, keyed on the word; angle and framing never repeat the neighbour (ledger rule)
    const angles = ['eye-level', 'low-angle', 'high-angle'], pick = (a) => (a === prevAngle ? angles[(angles.indexOf(a) + 1) % 3] : a);
    let angle = pick(purpose === 'hook' || purpose === 'payoff' ? 'low-angle' : purpose === 'establish' ? 'high-angle' : purpose === 'emotion' ? 'eye-level' : angles[(i + 1) % 3]); sign = -sign; const az0 = 14 * sign;
    const subj = obj && purpose === 'explain' ? props3d[0]?.id || hero : hero, tgt = needPartner && purpose === 'reveal' ? partner : hero;
    let keys, why, framing;
    if (purpose === 'hook') { framing = 'medium'; keys = [{ t: 0, framing: 'medium', angle, subject: hero, az: az0 }, { t: Math.min(0.5, f), framing: 'close-up', angle, subject: hero, az: az0 * 0.4 }, { t: 1, framing: 'close-up', angle, subject: hero, az: -az0 * 0.3 }]; why = `Start close on the hero and push in on the key word so the claim lands on his face before the second sentence.`; }
    else if (purpose === 'establish') { framing = 'extreme-wide'; keys = [{ t: 0, framing: 'extreme-wide', angle: 'high-angle', subject: hero, az: -az0 }, { t: Math.max(0.55, f), framing: 'wide', angle: 'eye-level', subject: hero, az: az0 }, { t: 1, framing: 'medium-wide', angle: 'eye-level', subject: hero, az: az0 * 1.4 }]; why = `Show the whole place first, then travel down to the hero so the viewer knows where the story happens before it starts.`; }
    else if (purpose === 'reveal') { framing = 'medium'; keys = [{ t: 0, framing: 'medium', angle, subject: hero, az: az0 }, { t: Math.max(0.3, f - 0.1), framing: 'medium-close-up', angle, subject: hero, az: az0 }, { t: Math.min(1, f + 0.2), framing: 'wide', angle: 'eye-level', subject: needPartner ? partner : hero, az: -az0 * 1.6 }]; why = `Hold on the hero, then pull back and arc to the reveal on the spoken word so the new thing arrives as a camera move, not a cut.`; }
    else if (purpose === 'emotion') { framing = 'medium-close-up'; keys = [{ t: 0, framing: 'medium-close-up', angle: 'eye-level', subject: hero, az: az0, roll: 2 * sign }, { t: 1, framing: 'close-up', angle: 'eye-level', subject: hero, az: az0 * 0.3, roll: 3 * sign }]; why = `Stay on the face and creep in with a slight roll so the reaction is the whole picture.`; }
    else if (purpose === 'payoff') { framing = 'medium'; keys = [{ t: 0, framing: 'medium', angle, subject: hero, az: az0 }, { t: Math.max(0.5, f), framing: 'medium-wide', angle: 'eye-level', subject: tgt, az: -az0 }, { t: 1, framing: 'wide', angle: 'eye-level', subject: hero, az: -az0 * 1.5 }]; why = `Pull back to the wide on the last line so the result reads as a picture the viewer can see.`; }
    else if (purpose === 'cta') { framing = 'medium'; keys = [{ t: 0, framing: 'medium-close-up', angle: 'eye-level', subject: hero, az: az0 }, { t: 1, framing: 'close-up', angle: 'eye-level', subject: hero, az: az0 * 0.5 }]; why = `A calm push on the hero while the call to action is spoken so the last frame is on the character.`; }
    else { framing = obj ? (obj.ins === 'wide' ? 'medium-wide' : 'close-up') : 'medium'; keys = [{ t: 0, framing: obj ? 'wide' : 'medium', angle, subject: subj, az: obj ? az0 * 3 : az0 }, { t: Math.max(0.35, f), framing: obj ? (obj.ins === 'wide' ? 'medium-wide' : 'close-up') : 'medium-close-up', angle, subject: subj, az: obj ? az0 * 2.4 : az0 * 0.5 }, { t: 1, framing: obj ? (obj.ins === 'wide' ? 'medium-wide' : 'close-up') : 'medium-close-up', angle: pick(angles[(i + 2) % 3]), subject: subj, az: obj ? az0 * 1.8 : -az0 * 0.4 }]; why = obj ? `Push in on the object the line names so the viewer sees the thing the sentence is about.` : `Medium take that pushes in on the key word and drifts to a new side so it does not repeat the last shot.`; }
    for (const k of keys) { if (k.framing === 'close-up') k.distScale = 1.65; else if (k.framing === 'medium-close-up') k.distScale = 1.3; }   // 9:16 is narrow: a ball head is wider than the close-up table assumes
    if (keys[0].framing === prevFrame && keys[0].angle === prevAngle) { keys[0].angle = pick(angles[(angles.indexOf(keys[0].angle) + 1) % 3]); }
    if (st._takeCams) { keys = takeKeys(st, cast, props3d); framing = keys[0].framing; why = st.camera?.why || why; }
    else if (st.camera?.intent) { keys = camFromIntent(st.camera, cast, f, props3d); framing = keys[0].framing; why = st.camera.why || why; }
    else if (st.camera) { keys = st.camera.keys.map((k) => ({ ...k })); for (const k of keys) { if (k.framing === 'close-up') k.distScale = k.distScale ?? 1.65; else if (k.framing === 'medium-close-up') k.distScale = k.distScale ?? 1.3; } framing = keys[0].framing; why = st.camera.why || why; }
    if (place === 'city' && !st.interior) fitCityCamera(keys, cast, props3d);
    if (place === 'city' && !st.interior && keys.some((k) => (k.az ?? 0) + (props3d.find((q) => q.id === k.subject && q.kind === 'shopdoor') ? 90 : 0) >= 70)) { const zs = cast.flatMap((c) => [c.at[1], ...(c.path || []).map((q) => q[2])]).concat(props3d.filter((q) => q.kind === 'shopdoor').map((q) => q.at[1])); const wo = shots_wo(st, place, time, opts); wo.clearZ = [Math.min(...zs) - 14, Math.max(...zs) + 14]; wo.walkers = []; st.worldOpts = { ...(st.worldOpts || {}), ...wo }; }   // across-street lens: no car or walker may stand between the camera and the action
    const camera = { framing: keys[0].framing, angle: keys[0].angle, subject: keys[0].subject, focus: { target: tgt === partner && purpose === 'reveal' ? partner : hero, aperture: 0.0015 }, constraints: ['subject stays in the safe frame', 'camera never inside a prop or the ground'], movement: { type: 'take', duration: 'shot', why: why + ` (line ${l.id}, key word at ${(f * 100) | 0}% of the line)`, keys } };
    const trans = purpose === 'reveal' ? { type: 'whip', sound: 'whoosh', why: 'The new thing arrives on the whip so the reveal is a camera move, not a cut' } : { type: 'cut', sound: 'none' };
    const key = wordsOf(l.text)[Math.min(wordsOf(l.text).length - 1, Math.floor(f * wordsOf(l.text).length))];
    shots.push({ id: `S${String(i + 1).padStart(2, '0')}`, line_ids: l._ids || [l.id], visual_intent: `${purpose} in the ${place === 'city' ? 'city street' : 'country'}: ${why}`, shot_type: '3d-scene', component: 'Stage3D', approach: 'physical-3d', why_renderer: 'The world and the camera tell the story; the sprite actor stands inside it.',
      props: { world: LOCATIONS[place].world, worldOpts: { time, ink: opts.ink ?? 0.8, ...(place === 'city' ? { walkers: [1, 2] } : {}), ...(st.worldOpts || {}) }, cast, props3d, camera }, anchors: [{ name: 'a0', line: l.id, word: String(key).toLowerCase() }], overlays: [], sfx: sfxOf(st, dur), transition_out: trans });
    shots.at(-1).choreo = [...notes, ...checkChoreo(shots.at(-1), dur, { roadHalf: place === 'city' ? 4.5 : 0 }), ...simShot(shots.at(-1), dur)]; shots.at(-1)._dur = dur;
    ledger.push({ shot: shots.at(-1).id, place, inside: !!st.interior, time, purpose, framing: keys[0].framing, angle: keys[0].angle, endFraming: keys.at(-1).framing, endSubject: keys.at(-1).subject, endAngle: keys.at(-1).angle, subject: keys[0].subject, move: `take ${keys.map((k) => k.framing).join(' > ')}`, transition: trans.type, cast: cast.map((c) => c.id).join('+'), hero: obj?.kind || (keys.some((k) => k.subject === 'door') ? 'shopdoor' : '') });
    prevPlace = place; prevFrame = keys.at(-1).framing; prevAngle = keys.at(-1).angle;   // the cut joins the last picture of this take to the first of the next
  });
  ledger.forEach((r, i) => { const nx = ledger[i + 1]; if (nx && (nx.place !== r.place || nx.inside !== r.inside)) { shots[i].transition_out = { type: 'dissolve', sound: 'none', why: `Place (or inside/outside) changes from ${r.place} to ${nx.place} so the story hands over with a 3-6 frame dissolve` }; r.transition = 'dissolve'; } else if (shots[i].transition_out.type === 'dissolve') { shots[i].transition_out = { type: 'cut', sound: 'none' }; r.transition = 'cut'; } });   // a dissolve belongs to the shot BEFORE a place change
  const choreo = shots.flatMap((s) => s.choreo || []); shots.forEach((s) => { delete s.choreo; delete s._dur; });
  return { shots, ledger, choreo };
}
/** the ledger check: neighbours must differ in framing+angle, and a place change needs a dissolve (skills/reel-director/SCENE-PLANNING.md) */
export function checkLedger(ledger) {
  const out = []; ledger.forEach((r, i) => { const p = ledger[i - 1]; if (!p) return; if ((p.endFraming ?? p.framing) === r.framing && (p.endAngle ?? p.angle) === r.angle && (p.endSubject ?? p.subject) === r.subject) out.push(`${r.shot}: same framing and angle as ${p.shot}`); if (p.place !== r.place && p.transition !== 'dissolve') out.push(`${p.shot}: place changes but the transition is ${p.transition}`); });
  const hero = ledger.filter((r) => r.hero).length; if (ledger.length >= 6 && hero === 0) out.push('no hero object insert in a film of 6 or more shots'); return out;
}
