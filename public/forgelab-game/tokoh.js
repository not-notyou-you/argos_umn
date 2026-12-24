// tokoh.js
import * as THREE from 'three';
import { toCreasedNormals, mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const WARNA = { jambul: 0x55bde0, helm: 0x535a64, kepala: 0xe8782a, bahu: 0x535a64, badan: 0x535a64, panel_dada: 0x1f4f88, titik: 0xf2f2f2, lengan: 0x1f4f88, gelang: 0x55bde0, tangan: 0x535a64, kain_pinggang: 0x4b515a, kaki: 0x1f4f88, sepatu: 0x535a64, leher: 0x3c4149 };
const REST = [V(0, -.32, -.03), V(0, -.14, -.03), V(0, .19, -.02)];
for (const s of [1, -1]) REST.push(V(.36 * s, .12, -.06), V(.45 * s, -.09, -.12));
for (const s of [1, -1]) REST.push(V(.16 * s, -.4, -.02), V(.19 * s, -.6, -.02), V(.24 * s, -.82, -.02));
const INDUK = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 8, 0, 10, 11];
const TANGAN = [V(.5, -.41, -.08), V(-.5, -.41, -.08)];
export const SKALA = 1.5 / 1.9;

const rapat = g => { const n = g.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] = Math.round(n.array[i] * 24) / 24; return mergeVertices(g, 1e-4); };

