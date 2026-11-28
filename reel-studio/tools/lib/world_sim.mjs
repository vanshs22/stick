// Time-stepped world simulation for the city world: where every car, pedestrian and actor is every 0.05 s, and the minimum distances between them.
// The lane tables below MUST match remotion-template/src/three/worlds_city.js (tools/selftest_story.mjs greps both and fails when they differ).
import { posAt } from './choreo.mjs';
export const LANES = { cars: [{ dir: -1, lx: -1.35, sp: 5.0, li: 0 }, { dir: 1, lx: 1.35, sp: 5.6, li: 1 }], kinds: ['taxi', 'sedan', 'bus', 'van', 'hatch'], spacing: 21, loop: 105, ped: [{ x: -(4.5 + 3.2 - 0.6), dir: -1 }, { x: 4.5 + 0.7, dir: 1 }, { x: 4.5 + 3.2 - 0.6, dir: -1 }], pedLoop: 90, pedLanes: 3, pedPerLane: 3 };
const HALF = { hatch: [0.95, 2.1], sedan: [0.95, 2.3], taxi: [0.95, 2.1], pickup: [1.0, 2.7], van: [1.0, 2.5], bus: [1.25, 4.9] };
export const carsAt = (t) => LANES.cars.flatMap((ln, li) => LANES.kinds.map((kd, k) => { const z0 = k * LANES.spacing + li * 7, d = (((z0 + -ln.dir * ln.sp * t) % LANES.loop) + LANES.loop) % LANES.loop; return { id: `car${li}_${k}`, kind: kd, x: ln.lx, z: 25 - d, half: HALF[kd] }; }));
export const pedsAt = (t, only) => LANES.ped.flatMap((ln, li) => (Array.isArray(only) && !only.includes(li) ? [] : [0, 1, 2].map((k) => { const sp = 1.15 + 0.1 * k, d = ((25 - (k * 30 + li * 9) - 25 + 25 + ln.dir * sp * t) % LANES.pedLoop + LANES.pedLoop) % LANES.pedLoop; return { id: `ped${li}_${k}`, x: ln.x, z: 25 - d }; })));
/** simulate one shot (Stage3D, city-street): returns the list of violations */
export function simShot(shot, dur, o = {}) {
  const P = shot.props, out = [], step = o.step ?? 0.05, seen = new Set(), add = (k, m) => { if (!seen.has(k)) { seen.add(k); out.push(`${shot.id}: ${m}`); } };
  if (P.world !== 'city-street') return out;
  const cast = P.cast || [], props = P.props3d || [], only = P.worldOpts?.walkers;
  for (let t = 0; t <= dur; t += step) {
    const cars = carsAt(t), peds = pedsAt(t, only), acts = cast.map((c) => ({ id: c.id, p: posAt(c, t) }));
    for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) { const a = cars[i], b = cars[j]; if (a.x === b.x && Math.abs(a.z - b.z) < a.half + b.half + 1.0) add(`cc${a.id}${b.id}`, `${a.id} and ${b.id} overlap at ${t.toFixed(2)} s`); }
    for (const a of acts) for (const q of props) if (q.kind === 'shopdoor' && (q.face ?? 1) * (a.p[0] - q.at[0]) < 0.05 && (q.face ?? 1) * (a.p[0] - q.at[0]) > -0.35 && Math.abs(a.p[1] - q.at[1]) > 0.4) add(`thr${a.id}${q.id}`, `${a.id} is in the door plane at z ${a.p[1].toFixed(2)} at ${t.toFixed(2)} s, off the opening centre (${q.at[1]}): his card would be cut by the frame`);   // the card is 1.1 m wide, the opening 1.24 m
    for (const a of acts) { for (const c of cars) if (Math.abs(a.p[0] - c.x) < c.half[0] + 0.6 && Math.abs(a.p[1] - c.z) < c.half[1] + 0.4) add(`ac${a.id}${c.id}`, `${a.id} is inside traffic (${c.id}) at ${t.toFixed(2)} s`); for (const p of peds) if (Math.hypot(a.p[0] - p.x, a.p[1] - p.z) < 0.6) add(`ap${a.id}${p.id}`, `${a.id} and walker ${p.id} overlap at ${t.toFixed(2)} s`); const inShop = P.worldOpts?.hollow && a.p[0] < -7.3 && a.p[0] > -12.6 && Math.abs(a.p[1]) < 3.6; if (Math.abs(a.p[0]) > 7.4 && !inShop) add(`wall${a.id}`, `${a.id} stands inside a building (x ${a.p[0].toFixed(2)}) at ${t.toFixed(2)} s`); }
    for (const p of props) if (p.kind === 'car') for (const c of cars) if (Math.abs((p.at?.[0] ?? 0) - c.x) < 1.6 && Math.abs((p.at?.[1] ?? 0) - c.z) < c.half[1] + 2.2) add(`pc${p.id}${c.id}`, `parked ${p.id} is in the way of ${c.id} at ${t.toFixed(2)} s`);
  }
  return out;
}
