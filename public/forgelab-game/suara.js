// suara.js
let ac = null, keluar = null, efek = null, lagu = null, gema = null, derau = null, bunyi = true, telinga = () => 0, latar = null, musik = null, laguLalu = -1, ucapan = [];
const acak = (a, b) => a + Math.random() * (b - a), pilih = a => a[Math.floor(Math.random() * a.length)], hz = m => 440 * 2 ** ((m - 69) / 12);
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

export function siapkan(uji) {
  if (ac && !uji) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  try {
    ac = uji || new (window.AudioContext || window.webkitAudioContext)(); keluar = ac.createGain(); keluar.gain.value = bunyi ? .7 : 0;
    const batas = ac.createDynamicsCompressor(); batas.threshold.value = -14; batas.ratio.value = 6; batas.attack.value = .004; keluar.connect(batas).connect(ac.destination);
    const n = Math.floor(ac.sampleRate * .7), r = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = r.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; }
    const ruang = ac.createConvolver(), g = ac.createGain(); ruang.buffer = r; g.gain.value = .35; efek = ac.createGain(); efek.gain.value = 3.2; efek.connect(keluar); lagu = ac.createGain(); lagu.gain.value = .72; lagu.connect(keluar); gema = ac.createGain(); gema.connect(ruang).connect(g).connect(keluar);
    derau = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    latar = {}; for (const [k, tipe, f, q] of [['ac', 'lowpass', 220, .5], ['kipas', 'bandpass', 640, 1.2], ['roda', 'bandpass', 330, 2.2]]) { const s = ac.createBufferSource(), p = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = derau; s.loop = true; p.type = tipe; p.frequency.value = f; p.Q.value = q; v.gain.value = 0; s.connect(p).connect(v).connect(keluar); s.start(0, Math.random()); latar[k] = v; }
  } catch { ac = null; }
}
export function aturBunyi(b) { bunyi = b; if (keluar) keluar.gain.setTargetAtTime(b ? .7 : 0, ac.currentTime, .03); }
export function aturTelinga(f) { telinga = f; }
export function suasana(roda, server, terang) { if (!ac) return; const t = ac.currentTime; latar.roda.gain.setTargetAtTime(Math.min(.5, roda * .22), t, .06); latar.kipas.gain.setTargetAtTime(.005 + server * .075, t, .25); latar.ac.gain.setTargetAtTime(terang ? .075 : .03, t, .3); }
document.addEventListener('visibilitychange', () => { if (!ac?.suspend) return; if (document.hidden) ac.suspend(); else ac.resume(); });

function jalur(o) { const g = ac.createGain(); let akhir = g; if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, o.pan)); g.connect(p); akhir = p; } akhir.connect(o.s === undefined ? efek : lagu); if (o.gema !== 0) { const s = ac.createGain(); s.gain.value = (o.gema ?? .3) * (o.s === undefined ? 3.2 : .72); akhir.connect(s).connect(gema); } return g; }
function amplop(g, s, d, v, a) { g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), s + a); g.gain.exponentialRampToValueAtTime(.0001, s + Math.max(d, a + .01)); }
function nada(f, d, v = .2, o = {}) {
  if (!ac) return; const s = (o.s ?? ac.currentTime) + (o.t || 0), n = ac.createOscillator(), g = jalur(o); n.type = o.tipe || 'triangle'; n.frequency.setValueAtTime(f, s); if (o.ke) n.frequency.exponentialRampToValueAtTime(o.ke, s + (o.dalam || d)); amplop(g, s, d, v, o.a || .004);
  if (o.getar) { const l = ac.createOscillator(), h = ac.createGain(); l.frequency.value = o.laju || 5.5; h.gain.value = f * o.getar; l.connect(h).connect(n.frequency); l.start(s); l.stop(s + d + .03); }
  if (o.saring) { const p = ac.createBiquadFilter(); p.type = 'lowpass'; p.Q.value = o.q || 2; p.frequency.setValueAtTime(o.saring, s); p.frequency.exponentialRampToValueAtTime(o.saring * (o.tutup || .4), s + d); n.connect(p).connect(g); } else n.connect(g);
  n.start(s); n.stop(s + d + .03);
}
function desis(d, v, f, o = {}) { if (!ac) return; const s = (o.s ?? ac.currentTime) + (o.t || 0), n = ac.createBufferSource(), p = ac.createBiquadFilter(), g = jalur(o); n.buffer = derau; p.type = o.jenis || 'bandpass'; p.Q.value = o.q || 1; p.frequency.setValueAtTime(f, s); if (o.ke) p.frequency.exponentialRampToValueAtTime(o.ke, s + d); amplop(g, s, d, v, o.a || .002); n.connect(p).connect(g); n.start(s, Math.random()); n.stop(s + d + .03); }
const logam = (f, d, v, o = {}) => [1, 2.76, 5.4, 8.93].forEach((k, i) => nada(f * k, d / (1 + i * .6), v / (1 + i * 1.3), { tipe: 'sine', ...o }));
const lonceng = (f, v, o = {}) => { nada(f, .7, v, { tipe: 'sine', ...o }); nada(f * 3, .22, v * .35, { tipe: 'sine', ...o }); };
const derit = (f, ke, d, v, o = {}) => nada(f, d, v, { tipe: 'sawtooth', ke, saring: 1300, tutup: .8, q: 7, getar: .05, laju: 23, a: d * .3, ...o });

