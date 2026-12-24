// dunia.js
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DIAM, BUNDAR } from './data.js';

export const L = 7.2, P = 8, R = .26;

const polos = o => o.isMesh && o.material.isMeshLambertMaterial && !o.material.map && !o.material.transparent && !o.userData.tetap;
export function ratakan(akar, material) {
  akar.updateWorldMatrix(true, true);
  const balik = akar.matrixWorld.clone().invert(), G = [], buang = [], m = new THREE.Matrix4();
  akar.traverse(o => {
    if (!polos(o)) return;
    const g = o.geometry.clone(); g.applyMatrix4(m.multiplyMatrices(balik, o.matrixWorld)); g.deleteAttribute('uv');
    const n = g.attributes.position.count, c = new Float32Array(n * 3), w = o.material.color;
    for (let i = 0; i < n; i++) c.set([w.r, w.g, w.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); G.push(g); buang.push(o);
  });
  buang.forEach(o => o.removeFromParent());
  if (!G.length) return;
  const x = new THREE.Mesh(mergeGeometries(G), material); x.castShadow = x.receiveShadow = true; akar.add(x);
}

export function dorongDiam(o, r) {
  let kena = null;
  const geser = (nx, nz, d) => { o.x += nx * d; o.z += nz * d; kena = [nx, nz]; };
  if (o.x < r) geser(1, 0, r - o.x); if (o.x > L - r) geser(-1, 0, o.x - L + r); if (o.z < r) geser(0, 1, r - o.z); if (o.z > P - r) geser(0, -1, o.z - P + r);
  for (const [a, b, c, d] of DIAM) {
    const px = Math.max(a, Math.min(c, o.x)), pz = Math.max(b, Math.min(d, o.z)), dx = o.x - px, dz = o.z - pz, j = Math.hypot(dx, dz);
    if (j >= r) continue;
    if (j > 1e-5) geser(dx / j, dz / j, r - j);
    else { const s = [[-1, 0, o.x - a], [1, 0, c - o.x], [0, -1, o.z - b], [0, 1, d - o.z]].sort((p, q) => p[2] - q[2])[0]; geser(s[0], s[1], s[2] + r); }
  }
  for (const [x, z, q] of BUNDAR) { const dx = o.x - x, dz = o.z - z, j = Math.hypot(dx, dz) || 1e-4; if (j < r + q) geser(dx / j, dz / j, r + q - j); }
  return kena;
}

const S = .1, NX = 72, NZ = 80, padat = new Uint8Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const o = { x: (i + .5) * S, z: (j + .5) * S }; padat[j * NX + i] = dorongDiam(o, R - .02) ? 1 : 0; }
export function selBebas(x, z) {
  let b = -1, m = 1e9;
  for (let k = 0; k < padat.length; k++) if (!padat[k]) { const d = ((k % NX + .5) * S - x) ** 2 + ((Math.floor(k / NX) + .5) * S - z) ** 2; if (d < m) { m = d; b = k; } }
  return b;
}
const titik = k => ({ x: (k % NX + .5) * S, z: (Math.floor(k / NX) + .5) * S });
const lurus = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .06); for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (padat[Math.floor(z / S) * NX + Math.floor(x / S)]) return false; } return true; };
export function cariJalan(x0, z0, x1, z1) {
  const a = selBebas(x0, z0), b = selBebas(x1, z1), jarak = new Float32Array(NX * NZ).fill(1e9), asal = new Int32Array(NX * NZ).fill(-1), buka = [a];
  const h = k => Math.hypot(k % NX - b % NX, Math.floor(k / NX) - Math.floor(b / NX)); jarak[a] = 0;
  while (buka.length) {
    let t = 0; for (let i = 1; i < buka.length; i++) if (jarak[buka[i]] + h(buka[i]) < jarak[buka[t]] + h(buka[t])) t = i;
    const k = buka.splice(t, 1)[0]; if (k === b) break;
    const i = k % NX, j = Math.floor(k / NX);
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
      const u = i + di, v = j + dj, n = v * NX + u; if ((!di && !dj) || u < 0 || v < 0 || u >= NX || v >= NZ || padat[n] || padat[j * NX + u] || padat[v * NX + i]) continue;
      const d = jarak[k] + (di && dj ? 1.414 : 1); if (d < jarak[n] - 1e-4) { if (jarak[n] > 1e8) buka.push(n); jarak[n] = d; asal[n] = k; }
    }
  }
  if (a !== b && asal[b] < 0) return [];
  const J = [titik(b)]; for (let k = b; k !== a; k = asal[k]) J.push(titik(asal[k])); J.reverse();
  const H = []; let i = 0; while (i < J.length - 1) { let j = J.length - 1; while (j > i + 1 && !lurus(J[i], J[j])) j--; H.push(J[j]); i = j; }
  return H.length ? H : [titik(b)];
}

