// main.js
import * as THREE from 'three';
import { buatLab, terapkanSudutPandang } from './lab.js';
import { buatGaris } from './panggung.js';
import { buatTokoh, SKALA } from './tokoh.js';
import { buatTampilan } from './tampilan.js';
import { ratakan, dorongDiam, cariJalan, buatBarang, R, L } from './dunia.js';
import { BENDA } from './data.js';
import { siapkan, aturBunyi, aturTelinga, suasana, bicara, diam, bunyikan, mulaiIrama, hentikanIrama } from './suara.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { PI, sin, cos, abs, min, max, hypot, atan2, exp } = Math;
const mix = (a, b, t) => a + (b - a) * t, jepit = (x, a = 0, b = 1) => max(a, min(b, x)), ss = (a, b, x) => { x = jepit((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const sudut = a => atan2(sin(a), cos(a)), $ = id => document.getElementById(id), sentuh = matchMedia('(pointer:coarse)').matches;

const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2b2e34);
const camera = new THREE.PerspectiveCamera(50, 1, .1, 40); camera.layers.enable(1);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; $('panggung').append(renderer.domElement);
const kanvas = renderer.domElement;

const langit = new THREE.HemisphereLight(0xffffff, 0xd6d0c6, 2.35), surya = new THREE.DirectionalLight(0xfff4e4, 1.35), sisi = new THREE.DirectionalLight(0xcfe6ff, .55);
surya.position.set(2.2, 12, 7.5); surya.target.position.set(3.9, 0, 3.6); surya.castShadow = true; surya.shadow.mapSize.setScalar(sentuh ? 1024 : 2048); surya.shadow.radius = 3; surya.shadow.bias = -.0008; surya.shadow.normalBias = .02;
Object.assign(surya.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 }); sisi.position.set(8, 4, 1);
const pijarA = new THREE.PointLight(0xff8a3c, 0, 3.2, 1.6), pijarB = new THREE.PointLight(0x7fd0e6, 0, 6, 1.4); pijarB.position.set(5.6, 1.5, 1.6);
scene.add(langit, surya, surya.target, sisi, pijarA, pijarB);

const bahan = new THREE.MeshLambertMaterial({ vertexColors: true }), visor = { value: .35 };
const kulit = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
kulit.onBeforeCompile = s => { s.uniforms.visor = visor; s.vertexShader = 'attribute float nyala; varying float vNyala;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNyala = nyala;'); s.fragmentShader = 'uniform float visor; varying float vNyala;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * vNyala * visor;'); };

const [{ lab, grup, layar }, tokoh, tampilan] = await Promise.all([buatLab(), buatTokoh(kulit), buatTampilan()]);
lab.updateMatrixWorld(true);

const LAYAR = {}, tutup = {}, lap = [], barang = [], dinding = [], lampuAtap = [], posisi = V();
const layarSendiri = m => { m.material = new THREE.MeshBasicMaterial({ map: tampilan.argos, toneMapped: false }); return m; };
for (const n of ['tv1', 'tv2', 'tv3', 'tv4', 'interaktif']) LAYAR[n] = layar[n];
const G = { kursi: [], pintu: [] }, gerak = [];
lab.traverse(o => {
  if (o.name === 'monitor') { o.getWorldPosition(posisi); const b = BENDA.filter(b => b.jenis === 'pc').sort((p, q) => hypot(p.layar[0] - posisi.x, p.layar[1] - posisi.z) - hypot(q.layar[0] - posisi.x, q.layar[1] - posisi.z))[0]; LAYAR[b.id] = layarSendiri(o.children.find(c => c.material.map)); b.lihat = [posisi.x, 1.05, posisi.z]; }
  else if (o.name === 'laptop_meja' || o.name === 'laptop') lap.push(o);
  else if (o.name === 'kursi_kerja' || o.name === 'kursi_warna') { G.kursi.push(o); gerak.push(o); }
  else if (o.name === 'banner_io' || o.name === 'banner_biru' || o.name === 'tempat_sampah') { G[o.name] = o; gerak.push(o); }
  else if (o.name === 'pintu') { G.pintu.push(o); gerak.push(o); }
  else if (o.name === 'botol' || o.name === 'piala_ambil') { G[o.name] = o; gerak.push(o); }
  if (o.isMesh && o.material.emissive && o.material.emissive.getHex()) dinding.push([o.material, o.material.emissive.clone()]);
  if (o.isMesh && o.material.isMeshBasicMaterial && o.parent === grup.atap) lampuAtap.push([o.material, o.material.color.clone()]);
});
lap.sort((a, b) => a.getWorldPosition(V()).x * 9 + a.getWorldPosition(V()).z - b.getWorldPosition(V()).x * 9 - b.getWorldPosition(V()).z);
lap.forEach((g, i) => { const t = g.children.find(c => c.name === 'tutup'), s = t.children.find(c => c.material?.map); LAYAR['laptop' + i] = layarSendiri(s); tutup['laptop' + i] = { g: t, buka: t.rotation.x, kini: t.rotation.x, tuju: t.rotation.x }; gerak.push(t); });
gerak.forEach(o => { lab.attach(o); if (o.name !== 'tutup') { const e = o.matrixWorld.elements; o.rotation.set(0, atan2(e[8], e[10]), 0); } }); gerak.forEach(o => ratakan(o, bahan));
for (const n in grup) ratakan(grup[n], bahan);
lab.traverse(o => { if (o.isMesh && o.material.isMeshLambertMaterial) o.receiveShadow = true; });
scene.add(lab);