const VOKAL = { a: [760, 1180], i: [300, 2100], u: [330, 820], e: [500, 1750], o: [480, 900] };
function suku(v, d, f0, ke, vol, t = 0, simpan) {
  if (!ac) return; const s = ac.currentTime + t, n = ac.createOscillator(), g = jalur({ gema: .22 }); n.type = 'sawtooth'; n.frequency.setValueAtTime(f0, s); n.frequency.exponentialRampToValueAtTime(ke, s + d); amplop(g, s, d, vol * 1.5, Math.min(.03, d * .3));
  (VOKAL[v] || VOKAL.a).forEach((f, i) => { const p = ac.createBiquadFilter(), h = ac.createGain(); p.type = 'bandpass'; p.frequency.value = f; p.Q.value = 5 + i * 3; h.gain.value = i ? .8 : 1.5; n.connect(p).connect(h).connect(g); });
  n.start(s); n.stop(s + d + .03); if (simpan) ucapan.push(n);
}
export function diam() { ucapan.forEach(n => { try { n.stop(); } catch {} }); ucapan = []; }
export function bicara(teks) {
  diam(); let t = .12; const kata = teks.toLowerCase().split(/\s+/);
  for (const k of kata) { const v = k.match(/[aiueo]+/g) || ['u']; v.slice(0, 4).forEach((q, i) => { const f = acak(104, 138) * (i ? .95 : 1.06); suku(q[0], .085, f, f * acak(.88, 1.08), .3, t, true); t += .092; }); t += /[.!?]$/.test(k) ? .26 : /,$/.test(k) ? .14 : .035; if (t > 5) break; }
}