export async function buatTokoh(material) {
  const data = await fetch('tokoh.json').then(r => r.json()), scene = new THREE.Group();
  for (const n in data) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(data[n].p, 3)); g.setIndex(data[n].i); const m = new THREE.Mesh(g); m.name = n; scene.add(m); }
  { const g = new THREE.CylinderGeometry(.235, .27, .2, 14); g.translate(0, .165, -.02); g.scale(1, 1, 1.05); g.deleteAttribute('uv'); const m = new THREE.Mesh(g); m.name = 'leher'; scene.add(m); }
  for (const [x, y, z, a, b, c] of [[0, -.05, -.04, .3, .26, .3], [0, -.3, -.04, .25, .16, .25], [.32, .09, -.05, .1, .1, .13], [-.32, .09, -.05, .1, .1, .13]]) { const g = new THREE.IcosahedronGeometry(1, 2); g.scale(a, b, c); g.translate(x, y, z); g.deleteAttribute('uv'); const m = new THREE.Mesh(g); m.name = 'badan'; scene.add(m); }
  const semua = [];
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh) return;
    const n = o.name, g0 = o.geometry.clone().applyMatrix4(o.matrixWorld), g = toCreasedNormals(g0, .49), p = g.attributes.position, N = p.count, c = new THREE.Color(WARNA[n]);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const col = new Float32Array(N * 3), si = new Float32Array(N * 3), sw = new Float32Array(N * 3), nyala = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const x = p.getX(i), y = p.getY(i), s = x >= 0 ? 0 : 1, A = 3 + s * 2, K = 7 + s * 3; let I = [1, 0, 0], W = [1, 0, 0];
      if (n === 'jambul' || n === 'helm' || n === 'kepala') I = [2, 0, 0];
      else if (n === 'badan' || n === 'panel_dada' || n === 'titik') { const w = ss(-.27, -.1, y); I = [1, 0, 0]; W = [w, 1 - w, 0]; }
      else if (n === 'bahu') { const w = .4 * ss(.22, .42, Math.abs(x)); I = [1, A, 0]; W = [1 - w, w, 0]; }
      else if (n === 'lengan') { const e = ss(-.02, -.17, y), a = ss(.27, .36, Math.abs(x) + (.12 - y) * .3); I = [A, A + 1, 1]; W = [(1 - e) * a, e, (1 - e) * (1 - a)]; }
      else if (n === 'gelang' || n === 'tangan') I = [A + 1, 0, 0];
      else if (n === 'kain_pinggang') { const w = .62 * ss(-.32, -.52, y) * ss(.0, .12, Math.abs(x)); I = [0, K, 0]; W = [1 - w, w, 0]; }
      else if (n === 'kaki') { const k = ss(-.55, -.66, y), h = ss(-.34, -.44, y); I = [K, K + 1, 0]; W = [(1 - k) * h, k, (1 - k) * (1 - h)]; }
      else if (n === 'sepatu') I = [K + 2, 0, 0];
      if (n === 'titik' || n === 'panel_dada') { const q = n === 'titik' ? .006 : .003; p.setXYZ(i, x + g.attributes.normal.getX(i) * q, y + g.attributes.normal.getY(i) * q, p.getZ(i) + g.attributes.normal.getZ(i) * q); }
      col.set([c.r, c.g, c.b], i * 3); si.set(I, i * 3); sw.set(W, i * 3); nyala[i] = n === 'kepala' ? 1 : 0;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('tulang', new THREE.BufferAttribute(si, 3)); g.setAttribute('bobot', new THREE.BufferAttribute(sw, 3)); g.setAttribute('nyala', new THREE.BufferAttribute(nyala, 1));
    semua.push(g);
  });
  const mesh = new THREE.Mesh(rapat(mergeGeometries(semua)), material); mesh.frustumCulled = false;
  const M = Array.from({ length: 13 }, () => new THREE.Matrix4()), Wd = M.map(() => new THREE.Matrix4()), Q = M.map(() => new THREE.Quaternion());
  const T = new THREE.Matrix4(), E = new THREE.Euler(), sat = V(1, 1, 1), d = V(0, 0, 0), q1 = new THREE.Quaternion();

  function ik(bahuP, siku0, ujung0, target, pole, keluar) {
    const u0 = siku0.clone().sub(bahuP), l0 = ujung0.clone().sub(siku0), a = u0.length(), c = l0.length();
    const t = target.clone().sub(bahuP); let L = cl(t.length(), Math.abs(a - c) + .02, a + c - .004); t.normalize();
    const cosA = cl((a * a + L * L - c * c) / (2 * a * L), -1, 1), si = Math.sqrt(1 - cosA * cosA), po = pole.clone().addScaledVector(t, -pole.dot(t)).normalize();
    const e = t.clone().multiplyScalar(a * cosA).addScaledVector(po, a * si), l = t.clone().multiplyScalar(L).sub(e);
    keluar[0].setFromUnitVectors(u0.normalize(), e.normalize()); keluar[1].setFromUnitVectors(l0.normalize(), l.normalize());
  }
  const qa = [new THREE.Quaternion(), new THREE.Quaternion()];
  const geo = mesh.geometry, p0 = geo.attributes.position.array.slice(), n0 = geo.attributes.normal.array.slice(), ti = geo.attributes.tulang.array, tw = geo.attributes.bobot.array;
  geo.attributes.position.setUsage(THREE.DynamicDrawUsage); geo.attributes.normal.setUsage(THREE.DynamicDrawUsage); geo.deleteAttribute('tulang'); geo.deleteAttribute('bobot');
  function kulit() {
    const p = geo.attributes.position.array, n = geo.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = p0[i], y = p0[i + 1], z = p0[i + 2], a = n0[i], b = n0[i + 1], c = n0[i + 2]; let X = 0, Y = 0, Z = 0, A = 0, B = 0, D = 0;
      for (let k = 0; k < 3; k++) { const w = tw[i + k]; if (!w) continue; const e = M[ti[i + k]].elements; X += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); Y += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); Z += w * (e[2] * x + e[6] * y + e[10] * z + e[14]); A += w * (e[0] * a + e[4] * b + e[8] * c); B += w * (e[1] * a + e[5] * b + e[9] * c); D += w * (e[2] * a + e[6] * b + e[10] * c); }
      p[i] = X; p[i + 1] = Y; p[i + 2] = Z; n[i] = A; n[i + 1] = B; n[i + 2] = D;
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }
  return {
    mesh, M,
    genggam: (s, v) => v.copy(TANGAN[s]).applyMatrix4(M[4 + s * 2]).applyMatrix4(mesh.matrixWorld),
    atur(P) {
      const R = REST, rot = (i, q) => Q[i].copy(q), eu = (x, y, z) => q1.setFromEuler(E.set(x, y, z, 'YXZ'));
      const pos = []; pos[0] = R[0].clone().add(V(P.geser || 0, P.turun, 0)); rot(0, eu(P.condong * .5, P.pinggul, P.miring));
      const anak = (i, p) => pos[i] = R[i].clone().sub(R[p]).applyQuaternion(Q[p]).add(pos[p]);
      anak(1, 0); Q[1].copy(Q[0]).multiply(eu(P.condong * .6 + P.napas * .5, -P.pinggul * 1.6 + P.putar, -P.miring * 1.4));
      anak(2, 1); pos[2].y += P.napas * .1; Q[2].copy(Q[1]).multiply(eu(P.kepala[0], P.kepala[1], P.kepala[2]));
      for (const s of [0, 1]) {
        const A = 3 + s * 2; const inv = P.tangan[s];
        ik(R[A], R[A + 1], TANGAN[s], inv, V((s ? -1 : 1) * .75, -.55, -.5), qa);
        anak(A, 1); Q[A].copy(Q[1]).multiply(qa[0]); anak(A + 1, A); Q[A + 1].copy(Q[1]).multiply(qa[1]);
        const K = 7 + s * 3; anak(K, 0);
        ik(pos[K], pos[K].clone().add(R[K + 1]).sub(R[K]), pos[K].clone().add(R[K + 2]).sub(R[K]), P.kaki[s], V((s ? -1 : 1) * .25, 0, 1), qa);
        Q[K].copy(qa[0]); anak(K + 1, K); Q[K + 1].copy(qa[1]); anak(K + 2, K + 1); Q[K + 2].copy(eu(P.telapak[s], (s ? -1 : 1) * .06, 0));
      }
      for (let i = 0; i < 13; i++) { M[i].compose(pos[i], Q[i], sat); T.makeTranslation(-R[i].x, -R[i].y, -R[i].z); M[i].multiply(T); }
      kulit();
    }, REST, TANGAN
  };
}