const tokohG = new THREE.Group(); tokoh.mesh.scale.setScalar(SKALA); tokoh.mesh.position.y = .95 * SKALA; tokoh.mesh.castShadow = tokoh.mesh.receiveShadow = true; tokohG.add(tokoh.mesh); scene.add(tokohG);

const laptopku = new THREE.Group(), layarku = new THREE.Mesh(new THREE.PlaneGeometry(.31, .19), new THREE.MeshBasicMaterial({ color: 0x66b5c5, toneMapped: false })); {
  const abu = new THREE.MeshLambertMaterial({ color: 0x8c959c }), a = new THREE.Mesh(new THREE.BoxGeometry(.34, .018, .23), abu), e = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(.34, .22, .012), abu);
  a.position.set(0, .009, .06); b.position.y = .11; layarku.position.set(0, .11, .008); e.position.set(0, .018, -.055); e.rotation.x = -.3; e.add(b, layarku); laptopku.add(a, e); laptopku.visible = false; a.castShadow = b.castShadow = true; scene.add(laptopku);
}

const kursi = G.kursi.map((g, i) => ({ g, jenis: 'kursi', x: g.position.x, z: g.position.z, ry: g.rotation.y, r: .24, pantul: 1.35, gesek: 1.5, i }));
barang.push(...kursi);
for (const [g, ry] of [[G.banner_io, PI / 2 + .25], [G.banner_biru, -PI / 2 - .12]]) barang.push({ g, jenis: 'banner', x: g.position.x, z: g.position.z, ry, r: .2, pantul: .55, gesek: 6 });
barang.push({ g: G.tempat_sampah, jenis: 'tong', x: G.tempat_sampah.position.x, z: G.tempat_sampah.position.z, ry: 0, r: .17, pantul: .8, gesek: 3.2 });
const fisik = buatBarang(barang, bunyikan), kursiF = fisik.B.filter(b => b.jenis === 'kursi');

const kursiDekat = (x, z) => kursiF.filter(k => !k.slot).sort((a, b) => hypot(a.awal.x - x, a.awal.z - z) - hypot(b.awal.x - x, b.awal.z - z))[0];
const slot = (x, z, h) => { const k = kursiDekat(x, z), s = { x, z, h, k }; k.slot = s; return s; };
const TEMPAT = { pc0: [4.2, 1.3, PI], pc1: [5.35, 1.3, PI], pc2: [6.03, 1.75, PI / 2], pc3: [6.03, 2.75, PI / 2], pc4: [6.08, 5.3, PI / 2], pc5: [6.08, 6.3, PI / 2], pc6: [5.55, 6.9, 0] };
const DUDUK = {}; for (const k in TEMPAT) DUDUK[k] = [slot(...TEMPAT[k])];
DUDUK.rapat = [[2.52, 1.95, -PI / 2], [2.52, 2.75, -PI / 2], [2.52, 3.55, -PI / 2], [.68, 1.95, PI / 2], [.68, 3.55, PI / 2], [1.65, 4.42, PI]].map(a => slot(...a));
DUDUK.bundar = [0, 1, 2, 3].map(i => { const a = PI * (.5 + i * .5); return slot(1.45 - sin(a) * .82, 5.9 + cos(a) * .82, atan2(sin(a), -cos(a))); });
BENDA.forEach(b => { if (b.jenis === 'pc') { b.di = [TEMPAT[b.id][0], TEMPAT[b.id][1]]; b.r = .95; } b.titik = V(...b.lihat); });

const O = { x: 4.5, z: 3.9, h: .25, v: 0, jl: 0, D: 0, bebas: true };
const K = { yaw: .12, pitch: .6, jarak: 4.3, f: V(4.5, .85, 3.9), tuju: null, seret: 0 };
let aksi = null, pilihan = null, kunci = null, calon = [], jalan = null, terang = true, cahaya = 1, waktu = 0, usap = false, modalBuka = false;
const tombol = {}, tongkat = { x: 0, y: 0 };

const P0 = () => ({ turun: 0, geser: 0, condong: 0, pinggul: 0, putar: 0, miring: 0, napas: 0, kepala: [0, 0, 0], tangan: [V(), V()], kaki: [V(), V()], telapak: [0, 0] });
const P = P0(), Q = P0();
const nois = (x, k = 0) => sin(x * 1.7 + k * 4.1) * .5 + sin(x * 2.9 + k * 1.3) * .3 + sin(x * .83 + k * 7.7) * .2;
function dasar(o) {
  const jl = O.jl, LK = .37, f = O.D / SKALA / (2 * LK), ay = cos(f * PI * 2), nap = sin(waktu * 1.9) * .012;
  for (const s of [0, 1]) {
    const p = ((f + s * .5) % 1 + 1) % 1, m = s ? -1 : 1; let fz, fy = 0, tp = 0;
    if (p < .54) { fz = LK * (.5 - p / .54); if (p > .4) { tp = (p - .4) / .14 * .32; fy = (p - .4) / .14 * .035; } } else { const q = (p - .54) / .46; fz = LK * (-.5 + q * q * (3 - 2 * q)); fy = .035 * (1 - q) + sin(q * PI) * .085; tp = mix(.32, -.22, ss(0, .7, q)) * (1 - ss(.85, 1, q)); }
    o.kaki[s].set(.235 * m, -.82 + fy * jl, -.02 + fz * jl); o.telapak[s] = tp * jl;
    o.tangan[s].set(.5 * m, -.39 + .03 * jl * abs(ay) + nap, -.02 - ay * m * .19 * jl);
  }
  o.turun = -.03 * jl - .012 + abs(cos(f * PI * 2)) * .018 * jl; o.geser = sin(waktu * .8) * .012 * (1 - jl) + ay * .015 * jl; o.condong = .06 * jl; o.pinggul = ay * .1 * jl; o.putar = 0; o.miring = ay * .035 * jl + sin(waktu * .8) * .012; o.napas = nap;
  o.kepala[0] = -.06 * jl; o.kepala[1] = nois(waktu * .5, 2) * .22 * (1 - jl); o.kepala[2] = nois(waktu * .4, 7) * .04;
}
function campur(a, b, w) {
  if (w <= 0) return; for (const k of ['turun', 'geser', 'condong', 'pinggul', 'putar', 'miring', 'napas']) a[k] = mix(a[k], b[k], w);
  for (let i = 0; i < 3; i++) a.kepala[i] = mix(a.kepala[i], b.kepala[i], w); for (const s of [0, 1]) { a.tangan[s].lerp(b.tangan[s], w); a.kaki[s].lerp(b.kaki[s], w); a.telapak[s] = mix(a.telapak[s], b.telapak[s], w); }
}
function poseDuduk(o, t) {
  dasar(o); o.turun = .235; o.geser = 0; o.condong = .1; o.pinggul = 0; o.miring = 0;
  for (const s of [0, 1]) { const m = s ? -1 : 1, k = sin(waktu * 2.2 + s * 2.4) * .05; o.kaki[s].set(.2 * m, -.42 + k * .5, .27 + k); o.telapak[s] = .15 + k; const ke = max(0, sin(t * 17 + s * 2.6) * (nois(t * 1.3, s) > -.45 ? 1 : .1)); o.tangan[s].set((.15 + nois(t * 3, s) * .05) * m, -.17 + ke * .06, .43); }
  o.kepala = [.1 + sin(t * 4.2) * .035, nois(t * .7, 1) * .16, nois(t * .9, 4) * .07];
}

