// tampilan.js
import * as THREE from 'three';
import { LOGO_ARGOS, LOGO_IO } from './aset.js';

const W = 768, H = 440, T = '#66b5c5', O = '#f79552', P = '#f4f2ec', D = '#1c262d';
const acak = (a, b) => a + Math.random() * (b - a);
const muat = s => new Promise(o => { const i = new Image(); i.onload = () => o(i); i.src = s; });
const kartu = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; f(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const dasar = (g, w = D) => { g.fillStyle = w; g.fillRect(0, 0, W, H); };
const kisi = g => { g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 2; for (let y = 60; y < H; y += 64) { g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); } };
const logo = (g, i, t) => { const l = t * i.width / i.height; g.drawImage(i, (W - l) / 2, (H - t) / 2, l, t); };

const GRAFIK = [
  g => { dasar(g, '#14313a'); kisi(g); for (let i = 0; i < 9; i++) { const h = acak(60, 350); g.fillStyle = i % 4 === 3 ? O : T; g.fillRect(56 + i * 75, H - 40 - h, 50, h); } },
  g => { dasar(g); kisi(g); [T, O, P].forEach(c => { let y = acak(140, 320); g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); for (let i = 0; i < 12; i++) { y = Math.max(50, Math.min(390, y + acak(-62, 54))); g.lineTo(46 + i * 61, y); } g.stroke(); }); },
  g => { dasar(g, '#23272f'); let a = -1.57; [T, O, P, '#3f7f8d', '#8c959c'].map(c => [c, acak(.5, 2)]).forEach(([c, v], i, s) => { const b = a + v / s.reduce((p, q) => p + q[1], 0) * 6.283; g.strokeStyle = c; g.lineCap = 'butt'; g.lineWidth = 78; g.beginPath(); g.arc(W / 2, H / 2, 138, a, b); g.stroke(); a = b; }); },
  g => { dasar(g); kisi(g); for (let i = 0; i < 90; i++) { const x = acak(50, W - 50); g.fillStyle = i % 3 ? T : O; g.beginPath(); g.arc(x, H - 50 - (x / W) * 280 + acak(-70, 70), acak(6, 15), 0, 7); g.fill(); } },
  g => { dasar(g, '#17191d'); const R = ['#1f3a43', '#2f6472', '#50919f', '#66b5c5', '#f7b27f', '#f79552']; for (let x = 0; x < 14; x++) for (let y = 0; y < 8; y++) { g.fillStyle = R[Math.floor(acak(0, 6))]; g.fillRect(x * 55 + 2, y * 55 + 2, 49, 49); } },
  g => { dasar(g, '#1c1f26'); [[T, 0], [O, 70]].forEach(([c, k]) => { g.globalAlpha = .75; g.fillStyle = c; g.beginPath(); g.moveTo(0, H); const f = acak(0, 6); for (let x = 0; x <= W; x += 24) g.lineTo(x, 190 + k + Math.sin(x / 95 + f) * 62 + Math.sin(x / 41 + f) * 22); g.lineTo(W, H); g.fill(); }); g.globalAlpha = 1; },
  g => { dasar(g); const n = [...Array(13)].map(() => [acak(60, W - 60), acak(55, H - 55)]); g.strokeStyle = '#4d6672'; g.lineWidth = 5; n.forEach((a, i) => n.slice(i + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 230) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } })); n.forEach((a, i) => { g.fillStyle = [T, O, P][i % 3]; g.beginPath(); g.arc(...a, i % 4 ? 17 : 29, 0, 7); g.fill(); }); }
];

export async function buatTampilan() {
  const [a, i] = await Promise.all([muat(LOGO_ARGOS), muat(LOGO_IO)]);
  const argos = kartu(g => { dasar(g, '#26292f'); logo(g, a, 360); }), io = kartu(g => { dasar(g, '#fff'); logo(g, i, 410); });
  const semua = [argos, io, argos, io, ...GRAFIK, ...GRAFIK].map(x => typeof x === 'function' ? kartu(x) : x);
  const lain = t => { let n; do n = semua[Math.floor(Math.random() * semua.length)]; while (n === t); return n; };
  return { argos, lain };
}
