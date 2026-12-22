import * as THREE from 'three';
import { clamp, fbm, lerp, noise2, polyDist, ridged, smooth } from '../core/noise';
import { LAKE, PATHS, PLACES, RIVER, BRIDGE } from './places';
import { U } from '../core/uniforms';

export const SIZE = 1024, N = 512, CELL = SIZE / N; // height grid
const H = new Float32Array((N + 1) * (N + 1));
export const maskA = new Uint16Array(N * N * 4), maskB = new Uint8Array(N * N * 4);
const PADS = PLACES.filter((p) => p.h !== undefined);

function rawHeight(x: number, z: number) {
  const ang = Math.atan2(z, x), r = Math.hypot(x, z) / (400 + 95 * smooth(0.35, 0.85, -z / (Math.hypot(x, z) + 1)) + 34 * (fbm(Math.cos(ang) * 2 + 9, Math.sin(ang) * 2 + 4, 3) - 0.5) * 2);
  const inland = smooth(1.04, 0.72, r);
  let h = 2.2 + fbm(x * 0.012 + 3, z * 0.012 + 8, 4) * 7 + fbm(x * 0.05, z * 0.05, 2) * 0.8;
  // rolling lavender hills
  h += smooth(0.45, 0.8, noise2(x * 0.011 + 40, z * 0.011 + 12)) * 9 * smooth(-210, -100, z);
  // northern range
  const m = smooth(-165, -330, z + (fbm(x * 0.02, 5.5, 3) - 0.5) * 60) * smooth(1.12, 0.75, r);
  { const wx = (fbm(x * 0.012, z * 0.012 + 31, 3) - 0.5) * 60, wz = (fbm(x * 0.012 + 51, z * 0.012, 3) - 0.5) * 60; h += m * (18 + (Math.pow(ridged((x + wx) * 0.0062 + 2.3, (z + wz) * 0.0062 + 7, 7), 1.2) * 150 + ridged(x * 0.03, z * 0.03, 3) * 14) * smooth(-205, -350, z)); }
  // north-east shoulder (snow country)
  const ne = smooth(150, 40, Math.hypot(x - 270, z + 215)); h += ne * (14 + ridged(x * 0.012, z * 0.012 + 3, 4) * 34);
  // love tree hill
  const d = Math.hypot(x - 168, z + 62); h += 30 * Math.exp(-(d * d) / (2 * 34 * 34));
  h = lerp(-14, h, inland);
  // long, shallow beach on the west
  const w = smooth(-240, -330, x) * smooth(170, 90, Math.abs(z - 60)); h = lerp(h, lerp(3.4, -6, smooth(-318, -430, x)) + fbm(x * 0.03, z * 0.03, 2) * 0.5, w);
  for (const p of PADS) { const q = Math.hypot(x - p.x, z - p.z); h = lerp(h, p.h!, smooth(p.r * (p.id === 'castle' ? 1.3 : 1.75), p.r * 0.95, q)); }
  // river + lake
  const rd = polyDist(x, z, RIVER), wob = (fbm(x * 0.05, z * 0.05, 2) - 0.5) * 5;
  const bank = z < -200 ? 9 : 26;
  h = lerp(Math.min(h, -1.9), h, smooth(4.2, bank, rd + wob * 0.5));
  const ld = Math.hypot(x - LAKE.x, (z - LAKE.z) * 0.9) + wob; h = lerp(-2.6, h, smooth(LAKE.r - 8, LAKE.r + 20, ld));
  return h;
}
const toHalf = THREE.DataUtils.toHalfFloat;
let ready = false;
export let slopeAt = (x: number, z: number) => { const e = 1.5; return Math.hypot(heightAt(x + e, z) - heightAt(x - e, z), heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e); };
export function heightAt(x: number, z: number) {
  const gx = clamp((x + SIZE / 2) / CELL, 0, N - 0.001), gz = clamp((z + SIZE / 2) / CELL, 0, N - 0.001);
  const i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, W = N + 1;
  const a = H[j * W + i], b = H[j * W + i + 1], c = H[(j + 1) * W + i], d = H[(j + 1) * W + i + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export const pathDist = (x: number, z: number) => { let d = 1e9; for (const p of PATHS) d = Math.min(d, polyDist(x, z, p)); return d; };

function detailTexture() { // R soil, G rock, B sand ripples, A cobble — all tileable
  const S = 512, d = new Uint8Array(S * S * 4), t = (x: number, y: number, f: number, o: number) => { // tile noise
    const xf = (x / S) * f, yf = (y / S) * f, xi = Math.floor(xf), yi = Math.floor(yf), u = smooth(0, 1, xf - xi), v = smooth(0, 1, yf - yi);
    const h = (a: number, b: number) => noise2(((a % f) + f) % f + o * 57 + 0.0, ((b % f) + f) % f + o * 13);
    const hh = (a: number, b: number) => { const s = Math.sin((((a % f) + f) % f) * 127.1 + (((b % f) + f) % f) * 311.7 + o * 74.7) * 43758.5453; return s - Math.floor(s); };
    void h; return lerp(lerp(hh(xi, yi), hh(xi + 1, yi), u), lerp(hh(xi, yi + 1), hh(xi + 1, yi + 1), u), v);
  };
  const cells: number[][] = []; const C = 9; for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) cells.push([(i + 0.5 + (Math.sin(i * 12.9 + j * 78.2) * 0.32)) / C * S, (j + 0.5 + Math.cos(i * 39.3 + j * 11.1) * 0.32) / C * S]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = (y * S + x) * 4;
    const f = (o: number, b: number) => (t(x, y, b, o) * 0.5 + t(x, y, b * 2, o + 1) * 0.27 + t(x, y, b * 4, o + 2) * 0.15 + t(x, y, b * 8, o + 3) * 0.08);
    d[k] = f(1, 16) * 255;
    const r = 1 - Math.abs(f(5, 6) * 2 - 1) * 1.6; d[k + 1] = clamp(r * 0.65 + f(9, 24) * 0.35) * 255;
    const wv = t(x, y, 4, 12) * 5 + t(x, y, 8, 13) * 2; d[k + 2] = clamp(0.5 + 0.3 * Math.sin((y / S) * Math.PI * 2 * 14 + wv) + (t(x, y, 128, 14) - 0.5) * 0.5) * 255;
    let a = 1e9, b = 1e9; const ci = Math.floor(x / S * C), cj = Math.floor(y / S * C);
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const c = cells[((j + C) % C) * C + ((i + C) % C)]; let dx = Math.abs(c[0] - x), dy = Math.abs(c[1] - y); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const q = Math.hypot(dx, dy); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
    d[k + 3] = clamp(smooth(1, 9, b - a) * (0.75 + 0.25 * t(x, y, 64, 20)) - a * 0.002) * 255;
  }
  const tex = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 8; tex.needsUpdate = true; return tex;
}

export function buildFields() {
  if (ready) return; ready = true; const W = N + 1;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * W + i] = rawHeight(i * CELL - SIZE / 2, j * CELL - SIZE / 2);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL - SIZE / 2, z = j * CELL - SIZE / 2, h = H[j * W + i], k = (j * N + i) * 4;
    const sl = Math.hypot(H[j * W + Math.min(N, i + 1)] - H[j * W + Math.max(0, i - 1)], H[Math.min(N, j + 1) * W + i] - H[Math.max(0, j - 1) * W + i]) / (2 * CELL);
    const nearSea = Math.hypot(x, z) > 330 || x < -285;
    const path = smooth(3.0, 1.5, pathDist(x, z) + (noise2(x * 0.3, z * 0.3) - 0.5) * 1.4);
    let sand = nearSea ? smooth(4.2, 2.6, h + noise2(x * 0.1, z * 0.1)) : smooth(0.75, 0.15, h);
    const snow = smooth(170, 85, Math.hypot(x - 262, z + 205)) + smooth(66, 88, h);
    const rock = smooth(0.62, 0.95, sl + (noise2(x * 0.2, z * 0.2) - 0.5) * 0.25);
    let g = (1 - path) * (1 - sand) * (1 - rock) * smooth(0.25, 0.8, h) * (1 - clamp(snow));
    let f = g * smooth(0.36, 0.62, fbm(x * 0.02 + 7, z * 0.02 + 3, 3));
    let lav = 0;
    for (const p of PLACES) {
      const q = Math.hypot(x - p.x, z - p.z);
      if (p.id === 'field') { lav = smooth(p.r + 10, p.r - 2, q) * (1 - path) * smooth(3, 5, q); f = lerp(f, 0, lav); g *= 1 - lav * 0.35; }
      if (p.id === 'valley') f = Math.max(f, g * smooth(105, 50, q) * 0.85);
      if (p.id === 'moon' || p.id === 'garden') f = Math.max(f, g * smooth(p.r * 1.5, p.r, q) * 0.8);
      if (p.id === 'momo') { const s = smooth(p.r + 2, p.r - 1, q); g *= 1 - s; f *= 1 - s; }
      if (p.id === 'castle') { const s = smooth(56, 48, Math.max(Math.abs(x - p.x), Math.abs(z - p.z))); g *= 1 - s; f *= 1 - s; }
    }
    maskA[k] = toHalf(h); maskA[k + 1] = toHalf(g); maskA[k + 2] = toHalf(f); maskA[k + 3] = toHalf(path);
    maskB[k] = sand * 255; maskB[k + 1] = clamp(snow) * 255; maskB[k + 2] = rock * 255; maskB[k + 3] = lav * 255;
  }
  const A = new THREE.DataTexture(maskA, N, N, THREE.RGBAFormat, THREE.HalfFloatType), B = new THREE.DataTexture(maskB, N, N, THREE.RGBAFormat);
  for (const t of [A, B]) { t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; }
  U.uMaskA.value = A; U.uMaskB.value = B; U.uDetail.value = detailTexture();
}
/** no grass through floorboards */
export function clearGrass(rects: { x: number; z: number; hx: number; hz: number; c: number; s: number; y: number }[]) {
  const zero = toHalf(0); for (const r of rects) { const R = Math.hypot(r.hx, r.hz) + 2; if (r.y > heightAt(r.x, r.z) + 1.6) continue; for (let z = r.z - R; z <= r.z + R; z += CELL) for (let x = r.x - R; x <= r.x + R; x += CELL) { const i = Math.round((x + SIZE / 2) / CELL), j = Math.round((z + SIZE / 2) / CELL), X = i * CELL - SIZE / 2 - r.x, Z = j * CELL - SIZE / 2 - r.z; if (i < 0 || j < 0 || i >= N || j >= N) continue; if (Math.abs(X * r.c - Z * r.s) < r.hx + 0.95 && Math.abs(X * r.s + Z * r.c) < r.hz + 0.95) { maskA[(j * N + i) * 4 + 1] = zero; maskA[(j * N + i) * 4 + 2] = zero; } } } U.uMaskA.value!.needsUpdate = true;
}
const read = (arr: Uint8Array, x: number, z: number, c: number) => { const i = clamp(Math.round((x + SIZE / 2) / CELL), 0, N - 1), j = clamp(Math.round((z + SIZE / 2) / CELL), 0, N - 1); return arr[(j * N + i) * 4 + c] / 255; };
export const sandAt = (x: number, z: number) => read(maskB, x, z, 0); export const snowAt = (x: number, z: number) => read(maskB, x, z, 1);
export const grassAt = (x: number, z: number) => { const i = clamp(Math.round((x + SIZE / 2) / CELL), 0, N - 1), j = clamp(Math.round((z + SIZE / 2) / CELL), 0, N - 1); return THREE.DataUtils.fromHalfFloat(maskA[(j * N + i) * 4 + 1]); };