function setLayar(k, t) { const m = LAYAR[k]; if (m && m.material.map !== t) m.material.map = t; }
const acakLayar = k => setLayar(k, tampilan.lain(LAYAR[k].material.map));
const SEMUA = Object.keys(LAYAR);
let idle = {}; for (const k of SEMUA) idle[k] = k.startsWith('pc') || k.startsWith('laptop') || k === 'interaktif' ? tampilan.argos : LAYAR[k].material.map;

function putarKe(h, dt, c = 9) { O.h += sudut(h - O.h) * (1 - exp(-c * dt)); }
const kamera = (yaw, pitch, jarak, f) => { K.tuju = { yaw, pitch, jarak, f }; };
const lembut = (t, d) => ss(0, d, t);

const LAKON = {
  tv(b) {
    let n = 0; const h = atan2(b.titik.x - O.x, b.titik.z - O.z); kamera(h + PI + .3, .3, 3.5, V(mix(O.x, b.titik.x, .5), 1.2, mix(O.z, b.titik.z, .5)));
    return { jeda: 6, mulai() { acakLayar(b.id); bunyikan.layar(b.id); }, tiap(t, dt) { putarKe(h, dt); const k = Math.floor(t / 1.1); if (k > n) { n = k; acakLayar(b.id); bunyikan.layar(b.id); } }, pose(o, t) { dasar(o); const w = lembut(t, .3) * (1 - ss(1, 1.5, t % 2.2)); o.tangan[0].lerp(V(.34, .3, .5), w); o.kepala[0] = -.16; o.kepala[1] = nois(t, 1) * .1; } };
  },
  pc: b => duduk(b, DUDUK[b.id][0], false),
  belajar(b) { let s; do s = DUDUK[b.id][Math.floor(Math.random() * DUDUK[b.id].length)]; while (s === b.lalu); b.lalu = s; return duduk(b, s, true); },
  server() {
    let ke = 0, n = 0, mulai = 0; const h0 = atan2(6.8 - O.x, 7.6 - O.z);
    const a = { tetap: true, tiap(t, dt) {
      if (ke === 0) { putarKe(h0, dt); if (t > .55) { ke = 1; bunyikan.server(); pergi(4.5, 4.7, () => { ke = 2; mulai = waktu; mulaiIrama(); }); SEMUA.forEach(acakLayar); kamera(-.42, .5, 5.6, null); } return; }
      const k = Math.floor(t / .16); if (k > n) { n = k; for (let i = 0; i < 6; i++) acakLayar(SEMUA[Math.floor(Math.random() * SEMUA.length)]); }
      if (ke === 2) { const u = (waktu - mulai) % 8; putarKe(u > 6 ? -.42 + (u - 6) * PI * 2 : -.42 + sin(waktu * 3.14) * .3, dt, u > 6 ? 16 : 7); }
    }, pose(o, t) {
      dasar(o); if (ke === 0) { o.tangan[0].lerp(V(.3, .1, .5), sin(jepit(t / .55) * PI)); return; } if (ke === 1) return;
      const u = waktu - mulai, b = u * PI * 2, g = Math.floor(u / 2) % 4, hop = abs(sin(b)); o.turun = -.09 + hop * .1; o.miring = sin(b / 2 * 2 / 2) * .16; o.geser = sin(b / 2) * .09; o.pinggul = sin(b) * .22; o.putar = -sin(b) * .2; o.condong = .05; o.kepala = [sin(b * 2) * .09, sin(b / 2) * .3, sin(b / 2) * .16];
      for (const s of [0, 1]) { const m = s ? -1 : 1, q = sin(b / 2 + s * PI), T = o.tangan[s]; if (g === 0) T.set(.5 * m, .2 + q * .32, .22); else if (g === 1) T.set(.62 * m, .38 + sin(b) * .1 * m, .02); else if (g === 2) T.set((.2 + .15 * q) * m, -.1 + .1 * cos(b), .4); else T.set((.55 - .3 * hop) * m, -.05 + .5 * hop, .18); o.kaki[s].set((.25 + (g === 1 ? .07 : 0)) * m, -.82 + max(0, q) * (g % 2 ? .13 : .07), -.02 + (g === 2 ? q * .1 : 0)); o.telapak[s] = max(0, q) * .25; }
    }, tutup() { hentikanIrama(); for (const k of SEMUA) setLayar(k, idle[k]); } };
    return a;
  },
  lemari() {
    let ke = 0, t0 = 0; const g = G.piala_ambil, asal = g.position.clone(), qa = g.quaternion.clone(), dari = V(), tengah = V(), q = new THREE.Quaternion();
    pergi(3.62, 7.02, () => { ke = 1; t0 = waktu; bunyikan.lemari(); }, 0); kamera(2.5, .28, 2.9, V(3.6, 1, 7.1));
    const buka = u => G.pintu.forEach(p => { p.rotation.y = PI + u * 1.9 * -p.userData.s; });
    return { tetap: true, tiap(t, dt) {
      if (!ke) return; const u = waktu - t0; buka(ss(0, .6, u)); if (u < 1.6) putarKe(0, dt); else putarKe(2.75, dt, 4);
      if (u > .75) { tokoh.genggam(0, tengah); tokoh.genggam(1, dari); tengah.add(dari).multiplyScalar(.5); tengah.y += .02; const w = ss(.75, 1.45, u); g.position.lerpVectors(asal, tengah, w); g.quaternion.slerpQuaternions(qa, q.setFromAxisAngle(V(0, 1, 0), O.h + sin(u * 1.1) * 1.3), w); if (u > 1.5 && !this.b) { this.b = 1; bunyikan.piala(); } }
    }, pose(o) { dasar(o); if (!ke) return; const u = waktu - t0, w = ss(.45, .9, u), a = ss(1.4, 2.1, u); for (const s of [0, 1]) { const m = s ? -1 : 1; o.tangan[s].lerp(V(.1 * m, mix(-.02, .02 + sin(u * 1.1) * .05, a), .5), w); } o.kepala = [mix(0, .24, a), sin(u * 1.1) * .16 * a, sin(u * .9) * .13 * a]; },
    tutup() { let v = 0; const p1 = g.position.clone(), q1 = g.quaternion.clone(), d = ke ? 1 : 0; if (d) bunyikan.lemariTutup(); susul.push(dt => { v = min(1, v + dt / .7); g.position.lerpVectors(p1, asal, ss(0, .6, v)); g.quaternion.slerpQuaternions(q1, qa, ss(0, .6, v)); buka(d * (1 - ss(.5, 1, v))); return v < 1; }); } };
  },
  laptop(b) {
    const h = atan2(b.titik.x - O.x, b.titik.z - O.z), d = tutup[b.id]; let sudah = false;
    return { jeda: .8, tiap(t, dt) { putarKe(h, dt); if (t > .32 && !sudah) { sudah = true; const buka = d.tuju > 1; d.tuju = buka ? d.buka : PI / 2; bunyikan.laptop(buka); if (buka) { idle[b.id] = tampilan.lain(LAYAR[b.id].material.map); setLayar(b.id, idle[b.id]); } } }, pose(o, t) { dasar(o); const w = sin(jepit(t / .8) * PI); o.tangan[0].lerp(V(.22, .02, .52), w); o.condong = .16 * w; o.kepala[0] = .18 * w; } };
  },
  botol(b) {
    const g = G.botol, asal = g.position.clone(), qa = g.quaternion.clone(), p = V(), q = new THREE.Quaternion(), e = new THREE.Euler(), h = atan2(b.titik.x - O.x, b.titik.z - O.z); let teguk = 0, lega = false; bunyikan.botol(); kamera(h + .75, .22, 2.3, null);
    return { jeda: 3.6, tetap: true, tiap(t, dt) {
      putarKe(t < .9 ? h : h + .25, dt); tokoh.genggam(0, p); const w = ss(.3, .7, t) * (1 - ss(3, 3.4, t)), m = ss(1, 1.4, t) * (1 - ss(2.5, 2.8, t));
      q.setFromEuler(e.set(-1.75 * m, O.h, 0, 'YXZ')); p.add(V(0, mix(.03, .12, m), 0)).add(V(sin(O.h), 0, cos(O.h)).multiplyScalar(mix(.06, .16, m))); g.scale.setScalar(1 + .3 * w); g.position.lerpVectors(asal, p, w); g.quaternion.slerpQuaternions(qa, q, w);
      if (t > 1.4 + teguk * .36 && teguk < 3) { bunyikan.teguk(teguk++); } if (t > 2.75 && !lega) { lega = true; bunyikan.lega(); }
    }, pose(o, t) { dasar(o); const a = ss(0, .35, t) * (1 - ss(3.2, 3.6, t)), m = ss(.8, 1.3, t) * (1 - ss(2.5, 2.9, t)); o.tangan[0].lerp(V(.25, .02, .5), a * (1 - m)).lerp(V(.1, .2, .62), m); o.kepala[0] = -.3 * m; o.condong = -.08 * m; }, tutup() { g.position.copy(asal); g.quaternion.copy(qa); g.scale.setScalar(1); } };
  },
  pintu() {
    let sudah = false, siap = -1; pergi(1.3, 7.42, () => { siap = waktu; }, 0);
    return { tetap: true, tiap(t, dt) { if (siap < 0) return; const u = waktu - siap; putarKe(u < .9 ? .25 : PI, dt); if (u > .45 && !sudah) { sudah = true; bunyikan.pintu(); bunyikan.rapi(); fisik.rapikan(); } if (u > 1.9) selesai(); }, pose(o) { dasar(o); if (siap < 0) return; const u = waktu - siap; o.tangan[0].lerp(V(.25, .18, u > .45 ? .36 : .52), sin(jepit(u / .9) * PI)); } };
  },
  lampu() {
    let sudah = false, siap = -1; pergi(2.32, 7.55, () => { siap = waktu; }, -.25);
    return { tetap: true, tiap(t, dt) { if (siap < 0) return; const u = waktu - siap; putarKe(-.25, dt); if (u > .28 && !sudah) { sudah = true; terang = !terang; bunyikan.sakelar(terang); } if (u > .7) selesai(); }, pose(o) { dasar(o); if (siap >= 0) o.tangan[0].lerp(V(.2, .55, .45), sin(jepit((waktu - siap) / .7) * PI)); } };
  }
};

