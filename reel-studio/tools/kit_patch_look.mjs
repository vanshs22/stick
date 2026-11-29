#!/usr/bin/env node
// Patches OUR shading pass into a user's animated-shorts-kit copy (the kit itself is never committed; this script only inserts our own lines).
//   node tools/kit_patch_look.mjs <kitDir>      idempotent. Adds cloth/face form shading to every character card (reference: clothes carry a form shadow, soft folds, a rim light; heads read as spheres).
import fs from 'node:fs';
import path from 'node:path';
const f = path.join(path.resolve(process.argv[2] || ''), 'src/engine/chars/charparts.ts');
if (!fs.existsSync(f)) { console.error('usage: kit_patch_look.mjs <kitDir>'); process.exit(2); }
let s = fs.readFileSync(f, 'utf8');
if (s.includes('shadeCard(')) { console.log('already patched'); process.exit(0); }
const FN = `
/** OUR PASS: form shading on a finished card (source-atop = only where the card is opaque). Key light upper left, cool shadow right, neck shadow, belly shadow, folds, rim. */
function shadeCard(c: HTMLCanvasElement, key: string) {
  const kind = key.startsWith('body:') ? 'body' : key.startsWith('head:') ? 'head' : key.startsWith('hat:') ? 'hat' : '';
  if (!kind) return;
  const g = c.getContext('2d')!, w = c.width, h = c.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  const side = key.endsWith(':side'); let gr: CanvasGradient;
  if (kind === 'head') {
    gr = g.createRadialGradient(w * 0.38, h * 0.34, 0, w * 0.5, h * 0.5, w * 0.58); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(80,45,120,0.34)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    gr = g.createLinearGradient(0, h * 0.62, 0, h * 0.98); gr.addColorStop(0, 'rgba(120,70,100,0)'); gr.addColorStop(1, 'rgba(120,70,100,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  } else {
    gr = g.createLinearGradient(w * 0.12, 0, w * 0.96, 0); gr.addColorStop(0, 'rgba(60,40,90,0)'); gr.addColorStop(0.5, 'rgba(60,40,90,0.10)'); gr.addColorStop(1, 'rgba(40,24,70,' + (kind === 'hat' ? 0.30 : 0.42) + ')'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  if (kind === 'body') {
    gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(25,15,45,0.12)'); gr.addColorStop(0.2, 'rgba(25,15,45,0)'); gr.addColorStop(0.72, 'rgba(25,15,45,0)'); gr.addColorStop(1, 'rgba(25,15,45,0.30)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let sd = 7; for (let i = 0; i < key.length; i++) sd = (sd * 31 + key.charCodeAt(i)) % 9973; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    g.strokeStyle = 'rgba(25,14,45,0.20)'; g.lineCap = 'round';   // soft folds: curved strokes across the cloth
    for (let i = 0; i < (side ? 3 : 5); i++) { const x = w * (0.22 + 0.56 * r()), y = h * (0.34 + 0.4 * r()), d = w * (0.12 + 0.1 * r()); g.lineWidth = w * (0.012 + 0.012 * r()); g.beginPath(); g.moveTo(x - d, y - d * 0.5); g.quadraticCurveTo(x, y + d * 0.35, x + d, y - d * 0.15); g.stroke(); }
    gr = g.createLinearGradient(0, 0, w * 0.1, 0); gr.addColorStop(0, 'rgba(255,236,210,0.26)'); gr.addColorStop(1, 'rgba(255,236,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);   // rim light on the lit edge
  }
  g.restore();
}
`;
s = s.replace("const inkS = (g: G, w = OUT", FN + "const inkS = (g: G, w = OUT");
s = s.replace("g.scale(ppm, ppm); draw(g);\n", "g.scale(ppm, ppm); draw(g); shadeCard(c, key);\n");
if (!s.includes('shadeCard(c, key)')) { console.error('mk() not found: kit version differs'); process.exit(1); }
fs.writeFileSync(f, s); console.log('patched charparts.ts: shadeCard (body, head, hat)');
