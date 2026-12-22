import * as THREE from 'three';
// A tiny sculpting engine. Characters are clay: rounded bones, blended together, skinned automatically to their skeleton.
export type Prim = { b: number; a: [number, number, number]; c?: [number, number, number]; r: number; r2?: number; s?: [number, number, number]; k?: number; col: number | THREE.Color; cut?: boolean; rough?: number };
type P2 = { b: number; ax: number; ay: number; az: number; dx: number; dy: number; dz: number; l2: number; r: number; r2: number; sx: number; sy: number; sz: number; k: number; cr: number; cg: number; cb: number; cut: boolean; ms: number; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
export function sculpt(prims: Prim[], cell: number, opt: { paint?: (p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color) => void; mirror?: boolean } = {}) {
  const ps: P2[] = prims.map((p) => { const c = p.c ?? p.a, col = p.col instanceof THREE.Color ? p.col : new THREE.Color(p.col), s = p.s ?? [1, 1, 1], r2 = p.r2 ?? p.r, m = Math.max(p.r, r2) + (p.k ?? 0.03) + cell * 2, mx = m * s[0], my = m * s[1], mz = m * s[2]; const dx = c[0] - p.a[0], dy = c[1] - p.a[1], dz = c[2] - p.a[2];
    return { b: p.b, ax: p.a[0], ay: p.a[1], az: p.a[2], dx, dy, dz, l2: dx * dx + dy * dy + dz * dz || 1e-9, r: p.r, r2, sx: 1 / s[0], sy: 1 / s[1], sz: 1 / s[2], ms: Math.min(...s), k: p.k ?? 0.03, cr: col.r, cg: col.g, cb: col.b, cut: !!p.cut, x0: Math.min(p.a[0], c[0]) - mx, x1: Math.max(p.a[0], c[0]) + mx, y0: Math.min(p.a[1], c[1]) - my, y1: Math.max(p.a[1], c[1]) + my, z0: Math.min(p.a[2], c[2]) - mz, z1: Math.max(p.a[2], c[2]) + mz }; });
  const one = (p: P2, x: number, y: number, z: number) => { let px = x - p.ax, py = y - p.ay, pz = z - p.az; let t = (px * p.dx + py * p.dy + pz * p.dz) / p.l2; t = t < 0 ? 0 : t > 1 ? 1 : t; px = (px - p.dx * t) * p.sx; py = (py - p.dy * t) * p.sy; pz = (pz - p.dz * t) * p.sz; return (Math.sqrt(px * px + py * py + pz * pz) - (p.r + (p.r2 - p.r) * t)) * p.ms; };
  const field = (x: number, y: number, z: number) => { let d = 1; for (const p of ps) { if (x < p.x0 || x > p.x1 || y < p.y0 || y > p.y1 || z < p.z0 || z > p.z1) continue; const e = one(p, x, y, z), k = p.k; if (p.cut) { const h = Math.max(k - Math.abs(-e - d), 0) / k; d = Math.max(d, -e) + h * h * k * 0.25; } else { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; } } return d; };
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9; for (const p of ps) if (!p.cut) { x0 = Math.min(x0, p.x0); x1 = Math.max(x1, p.x1); y0 = Math.min(y0, p.y0); y1 = Math.max(y1, p.y1); z0 = Math.min(z0, p.z0); z1 = Math.max(z1, p.z1); }
  const nx = Math.ceil((x1 - x0) / cell) + 1, ny = Math.ceil((y1 - y0) / cell) + 1, nz = Math.ceil((z1 - z0) / cell) + 1, F = new Float32Array(nx * ny * nz).fill(1), at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (const p of ps) { // rasterise each primitive only inside its own box
    const i0 = Math.max(0, Math.floor((p.x0 - x0) / cell)), i1 = Math.min(nx - 1, Math.ceil((p.x1 - x0) / cell)), j0 = Math.max(0, Math.floor((p.y0 - y0) / cell)), j1 = Math.min(ny - 1, Math.ceil((p.y1 - y0) / cell)), k0 = Math.max(0, Math.floor((p.z0 - z0) / cell)), k1 = Math.min(nz - 1, Math.ceil((p.z1 - z0) / cell));
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = at(i, j, k), e = one(p, x0 + i * cell, y0 + j * cell, z0 + k * cell), d = F[q], K = p.k; if (p.cut) { const h = Math.max(K - Math.abs(-e - d), 0) / K; F[q] = Math.max(d, -e) + h * h * K * 0.25; } else { const h = Math.max(K - Math.abs(d - e), 0) / K; F[q] = Math.min(d, e) - h * h * K * 0.25; } }
  }
  const pos: number[] = [], idx: number[] = [], V = new Int32Array(nx * ny * nz).fill(-1); // surface nets
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; const c = [F[at(i, j, k)], F[at(i + 1, j, k)], F[at(i, j + 1, k)], F[at(i + 1, j + 1, k)], F[at(i, j, k + 1)], F[at(i + 1, j, k + 1)], F[at(i, j + 1, k + 1)], F[at(i + 1, j + 1, k + 1)]]; for (let q = 0; q < 8; q++) if (c[q] < 0) m |= 1 << q; if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b, ax] of ED) { if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); sx += (a & 1) + (ax === 0 ? t : 0); sy += ((a >> 1) & 1) + (ax === 1 ? t : 0); sz += ((a >> 2) & 1) + (ax === 2 ? t : 0); n++; }
    V[at(i, j, k)] = pos.length / 3; pos.push(x0 + (i + sx / n) * cell, y0 + (j + sy / n) * cell, z0 + (k + sz / n) * cell);
  }
  const quad = (a: number, b: number, c: number, d: number, f: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = F[at(i, j, k)] < 0; if (o !== F[at(i + 1, j, k)] < 0) quad(V[at(i, j - 1, k - 1)], V[at(i, j, k - 1)], V[at(i, j, k)], V[at(i, j - 1, k)], o); if (o !== F[at(i, j + 1, k)] < 0) quad(V[at(i - 1, j, k - 1)], V[at(i - 1, j, k)], V[at(i, j, k)], V[at(i, j, k - 1)], o); if (o !== F[at(i, j, k + 1)] < 0) quad(V[at(i - 1, j - 1, k)], V[at(i, j - 1, k)], V[at(i, j, k)], V[at(i - 1, j, k)], o); }
  const n = pos.length / 3, nor = new Float32Array(n * 3), col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), e = cell * 0.7, v = new THREE.Vector3(), nn = new THREE.Vector3(), cc = new THREE.Color(), maxB = Math.max(...prims.map((p) => p.b)) + 1, w = new Float32Array(maxB);
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let gx = field(x + e, y, z) - field(x - e, y, z), gy = field(x, y + e, z) - field(x, y - e, z), gz = field(x, y, z + e) - field(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    const d = field(x, y, z); if (Math.abs(d) < cell) { x -= gx * d; y -= gy * d; z -= gz * d; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; } nor[i * 3] = gx; nor[i * 3 + 1] = gy; nor[i * 3 + 2] = gz;
    w.fill(0); let r = 0, g = 0, b = 0, cw = 0; for (const p of ps) { if (p.cut) continue; const q = one(p, x, y, z), W = Math.exp(-Math.max(q, 0) / (p.k * 0.55 + 0.004)); if (W < 1e-4) continue; w[p.b] = Math.max(w[p.b], W); const C = Math.exp(-Math.max(q, 0) / (p.k * 0.22 + 0.0015)); r += p.cr * C; g += p.cg * C; b += p.cb * C; cw += C; }
    cc.setRGB(r / (cw || 1), g / (cw || 1), b / (cw || 1)); if (opt.paint) opt.paint(v.set(x, y, z), nn.set(gx, gy, gz), cc); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    let sum = 0; for (let q = 0; q < 4; q++) { let bi = 0; for (let t = 1; t < maxB; t++) if (w[t] > w[bi]) bi = t; si[i * 4 + q] = bi; sw[i * 4 + q] = w[bi]; sum += w[bi]; w[bi] = 0; } if (sum <= 0) { sw[i * 4] = 1; sum = 1; } for (let q = 0; q < 4; q++) sw[i * 4 + q] /= sum;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(idx); return g;
}
const ED = [[0, 1, 0], [2, 3, 0], [4, 5, 0], [6, 7, 0], [0, 2, 1], [1, 3, 1], [4, 6, 1], [5, 7, 1], [0, 4, 2], [1, 5, 2], [2, 6, 2], [3, 7, 2]];