const sinarK = new THREE.Raycaster(); sinarK.layers.set(0);
function pandang(f, dasarnya, pitch, jarak) {
  let baik = null, nilai = -1; const j = jarak * sempit();
  for (const g of [1.05, -1.05, .7, -.7, 1.5, -1.5]) {
    const y = dasarnya + g, a = V(sin(y) * cos(pitch), sin(pitch), cos(y) * cos(pitch)), u = f.clone().addScaledVector(a, j); sinarK.set(f, a); sinarK.near = .75; sinarK.far = j;
    const k = sinarK.intersectObjects([grup.isi, G.banner_io, G.banner_biru, ...G.kursi], true)[0], luar = max(0, -u.x, u.x - L, -u.z, u.z - 8), q = (k ? k.distance / j : 1.6) - luar * .15 - abs(g) * .05;
    if (q > nilai) { nilai = q; baik = y; }
  }
  return baik;
}

function duduk(b, s, bawa) {
  let ke = 0, t0 = 0, n = 0, ketik = 0; const k = s.k, x0 = k.x, z0 = k.z, r0 = k.ry, dx = sin(s.h), dz = cos(s.h), mx = s.x + dx * .1, mz = s.z + dz * .1; let ax, az;
  k.pegang = true; k.jatuh = false; k.vx = k.vz = k.vr = 0; const geser = waktu;
  const naik = () => { if (ke) return; ke = 1; t0 = waktu; ax = O.x; az = O.z; O.bebas = false; jalan = null; bunyikan.duduk(); };
  const samping = [1, -1, 0].map(q => ({ x: s.x + dz * q * .5 - dx * (q ? 0 : .5), z: s.z - dx * q * .5 - dz * (q ? 0 : .5) })).map(p => { const c = { ...p }; dorongDiam(c, R); return { ...c, j: hypot(c.x - p.x, c.z - p.z) * 4 + hypot(c.x - O.x, c.z - O.z) }; }).sort((a, c) => a.j - c.j)[0];
  if (hypot(O.x - s.x, O.z - s.z) < .5) naik(); else pergi(samping.x, samping.z, naik, null, 5);
  const fk = V(s.x + dx * .3, .95, s.z + dz * .3), pk = bawa ? .5 : .4; kamera(pandang(fk, s.h + PI, pk, 2.6), pk, 2.6, fk);
  return { tetap: true, tiap(t, dt) {
    const w = ss(0, .5, waktu - geser), r = s.h + PI; k.x = mix(x0, s.x, w); k.z = mix(z0, s.z, w); k.ry = r0 + sudut(r - r0) * w; if (!ke) return;
    const u = waktu - t0, v = ss(0, .55, u); O.x = mix(ax, mx, v); O.z = mix(az, mz, v); putarKe(s.h, dt, 10);
    if (u < .9) return;
    if (bawa) { if (!laptopku.visible) bunyikan.laptopku(); laptopku.visible = true; laptopku.position.set(s.x + dx * .47, .752, s.z + dz * .47); laptopku.rotation.y = s.h + PI; laptopku.scale.setScalar(max(.01, ss(.9, 1.25, u) * (1 + sin(jepit((u - .9) / .5) * PI) * .12))); layarku.material.color.setHSL((u * .13) % 1, .62, .6); }
    const q = Math.floor(u / 1); if (q > n) { n = q; if (!bawa) acakLayar(b.id); else if (b.id === 'rapat' && n % 2) acakLayar('interaktif'); }
    ketik -= dt; if (ketik < 0) { ketik = .07 + Math.random() * .13; bunyikan.ketik(bawa ? '' : b.id); }
  }, pose(o, t) { dasar(o); if (!ke) return; const u = waktu - t0; poseDuduk(Q, t); campur(o, Q, ss(.1, .6, u)); o.turun += sin(jepit(u / .6) * PI) * .16; },
  tutup() {
    laptopku.visible = false; k.pegang = false; if (!bawa) setLayar(b.id, idle[b.id]); if (b.id === 'rapat') setLayar('interaktif', idle.interaktif);
    if (!ke) return; const c = { x: samping.x, z: samping.z }, a = O.x, d = O.z; let v = 0; k.pegang = true; dorongDiam(c, R);
    turun = 1; susul.push(dt => { v = min(1, v + dt / .38); O.x = mix(a, c.x, ss(0, 1, v)); O.z = mix(d, c.z, ss(0, 1, v)); turun = 1 - v; if (v < 1) return true; k.pegang = false; O.bebas = true; turun = 0; return false; });
  } };
}

