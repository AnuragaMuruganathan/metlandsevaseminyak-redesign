// Builds one half of a candi bentar (Balinese split gate) as real masonry and bakes ambient
// occlusion into it. Output: public/scene/gate.bin, mirrored in the browser for the second half.
// x runs outward from the split, y up, z towards the visitor. Units are metres.
import fs from "node:fs";
import { gzipSync } from "node:zlib";
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const BRICK = 0, STONE = 1, CARVED = 2;
const P = [], N = [], U = [], M = [];
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const v = (x, y, z) => new THREE.Vector3(x, y, z);

function tri(a, b, c, na, nb, nc, mat, ua, ub, uc) {
  // keep winding in step with the normal
  const f = b.clone().sub(a).cross(c.clone().sub(a));
  if (f.lengthSq() < 1e-12) return;
  if (f.dot(na) < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; [ub, uc] = [uc, ub]; }
  for (const [p, n, u] of [[a, na, ua], [b, nb, ub], [c, nc, uc]]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(u[0], u[1]); M.push(mat); }
}
const SCALE = [1 / 1.7, 1 / 2.4, 1];
function uvOf(p, n, mat, off) {
  const s = SCALE[mat], ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
  if (ay > ax && ay > az) return [p.x * s + off, p.z * s + off];
  return ax > az ? [p.z * s + off, p.y * s] : [p.x * s + off, p.y * s];
}
/** Box with chamfered edges, subdivided so the baked shading has somewhere to live. */
function box(x0, x1, y0, y1, z0, z1, mat, { r = 0.018, seg = 0.3, carve = 0, xf } = {}) {
  const lo = [x0, y0, z0], hi = [x1, y1, z1];
  r = Math.min(r, (x1 - x0) / 4, (y1 - y0) / 4, (z1 - z0) / 4);
  const off = mat === STONE ? rnd() : mat === BRICK ? Math.round(rnd() * 8) / 8 : 0;
  const put = (p) => (xf ? xf(p) : p), dir = (n) => (xf ? xf(n, true) : n);
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    const b = (a + 1) % 3, c = (a + 2) % 3;
    if (a === 1 && s < 0 && y0 <= 0.001) continue;
    const n = v(0, 0, 0).setComponent(a, s);
    const lb = lo[b] + r, hb = hi[b] - r, lc = lo[c] + r, hc = hi[c] - r;
    const nb = Math.max(1, Math.min(14, Math.round((hb - lb) / seg))), nc = Math.max(1, Math.min(14, Math.round((hc - lc) / seg)));
    const at = (i, j) => { const p = v(0, 0, 0); p.setComponent(a, s < 0 ? lo[a] : hi[a]); p.setComponent(b, lb + ((hb - lb) * i) / nb); p.setComponent(c, lc + ((hc - lc) * j) / nc); return p; };
    const uv = (p) => {
      if (mat === CARVED && a !== 1) return [(a === 0 ? p.z : p.x) / (carve * 2), (p.y - y0) / (y1 - y0)];
      return uvOf(p, n, mat === CARVED ? STONE : mat, off);
    };
    const m = mat === CARVED && a === 1 ? STONE : mat;
    for (let i = 0; i < nb; i++) for (let j = 0; j < nc; j++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], w = q.map(uv), g = q.map(put), d = dir(n);
      tri(g[0], g[1], g[2], d, d, d, m, w[0], w[1], w[2]);
      tri(g[0], g[2], g[3], d, d, d, m, w[0], w[2], w[3]);
    }
    // the chamfer towards each b-neighbour (each edge is made once, by its lower axis)
    for (const t of [-1, 1]) {
      const n2 = v(0, 0, 0).setComponent(b, t);
      const e = (j, side) => { const p = v(0, 0, 0); p.setComponent(a, side ? (s < 0 ? lo[a] + r : hi[a] - r) : s < 0 ? lo[a] : hi[a]); p.setComponent(b, side ? (t < 0 ? lo[b] : hi[b]) : t < 0 ? lb : hb); p.setComponent(c, lc + ((hc - lc) * j) / nc); return p; };
      for (let j = 0; j < nc; j++) {
        const q = [e(j, 0), e(j, 1), e(j + 1, 1), e(j + 1, 0)], g = q.map(put), d1 = dir(n), d2 = dir(n2), w = q.map((p) => uvOf(p, n, STONE, off));
        const mm = mat === BRICK ? BRICK : STONE, ww = mat === BRICK ? q.map((p) => uvOf(p, n, BRICK, off)) : w;
        tri(g[0], g[1], g[2], d1, d2, d2, mm, ww[0], ww[1], ww[2]);
        tri(g[0], g[2], g[3], d1, d2, d1, mm, ww[0], ww[2], ww[3]);
      }
    }
  }
}
/** Upturned corner ornament (simbar): a thick curled leaf, pointing outward and up. */
function horn(x, y, z, angle, size, thick) {
  const s = new THREE.Shape();
  s.moveTo(-0.55, 0); s.lineTo(0.12, 0);
  s.bezierCurveTo(0.5, 0.02, 0.72, 0.2, 0.74, 0.46); s.bezierCurveTo(0.76, 0.72, 0.6, 0.92, 0.66, 1.18);
  s.bezierCurveTo(0.42, 1.08, 0.28, 0.9, 0.28, 0.72); s.bezierCurveTo(0.2, 0.8, 0.06, 0.82, -0.02, 0.76);
  s.bezierCurveTo(0.12, 0.68, 0.12, 0.54, 0.02, 0.48); s.bezierCurveTo(-0.08, 0.58, -0.24, 0.58, -0.32, 0.5);
  s.bezierCurveTo(-0.2, 0.42, -0.2, 0.3, -0.3, 0.24); s.bezierCurveTo(-0.4, 0.28, -0.5, 0.24, -0.55, 0);
  let g = new THREE.ExtrudeGeometry(s, { depth: thick / size, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 2, curveSegments: 3 });
  g.translate(0, 0, -thick / size / 2).scale(size, size, size).rotateY(-angle).translate(x, y, z);
  solid(g);
}
/** Face medallion (karang): a swollen, lobed keystone in the middle of a course. */
function keystone(x, y, z, size, ry) {
  const s = new THREE.Shape(), n = 28;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2 + Math.PI / 2, k = 0.5 * (1 + 0.13 * Math.cos(a * 7 - Math.PI / 2 * 7)) * (Math.sin(a) > 0 ? 1.25 : 0.85); s[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.22, bevelOffset: -0.22, bevelSegments: 3 });
  g.scale(size, size, size).rotateY(ry).translate(x, y, z);
  solid(g);
}
function solid(g) {
  g = toCreasedNormals(g, 0.95);
  const p = g.attributes.position, n = g.attributes.normal, off = rnd();
  for (let i = 0; i < p.count; i++) {
    const a = v().fromBufferAttribute(p, i), b = v().fromBufferAttribute(n, i);
    P.push(a.x, a.y, a.z); N.push(b.x, b.y, b.z); U.push(...uvOf(a, b, STONE, off)); M.push(STONE);
  }
}
/** A course running round the three free sides of a block w wide and d deep. */
const course = (w, d, y0, y1, o, mat = STONE, opt) => box(0, w + o, y0, y1, -d / 2 - o, d / 2 + o, mat, opt);

