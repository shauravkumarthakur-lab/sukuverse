import * as THREE from 'three';
import { U } from './uniforms';
// scene (HDR, MSAA, depth) -> ambient occlusion -> bloom -> sun shafts -> atmosphere + lens + film grade
export type Quality = { name: string; dpr: number; msaa: number; shadow: number; ao: boolean; rays: boolean; bloom: number; grass: number; reflect: number; lights: number; oct: number; lod: number; particles: number };
export const QUALITY: Record<string, Quality> = {
  eco: { name: 'Mobile Eco', dpr: 1, msaa: 0, shadow: 1024, ao: false, rays: false, bloom: 3, grass: 0.22, reflect: 0, lights: 2, oct: 3, lod: 2, particles: 0.35 },
  mobile: { name: 'Mobile High', dpr: 1.5, msaa: 2, shadow: 1536, ao: false, rays: true, bloom: 4, grass: 0.42, reflect: 0, lights: 3, oct: 4, lod: 1.5, particles: 0.6 },
  high: { name: 'Desktop High', dpr: 1.5, msaa: 4, shadow: 2048, ao: true, rays: true, bloom: 5, grass: 0.62, reflect: 0.5, lights: 5, oct: 5, lod: 1, particles: 1 },
  ultra: { name: 'Desktop Ultra', dpr: 2, msaa: 4, shadow: 4096, ao: true, rays: true, bloom: 6, grass: 1.25, reflect: 0.75, lights: 7, oct: 6, lod: 0.7, particles: 1.4 },
};
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const mk = (fs: string, uniforms: any, defines: any = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, defines, depthTest: false, depthWrite: false });