let susul = [], turun = 0;
function pergi(x, z, tiba, h = null, batas = 6) { const J = cariJalan(O.x, O.z, x, z); jalan = { J, i: 0, tiba, h, x, z, t: 0, macet: 0, batas: tiba ? batas : 12, pas: !!tiba }; }
function mulai(b) { if (aksi || !O.bebas) return; siapkan(); jalan = null; K.simpan = { yaw: K.yaw, pitch: K.pitch, jarak: K.jarak }; aksi = { b, t: 0 }; Object.assign(aksi, { l: LAKON[b.jenis](b) }); aksi.l.mulai?.(); sudahJalan(); rapikanUi(); }
function selesai() { if (!aksi) return; const l = aksi.l, b = aksi.b; aksi = null; jalan = null; l.tutup?.(); if (b.jenis === 'tv') { idle[b.id] = LAYAR[b.id].material.map; } if (K.tuju) { K.tuju = { ...K.simpan, yaw: K.yaw, f: null, pulang: true }; } rapikanUi(); }

function rapikanUi() {
  const b = aksi ? aksi.b : pilihan, lama = aksi && aksi.l.tetap && !['botol', 'lampu', 'pintu'].includes(b.jenis) || aksi && b.jenis === 'tv';
  $('kenal').hidden = !b || !!aksi || !b.isi; $('main').hidden = !b || !!aksi; $('selesai').hidden = !lama; $('ganti').hidden = !!aksi || calon.length < 2; $('nama').hidden = !b || !!aksi; if (b) $('nama').textContent = b.nama;
}
function pilihDekat() {
  if (aksi || !O.bebas) { if (!aksi) { pilihan = null; calon = []; rapikanUi(); } return; }
  const c = BENDA.map(b => { const d = hypot(O.x - b.di[0], O.z - b.di[1]); if (d > b.r) return null; const h = atan2(b.titik.x - O.x, b.titik.z - O.z); if (b.jenis === 'tv' && cos(h - O.h) < -.1 && b !== kunci) return null; return { b, s: d + .75 * (1 - cos(h - O.h)) - (b === pilihan ? .12 : 0) }; }).filter(Boolean).sort((a, d) => a.s - d.s);
  calon = c.map(q => q.b); if (kunci && !calon.includes(kunci)) kunci = null; const n = kunci || calon[0] || null, u = calon.length; if (n !== pilihan || u !== pilihDekat.u) { pilihan = n; pilihDekat.u = u; rapikanUi(); }
}
function ganti() { if (calon.length < 2) return; const s = calon.slice().sort((a, b) => BENDA.indexOf(a) - BENDA.indexOf(b)); kunci = s[(s.indexOf(pilihan) + 1) % s.length]; pilihan = kunci; rapikanUi(); }
function kenal() { if (!pilihan?.isi || aksi) return; $('mNama').textContent = pilihan.judul || pilihan.nama; $('mIsi').textContent = pilihan.isi; siapkan(); bicara((pilihan.judul || pilihan.nama) + '. ' + pilihan.isi); $('modal').showModal(); modalBuka = true; for (const k in tombol) tombol[k] = 0; }