function cornice(w, d, y, s, ornaments = true) {
  const h = (n) => n * s;
  let t = y;
  const add = (hh, o, mat, opt) => { course(w, d, t, t + h(hh), h(o), mat, opt); t += h(hh); };
  add(0.05, 0.035); add(0.17, 0.02, CARVED, { carve: h(0.17), r: 0.006 }); add(0.05, 0.07); add(0.06, 0.13, BRICK); add(0.05, 0.19); add(0.075, 0.27); add(0.05, 0.2); add(0.05, 0.1, BRICK);
  if (ornaments) {
    const e = h(0.17), k = h(0.5), y1 = t - h(0.1);
    for (const z of [-1, 1]) {
      horn(w + e * 0.55, y1, z * (d / 2 + e * 0.55), (z * Math.PI) / 4, k, h(0.17));
      const n = w > 1.4 ? 2 : 1;
      for (let i = 1; i <= n; i++) keystone((w * i) / (n + 1) + 0.02, t - h(0.19), z * (d / 2 + h(0.24)), h(0.36), z > 0 ? 0 : Math.PI);
    }
    horn(w + e, y1, 0, 0, k * 0.86, h(0.2));
  }
  return t;
}
function body(w, d, y, h, s) {
  course(w, d, y, y + h, 0, BRICK);
  const p = 0.24 * s, t = 0.05 * s;
  for (const z of [-1, 1]) {
    const zf = (a, b) => (z > 0 ? [d / 2 + a, d / 2 + b] : [-d / 2 - b, -d / 2 - a]);
    const [a, b] = zf(-0.02, t);
    box(w - p, w + t, y, y + h, a, b, BRICK); box(0, p, y, y + h, a, b, BRICK);
    const x0 = p + 0.1 * s, x1 = w - p - 0.1 * s, y0 = y + h * 0.16, y1 = y + h * 0.84;
    if (x1 - x0 > 0.25) {
      const f = 0.06 * s, [c, e] = zf(-0.02, t * 1.5), [g, k] = zf(-0.02, t * 0.5);
      box(x0, x1, y0, y0 + f, c, e, STONE, { r: 0.01 }); box(x0, x1, y1 - f, y1, c, e, STONE, { r: 0.01 });
      box(x0, x0 + f, y0 + f, y1 - f, c, e, STONE, { r: 0.01 }); box(x1 - f, x1, y0 + f, y1 - f, c, e, STONE, { r: 0.01 });
      box(x0 + f, x1 - f, y0 + f, y1 - f, g, k, CARVED, { carve: y1 - y0 - 2 * f, r: 0.004 });
    }
  }
  for (const z of [-1, 1]) box(w - 0.02, w + t, y, y + h, z > 0 ? d / 2 - p : -d / 2 - t, z > 0 ? d / 2 + t : -d / 2 + p, BRICK);
  box(w - 0.02, w + t * 1.3, y + h * 0.2, y + h * 0.8, -d * 0.2, d * 0.2, CARVED, { carve: h * 0.6, r: 0.004 });
}

