// The Last Loaf: who is where per frame. Street sidewalk z 7.3, shop door x 0 z 4.1 (propped open), counter (-2.4, 1.6) with the grocer behind it (z 0.7), clock on the left wall (-3.9, 2.35, 0.8).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  const on = (keys: Key[]): V3 => { const [x, z] = pathAt(keys, lf); return [x, 0, z]; };
  K.push({p: [17, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-17, 0, 9.45], ry: Math.PI, col: '#a8443a'});
  const grocer = (act: PersonP['act'], expr: PersonP['expr'], extra: Partial<PersonP> = {}) => P.push({who: 'goldman', p: [-0.9, 0, 1.7], act, expr, view: 'front', ...extra});
  switch (s.name) {
    case 'run':   // he runs in along the sidewalk from the left and stops at the door
      P.push({who: 'youngman', p: on([[0, -16, 6.1], [s.len - 14, -1.0, 6.1]]), act: lf < s.len - 14 ? 'walk' : 'tired', pace: 2.3, expr: lf < s.len - 14 ? 'worried' : 'tired'});
      grocer('idle', 'neutral'); break;
    case 'pass':  // he pants at the door while a woman strolls past behind him, humming
      P.push({who: 'youngman', p: [-1.0, 0, 6.1], ...seq(lf, [[0, 'tired', 'tired'], [70, 'lookSide', 'worried']]), gaze: [4, 1.5, 5.4]});
      P.push({who: 'grandma', p: on([[0, 4.5, 5.4], [s.len, -5.5, 5.4]]), act: 'walk', pace: 1.1, expr: 'smug'});
      grocer('idle', 'neutral'); break;
    case 'door':  // he bursts in
      P.push({who: 'youngman', p: on([[0, -1.0, 6.1], [18, -0.2, 5.0], [s.len, -1.6, 2.9]]), act: 'walk', pace: 2.4, expr: 'shock'});
      grocer('idle', 'neutral'); break;
    case 'clock': // the grocer points at the clock
      P.push({who: 'youngman', p: [-1.9, 0, 2.9], ...seq(lf, [[0, 'tired', 'worried'], [60, 'idle', 'surprised']]), gaze: [-3.9, 2.35, 0.8]});
      grocer(lf > 8 ? 'point' : 'idle', lf > 8 ? 'smug' : 'neutral', {gaze: [-3.9, 2.35, 0.8], pointUp: true}); break;
    case 'watch': // he looks at his wrist
      P.push({who: 'youngman', p: [-1.9, 0, 2.9], ...seq(lf, [[0, 'point', 'surprised'], [28, 'shrug', 'worried']]), gaze: 'cam'});
      grocer('idle', 'smug', {gaze: [-1.9, 1.6, 2.9]}); break;
    case 'cta':
      P.push({who: 'youngman', p: [-1.9, 0, 2.9], ...seq(lf, [[0, 'shrug', 'grin'], [30, 'cheer', 'proud']]), gaze: 'cam'});
      grocer('idle', 'happy', {gaze: [-1.9, 1.6, 2.9]}); break;
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 5 + 50 / 60 + f / 30 / 600, nStoryCars: K.length};
}