const maju = V(), kiri = V(), laju = { x: 0, z: 0 };
function perbarui(dt) {
  waktu += dt; let ix = 0, iz = 0;
  if (!modalBuka) { ix = (tombol.d || 0) - (tombol.a || 0) + tongkat.x; iz = (tombol.w || 0) - (tombol.s || 0) - tongkat.y; }
  let m = min(1, hypot(ix, iz)), h = 0; const manual = m > .12;
  if (manual) { if (aksi && aksi.t > .5) selesai(); if (!aksi) { jalan = null; sudahJalan(); } h = K.yaw + PI - atan2(ix, iz); }
  let v = manual && O.bebas && !aksi ? m * 1.75 : 0;
  if (jalan && O.bebas) {
    const j = jalan, T = j.J[j.i], px = T ? T.x : j.x, pz = T ? T.z : j.z, d = hypot(px - O.x, pz - O.z); j.t += dt; j.macet = O.v < .25 && j.t > .5 ? j.macet + dt : 0;
    if (d < (j.i < j.J.length - 1 ? .12 : .1)) j.i++;
    if (j.i >= max(1, j.J.length) || j.t > j.batas || j.macet > .8) { jalan = null; if (j.tiba) { if (j.pas && hypot(j.x - O.x, j.z - O.z) > .3 && j.h !== null) { const a = O.x, b = O.z; let q = 0; O.bebas = false; susul.push(dt => { q = min(1, q + dt / .5); O.x = mix(a, j.x, q); O.z = mix(b, j.z, q); if (q < 1) return true; O.bebas = true; j.tiba(); return false; }); } else j.tiba(); } }
    else { h = atan2(px - O.x, pz - O.z); v = min(1.65, .5 + d * 4); }
  }
  if (v > .05) { putarKe(h, dt, 11); }
  const lx = O.x, lz = O.z, va = v > .05 ? v * max(.15, cos(sudut(h - O.h))) : 0; laju.x += (sin(O.h) * va - laju.x) * (1 - exp(-14 * dt)); laju.z += (cos(O.h) * va - laju.z) * (1 - exp(-14 * dt));
  if (O.bebas) { O.x += laju.x * dt; O.z += laju.z * dt; } else laju.x = laju.z = 0;
  if (aksi) { const a = aksi; a.t += dt; a.l.tiap(a.t, dt); if (aksi === a && a.l.jeda && a.t > a.l.jeda) selesai(); }
  susul = susul.filter(f => f(dt));
  fisik.perbarui(dt, O.bebas ? O : null, laju); if (O.bebas) dorongDiam(O, R);
  const g = hypot(O.x - lx, O.z - lz); O.v += (g / max(dt, 1e-3) - O.v) * (1 - exp(-12 * dt)); O.D += g; O.jl += (ss(.12, .9, O.v) * (O.bebas ? 1 : .5) - O.jl) * (1 - exp(-12 * dt));
  const pijak = Math.floor(O.D / SKALA / .37); if (pijak !== perbarui.p) { if (perbarui.p !== undefined && O.jl > .3 && O.bebas) bunyikan.langkah(O.jl, pijak % 2 === 0); perbarui.p = pijak; }
  suasana(kursiF.reduce((a, k) => a + min(1.2, hypot(k.vx, k.vz)), 0), jepit(1.2 - hypot(O.x - 6.6, O.z - 7.2) / 3), terang);
  if (aksi && O.jl < .6 || aksi && !jalan) aksi.l.pose(P, aksi.t); else dasar(P);
  if (turun) { poseDuduk(Q, waktu); campur(P, Q, turun * turun); }
  tokohG.position.set(O.x, 0, O.z); tokohG.rotation.y = O.h; tokohG.updateMatrixWorld(true); tokoh.atur(P);
  for (const k in tutup) { const d = tutup[k]; if (abs(d.tuju - d.kini) > .001) { d.kini += (d.tuju - d.kini) * (1 - exp(-9 * dt)); d.g.quaternion.copy(d.q0 ||= d.g.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -d.buka))).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), d.kini)); } }
  if (abs(cahaya - terang) > .001 || !perbarui.c) { perbarui.c = 1; cahaya += (terang - cahaya) * (1 - exp(-14 * dt)); const c = cahaya; langit.intensity = mix(.3, 2.35, c); surya.intensity = 1.35 * c; sisi.intensity = mix(.12, .55, c); visor.value = mix(1.5, .3, c); pijarA.intensity = 2.2 * (1 - c); pijarB.intensity = 2.6 * (1 - c); scene.background.setHex(0x2b2e34).multiplyScalar(mix(.22, 1, c)); dinding.forEach(([m, w]) => m.emissive.copy(w).multiplyScalar(c)); lampuAtap.forEach(([m, w]) => m.color.copy(w).multiplyScalar(mix(.14, 1, c))); }
  pijarA.position.set(O.x + sin(O.h) * .45, 1.25, O.z + cos(O.h) * .45);
  pilihDekat(); aturKamera(dt, manual);
}
const tf = V(), sempit = () => camera.aspect < .8 ? 1.22 : 1;
function aturKamera(dt, manual) {
  const c = 1 - exp(-4.2 * dt); K.seret -= dt; tf.set(O.x, .85, O.z);
  if (K.tuju) { const t = K.tuju; if (K.seret <= 0 && !t.pulang) { K.yaw += sudut(t.yaw - K.yaw) * c; K.pitch += (t.pitch - K.pitch) * c; } if (!t.lepas) K.jarak += (t.jarak - K.jarak) * c; if (t.pulang) { K.pitch += (t.pitch - K.pitch) * c; if (abs(t.jarak - K.jarak) < .03) K.tuju = null; } if (t.f) tf.copy(t.f); }
  else if (manual && K.seret <= 0 && !usap) K.yaw += sin(O.h + PI - K.yaw) * .75 * O.jl * dt;
  K.f.lerp(tf, 1 - exp(-(aksi ? 4 : 9) * dt)); const j = K.jarak * sempit();
  camera.position.set(K.f.x + sin(K.yaw) * cos(K.pitch) * j, K.f.y + sin(K.pitch) * j, K.f.z + cos(K.yaw) * cos(K.pitch) * j); camera.lookAt(K.f); terapkanSudutPandang(grup, camera.position);
}