export const GLSL_FIELD = /* glsl */`
uniform sampler2D uMaskA, uMaskB; 
vec2 fieldUV(vec2 p){ return (p + ${(SIZE / 2).toFixed(1)}) / ${SIZE.toFixed(1)} + ${(0.5 / N).toFixed(8)}; }
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }`;

export function terrainMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform sampler2D uDetail; uniform float uWet, uSnow, uTime, uNight; ${GLSL_FIELD}
      float gRough; vec3 gN;
      float dH(vec2 p, vec4 w){ return dot(texture2D(uDetail,p),w); }`)
      .replace('#include <map_fragment>', /* glsl */`
      { vec2 uv=fieldUV(vW.xz); vec4 A=texture2D(uMaskA,uv), B=texture2D(uMaskB,uv);
        vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));
        float macro=vnoise(vW.xz*.045), mac2=vnoise(vW.xz*.31);
        vec4 d1=texture2D(uDetail,vW.xz*.21), d2=texture2D(uDetail,vW.xz*.037);
        // meadow
        vec3 grass=mix(vec3(.11,.19,.07),vec3(.20,.27,.11),macro); grass=mix(grass,vec3(.23,.21,.09),smoothstep(.62,.95,mac2)*.35); grass*=.65+.7*d1.r;
        grass=mix(grass,vec3(.36,.26,.50),smoothstep(.25,.85,A.b)*.26);
        vec3 soil=mix(vec3(.17,.11,.07),vec3(.28,.2,.13),d1.r);
        vec3 lavS=mix(vec3(.2,.13,.1),vec3(.26,.18,.33),.5);
        vec3 col=mix(soil,grass,smoothstep(.05,.45,max(A.g,.0)));
        col=mix(col,lavS*(.6+.7*d1.r),B.a*.8);
        // cobbled path
        float cob=texture2D(uDetail,vW.xz*.16).a; vec3 pathc=mix(vec3(.16,.13,.115),mix(vec3(.5,.45,.42),vec3(.6,.53,.55),d2.r),cob)*(.75+.4*d1.r);
        float pm=smoothstep(.35,.62,A.a+ (cob-.6)*.35); col=mix(col,pathc,pm);
        // rock: triplanar-ish on steep faces
        vec3 an=abs(gn); vec2 rp=an.y>.75?vW.xz:(an.x>an.z?vW.zy*vec2(1.,.55):vW.xy*vec2(1.,.55)); float rk=texture2D(uDetail,rp*.013).g*.55+texture2D(uDetail,rp*.05).g*.45; rk=mix(rk,.5+.5*sin(vW.y*.55+rk*9.),.18);
        float rk2 = an.x>an.z? texture2D(uDetail,vW.zy*.21).g : texture2D(uDetail,vW.xy*.21).g;
        vec3 rock=mix(vec3(.07,.065,.09),vec3(.42,.38,.44),smoothstep(.15,1.,rk*.75+rk2*.35)); rock=mix(rock,vec3(.2,.24,.12),smoothstep(.55,.9,gn.y)*smoothstep(.4,.7,mac2)*.7);
        float rm=smoothstep(.3,.7,B.b+(rk-.5)*.5); col=mix(col,rock,rm);
        vec3 sand=mix(vec3(.62,.49,.34),vec3(.82,.69,.52),d1.b*.75+macro*.25); float sm=smoothstep(.25,.75,B.r+(d1.r-.5)*.3); 
        float shore=smoothstep(1.1,.15,vW.y+.25*sin(uTime*.35+vW.x*.03)); sand*=mix(1.,.56,shore);
        col=mix(col,sand,sm);
        float up=smoothstep(.45,.8,gn.y); float sn=clamp(max(B.g*1.3-.15+(d2.r-.5)*.5,uSnow*(.85+.5*d2.r))*up,0.,1.); sn*=smoothstep(.1,.7,vW.y);
        sn*=1.-.45*pm; col=mix(col,vec3(.86,.89,.97)*(.93+.1*d1.r),sn);
        float wet=uWet*(1.-sn)*smoothstep(.5,.9,gn.y); float pud=wet*smoothstep(.56,.72,vnoise(vW.xz*.35)+pm*.12-A.g*.25);
        col*=1.-.38*wet; col=mix(col,col*.55,pud);
        gRough=mix(.96,.62,sm*shore); gRough=mix(gRough,.55,sn*.5); gRough=mix(gRough,.45,wet); gRough=mix(gRough,.03,pud);
        // relief from height channels
        vec4 w=vec4((1.-pm)*(1.-rm)*(1.-sm)*.7, rm*1.5, sm*.7, pm*1.1*(1.-rm)); w*=1.-.8*sn; w*=1.-pud; float e=.02;
        vec2 q=vW.xz*.18; vec2 g2=vec2(dH(q+vec2(e,0.),w)-dH(q-vec2(e,0.),w),dH(q+vec2(0.,e),w)-dH(q-vec2(0.,e),w));
        float dist=length(vW-cameraPosition); gN=vec3(-g2.x,0.,-g2.y)*1.15*smoothstep(160.,10.,dist);
        diffuseColor.rgb=col; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz);');
  };
  return m;
}

