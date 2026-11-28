// Vehicles: extruded side profiles with bevels (hood, windshield rake, boot or hatch, roof curve), glass bands, wheel arches, mirrors, door lines, grille, lamps with glow, plates, contact shadow.
// kinds: hatch, sedan, taxi, pickup, van, bus. Front is +z, width along x, 1 unit = 1 m. Wheels are collected in group.userData.wheels (the world spins them with distance).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat } from './world.js';

const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
const paintM = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06 });
const glassM = new THREE.MeshPhysicalMaterial({ color: '#10161F', roughness: 0.04, metalness: 0.7, clearcoat: 1, envMapIntensity: 2 });
const rubber = mat({ color: '#141519', roughness: 0.95 }), rimM = mat({ color: '#CDD1D8', metalness: 0.95, roughness: 0.22 }), trim = mat({ color: '#202228', roughness: 0.6, metalness: 0.2 }), chrome = mat({ color: '#E4E6EA', metalness: 1, roughness: 0.15 });
const lampM = (c, i) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, toneMapped: false });
// side profiles (z along the car, y up), closed polygons; bottom at y = 0.28
const PROFILE = {
  hatch: [[-2.0, 0.34], [-2.1, 0.62], [-2.02, 0.98], [-1.82, 1.2], [-1.15, 1.52], [0.35, 1.52], [1.05, 1.2], [1.85, 0.94], [2.12, 0.78], [2.16, 0.5], [2.08, 0.34]],
  sedan: [[-2.2, 0.34], [-2.28, 0.7], [-2.1, 0.98], [-1.5, 1.04], [-1.0, 1.44], [0.2, 1.46], [0.95, 1.06], [1.9, 0.92], [2.25, 0.74], [2.3, 0.46], [2.2, 0.34]],
  pickup: [[-2.7, 0.4], [-2.72, 1.1], [-0.95, 1.1], [-0.9, 1.72], [0.35, 1.74], [0.95, 1.12], [2.0, 1.02], [2.5, 0.82], [2.55, 0.5], [2.45, 0.38]],
  van: [[-2.4, 0.38], [-2.5, 0.9], [-2.4, 2.0], [-2.1, 2.2], [1.3, 2.2], [1.9, 1.6], [2.4, 1.1], [2.5, 0.8], [2.45, 0.42]],
  bus: [[-4.7, 0.5], [-4.8, 0.9], [-4.8, 3.0], [-4.5, 3.2], [4.4, 3.2], [4.85, 3.0], [4.9, 1.0], [4.8, 0.5]],
};
const ext = (pts, w, bevel) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -(w - 2 * bevel) / 2); g.rotateY(-Math.PI / 2); return g; };
function wheel(g, x, z, r, w = 0.26) { const grp = new THREE.Group(), t = sh(new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 28), rubber)), h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, w + 0.02, 20), rimM); t.rotation.z = h.rotation.z = Math.PI / 2; grp.add(t, h); for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, r * 0.5, 0.05), trim); sp.rotation.x = (k / 5) * Math.PI; grp.add(sp); } grp.position.set(x, r, z); g.add(grp); (g.userData.wheels = g.userData.wheels || []).push(grp); const arch = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.18, r * 1.18, 0.06, 24, 1, false, 0, Math.PI * 2), mat({ color: '#0E0F12' })); arch.rotation.z = Math.PI / 2; arch.position.set(x * 1.0 + Math.sign(x) * -0.0, r, z); g.add(arch); }
const box = (w, h, d, m, x, y, z, p, r = 0.03) => { const b = sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m)); b.position.set(x, y, z); p.add(b); return b; };
export function buildVehicle(kind = 'hatch', color = '#2E6FB5') {
  const g = new THREE.Group(), P = paintM(kind === 'taxi' ? '#F2B517' : color), k = kind === 'taxi' ? 'hatch' : kind, bus = k === 'bus', W = bus ? 2.5 : k === 'van' || k === 'pickup' ? 2.0 : 1.85, pts = PROFILE[k] || PROFILE.hatch;
  g.add(sh(new THREE.Mesh(ext(pts, W, 0.07), P)));
  // glass: side window strips (inset from the pillars) and raked windshield / rear window
  const zs = pts.map((p) => p[0]), roofTop = Math.max(...pts.map((p) => p[1]));
  if (k === 'hatch' || k === 'sedan') { const y0 = 1.02, y1 = roofTop - 0.06, f = k === 'hatch' ? 0.34 : 0.2, side = ext([[-1.0, y0], [-0.88, y1], [0.1, y1], [0.7, y0]], W + 0.012, 0.01); g.add(new THREE.Mesh(side, glassM));
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.28, 0.72), glassM); ws.position.set(0, (y0 + y1) / 2 + 0.01, 0.66); ws.rotation.x = -0.78; ws.scale.y = 0.95; g.add(ws); const rw = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, 0.6), glassM); rw.position.set(0, (y0 + y1) / 2, k === 'hatch' ? -1.72 : -1.3); rw.rotation.x = k === 'hatch' ? 0.5 : 0.9; g.add(rw); }
  if (k === 'pickup') { g.add(new THREE.Mesh(ext([[-0.8, 1.14], [-0.72, 1.62], [0.28, 1.64], [0.82, 1.14]], W + 0.012, 0.01), glassM)); const ws = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, 0.62), glassM); ws.position.set(0, 1.42, 0.7); ws.rotation.x = -0.9; g.add(ws); box(W - 0.14, 0.34, 1.7, mat({ color: '#2B2E34', roughness: 0.8 }), 0, 1.12, -1.82, g, 0.02); }
  if (k === 'van') { g.add(new THREE.Mesh(ext([[0.6, 1.3], [0.7, 2.05], [1.2, 2.05], [1.7, 1.3]], W + 0.012, 0.01), glassM)); const ws = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.25, 0.9), glassM); ws.position.set(0, 1.62, 1.56); ws.rotation.x = -0.98; g.add(ws); box(W + 0.01, 0.06, 4.0, trim, 0, 1.0, -0.4, g, 0.01); }
  if (bus) { for (let i = 0; i < 7; i++) box(W + 0.012, 0.9, 0.95, glassM, 0, 2.2, -3.9 + i * 1.28, g, 0.06); const ws = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, 1.4), glassM); ws.position.set(0, 2.2, 4.86); g.add(ws); box(W + 0.02, 0.1, 9.6, mat({ color: '#F2F2EE' }), 0, 1.5, 0, g, 0.02); box(W + 0.02, 0.5, 0.05, lampM('#FFC83A', 1.2), 0, 3.0, 4.88, g, 0.01); [[-0.1, 1.5], [0.2, 1.5]].forEach(([_, y], i) => box(0.04, 1.7, 0.9, trim, W / 2 + 0.01, 1.4, 3.6 - i * 0.05, g, 0.01)); }
  // wheels, mirrors, door seams, handles, grille, bumpers, lamps, plates
  const r = bus ? 0.5 : k === 'pickup' || k === 'van' ? 0.42 : 0.34, wz = bus ? [-3.1, 3.1] : k === 'hatch' ? [-1.3, 1.3] : k === 'sedan' ? [-1.45, 1.4] : [-1.6, 1.5];
  for (const sd of [-1, 1]) for (const z of wz) wheel(g, sd * (W / 2 - 0.1), z, r);
  if (!bus) for (const sd of [-1, 1]) { box(0.14, 0.1, 0.2, P, sd * (W / 2 + 0.1), roofTop - 0.45, 0.62, g, 0.03); box(0.02, 0.6, 0.02, trim, sd * (W / 2 + 0.004), 0.95, 0.15, g, 0.005); box(0.02, 0.6, 0.02, trim, sd * (W / 2 + 0.004), 0.95, -0.85, g, 0.005); box(0.04, 0.04, 0.16, chrome, sd * (W / 2 + 0.01), 1.0, 0.0, g, 0.01); }
  const fz = Math.max(...zs), rz = Math.min(...zs); box(W - 0.2, 0.2, 0.14, trim, 0, 0.56, fz + 0.01, g, 0.04); box(W - 0.14, 0.16, 0.14, trim, 0, 0.42, rz - 0.01, g, 0.04); box(W * 0.5, 0.12, 0.04, mat({ color: '#0C0D10' }), 0, 0.74, fz + 0.03, g, 0.02);
  for (const sd of [-1, 1]) { box(0.42, 0.14, 0.06, lampM('#FFF3D2', 1.6), sd * (W / 2 - 0.3), 0.78, fz - 0.02, g, 0.04); box(0.3, 0.14, 0.05, lampM('#FF2A2A', 1.2), sd * (W / 2 - 0.25), 0.82, rz + 0.02, g, 0.03); }
  box(0.5, 0.12, 0.02, mat({ color: '#F4F4EE' }), 0, 0.5, fz + 0.05, g, 0.005); box(0.5, 0.12, 0.02, mat({ color: '#F4F4EE' }), 0, 0.5, rz - 0.05, g, 0.005);
  if (kind === 'taxi') { box(0.6, 0.18, 0.28, lampM('#FFF1B0', 1.0), 0, roofTop + 0.1, -0.3, g, 0.04); }
  // contact shadow under the whole vehicle
  const c = document.createElement('canvas'); c.width = c.height = 64; { const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  const under = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.25, (fz - rz) * 1.12), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); under.rotation.x = -Math.PI / 2; under.position.y = 0.025; g.add(under);
  return g;
}
