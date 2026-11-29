// The Last Loaf: who is where per frame. Street sidewalk z 7.3, shop door x 0 z 4.1 (propped open), counter (-2.4, 1.6) with the grocer behind it (z 0.7), clock on the left wall (-3.9, 2.35, 0.8).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
// constant-speed routes: a walker covers STEP*pace metres per second (leg swing 0.44 rad on 0.36 m legs = about 0.62 m per walk cycle), so the feet never slide
const STEP = 0.62;
type Pt = [number, number];
function route(pts: Pt[], pace: number, lf: number, start = 0): {p: V3; moving: boolean} {
  let d = Math.max(0, lf - start) / 30 * STEP * pace;
  for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L) { const u = d / L; return {p: [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, 0, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u], moving: true}; } d -= L; }
  const e = pts[pts.length - 1]; return {p: [e[0], 0, e[1]], moving: false};
}
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  const on = (keys: Key[]): V3 => { const [x, z] = pathAt(keys, lf); return [x, 0, z]; };
  K.push({p: [17, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-17, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  const grocer = (act: PersonP['act'], expr: PersonP['expr'], extra: Partial<PersonP> = {}) => P.push({who: 'goldman', p: [-2.4, 0, 0.75], act, expr, view: 'front', ...extra});
  switch (s.name) {
    case 'run': { // he runs in along the sidewalk and stops at the door
      const r = route([[-8.9, 6.5], [-0.2, 6.5]], 2.0, lf);
      P.push({who: 'youngman', p: r.p, act: r.moving ? 'walk' : 'tired', pace: 2.0, expr: r.moving ? 'worried' : 'tired'});
      grocer('idle', 'neutral'); break; }
    case 'pass':  // he pants at the door while a woman strolls past behind him, humming
      P.push({who: 'youngman', p: [-0.2, 0, 6.5], ...seq(lf, [[0, 'tired', 'tired'], [70, 'lookSide', 'worried']]), gaze: [1.0, 1.5, 5.6]});
      { const r = route([[2.0, 5.6], [-1.6, 5.6]], 1.6, lf); P.push({who: 'grandma', p: r.p, act: r.moving ? 'walk' : 'idle', pace: 1.6, expr: 'smug'}); }
      grocer('idle', 'neutral'); break;
    case 'door': { // he bursts in through the middle of the opening
      const r = route([[-0.2, 6.5], [0, 5.2], [0, 4.0]], 1.9, lf);
      P.push({who: 'youngman', p: r.p, act: r.moving ? 'walk' : 'tired', pace: 1.9, expr: 'shock'});
      grocer('idle', 'neutral'); break; }
    case 'clock': { // he walks to the counter while the grocer points at the clock
      const r = route([[0, 4.0], [0, 2.75], [-1.9, 2.6]], 2.4, lf);
      P.push({who: 'youngman', p: r.p, act: r.moving ? 'walk' : 'idle', pace: 2.4, expr: r.moving ? 'worried' : 'surprised', gaze: [-3.9, 2.35, 0.8]});
      grocer(lf > 8 ? 'point' : 'idle', lf > 8 ? 'smug' : 'neutral', {gaze: [-3.9, 2.35, 0.8], pointUp: true}); break; }
    case 'watch': // he looks at his wrist
      P.push({who: 'youngman', p: [-1.9, 0, 2.6], ...seq(lf, [[0, 'point', 'surprised'], [28, 'shrug', 'worried']]), gaze: 'cam'});
      grocer('idle', 'smug', {gaze: [-1.9, 1.6, 2.6]}); break;
    case 'cta':
      P.push({who: 'youngman', p: [-1.9, 0, 2.6], ...seq(lf, [[0, 'shrug', 'grin'], [30, 'cheer', 'proud']]), gaze: 'cam'});
      grocer('idle', 'happy', {gaze: [-1.9, 1.6, 2.6]}); break;
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 5 + 50 / 60 + f / 30 / 600, nStoryCars: K.length};
}