// ---- the gate ----
let y = 0;
for (const [h, o, m] of [[0.16, 0.5, STONE], [0.12, 0.4, STONE], [0.22, 0.28, BRICK], [0.07, 0.36, STONE], [0.07, 0.24, STONE]]) { course(2.5, 1.9, y, y + h, o, m); y += h; }
const TIERS = [[2.45, 1.85, 1.2], [1.98, 1.55, 0.98], [1.57, 1.28, 0.8], [1.2, 1.03, 0.64], [0.87, 0.8, 0.5], [0.58, 0.58, 0.38], [0.33, 0.38, 0.26]];
TIERS.forEach(([w, d, h], i) => {
  const s = Math.max(0.42, Math.pow(w / 2.45, 0.72));
  body(w, d, y, h, s);
  if (i < 4) { // a lower shoulder set against the outer side
    const sw = w + 0.3 * s, sd = d * 0.62, top = y + h * 0.66;
    box(w - 0.05, sw, y, top, -sd / 2, sd / 2, BRICK);
    box(w - 0.05, sw + 0.05 * s, top, top + 0.05 * s, -sd / 2 - 0.05 * s, sd / 2 + 0.05 * s, STONE);
    box(w - 0.05, sw + 0.12 * s, top + 0.05 * s, top + 0.12 * s, -sd / 2 - 0.12 * s, sd / 2 + 0.12 * s, STONE);
    for (const z of [-1, 1]) horn(sw + 0.04 * s, top + 0.11 * s, z * (sd / 2 + 0.02), (z * Math.PI) / 4, 0.27 * s, 0.1 * s);
  }
  y = cornice(w, d, y + h, s);
});
for (const [w, d, h] of [[0.2, 0.26, 0.16], [0.26, 0.34, 0.05], [0.16, 0.2, 0.14], [0.21, 0.27, 0.045], [0.12, 0.14, 0.12], [0.15, 0.18, 0.035]]) { course(w, d, y, y + h, 0, STONE, { r: 0.012 }); y += h; }
const top = y; // spire: a box that tapers as it rises
box(0, 0.1, y, y + 0.62, -0.055, 0.055, STONE, { r: 0.012, seg: 0.1, xf: (p, n) => { if (n) return p; const k = 1 - 0.86 * Math.pow((p.y - top) / 0.62, 0.8); return v(p.x * k, p.y, p.z * k); } });
// low flanking wall with piers
const wall = (x0, x1) => {
  box(x0, x1, 0, 0.2, -0.36, 0.36, STONE); box(x0, x1, 0.2, 0.74, -0.25, 0.25, BRICK);
  box(x0, x1, 0.74, 0.8, -0.3, 0.3, STONE); box(x0, x1, 0.8, 0.9, -0.38, 0.38, STONE); box(x0, x1, 0.9, 0.97, -0.28, 0.28, BRICK); box(x0, x1, 0.97, 1.02, -0.2, 0.2, STONE);
};
const pier = (x) => {
  box(x - 0.42, x + 0.42, 0, 0.26, -0.5, 0.5, STONE); box(x - 0.3, x + 0.3, 0.26, 1.1, -0.36, 0.36, BRICK);
  box(x - 0.36, x + 0.36, 1.1, 1.16, -0.42, 0.42, STONE); box(x - 0.46, x + 0.46, 1.16, 1.26, -0.52, 0.52, STONE); box(x - 0.36, x + 0.36, 1.26, 1.33, -0.42, 0.42, BRICK); box(x - 0.26, x + 0.26, 1.33, 1.5, -0.3, 0.3, STONE);
  box(x - 0.34, x + 0.34, 1.5, 1.56, -0.38, 0.38, STONE); box(x - 0.16, x + 0.16, 1.56, 1.72, -0.18, 0.18, STONE);
  for (const a of [0.25, 0.75, 1.25, 1.75]) horn(x + Math.cos(a * Math.PI) * 0.5, 1.25, Math.sin(a * Math.PI) * 0.56, a * Math.PI, 0.26, 0.1);
};
wall(2.9, 5.6); pier(5.9); wall(6.2, 9.4); pier(9.7);