const urutan = { tv1: 0, tv2: 1, tv3: 2, tv4: 3 };
const KETIK = {
  pc0: () => { desis(.02, .5, acak(2600, 3600), { q: 3 }); nada(acak(170, 210), .03, .1, { tipe: 'square', gema: .1 }); },
  pc1: () => { desis(.025, .35, 2100); nada(hz(72 + pilih(PENTA)), .09, .06, { tipe: 'square', saring: 2400 }); },
  pc2: () => { desis(.02, .3, 3000); nada(hz(60 + pilih(PENTA)), .16, .1, { tipe: 'triangle' }); },
  pc3: () => { desis(.035, .5, acak(1200, 1700), { q: 2 }); nada(90, .04, .14, { tipe: 'sine' }); },
  pc4: () => { nada(acak(380, 520), .07, .15, { tipe: 'sine', ke: acak(900, 1200) }); desis(.015, .2, 3400); },
  pc5: () => { desis(.03, .5, 900, { q: 2 }); nada(acak(110, 140), .05, .08, { tipe: 'sawtooth', saring: 800 }); },
  pc6: () => { desis(.02, .35, 2400); nada(hz(79 + pilih(PENTA)), .2, .04, { tipe: 'sine' }); }
};
export const bunyikan = {
  langkah(k, kiri) { desis(.08, .3 * k, kiri ? 480 : 600, { q: .8, gema: .1 }); nada(kiri ? 120 : 138, .07, .1 * k, { tipe: 'sine', ke: 62, gema: .1 }); if (Math.random() < .55) nada(acak(2300, 3300), .045, .012 * k, { tipe: 'sine', t: .02 }); },
  tabrak(k, jenis, x, z) {
    const pan = telinga(x, z), o = { pan };
    if (jenis === 'tong') { logam(acak(210, 260), .5, .13 * k, o); desis(.1, .5 * k, 900, o); }
    else if (jenis === 'banner') { desis(.22, .5 * k, 700, { ...o, ke: 240, a: .03 }); nada(140, .16, .16 * k, { ...o, tipe: 'sine', ke: 90, getar: .12, laju: 17 }); }
    else { desis(.06, .55 * k, acak(480, 900), { ...o, q: 1.6 }); nada(acak(125, 185), .12, .22 * k, { ...o, ke: 80 }); if (Math.random() < .5) nada(acak(950, 1500), .06, .035 * k, { ...o, tipe: 'square', saring: 2600 }); }
    if (k > .75 && Math.random() < .3) suku(pilih(['o', 'u', 'a']), .17, 175, 118, .3, .08);
  },
  jatuh(x, z) { const pan = telinga(x, z); desis(.4, .75, 420, { pan, jenis: 'lowpass', ke: 90 }); nada(95, .3, .4, { pan, tipe: 'sine', ke: 38 }); logam(330, .3, .05, { pan, t: .05 }); suku('o', .15, 190, 150, .34, .3); suku('o', .32, 165, 92, .34, .48); },
  layar(id) { const n = 64 + PENTA[(urutan[id] ?? 4) + Math.floor(acak(0, 4))]; desis(.09, .13, 4200, { ke: 900 }); nada(hz(n), .22, .09, { saring: 3200 }); nada(hz(n + 7), .3, .06, { t: .07, tipe: 'sine' }); },
  ketik(id) { (KETIK[id] || (() => { desis(.022, .26, acak(1900, 2500)); nada(acak(230, 270), .025, .04, { gema: .05 }); }))(); if (Math.random() < .05) { desis(.06, .5, 1000, { t: .03 }); nada(130, .06, .15, { tipe: 'sine', t: .03 }); } },
  duduk() { derit(310, 210, .22, .05); desis(.35, .3, 900, { a: .05, ke: 260, t: .1 }); suku('u', .22, 128, 100, .22, .22); },
  laptopku() { desis(.1, .2, 2400, { ke: 4200 }); [76, 83, 88].forEach((n, i) => lonceng(hz(n), .07, { t: .1 + i * .08 })); },
  laptop(buka) { desis(.05, .4, buka ? 1500 : 750); (buka ? [67, 74, 79] : [79, 72, 64]).forEach((n, i) => nada(hz(n), .22, .1, { tipe: 'sine', t: .05 + i * .085 })); if (!buka) nada(110, .07, .25, { tipe: 'sine', t: .04, ke: 70 }); },
  server() { nada(55, .9, .22, { tipe: 'sawtooth', ke: 440, saring: 500, tutup: 7 }); desis(.9, .25, 300, { ke: 5200, a: .6 }); for (let i = 0; i < 9; i++) nada(hz(76 + pilih(PENTA)), .05, .06, { tipe: 'square', saring: 3600, t: .1 + i * .075 }); },
  lemari() { derit(240, 420, .55, .06); desis(.05, .4, 1700); logam(1250, .35, .02, { t: .42 }); },
  lemariTutup() { derit(400, 230, .4, .045); nada(120, .1, .28, { tipe: 'sine', ke: 65, t: .45 }); desis(.05, .4, 800, { t: .45 }); },
  piala() { [[60, 0], [64, .13], [67, .26], [72, .4]].forEach(([n, t], i) => { for (const k of [0, 7]) nada(hz(n + k), i > 2 ? .7 : .15, .08, { tipe: 'sawtooth', saring: 2400, t, a: .02 }); }); for (let i = 0; i < 9; i++) lonceng(hz(84 + pilih(PENTA)), .03, { t: .5 + i * .07, pan: acak(-.6, .6) }); suku('u', .12, 120, 170, .3, .95); suku('a', .3, 172, 140, .32, 1.06); suku('u', .28, 138, 98, .26, 1.34); },
  botol() { desis(.05, .4, 2100); nada(520, .06, .1, { tipe: 'sine', ke: 1250 }); },
  teguk(i) { nada(210 + i * 45, .14, .28, { tipe: 'sine', ke: 120 + i * 30 }); nada(480 + i * 70, .07, .11, { tipe: 'sine', ke: 820 + i * 80, t: .09 }); },
  lega() { suku('a', .75, 158, 88, .32); desis(.6, .06, 1500, { a: .2 }); },
  sakelar(nyala) { desis(.02, .8, 2500); nada(190, .05, .3, { tipe: 'square', saring: 1500 }); if (nyala) { [.08, .2, .27].forEach(t => desis(.035, .2, 5200, { t })); nada(110, .5, .07, { tipe: 'sawtooth', ke: 220, saring: 900, t: .1 }); } else { nada(320, .75, .16, { tipe: 'sawtooth', ke: 42, saring: 1300 }); suku('u', .5, 150, 105, .26, .65); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) nada(4300, .03, .016, { tipe: 'sine', t: 1.5 + i * .55 + k * .045, pan: .6 }); } },
  pintu() { desis(.05, .6, 1300); nada(145, .08, .28, { tipe: 'sine', ke: 80 }); derit(190, 340, .4, .05, { t: .06 }); },
  rapi() { desis(.65, .3, 380, { ke: 3400, a: .3 }); [0, 2, 4, 7, 9, 12, 14, 16].forEach((n, i) => { nada(hz(67 + n), .2, .11, { tipe: 'sine', t: i * .075, pan: -.7 + i * .2 }); nada(hz(67 + n) * 4, .05, .03, { tipe: 'sine', t: i * .075 }); }); lonceng(hz(91), .09, { t: .68 }); },
  hei() { suku('e', .1, 170, 215, .34); suku('i', .16, 212, 165, .28, .09); }
};