export class Terrain {
  group = new THREE.Group(); chunks: { mesh: THREE.Mesh; geos: THREE.BufferGeometry[]; x: number; z: number; lod: number }[] = [];
  constructor(public lodBias = 1) {
    buildFields(); const mat = terrainMaterial(), C = 32, K = N / C, W = N + 1;
    const idx = [1, 2, 4].map((s) => this.index(C, s));
    for (let cj = 0; cj < K; cj++) for (let ci = 0; ci < K; ci++) {
      const P = C + 3, pos = new Float32Array(P * P * 3), nor = new Float32Array(P * P * 3); let k = 0, maxY = -99;
      for (let j = -1; j <= C + 1; j++) for (let i = -1; i <= C + 1; i++) {
        const sk = i < 0 || j < 0 || i > C || j > C, ii = clamp(i, 0, C) + ci * C, jj = clamp(j, 0, C) + cj * C, h = H[jj * W + ii]; maxY = Math.max(maxY, h);
        pos[k] = ii * CELL - SIZE / 2; pos[k + 1] = h - (sk ? 2.5 : 0); pos[k + 2] = jj * CELL - SIZE / 2;
        const l = H[jj * W + Math.max(0, ii - 1)], r = H[jj * W + Math.min(N, ii + 1)], u = H[Math.max(0, jj - 1) * W + ii], d = H[Math.min(N, jj + 1) * W + ii];
        const nx = (l - r) / (2 * CELL), nz = (u - d) / (2 * CELL), q = 1 / Math.hypot(nx, 1, nz); nor[k] = nx * q; nor[k + 1] = q; nor[k + 2] = nz * q; k += 3;
      }
      if (maxY < -9) continue;
      const pa = new THREE.BufferAttribute(pos, 3), na = new THREE.BufferAttribute(nor, 3);
      const geos = idx.map((ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', pa); g.setAttribute('normal', na); g.setIndex(ix); g.computeBoundingSphere(); return g; });
      const mesh = new THREE.Mesh(geos[2], mat); mesh.receiveShadow = true; mesh.castShadow = maxY > 14; mesh.matrixAutoUpdate = false; this.group.add(mesh);
      this.chunks.push({ mesh, geos, x: (ci + 0.5) * C * CELL - SIZE / 2, z: (cj + 0.5) * C * CELL - SIZE / 2, lod: 2 });
    }
  }
  index(C: number, s: number) {
    const P = C + 3, out: number[] = [], rows = [0]; for (let i = 0; i <= C; i += s) rows.push(i + 1); rows.push(C + 2);
    for (let a = 0; a < rows.length - 1; a++) for (let b = 0; b < rows.length - 1; b++) { const j = rows[a], j2 = rows[a + 1], i = rows[b], i2 = rows[b + 1], A = j * P + i, B = j * P + i2, D = j2 * P + i, E = j2 * P + i2; out.push(A, D, B, B, D, E); }
    return new THREE.BufferAttribute(new Uint16Array(out), 1);
  }
  update(p: THREE.Vector3) { for (const c of this.chunks) { const d = Math.max(Math.abs(c.x - p.x), Math.abs(c.z - p.z)) * this.lodBias, l = d < 110 ? 0 : d < 230 ? 1 : 2; if (l !== c.lod) { c.lod = l; c.mesh.geometry = c.geos[l]; } } }
}
void BRIDGE;