// ---- bake ambient occlusion, both halves and the ground occluding ----
const n = P.length / 3, both = new Float32Array(P.length * 2 + 18);
both.set(P);
const GAP = Number(process.env.GAP ?? 1.5);
for (let i = 0; i < n; i++) { const j = P.length + i * 3; both[j] = -P[i * 3] - GAP; both[j + 1] = P[i * 3 + 1]; both[j + 2] = P[i * 3 + 2]; }
both.set([-40, 0, -40, 40, 0, 40, 40, 0, -40, -40, 0, -40, -40, 0, 40, 40, 0, 40], P.length * 2);
const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(both, 3));
const bvh = new MeshBVH(bg), ray = new THREE.Ray();
const DIRS = 72, REACH = 2.6, ao = new Uint8Array(n), cache = new Map(), t1 = v(), t2 = v(), nn = v(), o = v();
const openness = (count) => {
  t1.set(Math.abs(nn.y) > 0.9 ? 1 : 0, Math.abs(nn.y) > 0.9 ? 0 : 1, 0).cross(nn).normalize(); t2.crossVectors(nn, t1);
  let open = 0;
  for (let k = 0; k < count; k++) {
    const u = (k + 0.5) / count, a = k * 2.39996, r = Math.sqrt(u), z = Math.sqrt(1 - u);
    ray.direction.copy(nn).multiplyScalar(z).addScaledVector(t1, r * Math.cos(a)).addScaledVector(t2, r * Math.sin(a)).normalize();
    ray.origin.copy(o).addScaledVector(nn, 0.012);
    const hit = bvh.raycastFirst(ray, THREE.DoubleSide);
    open += !hit || hit.distance > REACH ? 1 : 0.75 * Math.pow(hit.distance / REACH, 1.2);
  }
  return open / count;
};
// a face is buried only if no point on it sees out
const buried = (f) => {
  if (ao[f] > 5 || ao[f + 1] > 5 || ao[f + 2] > 5) return false;
  nn.set(N[f * 3], N[f * 3 + 1], N[f * 3 + 2]).normalize();
  for (const [a, b, c] of [[1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.8, 0.1, 0.1], [0.1, 0.8, 0.1], [0.1, 0.1, 0.8]]) {
    o.set(0, 0, 0); [a, b, c].forEach((w, j) => { o.x += P[(f + j) * 3] * w; o.y += P[(f + j) * 3 + 1] * w; o.z += P[(f + j) * 3 + 2] * w; });
    if (openness(12) > 0.02) return false;
  }
  return true;
};
for (let i = 0; i < n; i++) {
  nn.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).normalize(); o.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
  const key = [o.x, o.y, o.z, nn.x, nn.y, nn.z].map((q) => Math.round(q * 400)).join();
  if (cache.has(key)) { ao[i] = cache.get(key); continue; }
  ao[i] = Math.round(openness(DIRS) * 255); cache.set(key, ao[i]);
}

// ---- index by material, weld, quantise ----
const out = { pos: [], nor: [], uv: [], ao: [] }, seen = new Map(), idx = [[], [], []];
let skip = false;
for (let i = 0; i < n; i++) {
  const f = i - (i % 3);
  if (i === f) skip = buried(f);
  if (skip) continue;
  const q = [Math.round(P[i * 3] * 3000), Math.round(P[i * 3 + 1] * 3000), Math.round(P[i * 3 + 2] * 3000), ...[0, 1, 2].map((c) => Math.round(N[i * 3 + c] * 127)), Math.round(U[i * 2] * 1500), Math.round(U[i * 2 + 1] * 1500), ao[i], M[i]];
  const key = q.join();
  if (!seen.has(key)) { seen.set(key, out.ao.length); out.pos.push(q[0], q[1], q[2], 0); out.nor.push(q[3], q[4], q[5], 0); out.uv.push(q[6], q[7]); out.ao.push(q[8]); }
  idx[M[i]].push(seen.get(key));
}
const c = out.ao.length, index = idx.flat();
if (c > 65535) throw new Error("too many vertices: " + c);
const head = new Uint32Array([c, ...idx.map((a) => a.length)]);
const buf = Buffer.concat([head, new Int16Array(out.pos), new Int8Array(out.nor), new Int16Array(out.uv), new Uint16Array(index), new Uint8Array(out.ao)].map((a) => Buffer.from(a.buffer)));
fs.writeFileSync("public/scene/gate.bin", gzipSync(buf, { level: 9 }));
console.log({ height: (y + 0.62).toFixed(2), vertices: c, triangles: index.length / 3, KB: buf.length >> 10 });