// ---------- skeleton ----------
export type BoneDef = [name: string, parent: string | null, x: number, y: number, z: number]; // rest position in model space
export class Rig {
  root = new THREE.Group(); bones: THREE.Bone[] = []; map: Record<string, THREE.Bone> = {}; idx: Record<string, number> = {}; rest: Record<string, THREE.Vector3> = {}; skeleton: THREE.Skeleton; pose: Record<string, [number, number, number]> = {}; q: Record<string, THREE.Quaternion> = {};
  constructor(defs: BoneDef[]) {
    for (const [n, p, x, y, z] of defs) { const b = new THREE.Bone(); b.name = n; b.rotation.order = 'YXZ'; this.rest[n] = new THREE.Vector3(x, y, z); this.idx[n] = this.bones.length; this.bones.push(b); this.map[n] = b; if (p) { b.position.copy(this.rest[n]).sub(this.rest[p]); this.map[p].add(b); } else { b.position.set(x, y, z); this.root.add(b); } b.userData.home = b.position.clone(); }
    this.root.updateMatrixWorld(true); this.skeleton = new THREE.Skeleton(this.bones);
  }
  mesh(g: THREE.BufferGeometry, m: THREE.Material, shadow = true) { const s = new THREE.SkinnedMesh(g, m); s.bind(this.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = shadow; s.receiveShadow = true; this.root.add(s); return s; }
  private e = new THREE.Euler(0, 0, 0, 'YXZ'); private t = new THREE.Quaternion();
  /** ease every bone toward the pose; blending between any two actions is automatic */
  apply(pose: Record<string, number[]>, k: number) { for (const b of this.bones) { const p = pose[b.name]; this.e.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0); this.t.setFromEuler(this.e); if (k >= 1) b.quaternion.copy(this.t); else b.quaternion.slerp(this.t, k); } }
}
// rigid piece attached to a bone (eyes, horns, buttons)
export function rigid(g: THREE.BufferGeometry, bone: number) { const n = g.attributes.position.count, i = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let k = 0; k < n; k++) { i[k * 4] = bone; w[k * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(i, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); return g; }
export function tint(g: THREE.BufferGeometry, c: number | THREE.Color, f?: (p: THREE.Vector3, c: THREE.Color) => void) { const col = c instanceof THREE.Color ? c : new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3), v = new THREE.Vector3(), q = new THREE.Color(); for (let i = 0; i < n; i++) { q.copy(col); if (f) f(v.fromBufferAttribute(g.attributes.position as any, i), q); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
/** soft skin / coat: wrapped light, warm terminator, rim */
export function softMaterial(o: { rough?: number; sss?: number; scatter?: number; rim?: number; rimCol?: number; map?: THREE.Texture; sheen?: number } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: o.rough ?? 0.55, sheen: o.sheen ?? 0, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff) }); const S = new THREE.Color(o.scatter ?? 0xff7a5a), R = new THREE.Color(o.rimCol ?? 0xfff0e0);
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    { 
    #if NUM_DIR_LIGHTS > 0
      float nl=dot(normal,directionalLights[0].direction); float wrap=smoothstep(-.55,.35,nl)*(1.-smoothstep(-.05,.5,nl)); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(${S.r.toFixed(3)},${S.g.toFixed(3)},${S.b.toFixed(3)})*directionalLights[0].color*wrap*${(o.sss ?? 0.1).toFixed(3)};
    #endif
      float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.); reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(${R.r.toFixed(3)},${R.g.toFixed(3)},${R.b.toFixed(3)})*fr*${(o.rim ?? 0.5).toFixed(2)}*ambientLightColor*2.; }`); };
  m.customProgramCacheKey = () => 'soft' + JSON.stringify(o, (k, v) => (k === 'map' ? !!v : v)); return m;
}