const gambar = buatGaris(renderer, camera), pt = V(), arahK = V();
aturTelinga((x, z) => arahK.set(x, .5, z).project(camera).x * .8);
let rasio = min(devicePixelRatio, sentuh ? 1.75 : 2), rata = 16, hitung = 0;
function ukur() { const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.fov = w < h ? 58 : 46; camera.updateProjectionMatrix(); renderer.setPixelRatio(rasio); renderer.setSize(w, h); }
function label() { const b = pilihan; if (!b || aksi) return; pt.copy(b.titik); pt.y += .32; pt.project(camera); const e = $('nama'), w = e.offsetWidth / 2 + 8; e.style.transform = `translate(${jepit((pt.x + 1) / 2 * innerWidth, w, innerWidth - w)}px,${jepit((1 - pt.y) / 2 * innerHeight, 76, innerHeight - 230)}px) translate(-50%,-100%)`; }
let akhir = 0;
function bingkai(t) {
  const ms = min(100, t - akhir); akhir = t; let dt = min(.1, ms / 1000); while (dt > 0) { const d = min(dt, 1 / 40); perbarui(d); dt -= d; } gambar(scene); label();
  rata += (ms - rata) * .05; if (++hitung > 90 && rata > 25 && rasio > .9) { rasio = max(.9, rasio * .82); hitung = 0; rata = 16; ukur(); }
}
addEventListener('resize', ukur); ukur();