export function buatBarang(daftar, bunyi) {
  const B = daftar.map(b => ({ vx: 0, vz: 0, vr: 0, miring: 0, vm: 0, arah: 0, jatuh: false, pegang: false, ...b, awal: { x: b.x, z: b.z, ry: b.ry } }));
  let jeda = 0, rapi = null;
  const tabrak = (k, b) => { if (k > .45 && jeda <= 0) { bunyi.tabrak(Math.min(1, k / 2), b.jenis, b.x, b.z); jeda = .11; } };
  const pasang = b => {
    b.g.position.set(b.x, 0, b.z);
    if (b.jenis === 'banner') { b.g.quaternion.setFromAxisAngle(new THREE.Vector3(Math.cos(b.arah), 0, -Math.sin(b.arah)), b.miring).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.ry)); b.g.position.y = Math.sin(Math.abs(b.miring)) * .03; }
    else b.g.rotation.y = b.ry;
  };
  B.forEach(pasang);
  return {
    B,
    rapikan() { rapi = { t: 0, dari: B.map(b => ({ x: b.x, z: b.z, ry: Math.atan2(Math.sin(b.ry), Math.cos(b.ry)), m: b.miring })) }; },
    perbarui(dt, o, laju) {
      jeda -= dt;
      if (rapi) {
        rapi.t = Math.min(1, rapi.t + dt / .7); const u = rapi.t * rapi.t * (3 - 2 * rapi.t);
        B.forEach((b, i) => { if (b.pegang) return; const d = rapi.dari[i], a = b.awal, dr = Math.atan2(Math.sin(a.ry - d.ry), Math.cos(a.ry - d.ry)); b.x = d.x + (a.x - d.x) * u; b.z = d.z + (a.z - d.z) * u; b.ry = d.ry + dr * u; b.miring = d.m * (1 - u); b.vx = b.vz = b.vr = b.vm = 0; b.jatuh = false; pasang(b); });
        if (rapi.t === 1) rapi = null; return;
      }
      for (const b of B) {
        if (b.pegang) { pasang(b); continue; }
        if (o && !b.jatuh) {
          const dx = b.x - o.x, dz = b.z - o.z, j = Math.hypot(dx, dz) || 1e-3, m = b.r + R - .03;
          if (j < m) {
            const nx = dx / j, nz = dz / j, t = m - j; b.x += nx * t * .75; b.z += nz * t * .75; o.x -= nx * t * .25; o.z -= nz * t * .25;
            const v = laju.x * nx + laju.z * nz, vb = b.vx * nx + b.vz * nz;
            if (v > vb) {
              const k = (v * b.pantul - vb); b.vx += nx * k; b.vz += nz * k; b.vr += (laju.x * nz - laju.z * nx) * 2.4; tabrak(v - vb, b);
              if (b.jenis === 'banner') { b.arah = Math.atan2(nx, nz); b.vm += (v - vb) * 1.5; }
            }
          }
        }
        const re = Math.exp(-b.gesek * dt); b.vx *= re; b.vz *= re; b.vr *= Math.exp(-2.4 * dt); b.x += b.vx * dt; b.z += b.vz * dt; b.ry += b.vr * dt;
        if (b.jenis === 'banner' && (b.vm || b.miring)) {
          const h = 1.7, ux = Math.sin(b.arah), uz = Math.cos(b.arah), sisa = Math.min(ux > .01 ? (L - b.x) / ux : ux < -.01 ? b.x / -ux : 9, uz > .01 ? (P - b.z) / uz : uz < -.01 ? b.z / -uz : 9), batas = sisa < h ? Math.asin(Math.max(.05, sisa / h)) : 1.55;
          b.vm += (b.miring > .3 ? 7 * Math.sin(b.miring) : -26 * b.miring - 3.2 * b.vm) * dt; b.miring += b.vm * dt;
          if (b.miring > batas) { if (b.vm > 1 && batas > .3) bunyi.jatuh(b.x, b.z); b.miring = batas; b.vm = b.vm > 1.2 ? -b.vm * .22 : 0; }
          if (b.miring > .3) b.jatuh = true;
          if (b.miring < -.29) { b.miring = -.29; b.vm = 0; }
          if (!b.jatuh && Math.abs(b.miring) < .002 && Math.abs(b.vm) < .02) b.miring = b.vm = 0;
        }
      }
      for (let i = 0; i < B.length; i++) for (let k = i + 1; k < B.length; k++) {
        const a = B[i], b = B[k]; if (a.jatuh || b.jatuh) continue; const dx = b.x - a.x, dz = b.z - a.z, j = Math.hypot(dx, dz) || 1e-3, m = a.r + b.r;
        if (j >= m) continue;
        const nx = dx / j, nz = dz / j, t = m - j, wa = a.pegang ? 0 : b.pegang ? 1 : .5; a.x -= nx * t * wa; a.z -= nz * t * wa; b.x += nx * t * (1 - wa); b.z += nz * t * (1 - wa);
        const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
        if (v > 0) { a.vx -= nx * v * 1.5 * wa; a.vz -= nz * v * 1.5 * wa; b.vx += nx * v * 1.5 * (1 - wa); b.vz += nz * v * 1.5 * (1 - wa); a.vr += v; b.vr -= v; tabrak(v, a.jenis === 'kursi' ? b : a); for (const q of [a, b]) if (q.jenis === 'banner') { q.arah = q === b ? Math.atan2(nx, nz) : Math.atan2(-nx, -nz); q.vm += v * 1.3; } }
      }
      for (const b of B) {
        if (b.pegang) continue;
        const k = dorongDiam(b, b.r); if (k) { const v = b.vx * k[0] + b.vz * k[1]; if (v < 0) { b.vx -= k[0] * v * 1.45; b.vz -= k[1] * v * 1.45; tabrak(-v, b); } }
        pasang(b);
      }
    }
  };
}
