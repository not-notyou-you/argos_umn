// lab.js
import * as THREE from 'three';
import { LOGO_ARGOS, LOGO_IO } from './aset.js';

export const RUANG = { lebar: 7.2, panjang: 8, tinggi: 2.85 };
const { lebar: L, panjang: P, tinggi: T } = RUANG;
const C = { dinding: 0xf2efe9, tirai: 0x83868d, hitam: 0x24262b, arang: 0x35383f, meja: 0xe9e8e5, kayu: 0x6b3f28, pinus: 0xe0b56f, abu: 0xc9c8c6, layar: 0x101319, emas: 0xe3b52b, biru: 0x2b46b8, hijau: 0x3f9a3a, oranye: 0xc4532b, abuKursi: 0x6d7077 };

let benih = 11;
const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

function kanvas(w, h, gambar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  gambar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const muat = src => new Promise((ok, gagal) => {
  const i = new Image();
  i.onload = () => ok(i); i.onerror = gagal; i.src = src;
});

export async function buatLab() {
  const [logoArgos, logoIO] = await Promise.all([muat(LOGO_ARGOS), muat(LOGO_IO)]);
  const lab = new THREE.Group();
  const grup = {};
  for (const n of ['isi', 'utara', 'selatan', 'barat', 'timur', 'atap']) { grup[n] = new THREE.Group(); grup[n].name = n; lab.add(grup[n]); }
  const layar = {};

  const mat = {};
  const warna = c => mat[c] || (mat[c] = new THREE.MeshLambertMaterial({ color: c }));
  const mesh = (g, c, x, y, z, induk) => { const m = new THREE.Mesh(g, warna(c)); m.position.set(x, y, z); induk.add(m); return m; };
  const kotak = (w, h, d, c, x, y, z, induk = grup.isi) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, induk);
  const tabung = (r1, r2, h, c, x, y, z, induk = grup.isi, s = 12) => mesh(new THREE.CylinderGeometry(r1, r2, h, s), c, x, y + h / 2, z, induk);
  const kumpulan = (x, y, z, ry, induk = grup.isi) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; induk.add(g); return g; };
  const bidang = (w, h, tex, x, y, z, ry, induk, opsi = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), opsi.nyala ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshLambertMaterial({ map: tex, transparent: !!opsi.tembus }));
    m.position.set(x, y, z); m.rotation.y = ry; m.userData.tetap = true; induk.add(m); return m;
  };

  const karpet = kanvas(1024, 1024, (g, w, h) => {
    g.fillStyle = '#a7a5a2'; g.fillRect(0, 0, w, h);
    const tona = ['#8f8e8d', '#b9b5ae', '#9b9a99', '#c4bfb6', '#848487'];
    for (let i = 0; i < 9000; i++) {
      g.globalAlpha = .28; g.fillStyle = tona[Math.floor(acak() * 5)];
      const x = acak() * w, y = acak() * h, p = 14 + acak() * 46;
      g.fillRect(x, y, 3, p); if (y + p > h) g.fillRect(x, y - h, 3, p);
    }
  });
  karpet.wrapS = karpet.wrapT = THREE.RepeatWrapping; karpet.repeat.set(L / 2, P / 2);
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(L, P), new THREE.MeshLambertMaterial({ map: karpet }));
  lantai.rotation.x = -Math.PI / 2; lantai.position.set(L / 2, 0, P / 2); lantai.userData.tetap = true; lab.add(lantai);

  const dinding = (w, x, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, T), new THREE.MeshLambertMaterial({ color: C.dinding, emissive: 0x4a4845 }));
    m.position.set(x, T / 2, z); m.rotation.y = ry; m.userData.tetap = true; lab.add(m);
  };
  dinding(L, L / 2, 0, 0); dinding(L, L / 2, P, Math.PI); dinding(P, 0, P / 2, Math.PI / 2); dinding(P, L, P / 2, -Math.PI / 2);
  kotak(L, .1, .02, C.abu, L / 2, 0, .01, grup.utara); kotak(L - 1.2, .1, .02, C.abu, L / 2 + .6, 0, P - .01, grup.selatan);
  kotak(.02, .1, P, C.abu, .01, 0, P / 2, grup.barat); kotak(.02, .1, P, C.abu, L - .01, 0, P / 2, grup.timur);

  const plafon = kanvas(1024, 1024, (g, w, h) => {
    g.fillStyle = '#efece6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9c6c0'; g.lineWidth = 5;
    for (let i = 0; i <= 4; i++) { const p = i * w / 4; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  });
  plafon.wrapS = plafon.wrapT = THREE.RepeatWrapping; plafon.repeat.set(L / 2.4, P / 2.4);
  const atas = new THREE.Mesh(new THREE.PlaneGeometry(L, P), new THREE.MeshBasicMaterial({ map: plafon, color: 0xf4f4f4 }));
  atas.rotation.x = Math.PI / 2; atas.position.set(L / 2, T, P / 2); atas.userData.tetap = true; grup.atap.add(atas);
  const TS = 2.6, B = .75;
  kotak(L, T - TS, B, 0xe9e6e0, L / 2, TS, B / 2, grup.atap); kotak(L, T - TS, B, 0xe9e6e0, L / 2, TS, P - B / 2, grup.atap);
  kotak(B, T - TS, P - 2 * B, 0xe9e6e0, B / 2, TS, P / 2, grup.atap); kotak(B, T - TS, P - 2 * B, 0xe9e6e0, L - B / 2, TS, P / 2, grup.atap);
  const nyala = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const [x, z] of [[1.9, 3], [5.3, 3], [1.9, 5.9], [5.3, 5.9]]) for (const s of [-.16, .16]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, 1.15), nyala); m.position.set(x + s, T - .015, z); m.userData.tetap = true; grup.atap.add(m);
  }
  for (const [x, z] of [[2.6, 2], [6, 4.4], [2.6, 5], [4.5, 6.6]]) { kotak(.5, .03, .5, 0xd8d5cf, x, T - .03, z, grup.atap); for (let i = -2; i < 3; i++) kotak(.4, .02, .03, 0x6a6a6a, x, T - .045, z + i * .08, grup.atap); }
  tabung(.13, .13, .03, 0xe4dfc4, 3.7, T - .03, 5.6, grup.atap, 20);
  for (const [x, z0, z1] of [[1.1, 1.2, 4.6], [4.6, 1.4, 5.8]]) {
    kotak(.045, .045, z1 - z0, C.hitam, x, T - .06, (z0 + z1) / 2, grup.atap);
    for (let i = 0; i < 4; i++) { const z = z0 + .3 + i * (z1 - z0 - .6) / 3; const s = tabung(.05, .05, .2, 0xf4f2ee, x, T - .3, z, grup.atap, 12); s.rotation.z = i % 2 ? .35 : -.35; }
  }

  kotak(.42, T, .5, C.dinding, .21, 0, .25, grup.utara);
  const nP = 5, wP = (L - .55) / nP;
  for (let i = 0; i < nP; i++) kotak(wP - .02, 1.62, .03, C.tirai, .5 + wP * (i + .5), .95, .05, grup.utara);
  kotak(L - .55, .05, .06, 0xdedcd8, .5 + (L - .55) / 2, .9, .06, grup.utara);
  kotak(L - .55, .06, .08, 0x9b9da2, .5 + (L - .55) / 2, 2.55, .06, grup.utara);

  const garisKota = g => { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let y = 90; y < 480; y += 78) { g.beginPath(); g.moveTo(50, y); g.lineTo(910, y); g.stroke(); } };
  const isiLayar = {
    argos: (g, w, h) => { g.fillStyle = '#26292f'; g.fillRect(0, 0, w, h); const t = h * .8, l = t * logoArgos.width / logoArgos.height; g.drawImage(logoArgos, (w - l) / 2, h * .1, l, t); },
    io: (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const t = h * .92; g.drawImage(logoIO, (w - t) / 2, h * .04, t, t); },
    batang: (g, w, h) => { g.fillStyle = '#14313a'; g.fillRect(0, 0, w, h); garisKota(g); [.3, .42, .38, .56, .63, .78, .9].forEach((v, i) => { g.fillStyle = i > 4 ? '#f79552' : '#66b5c5'; g.fillRect(90 + i * 115, h - 60 - v * 380, 74, v * 380); }); },
    garis: (g, w, h) => {
      g.fillStyle = '#1c1f26'; g.fillRect(0, 0, w, h); garisKota(g);
      [['#66b5c5', 340, 90, .9], ['#f79552', 250, 70, 1.7]].forEach(([c, y, a, f]) => { g.strokeStyle = c; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 14; i++) { const x = 60 + i * 60; g.lineTo(x, y - i * 9 + Math.sin(i * f) * a * .6); } g.stroke(); });
    }
  };
  const buatLayar = (nama, w, h, x, y, z, ry, isi, induk = grup.isi) => {
    const g = kumpulan(x, y, z, ry, induk); g.name = 'tv_' + nama;
    kotak(w, h, .06, C.layar, 0, -h / 2, 0, g);
    layar[nama] = bidang(w - .05, h - .05, kanvas(960, Math.round(960 * (h - .05) / (w - .05)), isiLayar[isi]), 0, 0, .035, 0, g, { nyala: true });
    return g;
  };

  const papan = buatLayar('interaktif', 1.75, 1.05, 1.62, 1.5, .5, 0, 'argos');
  kotak(.7, .06, .1, C.hitam, 0, .55, 0, papan);
  kotak(.62, .95, .32, C.hitam, 1.62, .03, .42); kotak(1.05, .05, .6, C.hitam, 1.62, 0, .48);
  const tv = [['tv1', 4.32, .3, 0, 'batang'], ['tv2', 5.82, .3, 0, 'argos'], ['tv3', L - .3, 1.22, -Math.PI / 2, 'garis'], ['tv4', L - .3, 2.72, -Math.PI / 2, 'io']];
  for (const [n, x, z, r, isi] of tv) {
    const g = buatLayar(n, 1.44, .84, x, 1.78, z, r, isi);
    kotak(.06, 1.75, .05, C.hitam, -.09, -1.75, -.06, g); kotak(.06, 1.75, .05, C.hitam, .09, -1.75, -.06, g); kotak(.9, .05, .45, C.hitam, 0, -1.78, .02, g);
  }

  const kaca = new THREE.MeshLambertMaterial({ color: 0xbfd9de, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false });
  const lembarKaca = (w, h, x, y, z, ry, induk = grup.isi) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), kaca); m.position.set(x, y, z); m.rotation.y = ry; m.layers.set(1); m.userData.tetap = true; induk.add(m); };
  const SX = 3.15, SZ = 4.1;
  kotak(.09, T - .04, .09, C.hitam, SX, 0, SZ); kotak(.05, TS, .05, C.hitam, SX, 0, .08); kotak(.05, .04, SZ, C.hitam, SX, 0, SZ / 2);
  kotak(.07, .08, SZ - .8, C.hitam, SX, T - .12, .8 + (SZ - .8) / 2); kotak(.07, .08, .8, C.hitam, SX, TS - .1, .4); kotak(.07, T - TS + .04, .07, C.hitam, SX, TS - .1, .8);
  for (let i = 0; i < 3; i++) lembarKaca(SZ / 3 - .02, 2.45, SX, 1.27, SZ / 3 * (i + .5), Math.PI / 2);

  const kursiKerja = (x, z, ry) => {
    const g = kumpulan(x, 0, z, ry); g.name = 'kursi_kerja';
    for (let i = 0; i < 5; i++) { const k = kumpulan(0, 0, 0, i * 1.2566, g); const b = kotak(.3, .035, .05, C.hitam, .16, .07, 0, k); b.rotation.z = -.12; tabung(.032, .032, .06, C.hitam, .3, 0, 0, k, 8).rotation.x = 0; }
    tabung(.03, .03, .3, C.arang, 0, .1, 0, g, 8); kotak(.48, .08, .46, C.hitam, 0, .42, 0, g);
    const s = kumpulan(0, .5, .22, 0, g); s.rotation.x = .12;
    kotak(.44, .05, .04, C.hitam, 0, .52, 0, s); kotak(.05, .5, .04, C.hitam, -.2, .06, 0, s); kotak(.05, .5, .04, C.hitam, .2, .06, 0, s); kotak(.4, .22, .05, C.arang, 0, .08, .01, s); kotak(.36, .24, .015, 0x4a4e57, 0, .29, 0, s); kotak(.07, .3, .05, C.hitam, 0, -.12, .04, s);
    for (const k of [-.27, .27]) { kotak(.04, .2, .04, C.hitam, k, .46, .02, g); kotak(.06, .03, .26, C.hitam, k, .65, -.02, g); }
  };
  const kursiWarna = (x, z, ry, c) => {
    const g = kumpulan(x, 0, z, ry); g.name = 'kursi_warna';
    for (let i = 0; i < 5; i++) { const k = kumpulan(0, 0, 0, i * 1.2566, g); kotak(.27, .035, .05, C.hitam, .14, .07, 0, k); tabung(.03, .03, .06, C.hitam, .27, 0, 0, k, 8); }
    tabung(.03, .03, .3, C.hitam, 0, .1, 0, g, 8);
    const d = tabung(.25, .22, .08, c, 0, .41, 0, g, 16); d.scale.z = .95;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, .06, 18), warna(c)); b.rotation.x = Math.PI / 2 + .14; b.position.set(0, .73, .25); b.scale.z = 1.12; g.add(b);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.245, .205, .025, 18), warna(C.hitam)); p.rotation.x = Math.PI / 2 + .14; p.position.set(0, .725, .287); p.scale.z = 1.13; g.add(p);
    kotak(.07, .3, .03, C.hitam, 0, .4, .27, g);
  };
  const logoKomputer = kanvas(512, 297, isiLayar.argos);
  const monitor = (x, z, ry, w = .56) => {
    const g = kumpulan(x, .75, z, ry); g.name = 'monitor';
    kotak(.22, .015, .16, C.hitam, 0, 0, 0, g); kotak(.05, .16, .03, C.hitam, 0, 0, -.02, g); kotak(w, w * .58, .03, C.layar, 0, .12, 0, g);
    bidang(w - .03, w * .58 - .03, logoKomputer, 0, .12 + w * .29, .017, 0, g, { nyala: true });
    kotak(.42, .02, .13, C.hitam, 0, 0, .23, g);
    kotak(.06, .025, .09, C.hitam, .3, 0, .23, g);
  };
  const cpu = (x, z, ry, h = .4) => { const g = kumpulan(x, .75, z, ry); g.name = 'cpu'; kotak(.18, h, .38, C.arang, 0, 0, 0, g); kotak(.15, h - .04, .01, C.hitam, 0, .02, .195, g); kotak(.03, .03, .01, 0x66b5c5, 0, h - .08, .202, g); };
  const meja = (x, z, w, d, ry) => {
    const g = kumpulan(x, 0, z, ry); g.name = 'meja';
    kotak(w, .035, d, C.meja, 0, .715, 0, g);
    kotak(w - .04, .04, .04, C.hitam, 0, .675, d / 2 - .04, g); kotak(w - .04, .04, .04, C.hitam, 0, .675, -d / 2 + .04, g);
    for (const s of [-1, 1]) { const kx = s * (w / 2 - .04); kotak(.045, .7, .045, C.hitam, kx, 0, d / 2 - .04, g); kotak(.045, .7, .045, C.hitam, kx, 0, -d / 2 + .04, g); kotak(.045, .045, d - .08, C.hitam, kx, 0, 0, g); }
  };

  meja(4.32, .62, 1.4, .66, 0); meja(5.74, .62, 1.4, .66, 0); meja(L - .5, 1.25, 1.36, .66, Math.PI / 2); meja(L - .5, 2.63, 1.36, .66, Math.PI / 2);
  monitor(4.2, .58, 0); monitor(5.35, .58, 0); cpu(5.95, .55, 0, .46); cpu(L - .5, 1.2, -Math.PI / 2, .5); monitor(L - .45, 1.75, -Math.PI / 2, .5); monitor(L - .45, 2.75, -Math.PI / 2);
  kursiKerja(4.2, 1.3, .1); kursiKerja(5.4, 1.32, -.12); kursiKerja(L - 1.22, 1.75, Math.PI / 2 + .15 - Math.PI); kursiKerja(L - 1.25, 2.75, -Math.PI / 2 - .2);

  meja(L - .42, 5.6, 1.36, .7, Math.PI / 2); meja(L - .42, 7, 1.36, .7, Math.PI / 2); meja(5.75, P - .4, 2, .7, 0);
  monitor(L - .38, 5.3, -Math.PI / 2); cpu(L - .4, 5.82, -Math.PI / 2, .38); monitor(L - .3, 6.3, -Math.PI / 2, .56);
  const lap = kumpulan(L - .58, .75, 6.3, -Math.PI / 2); lap.name = 'laptop'; kotak(.34, .018, .23, C.arang, 0, 0, .06, lap);
  const tutup = kumpulan(0, .018, -.05, 0, lap); tutup.rotation.x = -.3; tutup.name = 'tutup'; kotak(.34, .22, .012, C.arang, 0, 0, 0, tutup);
  bidang(.31, .19, logoKomputer, 0, .11, .008, 0, tutup, { nyala: true });
  kursiKerja(L - 1.25, 5.3, -Math.PI / 2 + .1); kursiKerja(L - 1.28, 6.3, -Math.PI / 2 - .15); kursiKerja(5.45, P - 1.1, Math.PI + .2);
  monitor(5.55, P - .38, Math.PI); cpu(5.05, P - .4, Math.PI, .4);

  const rak = (x, y, z, ry, w, h, d, induk) => {
    const g = kumpulan(x, y, z, ry, induk); g.name = 'rak_server';
    kotak(w, h, d, C.arang, 0, 0, 0, g); kotak(w - .06, h - .08, .012, 0x15181d, 0, .04, d / 2 + .004, g);
    for (let i = 0; i < 3; i++) { const yy = h * (.28 + i * .2); kotak(w - .16, .045, .01, 0x4a4e57, 0, yy, d / 2 + .013, g); for (let k = 0; k < 6; k++) kotak(.018, .018, .008, [0x66b5c5, 0xf79552, 0x7ad27a][(k + i) % 3], -w / 2 + .14 + k * .05, yy + .013, d / 2 + .021, g); }
    kotak(.03, .1, .02, 0xe8e8e8, -w / 2 + .05, h / 2 - .05, d / 2 + .015, g);
  };
  rak(L - .4, .75, P - .42, -Math.PI / 2 - .5, .62, .6, .5, grup.isi); kotak(.14, .17, .03, 0xffffff, L - .4, 1.35, P - .42);
  rak(L - .24, 1.72, P - 1.05, -Math.PI / 2, .6, .5, .45, grup.timur);

  const LX = 3.75, lemari = kumpulan(LX, 0, P - .24, Math.PI); lemari.name = 'lemari_piala';
  kotak(1.1, .08, .44, C.abu, 0, 0, 0, lemari); kotak(1.1, .06, .44, C.abu, 0, 1.92, 0, lemari); kotak(1.1, 1.9, .03, 0xb5b3b1, 0, .04, -.2, lemari);
  for (const s of [-.535, .535]) kotak(.03, 1.9, .44, C.abu, s, .04, 0, lemari);
  for (const y of [.42, .8, 1.18, 1.56]) kotak(1.04, .025, .36, 0xe3e2e0, 0, y, -.02, lemari);
  for (const s of [-1, 1]) { const cx = -s * .27, pt = kumpulan(s * .535, 0, .2, 0, lemari); pt.name = 'pintu'; pt.userData.s = s; for (const x of [-.24, .24]) kotak(.05, 1.84, .03, C.abu, cx + x, .08, 0, pt); kotak(.53, .07, .03, C.abu, cx, 1.85, 0, pt); kotak(.53, .07, .03, C.abu, cx, .08, 0, pt); kotak(.02, .12, .02, C.hitam, cx - s * .2, .95, .02, pt); lembarKaca(.44, 1.7, cx, 1, 0, 0, pt); }
  const piala = (x, y, c, s = 1) => { kotak(.09 * s, .03, .07, c, x, y, 0, lemari); tabung(.012, .02, .1 * s, c, x, y + .03, 0, lemari, 6); tabung(.055 * s, .02, .1 * s, c, x, y + .12 * s, 0, lemari, 8); };
  const plakat = (x, y, c, w = .12, h = .17) => { kotak(w, h, .04, c, x, y, 0, lemari).rotation.x = -.12; kotak(w * .6, h * .3, .01, 0xd9dbe2, x, y + h * .4, .03, lemari).rotation.x = -.12; };
  { const pg = kumpulan(.38, .825, 0, 0, lemari); pg.name = 'piala_ambil'; kotak(.1, .03, .07, C.emas, 0, 0, 0, pg); tabung(.013, .02, .11, C.emas, 0, .03, 0, pg, 8); tabung(.068, .022, .12, C.emas, 0, .13, 0, pg, 10); for (const q of [-1, 1]) kotak(.03, .05, .014, C.emas, q * .076, .17, 0, pg); } piala(.24, .825, C.emas); piala(.1, .825, C.emas, 1.1); plakat(-.16, .825, C.biru, .13, .22); plakat(-.38, .825, 0x2c7f9b, .13, .2);
  plakat(.38, 1.585, 0xaeb6bd, .16, .16); plakat(.14, 1.585, C.arang, .13, .2); piala(-.14, 1.585, C.emas, .9); for (let i = 0; i < 4; i++) tabung(.025, .03, .1, C.hitam, -.26 - i * .07, 1.585, .02 * (i % 2), lemari, 8);
  plakat(.36, .445, C.arang); plakat(.16, .445, C.arang); plakat(-.14, .445, 0x4c5a86, .15, .16); plakat(-.36, .445, C.arang); kotak(.3, .12, .2, C.biru, .28, .09, 0, lemari);

  kotak(.13, .09, .03, 0x1f9a68, 2.72, 1.3, P - .015, grup.selatan); kotak(.09, .09, .04, 0x5b5f66, 2.56, 1.3, P - .02, grup.selatan); kotak(.09, .13, .05, 0xffffff, 2.4, 1.26, P - .02, grup.selatan); kotak(.08, .08, .02, 0xffffff, 2.2, 1.3, P - .01, grup.selatan); kotak(.08, .08, .02, 0xffffff, 2.06, 1.3, P - .01, grup.selatan);
  const stiker = tabung(.06, .06, .01, 0x2f66c4, 2.2, 1.49, P - .01, grup.selatan, 20); stiker.rotation.x = Math.PI / 2;
  const tong = kumpulan(2.05, 0, P - .24, 0); tong.name = 'tempat_sampah'; kotak(.28, .42, .26, 0x8d939b, 0, 0, 0, tong); kotak(.31, .05, .29, C.arang, 0, .42, 0, tong); kotak(.24, .05, .22, 0xa7adb5, 0, .46, 0, tong).rotation.x = .18;

  const kusen = 0x4a2e22;
  kotak(.09, 2.45, .09, kusen, 1.6, 0, P - .04, grup.selatan); kotak(.09, 2.45, .09, kusen, .5, 0, P - .04, grup.selatan); kotak(1.19, .09, .09, kusen, 1.05, 2.4, P - .04, grup.selatan);
  kotak(1.02, 2.4, .02, 0x9fb0ae, 1.05, 0, P - .01, grup.selatan); lembarKaca(1, 2.38, 1.05, 1.2, P - .05, 0, grup.selatan);
  tabung(.018, .018, 1.1, 0xd7dadd, 1.46, .6, P - .13, grup.selatan, 10); kotak(.03, .03, .08, 0xb9bdc1, 1.46, .8, P - .09, grup.selatan); kotak(.03, .03, .08, 0xb9bdc1, 1.46, 1.5, P - .09, grup.selatan);

  const roll = kumpulan(.34, 0, P - .95, Math.PI / 2 + .25); roll.name = 'banner_io';
  kotak(.8, .07, .12, 0xc7c9cc, 0, 0, 0, roll); kotak(.05, .03, .34, 0xc7c9cc, -.25, 0, .03, roll); kotak(.05, .03, .34, 0xc7c9cc, .25, 0, .03, roll); kotak(.76, 1.9, .015, 0x1f3540, 0, .06, -.02, roll);
  bidang(.76, 1.9, kanvas(512, 1280, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, '#2c4a55'); d.addColorStop(1, '#16242c'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 20; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineTo(256 + Math.cos(a) * 88, 150 + Math.sin(a) * 88); } g.closePath(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(246, 112, 20, 76);
    g.textAlign = 'center'; g.font = '800 52px sans-serif'; g.fillText('THE IO', 256, 300); g.font = '600 25px sans-serif'; g.fillText('FOUNDATION', 256, 334);
    const pita = (y, t, x) => { g.fillStyle = '#f2a01f'; g.fillRect(x, y, 300, 66); g.fillStyle = '#fff'; g.font = '800 44px sans-serif'; g.fillText(t, x + 150, y + 49); };
    const baris = (y, n) => { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < n; i++) { const p = 260 + (i * 71 % 110); g.fillRect(256 - p / 2, y + i * 30, p, 10); } };
    pita(410, 'VISION', 0); baris(510, 4); pita(680, 'MISSION', 212); baris(780, 4);
    g.fillStyle = '#fff'; g.fillRect(186, 930, 140, 140); g.fillStyle = '#1f3540'; for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) if (acak() > .5) g.fillRect(195 + a * 14, 939 + b * 14, 13, 13);
    baris(1110, 3);
  }), 0, 1.01, -.008, 0, roll);

  kotak(.09, .28, .3, 0xffffff, .045, 1.32, 6.05, grup.barat); kotak(.02, .12, .2, 0x8fa6b8, .09, 1.44, 6.05, grup.barat); kotak(.02, .05, .16, 0xd64b3a, .092, 1.36, 6.05, grup.barat);
  kotak(.012, .85, .62, 0xe6ecec, .02, 1.15, 5.25, grup.barat); for (const [y, z] of [[1.17, 4.97], [1.17, 5.53], [1.97, 4.97], [1.97, 5.53]]) kotak(.02, .025, .025, 0x9aa0a6, .03, y, z, grup.barat);
  const WZ = 2.95, WW = 3.1;
  kotak(.02, 1.3, WW, 0xf8f8f8, .03, .95, WZ, grup.barat); kotak(.05, .09, WW + .18, C.kayu, .03, .87, WZ, grup.barat); kotak(.05, .09, WW + .18, C.kayu, .03, 2.24, WZ, grup.barat); kotak(.05, 1.4, .09, C.kayu, .03, .9, WZ - WW / 2 - .04, grup.barat); kotak(.05, 1.4, .09, C.kayu, .03, .9, WZ + WW / 2 + .04, grup.barat); kotak(.09, .025, .4, C.kayu, .08, .95, WZ + 1.2, grup.barat); kotak(.04, .03, .13, C.hitam, .09, .975, WZ + 1.2, grup.barat);
  layar.papanTulis = bidang(WW - .02, 1.28, kanvas(1550, 640, (g, w, h) => { g.fillStyle = '#fbfbfb'; g.fillRect(0, 0, w, h); }), .045, 1.6, WZ, Math.PI / 2, grup.barat);
  layar.papanTulis.material.emissive.set(0x4c4c4c);
  const jam = tabung(.16, .16, .04, 0xf4eed8, .03, 2.4, 4.35, grup.barat, 24); jam.rotation.z = Math.PI / 2; jam.position.y = 2.45; kotak(.01, .1, .012, C.hitam, .055, 2.45, 4.35, grup.barat); kotak(.01, .012, .08, C.hitam, .055, 2.445, 4.31, grup.barat);

  const MX = 1.6, MZ = 2.75;
  kotak(1.2, .04, 2.6, C.meja, MX, .71, MZ); kotak(1, .05, 2.3, C.arang, MX, .66, MZ);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const k = kotak(.05, .68, .05, C.hitam, MX + sx * .42, 0, MZ + sz * 1.05); k.rotation.x = sz * -.1; k.rotation.z = sx * .1; }
  for (const z of [1.95, 2.75, 3.55]) { kursiKerja(MX + .92, z, -Math.PI / 2 + Math.PI + (z - 2.7) * .12); kursiKerja(MX - .92, z, -Math.PI / 2 + (z - 2.7) * .1); }
  kursiKerja(MX + .05, MZ + 1.72, .08);
  for (const [z, w] of [[2.35, 0xd9dbde], [2.95, 0xb9c07a]]) { const g = kumpulan(MX - .28, .75, z, Math.PI / 2 + Math.PI); kotak(.32, .016, .22, w, 0, 0, .06, g); const t = kumpulan(0, .016, -.05, 0, g); t.rotation.x = -.32; t.name = 'tutup'; g.name = 'laptop_meja'; kotak(.32, .21, .012, w, 0, 0, 0, t); bidang(.3, .19, logoKomputer, 0, .105, .008, 0, t, { nyala: true }); }
  { const b = kumpulan(MX + .1, .75, 1.75, 0); b.name = 'botol'; tabung(.035, .035, .2, 0x5b62a8, 0, 0, 0, b); tabung(.022, .022, .04, 0xe6e6ee, 0, .2, 0, b); }

  const BX = 1.45, BZ = 5.9;
  tabung(.56, .54, .045, C.pinus, BX, .7, BZ, grup.isi, 32); kotak(.12, .7, .5, C.hitam, BX, 0, BZ); kotak(.5, .7, .12, C.hitam, BX, 0, BZ); tabung(.34, .34, .03, C.hitam, BX, 0, BZ, grup.isi, 20);
  for (const [a, c] of [[Math.PI * .5, C.oranye], [Math.PI * 1.02, C.hijau], [Math.PI * 1.52, C.abuKursi], [Math.PI * 1.98, C.biru]]) kursiWarna(BX - Math.sin(a) * .82, BZ + Math.cos(a) * .82, -a, c);

  const xb = kumpulan(L - .36, 0, 4.05, -Math.PI / 2 - .12); xb.name = 'banner_biru';
  kotak(.6, 1.6, .012, 0x2a3596, 0, .1, 0, xb); kotak(.03, .02, .5, C.hitam, -.2, .02, 0, xb); kotak(.03, .02, .5, C.hitam, .2, .02, 0, xb);
  bidang(.6, 1.6, kanvas(384, 1024, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#27307f'); d.addColorStop(.7, '#2f3fb4'); d.addColorStop(1, '#6fb7ea'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; [300, 270, 180].forEach((p, i) => g.fillRect(192 - p / 2, 42 + i * 30, p, 15));
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 40; i++) { const kiri = i < 18; g.fillRect(kiri ? 24 : 150, 190 + i * 17, kiri ? 190 : 205, 6); }
    for (const [x, y] of [[238, 190], [238, 290], [238, 390], [24, 520], [24, 620]]) { g.fillStyle = '#efe7dc'; g.fillRect(x, y, 118, 84); g.fillStyle = '#c0493f'; g.fillRect(x + 44, y + 12, 62, 60); }
  }), 0, .9, .01, 0, xb);
  bidang(.55, .8, kanvas(352, 512, (g, w, h) => { g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 70 + (i % 3) * 106, y = 78 + Math.floor(i / 3) * 122; g.strokeStyle = i < 3 ? '#3a7a9c' : '#c8402f'; g.lineWidth = 9; g.beginPath(); g.arc(x, y, 36, 0, 7); g.stroke(); g.fillStyle = '#4c5056'; g.fillRect(x - 14, y - 12, 28, 24); } g.fillStyle = '#f0c02c'; g.fillRect(20, 268, 312, 26); g.fillStyle = '#9ba0a6'; for (let i = 0; i < 9; i++) g.fillRect(20, 318 + i * 19, 150 + (i * 47 % 150), 7); }), L - .012, 1.85, 4.55, -Math.PI / 2, grup.timur);

  lab.updateMatrixWorld(true);
  return { lab, grup, layar };
}

export function terapkanSudutPandang(grup, p) {
  grup.utara.visible = p.z > 0; grup.selatan.visible = p.z < P; grup.barat.visible = p.x > 0; grup.timur.visible = p.x < L; grup.atap.visible = p.y < T;
}