function sudahJalan() { $('petunjuk').classList.add('hilang'); }
const TOMBOL = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', KeyW: 'w', KeyS: 's', KeyA: 'a', KeyD: 'd' };
addEventListener('keydown', e => { if (modalBuka || e.ctrlKey || e.metaKey || e.altKey) return; siapkan(); if (TOMBOL[e.code]) { tombol[TOMBOL[e.code]] = 1; e.preventDefault(); return; } if (e.repeat) return; if (e.code === 'KeyE') aksi ? selesai() : pilihan && mulai(pilihan); else if (e.code === 'KeyQ') kenal(); else if (e.code === 'Tab' && calon.length > 1 && !aksi && document.activeElement === document.body) { e.preventDefault(); ganti(); } else if (e.code === 'Escape') selesai(); });
addEventListener('keyup', e => { if (TOMBOL[e.code]) tombol[TOMBOL[e.code]] = 0; }); addEventListener('blur', () => { for (const k in tombol) tombol[k] = 0; });
const jari = new Map(); let cubit = 0, geserTotal = 0;
kanvas.addEventListener('pointerdown', e => { siapkan(); kanvas.setPointerCapture(e.pointerId); jari.set(e.pointerId, [e.clientX, e.clientY]); geserTotal = jari.size > 1 ? 99 : 0; cubit = 0; });
kanvas.addEventListener('pointermove', e => {
  const a = jari.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; a[0] = e.clientX; a[1] = e.clientY; geserTotal += abs(dx) + abs(dy);
  if (jari.size === 1) { if (geserTotal > 7) { usap = true; K.seret = 2.5; K.yaw -= dx * .0065; K.pitch = jepit(K.pitch + dy * .005, .12, 1.35); } }
  else { const [p, q] = [...jari.values()], d = hypot(p[0] - q[0], p[1] - q[1]); if (cubit) dekat(cubit / d); cubit = d; }
});
const dekat = k => { K.jarak = jepit(K.jarak * k, 2, 8.5); if (K.tuju) K.tuju.lepas = true; if (K.tuju?.pulang) K.tuju = null; };
const lepas = e => { if (jari.has(e.pointerId) && e.type === 'pointerup' && geserTotal <= 7) ketuk(e.clientX, e.clientY); jari.delete(e.pointerId); cubit = 0; usap = false; };
kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas);
kanvas.addEventListener('wheel', e => { e.preventDefault(); dekat(exp(e.deltaY * .001)); }, { passive: false });
const sinar = new THREE.Raycaster(); sinar.layers.set(0);
function ketuk(x, y) {
  if (aksi || !O.bebas) return; sinar.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  const k = sinar.intersectObject(lab, true).find(k => { let o = k.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }); if (!k) return; const p = k.point; let b = null;
  if (p.y > .3) b = BENDA.map(b => [b, b.titik.distanceTo(p)]).filter(q => q[1] < (q[0].jenis === 'belajar' || q[0].jenis === 'tv' || q[0].jenis === 'lemari' || q[0].jenis === 'pintu' ? .85 : .4)).sort((a, c) => a[1] - c[1])[0]?.[0];
  sudahJalan(); if (b) { kunci = b; if (hypot(O.x - b.di[0], O.z - b.di[1]) > b.r * .85) { pergi(b.di[0], b.di[1]); jalan.batas = 9; const s = b; jalan.tiba = () => { kunci = s; }; jalan.pas = false; } else { pilihan = b; rapikanUi(); } } else if (p.y < .3) pergi(p.x, p.z);
}
const js = $('tongkat'), kn = js.firstElementChild; let jid = null;
const atj = e => { const r = js.getBoundingClientRect(), q = r.width / 2; let x = (e.clientX - r.left - q) / (q * .72), y = (e.clientY - r.top - q) / (q * .72); const d = hypot(x, y); if (d > 1) { x /= d; y /= d; } tongkat.x = x; tongkat.y = y; kn.style.transform = `translate(${x * q * .55}px,${y * q * .55}px)`; };
js.addEventListener('pointerdown', e => { siapkan(); jid = e.pointerId; js.setPointerCapture(jid); atj(e); }); js.addEventListener('pointermove', e => { if (e.pointerId === jid) atj(e); });
for (const n of ['pointerup', 'pointercancel']) js.addEventListener(n, e => { if (e.pointerId !== jid) return; jid = null; tongkat.x = tongkat.y = 0; kn.style.transform = ''; });

$('kenal').onclick = kenal; $('main').onclick = () => pilihan && mulai(pilihan); $('selesai').onclick = selesai; $('ganti').onclick = ganti;
$('rapikan').onclick = () => { siapkan(); if (!aksi) { bunyikan.rapi(); fisik.rapikan(); } };
let bunyi = true; $('bunyi').onclick = () => { siapkan(); bunyi = !bunyi; aturBunyi(bunyi); $('bunyi').setAttribute('aria-pressed', bunyi); $('bunyi').setAttribute('aria-label', bunyi ? 'Turn sound off' : 'Turn sound on'); };
const modal = $('modal'); modal.addEventListener('close', () => { modalBuka = false; diam(); }); modal.addEventListener('click', e => { if (e.target === modal) modal.close(); }); $('tutup').onclick = () => modal.close();
document.querySelectorAll('button').forEach(b => b.addEventListener('click', () => b.blur()));

const hot = window.claude?.hot; hot?.snapshot(() => ({ x: O.x, z: O.z, h: O.h, terang })); const pulih = d => { if (d && typeof d.x === 'number') { O.x = d.x; O.z = d.z; O.h = d.h; terang = d.terang !== false; dorongDiam(O, R); } }; hot?.ready ? hot.ready(pulih) : pulih(hot?.data);
rapikanUi(); perbarui(.016); $('muat').remove(); document.body.classList.add('siap');
const uji = new URLSearchParams(location.search).has('uji');
if (uji) window.uji = { O, K, fisik, BENDA, LAYAR, tombol, mulai, selesai, kenal, ketuk, ganti, get aksi() { return aksi; }, get pilihan() { return pilihan; }, get calon() { return calon.map(b => b.id); }, langkah(n) { for (let i = 0; i < n; i++) perbarui(1 / 30); }, foto() { gambar(scene); label(); return kanvas.toDataURL('image/jpeg', .85); }, renderer };
else renderer.setAnimationLoop(bingkai);