export class Pipeline {
  rt!: THREE.WebGLRenderTarget; ao!: THREE.WebGLRenderTarget; rays!: THREE.WebGLRenderTarget; mips: THREE.WebGLRenderTarget[] = []; cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new THREE.Mesh(tri); s2 = new THREE.Scene();
  exposure = 1; fog = 1; mist = 0; dof = 0; focus = 6; aperture = 1; bloomAmt = 0.5; fade = 0; sat = 1; warmth = 0; vignette = 0.28; look = 0; 
  mAO: THREE.ShaderMaterial; mDown: THREE.ShaderMaterial; mUp: THREE.ShaderMaterial; mRays: THREE.ShaderMaterial; mOut: THREE.ShaderMaterial; w = 0; h = 0;
  constructor(public r: THREE.WebGLRenderer, public q: Quality) {
    this.quad.frustumCulled = false; this.s2.add(this.quad);
    const D = { tD: { value: null }, iP: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() } };
    this.mAO = mk(`varying vec2 v; uniform sampler2D tD; uniform mat4 iP,P; uniform vec2 res;
      vec3 vp(vec2 u){ vec4 p=iP*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.); return p.xyz/p.w; }
      void main(){ vec3 p=vp(v); if(p.z<-90.){ gl_FragColor=vec4(1.); return; } vec2 t=1./res; 
        vec3 dx1=vp(v+vec2(t.x,0.))-p, dx2=p-vp(v-vec2(t.x,0.)), dy1=vp(v+vec2(0.,t.y))-p, dy2=p-vp(v-vec2(0.,t.y));
        vec3 n=normalize(cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2, abs(dy1.z)<abs(dy2.z)?dy1:dy2));
        float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283; float R=.55, occ=0.; float sc=R*P[1][1]*.5/-p.z; sc=min(sc,.12);
        for(int i=0;i<12;i++){ float f=(float(i)+.6)/12.; float a=an+float(i)*2.39996; vec2 o=vec2(cos(a),sin(a)*res.x/res.y)*f*sc; vec3 q=vp(v+o)-p; float d=length(q); occ+=max(dot(q,n)/max(d,.001)-.12,0.)*smoothstep(R*2.2,R*.2,d); }
        float ao=1.-occ/12.*1.75; ao=mix(ao,1.,smoothstep(45.,90.,-p.z)); gl_FragColor=vec4(vec3(clamp(ao,0.,1.)),1.); }`, D);
    this.mDown = mk(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 o){ vec3 c=min(texture2D(t,v+o*px).rgb,vec3(24.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.85,2.2,l); } return c; }
      void main(){ vec3 c=s(vec2(0.))*.125; c+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125; c+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625; c+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.mUp = mk(`varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,v).rgb*4.; c+=(texture2D(t,v+px*vec2(-1,0)).rgb+texture2D(t,v+px*vec2(1,0)).rgb+texture2D(t,v+px*vec2(0,1)).rgb+texture2D(t,v+px*vec2(0,-1)).rgb)*2.; c+=texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb; gl_FragColor=vec4(c/16.*.82,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.mUp.blending = THREE.AdditiveBlending;
    this.mRays = mk(`varying vec2 v; uniform sampler2D tD,tC; uniform vec2 sun; uniform float k; void main(){ vec2 d=(sun-v)/26.*.85; vec2 p=v; float a=0.,w=1.; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583)))); p+=d*j; for(int i=0;i<26;i++){ if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){ float s=step(.9999995,texture2D(tD,p).r); vec2 e=(p-sun)*vec2(1.7,1.); a+=s*w*exp(-dot(e,e)*5.); } p+=d; w*=.95; } gl_FragColor=vec4(vec3(a/26.*k),1.); }`, { tD: { value: null }, tC: { value: null }, sun: { value: new THREE.Vector2() }, k: { value: 0 } });
    this.mOut = mk(/* glsl */`varying vec2 v; uniform sampler2D tC,tD,tA,tB,tR; uniform mat4 iVP; uniform vec3 cam,uSunDir,uSunCol,uHorCol; uniform vec2 res; uniform float exposure,fogK,mist,bloom,time,fade,sat,vig,dof,focus,near,far,rain,uNight,look,warmth;
      vec3 aces(vec3 c){ const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777), b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); c=a*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(b*c,0.,1.); }
      float lin(float d){ return near*far/(far-d*(far-near)); }
      vec3 shade(vec2 u){ vec3 c=min(texture2D(tC,u).rgb,vec3(60.)); float d=texture2D(tD,u).r;
      #ifdef AO
        vec2 t=1./res; float a=0.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) a+=texture2D(tA,u+vec2(i,j)*t*2.).r; a/=9.; c*=mix(vec3(a),vec3(1.),.12+vec3(.1,.02,.08)*(1.-a));
      #endif
        if(d<.9999995){ vec4 w=iVP*vec4(vec3(u,d)*2.-1.,1.); vec3 p=w.xyz/w.w; vec3 r=p-cam; float l=length(r); vec3 vd=r/l;
          float hf=.055; float avg=exp(-max(cam.y,0.)*hf)*(abs(vd.y)>.0005?(1.-exp(-l*vd.y*hf))/(l*vd.y*hf):1.); float den=fogK*(.00042+.0045*mist)*l+ (fogK*(.0009+.011*mist))*l*clamp(avg,0.,4.); float f=1.-exp(-den);
          float s=max(dot(vd,uSunDir),0.); vec3 fc=uHorCol*(1.-.2*uNight)+uSunCol*(pow(s,6.)*.35)*(1.-uNight); c=mix(c,fc,clamp(f,0.,.97)); }
        return c; }
      void main(){ vec2 u=v; if(rain>.01){ }
        vec3 c;
      #ifdef DOF
        float d0=lin(texture2D(tD,u).r); float coc=clamp(abs(d0-focus)/d0*dof,0.,1.)*.021; vec3 sum=shade(u); float w=1.; for(int i=0;i<44;i++){ float f=sqrt((float(i)+.5)/44.), a=float(i)*2.39996; vec2 o=vec2(cos(a),sin(a)*res.x/res.y)*f; float mr=.021; vec2 q=u+o*mr; float ds=lin(texture2D(tD,q).r); float cs=clamp(abs(ds-focus)/ds*dof,0.,1.)*.021; float use=ds>d0?min(cs,coc*1.6):cs; float k=smoothstep(f*mr-.0016,f*mr+.0016,use); vec3 s=shade(q); k*=1.+min(dot(s,vec3(.33)),6.)*.6; sum+=s*k; w+=k; } c=sum/w;
      #else
        c=shade(u);
      #endif
        c+=texture2D(tB,u).rgb*bloom; 
      #ifdef RAYS
        c+=texture2D(tR,u).r*uSunCol*.62;
      #endif
        c*=exposure; c*=mix(vec3(1.),vec3(1.07,.99,.95),warmth); c=aces(c*1.12); { float q=1.-dot(c,vec3(.3,.6,.1)); c+=q*q*q*vec3(.016,.009,.032); }
        float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat); 
        c=mix(c,c*c*(3.-2.*c),.18); c+=vec3(.0022,.0008,.0045)*(1.-l)*(1.-l);
        if(look>.5&&look<1.5) c=mix(c,vec3(l)*vec3(1.08,1.,.88),.55); else if(look>1.5&&look<2.5) c=pow(c,vec3(.92,1.,.96))*vec3(1.05,.97,1.06); else if(look>2.5) c=vec3(smoothstep(.02,.95,l));
        vec2 q=v-.5; c*=1.-vig*smoothstep(.25,.95,dot(q,q)*2.2); 
        c=pow(c,vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.013; gl_FragColor=vec4(c*(1.-fade),1.); }`,
      { tC: { value: null }, tD: { value: null }, tA: { value: null }, tB: { value: null }, tR: { value: null }, iVP: { value: new THREE.Matrix4() }, cam: { value: new THREE.Vector3() }, uSunDir: U.uSunDir, uSunCol: U.uSunCol, uHorCol: U.uHorCol, uNight: U.uNight, res: { value: new THREE.Vector2() }, exposure: { value: 1 }, fogK: { value: 1 }, mist: { value: 0 }, bloom: { value: 0.5 }, time: U.uTime, fade: { value: 0 }, sat: { value: 1 }, vig: { value: 0.3 }, dof: { value: 0 }, focus: { value: 6 }, near: { value: 0.1 }, far: { value: 2000 }, rain: U.uRain, look: { value: 0 }, warmth: { value: 0 } });
    this.setQuality(q);
  }
  setQuality(q: Quality) { this.q = q; this.mOut.defines = { ...(q.ao ? { AO: 1 } : {}), ...(q.rays ? { RAYS: 1 } : {}), ...(this.dof > 0 ? { DOF: 1 } : {}) }; this.mOut.needsUpdate = true; this.w = 0; }
  size(w: number, h: number) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; [this.rt, this.ao, this.rays, ...this.mips].forEach((t) => t?.dispose()); const o = { type: THREE.HalfFloatType, depthBuffer: false } as const;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.q.msaa }); this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2); this.ao = new THREE.WebGLRenderTarget(this.q.ao ? hw : 1, this.q.ao ? hh : 1, { depthBuffer: false }); this.rays = new THREE.WebGLRenderTarget(this.q.rays ? Math.ceil(w / 3) : 1, this.q.rays ? Math.ceil(h / 3) : 1, o);
    this.mips = []; let a = hw, b = hh; for (let i = 0; i < this.q.bloom; i++) { this.mips.push(new THREE.WebGLRenderTarget(a, b, o)); a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); }
  }
  pass(m: THREE.ShaderMaterial, t: THREE.WebGLRenderTarget | null) { this.quad.material = m; this.r.setRenderTarget(t); this.r.render(this.s2, this.cam); }
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, target: THREE.WebGLRenderTarget | null = null) {
    const r = this.r, q = this.q, ac = r.autoClear, wantDof = this.dof > 0; if (!!this.mOut.defines.DOF !== wantDof) { if (wantDof) this.mOut.defines.DOF = 1; else delete this.mOut.defines.DOF; this.mOut.needsUpdate = true; }
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); r.autoClear = false;
    const D = this.rt.depthTexture, o = this.mOut.uniforms;
    if (q.ao) { const u = this.mAO.uniforms; u.tD.value = D; u.iP.value.copy(cam.projectionMatrixInverse); u.P.value.copy(cam.projectionMatrix); u.res.value.set(this.w / 2, this.h / 2); this.pass(this.mAO, this.ao); }
    let src: THREE.Texture = this.rt.texture, sw = this.w, sh = this.h; this.mips.forEach((m, i) => { const u = this.mDown.uniforms; u.t.value = src; u.px.value.set(1 / sw, 1 / sh); u.first.value = i === 0 ? 1 : 0; this.pass(this.mDown, m); src = m.texture; sw = m.width; sh = m.height; });
    for (let i = this.mips.length - 1; i > 0; i--) { const m = this.mips[i]; this.mUp.uniforms.t.value = m.texture; this.mUp.uniforms.px.value.set(1 / m.width, 1 / m.height); this.pass(this.mUp, this.mips[i - 1]); }
    if (q.rays) { const s = U.uSunDir.value, p = cam.position.clone().addScaledVector(s, 500).project(cam), f = new THREE.Vector3(); cam.getWorldDirection(f); const u = this.mRays.uniforms; u.tD.value = D; u.sun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); u.k.value = Math.max(0, f.dot(s)) * (s.y > -0.05 ? 1 : 0) * (1 - U.uCloud.value * 0.7) * (0.35 + 0.65 * (1 - Math.min(1, Math.max(0, s.y) * 1.8))) * (1 - U.uNight.value); this.pass(this.mRays, this.rays); }
    o.tC.value = this.rt.texture; o.tD.value = D; o.tA.value = this.ao.texture; o.tB.value = this.mips[0].texture; o.tR.value = this.rays.texture; o.iVP.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert(); o.cam.value.copy(cam.position); o.res.value.set(this.w, this.h);
    o.exposure.value = this.exposure; o.fogK.value = this.fog; o.mist.value = this.mist; o.bloom.value = this.bloomAmt / Math.sqrt(q.bloom); o.fade.value = this.fade; o.sat.value = this.sat * 1.06; o.vig.value = this.vignette; o.dof.value = this.dof; o.focus.value = this.focus; o.near.value = cam.near; o.far.value = cam.far; o.look.value = this.look; o.warmth.value = this.warmth;
    this.pass(this.mOut, target); r.autoClear = ac;
  }
}
