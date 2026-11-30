#!/usr/bin/env node
// Roblox-style script check (numbers measured on the merged Roblox sources, see skills/roblox-story/SKILL.md).
//   node tools/roblox_script_check.mjs script.txt [--family world|town|fast] [--seconds N]
// Lines starting with [tag] or # are ignored as notes. Exit 1 on a FAIL.
import fs from 'node:fs';
const a = process.argv.slice(2), f = a.find((x) => !x.startsWith('--')), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
if (!f) { console.error('usage: roblox_script_check.mjs script.txt [--family world|town|fast] [--seconds N]'); process.exit(2); }
const fam = opt('family', 'town'), txt = fs.readFileSync(f, 'utf8').split('\n').map((l) => l.replace(/^\[[^\]]*\]\s*/, '').trim()).filter((l) => l && !l.startsWith('#')).join(' ');
const sents = txt.split(/(?<=[.!?])\s+/).filter(Boolean), words = txt.split(/\s+/).filter(Boolean), wc = words.length, len = sents.map((s) => s.split(/\s+/).length).sort((x, y) => x - y);
const med = len[Math.floor(len.length / 2)], shortShare = len.filter((n) => n <= 4).length / len.length, longest = len[len.length - 1], andShare = sents.filter((s) => /^and\b/i.test(s)).length / sents.length;
const wps = { world: 3.0, town: 2.9, fast: 4.3 }[fam] ?? 3, secs = +opt('seconds', 0) || wc / wps, first15 = words.slice(0, Math.round(wps * 15)).length;
const R = { world: { w: [370, 435], med: [5, 7], short: [0.22, 0.41], long: [16, 25] }, fast: { w: [330, 520], med: [4, 8], short: [0.2, 0.5], long: [14, 25] }, town: { w: [60, 110], med: [3, 9], short: [0.15, 0.75], long: [11, 25] } }[fam] || {};
const bad = [], warn = [], chk = (ok, m, hard = true) => { if (!ok) (hard ? bad : warn).push(m); };
chk(wc >= R.w[0] && wc <= R.w[1], `${wc} words, ${fam} family wants ${R.w[0]}-${R.w[1]}`);
chk(med >= R.med[0] && med <= R.med[1], `median sentence ${med} words, wants ${R.med[0]}-${R.med[1]}`, false);
chk(shortShare >= R.short[0] && shortShare <= R.short[1], `${(shortShare * 100).toFixed(0)} % of sentences are 4 words or fewer, wants ${R.short[0] * 100}-${R.short[1] * 100} %`, false);
chk(longest <= R.long[1], `longest sentence ${longest} words, max ${R.long[1]}`, false);
chk(!/\?/.test(txt), 'a question to the viewer: Roblox stories state, they do not ask', false);
chk(/^(in this (world|town)|i |you see)/i.test(txt) || fam === 'town', 'world/fast stories open with "In this world," or a result-first "I ..." hook', false);
if (fam !== 'town') chk(/you see[, ]/i.test(txt), 'missing "You see, ..." (how it works) part', false);
chk(/\b(but|then)\b/i.test(txt), 'no "But"/"Then" pivot', false);
chk(/[A-Z][a-z]+[!.]|(boom|whoosh|bonk|poof|crash|splat|thud|pop)/i.test(txt), 'no onomatopoeia (Boom! Whoosh! Bonk!)', false);
console.log(`${f}: ${wc} words, about ${secs.toFixed(0)} s at ${wps} words/s, ${sents.length} sentences, median ${med}, <=4 words ${(shortShare * 100).toFixed(0)} %, longest ${longest}, And-starts ${(andShare * 100).toFixed(0)} %, first 15 s about ${first15} words`);
for (const w of warn) console.log('WARN ' + w); for (const b of bad) console.log('FAIL ' + b);
process.exit(bad.length ? 1 : 0);