const kick = s => { nada(150, .2, .55, { s, tipe: 'sine', ke: 42, dalam: .1, gema: 0 }); desis(.012, .3, 3000, { s, gema: 0 }); };
const tepuk = s => { for (const t of [0, .012, .024]) desis(.11, .2, 1700, { s, t }); };
const hat = (s, v = .1, d = .04) => desis(d, v, 8200, { s, jenis: 'highpass', gema: .05 });
const dut = (s, f = 88, v = .5) => nada(f, .24, v, { s, tipe: 'sine', ke: f * 1.55, dalam: .12, gema: .1 });
const tak = (s, v = .3) => { nada(620, .05, v * .6, { s, ke: 420 }); desis(.04, v, 2300, { s, q: 2 }); };
const AKOR = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
function frasa(tangga, isi) { const buat = () => { let n = 4; return Array.from({ length: 16 }, (_, i) => { if (Math.random() > (i % 4 ? isi : .85)) return null; n = Math.max(0, Math.min(tangga.length - 1, n + Math.floor(acak(-2, 3)))); return tangga[n]; }); }; const a = buat(), b = buat(); return [a, a, b, a]; }
const LAGU = [
  () => { const m = frasa([69, 72, 74, 76, 79, 81, 84], .3); return (i, b, s) => { const c = AKOR[b]; if (i % 4 === 0) kick(s); if (i % 4 === 2) { hat(s, .15, .07); nada(hz(c[0] - 12), .16, .3, { s, tipe: 'sawtooth', saring: 700, gema: 0 }); } if (i % 8 === 4) tepuk(s); if ([3, 6, 11, 14].includes(i)) c.forEach(n => nada(hz(n + 12), .13, .055, { s, tipe: 'sawtooth', saring: 2600 })); if (m[b][i]) nada(hz(m[b][i]), .15, .1, { s, saring: 3500 }); }; },
  () => { const m = frasa([72, 74, 76, 79, 81, 84, 86, 88], .45); return (i, b, s) => { const c = AKOR[b]; nada(hz(c[i % 3] + 12), .07, .05, { s, tipe: 'square', gema: .1 }); if (i % 4 === 0 || i === 14) nada(hz(c[0] - 12), .13, .28, { s, tipe: 'triangle', gema: 0 }); if (i % 8 === 0) nada(190, .1, .4, { s, tipe: 'square', ke: 45, saring: 900, gema: 0 }); if (i % 8 === 4) desis(.1, .28, 2600, { s, gema: 0 }); if (i % 2) desis(.02, .1, 7000, { s, gema: 0 }); if (m[b][i]) nada(hz(m[b][i]), .11, .085, { s, tipe: 'square', getar: .012, laju: 8 }); }; },
  () => { const m = frasa([69, 71, 72, 74, 76, 77, 80, 81], .42); return (i, b, s) => { const d = [57, 57, 50, 52][b]; if (i === 0) { nada(hz(33), 1.1, .3, { s, tipe: 'sine' }); logam(196, .8, .03, { s }); } if ([0, 6, 8, 14].includes(i)) dut(s, i % 8 ? 104 : 82); if ([2, 3, 5, 10, 11, 13].includes(i)) tak(s, i % 2 ? .16 : .3); if (b === 3 && i > 11) tak(s, .34); if (i % 4 === 2) hat(s, .11); if ([0, 4, 7, 8, 12].includes(i)) nada(hz(d - 12 + (i === 7 || i === 12 ? 7 : 0)), .19, .27, { s, saring: 800, gema: 0 }); if (m[b][i]) { nada(hz(m[b][i] + 12), .24, .09, { s, tipe: 'sine', getar: .018, laju: 6.5, a: .02 }); desis(.12, .015, 3200, { s }); } }; }
];
export function mulaiIrama(ke) {
  hentikanIrama(); if (!ac) return; let n = ke; if (n === undefined) do n = Math.floor(Math.random() * LAGU.length); while (n === laguLalu); laguLalu = n;
  const main = LAGU[n](), awal = ac.currentTime + .03; let k = 0;
  const isi = sampai => { while (awal + k * .125 < sampai) { const s = awal + k * .125; if (s > ac.currentTime - .05) { main(k % 16, Math.floor(k / 16) % 4, s); if (k % 64 === 60 && ke === undefined) bunyikan.hei(); } k++; } };
  if (ke !== undefined) { isi(ac.currentTime + 8); return; } isi(ac.currentTime + .12); musik = setInterval(() => isi(ac.currentTime + .14), 30);
}
export function hentikanIrama() { clearInterval(musik); musik = null; }
