// A hand-animated 2D cartoon stickman standing in a lit 3D world (style 2, learned from r21 and r26).
// The character is DRAWN every frame (stickdraw.js: joints, 3/4 turn, brows, blinks, continuous mouth, squash, a line that re-wobbles at 12 fps) onto a canvas texture
// on a camera-facing plane, lit by the scene, with a projected ground shadow. Poses and expressions blend smoothly over time: a pure function of shot time.
//   entry: { kind:'sprite', char:'otto', at:[x,z], y, height:1.9, pose:[[0,'idle'],[1.2,'point']], mood:[[0,'neutral']], turn, flip, path:[[t,x,z],...], rise:{from,dur,height,drift}, look:{costume}, gaze:[x,y], sun:[x,y,z] }
import * as THREE from 'three';
import { drawStick, POSES, EXPR, blendPose, blendExpr } from './stickdraw.js';
import { DESIGNS } from './cast_designs.js';
import { drawToon, TOON_W, TOON_H, TOON_FEET } from './toon_actor.js';

const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const COSTUMES = { ...Object.fromEntries(DESIGNS.map((d) => [d.id, d.canvas])), otto: DESIGNS[0].canvas, mabel: DESIGNS[1].canvas, rex: DESIGNS[2].canvas };
const keys = (spec, d) => (Array.isArray(spec) ? spec : [[0, spec || d]]);
/** smooth value between keyframed names: blends the previous and the next name over `ramp` seconds before a key */
function sample(spec, lt, table, blend, d, ramp = 0.28) {
  const k = keys(spec, d); let i = 0; while (i < k.length - 1 && lt >= k[i + 1][0] - ramp) i++;
  const a = table[k[i][1]] || table[d]; if (i >= k.length - 1) return a; const b = table[k[i + 1][1]] || table[d], s = k[i + 1][0] - ramp;
  return lt <= s ? a : blend(a, b, ease((lt - s) / ramp));
}
export function makeSprite(e) {
  const TOON = !!(e.look?.toon || (COSTUMES[e.char || 'otto'] || {}).toon), VH = e.height || (TOON ? 2.0 : 1.9), H = TOON ? VH / 0.89 : VH, CW = TOON ? TOON_W : 720, CH = TOON ? TOON_H : 1080, FEET = TOON ? TOON_FEET : 0.985, Wd = (H * CW) / CH, g = new THREE.Group(), seed = e.seed ?? 1, start = e.at || [0, 0];
  g.position.set(start[0], e.y || 0, start[1]);
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(Wd, H); geo.translate(0, H / 2 - (1 - FEET) * H, 0);
  const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: e.glow ?? (TOON ? 0.38 : 0.14) })); body.receiveShadow = true; body.userData.inkMask = true; if (!TOON) body.material.onBeforeCompile = (sh2) => {   // round the flat card: normals bulge near the silhouette (blurred alpha gradient), so the real sun and sky shade it like a thick toy
    sh2.fragmentShader = sh2.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 gA = vec2(0.0); for (int i = 0; i < 2; i++) { float r = i == 0 ? 0.05 : 0.11; float w = i == 0 ? 1.0 : 0.8;
          gA += w * vec2(texture2D(map, vMapUv + vec2(r, 0.0)).a - texture2D(map, vMapUv - vec2(r, 0.0)).a, texture2D(map, vMapUv + vec2(0.0, r * 0.67)).a - texture2D(map, vMapUv - vec2(0.0, r * 0.67)).a); }
        normal = normalize(normal + vec3(-gA.x, -gA.y, 0.0) * 1.15); }`); };
  g.add(body);
  const sh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: '#000000', transparent: true, opacity: TOON ? 0.58 : 0.36, alphaTest: 0.3, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); sh.matrixAutoUpdate = false; sh.frustumCulled = false; sh.material.color.set('#0a1424'); g.add(sh);
  const penum = [1.03, 1.07].map((k, i) => { const m = new THREE.Mesh(geo, sh.material.clone()); m.material.opacity = TOON ? 0.1 - i * 0.04 : 0.13 - i * 0.04; m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.k = k; g.add(m); return m; });
  const cc = document.createElement('canvas'); cc.width = cc.height = 128; { const x = cc.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(5,10,20,0.92)'); gr.addColorStop(0.55, 'rgba(5,10,20,0.5)'); gr.addColorStop(1, 'rgba(5,10,20,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(Wd * 1.25, Wd * 0.62), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cc), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); contact.rotation.x = -Math.PI / 2; contact.position.y = 0.025; g.add(contact);
  let hh = 0.03, groundAt = null, sunV = new THREE.Vector3(-0.45, 1, 0.35); const M = new THREE.Matrix4(), buildM = () => { const L = sunV.clone().normalize(); L.y = Math.max(L.y, 0.4); const kx = L.x / L.y, kz = L.z / L.y; M.set(1, -kx, 0, kx * hh, 0, 0, 0, hh, 0, -kz, 1, kz * hh, 0, 0, 0, 1); },
    setSun = (v, ga) => { sunV = new THREE.Vector3(...v); if (ga) groundAt = ga; buildM(); };
  setSun(e.sun || [-0.45, 1, 0.35]);
  const inv = new THREE.Matrix4(), costume = { ...(COSTUMES[e.char || 'otto'] || {}), ...(e.look || {}) }; let flip = e.flip ? -1 : 1, turn = e.turn ?? 0.25, walkPhase = 0, last = -1, toCam = false, faceDir = null, drawArgs = null, drawnTurn = -9, drawnFlip = 0;   // faceDir: world [x, z] the character looks toward (travel direction while walking, else his look-at target)
  const redraw = (tn) => { drawnTurn = tn; drawnFlip = flip; if (TOON) drawToon(ctx, CW, CH, { ...drawArgs, turn: tn }); else drawStick(ctx, CW, CH, { ...drawArgs, turn: tn }); tex.needsUpdate = true; body.scale.set(flip, 1, 1); };
  return {
    id: e.id, group: g, height: H, kind: 'sprite', ready: Promise.resolve(),
    setSun,
    subject: () => ({ pos: [g.position.x, g.position.y, g.position.z], height: VH, rotY: 0, cyScale: TOON ? 0.91 : 1 }),
    update(lt, t, talk, ctx) {
      let moving = false, vx = 0;
      if (e.path && e.path.length) { const p = e.path; let i = 0; while (i < p.length - 1 && lt > p[i + 1][0]) i++; const a = p[i], b = p[Math.min(i + 1, p.length - 1)], k = b[0] > a[0] ? ease((lt - a[0]) / (b[0] - a[0])) : 1, dx = b[1] - a[1], dz = b[2] - a[2];
        g.position.x = a[1] + dx * k; g.position.z = a[2] + dz * k; moving = k > 0.001 && k < 0.999 && lt >= p[0][0]; vx = dx; if (moving && Math.hypot(dx, dz) > 0.05) faceDir = [dx, dz]; }
      if (e.lookAt && ctx?.target) { let tgt = null; for (const k of e.lookAt) if (lt >= k[0]) tgt = k[1]; toCam = tgt === 'camera' && !moving; if (tgt && !moving && !toCam) { const q = ctx.target(tgt); if (q) faceDir = [q.x - g.position.x, q.z - g.position.z]; } }
      if (e.rise) { const k = ease((lt - e.rise.from) / (e.rise.dur || 2)); g.position.y = (e.y || 0) + k * (e.rise.height ?? 6); g.position.x = start[0] + k * (e.rise.drift ?? 0); }
      if (e.path && e.path.length) { let dist = 0; for (let i = 0; i < e.path.length - 1; i++) { const A = e.path[i], B = e.path[i + 1], L = Math.hypot(B[1] - A[1], B[2] - A[2]); dist += lt >= B[0] ? L : lt > A[0] ? L * ease((lt - A[0]) / Math.max(1e-3, B[0] - A[0])) : 0; } walkPhase = dist / (e.stride || 0.95); }   // pure function of time: one full step cycle per stride metres, so feet never slide
      const pose = sample(e.pose, lt, POSES, blendPose, 'idle'), expr = sample(e.mood, lt, EXPR, blendExpr, 'neutral', 0.22);
      const open = talk > 0.25 ? 0.25 + 0.55 * Math.abs(Math.sin(t * 17 + seed * 3)) : 0, anticip = Math.sin(t * 1.3 + seed) * 0.15;
      drawArgs = { t, pose, moodName: (keys(e.mood, 'neutral').filter((k) => k[0] <= lt).slice(-1)[0] || [0, 'neutral'])[1], poseName: typeof e.pose === 'string' ? e.pose : (keys(e.pose, 'idle').filter((k) => k[0] <= lt).slice(-1)[0] || [0, 'idle'])[1], expr: { ...expr, tilt2: anticip }, look: costume, walk: moving ? walkPhase : 0, seed, talk: open, gaze: e.gaze || [0.2, 0] };
      redraw(e.turn ?? (moving ? 1 : turn));
      body.rotation.z = (e.wind ?? 0.012) * Math.sin(t * 2.6 + seed);
    },
    faceCamera(cam) {
      if (groundAt) { const gy = groundAt(g.position.x, g.position.z); g.position.y = (e.rise ? g.position.y : (e.y || 0) + gy); hh = gy + 0.03; buildM(); contact.position.y = 0.025; }
      if (toCam) { if (drawArgs && Math.abs(0.12 - drawnTurn) > 0.05) redraw(0.12); }
      else if (faceDir && Math.hypot(faceDir[0], faceDir[1]) > 0.01 && !e.flip) {   // face the way he walks or looks, judged on the SCREEN: right of the camera means face right
        const f = new THREE.Vector3(); cam.getWorldDirection(f); const rx = -f.z, rz = f.x, rl = Math.hypot(rx, rz) || 1, fl = Math.hypot(faceDir[0], faceDir[1]), dotR = (faceDir[0] * rx + faceDir[1] * rz) / (rl * fl), dotF = (faceDir[0] * f.x + faceDir[1] * f.z) / (Math.hypot(f.x, f.z) * fl || 1);
        const nf = Math.abs(dotR) < 0.18 ? flip : dotR > 0 ? 1 : -1, nt = e.turn ?? (dotF < -0.85 ? 0.12 : Math.min(1, 0.35 + Math.abs(dotR) * 0.75));
        if (nf !== drawnFlip || Math.abs(nt - drawnTurn) > 0.05) { flip = nf; if (drawArgs) redraw(nt); }
      }
      body.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); g.updateMatrixWorld(true); body.updateMatrixWorld(true);
      inv.copy(g.matrixWorld).invert(); sh.matrix.copy(inv).multiply(M).multiply(body.matrixWorld); penum.forEach((m) => { m.matrix.copy(sh.matrix).multiply(new THREE.Matrix4().makeScale(m.userData.k, 1, m.userData.k)); });
    },
  };
}
