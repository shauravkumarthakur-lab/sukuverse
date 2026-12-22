import * as THREE from 'three';
import { U } from '../core/uniforms';
import { clamp, lerp, smooth } from '../core/noise';

// hour, zenith, horizon, light colour, light intensity, ambient, exposure
const K: [number, number, number, number, number, number, number][] = [
  [0, 0x0b1033, 0x2b2a5c, 0xb4c0f2, 0.95, 0.5, 1.25], [4.6, 0x111640, 0x3b3468, 0xb4c0f2, 0.8, 0.5, 1.25], [5.7, 0x35417e, 0xd99aa8, 0xffb088, 0.25, 0.65, 1.15],
  [6.5, 0x5578b8, 0xffc9a4, 0xffb77f, 2.2, 0.75, 1.05], [8.5, 0x3f7ccb, 0xd9e2ee, 0xffe6c4, 3.3, 0.85, 1.0], [12.5, 0x2f6fc6, 0xc9def0, 0xfff3df, 3.9, 0.95, 0.95],
  [15.6, 0x3a72c0, 0xdcdde6, 0xffe9c6, 3.6, 0.9, 0.98], [17.0, 0x5272b4, 0xf5cfae, 0xffc27a, 3.4, 0.8, 1.02], [17.8, 0x5a5da6, 0xffae86, 0xff9a52, 2.6, 0.72, 1.08],
  [18.4, 0x44438c, 0xe88aa0, 0xff7d55, 0.5, 0.65, 1.15], [19.2, 0x232a66, 0x8a6aa8, 0xa9a9ff, 0.35, 0.6, 1.2], [20.5, 0x0f1540, 0x343069, 0xb4c0f2, 0.9, 0.52, 1.25], [24, 0x0b1033, 0x2b2a5c, 0xb4c0f2, 0.95, 0.5, 1.25],
];
const c1 = new THREE.Color(), c2 = new THREE.Color();
const SKY = /* glsl */`
uniform vec3 uSunDir,uMoonDir,uSunCol,uZen,uHorCol; uniform float uTime,uNight,uCloud,uMist; varying vec3 vD;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);} float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.7;a*=.5;}return s;}
vec3 skyCol(vec3 d){
  float y=max(d.y,0.); vec3 c=mix(uHorCol,uZen,1.-exp(-y*3.6)); float s=max(dot(d,uSunDir),0.); float low=1.-smoothstep(-.05,.45,uSunDir.y); float up=smoothstep(-.16,.02,uSunDir.y);
  c+=uSunCol*(pow(s,5.)*.22*low+pow(s,40.)*.35+pow(s,340.)*.8)*up*(1.-.7*uCloud*uCloud);
  c=mix(c,vec3(.95,.55,.75)*(.25+.75*up)*(1.-uNight),(1.-low*0.+0.)*0.+exp(-pow((y-.13)*9.,2.))*.22*low*up);
  return c; }
void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d);
#ifndef ENV
  float n=uNight; if(n>.01){ 
    vec3 g=d*190.; vec3 id=floor(g); float r=h13(id); vec3 o=fract(g)-.5; float st=smoothstep(.36,.0,length(o))*step(.9925,r)*(.35+.65*fract(r*777.)); st*=.65+.35*sin(uTime*(1.+3.*fract(r*99.))+r*600.);
    vec3 tint=mix(vec3(.75,.82,1.),vec3(1.,.85,.95),fract(r*313.)); c+=tint*st*3.2*n*smoothstep(.0,.2,d.y);
    float mw=fb(vec2(d.x*2.+d.z,d.y*2.-d.z)*3.); float band=exp(-pow(dot(d,normalize(vec3(.55,.35,-.75)))*3.2,2.)); c+=(vec3(.32,.24,.6)*mw*mw+vec3(.35,.2,.4)*pow(mw,5.))*band*.75*n*smoothstep(0.,.35,d.y);
    float m=dot(d,uMoonDir); float disc=smoothstep(.99925,.99945,m); vec3 mu=normalize(cross(uMoonDir,vec3(0,1,0))),mv=cross(mu,uMoonDir); vec2 mp=vec2(dot(d,mu),dot(d,mv))*60.; float cr=.72+.28*fb(mp*2.4+3.);
    c=mix(c,vec3(1.,.97,.9)*2.4*cr,disc*n); c+=vec3(.55,.55,.95)*(pow(max(m,0.),380.)*.7+pow(max(m,0.),24.)*.1)*n; }
  float sd=smoothstep(.99955,.99985,dot(d,uSunDir)); c+=uSunCol*sd*14.*smoothstep(-.03,.02,uSunDir.y)*(1.-uCloud*.8);
#endif
  if(d.y>.015){ vec2 p=d.xz/(d.y+.16)*1.25+uTime*vec2(.0035,.0014); float cov=mix(.62,.2,uCloud); float a=fb(p); float den=smoothstep(cov,cov+.36,a+.18*vn(p*.45));
    float l=fb(p+uSunDir.xz*.16+.02); float lit=clamp((a-l)*3.2+.55,0.,1.); float s=max(dot(d,uSunDir),0.);
    vec3 dark=mix(uZen,uHorCol,.55)*mix(.82,.55,uCloud); vec3 light=mix(uHorCol,uSunCol,.55)*mix(1.16,.72,uCloud)*(1.-.72*uNight)+uSunCol*pow(s,8.)*.55*(1.-uNight)*(1.-den*.6);
    vec3 cc=mix(dark,light,lit); c=mix(c,cc,den*smoothstep(.015,.2,d.y)*.93); }
  c=mix(c,uHorCol,exp(-max(d.y,0.)*mix(16.,2.5,uMist))*mix(.55,.95,uMist)); if(d.y<0.) c=mix(uHorCol,uHorCol*.55,smoothstep(0.,-.4,d.y));
  gl_FragColor=vec4(c,1.); }`;

export class Sky {
  sun = new THREE.DirectionalLight(0xffffff, 3); hemi = new THREE.HemisphereLight(0xffffff, 0x556644, 1); mesh: THREE.Mesh; exposure = 1; ambient = 1; hour = 17.3;
  uZen = { value: new THREE.Color() }; uMist = { value: 0 }; private pm: THREE.PMREMGenerator; private envScene = new THREE.Scene(); private envHour = -9; private envCloud = -1; private rt: THREE.WebGLRenderTarget | null = null; dark = 0;
  constructor(public scene: THREE.Scene, private r: THREE.WebGLRenderer, shadow: number, oct: number) {
    const mk = (env: boolean) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: !env, fog: false, uniforms: { ...U, uZen: this.uZen, uMist: this.uMist }, defines: env ? { ENV: 1, OCT: 3 } : { OCT: oct }, vertexShader: env ? 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }' : 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: SKY });
    const g = new THREE.SphereGeometry(50, 48, 32); this.mesh = new THREE.Mesh(g, mk(false)); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; scene.add(this.mesh);
    this.envScene.add(new THREE.Mesh(g, mk(true)));
    this.pm = new THREE.PMREMGenerator(r);
    const s = this.sun; s.castShadow = shadow > 0; if (shadow) s.shadow.mapSize.set(shadow, shadow); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.1; s.shadow.radius = 3; const c = s.shadow.camera; c.near = 1; c.far = 420; this.extent(46);
    scene.add(s, s.target, this.hemi);
  }
  extent(e: number) { const c = this.sun.shadow.camera; if (c.right === e) return; c.left = c.bottom = -e; c.right = c.top = e; c.updateProjectionMatrix(); }
  set(hour: number, cloud: number, mist: number) {
    this.hour = hour; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= hour) i++; const a = K[i], b = K[i + 1], t = clamp((hour - a[0]) / (b[0] - a[0]));
    const mix = (n: number, out: THREE.Color) => out.copy(c1.set(a[n])).lerp(c2.set(b[n]), t);
    mix(1, this.uZen.value); mix(2, U.uHorCol.value); mix(3, U.uSunCol.value);
    const gray = cloud > 0.6 ? (cloud - 0.6) / 0.4 : 0, L = this.uZen.value.r * 0.3 + this.uZen.value.g * 0.5 + this.uZen.value.b * 0.2;
    this.uZen.value.lerp(c1.setRGB(L * 1.15, L * 1.2, L * 1.45), gray * 0.75); U.uHorCol.value.multiplyScalar(1 - gray * 0.35).lerp(c1.setRGB(L * 1.7, L * 1.72, L * 2), gray * 0.6);
    const th = ((hour - 6) / 24) * Math.PI * 2; U.uSunDir.value.set(Math.cos(th), Math.sin(th) * 0.9, 0.34).normalize();
    U.uHorCol.value.multiplyScalar(1.22);
    U.uNight.value = Math.max(smooth(18.3, 19.8, hour), smooth(5.9, 4.8, hour)); U.uCloud.value = cloud; this.uMist.value = mist;
    const night = U.uSunDir.value.y < -0.03, dir = night ? U.uMoonDir.value : U.uSunDir.value;
    this.sun.color.copy(U.uSunCol.value); this.sun.intensity = lerp(a[4], b[4], t) * 2.1 * (1 - gray * 0.8) * (night ? 1 : smooth(-0.03, 0.06, U.uSunDir.value.y));
    this.ambient = lerp(a[5], b[5], t); this.exposure = lerp(a[6], b[6], t);
    U.uSkyCol.value.copy(this.uZen.value).lerp(U.uHorCol.value, 0.45);
    this.hemi.color.copy(U.uSkyCol.value); this.hemi.groundColor.setRGB(0.2, 0.17, 0.16).lerp(U.uHorCol.value, 0.12);
    this.dir.copy(dir); this.dir.y = Math.max(this.dir.y, 0.13); this.dir.normalize();
  }
  dir = new THREE.Vector3();
  update(focus: THREE.Vector3, indoor: number) {
    const s = this.sun, e = s.shadow.camera.right, tex = (e * 2) / (s.shadow.mapSize.x || 1024);
    // snap so shadows do not shimmer while walking
    const r = new THREE.Vector3(0, 1, 0).cross(this.dir).normalize(), u = this.dir.clone().cross(r); const a = Math.round(focus.dot(r) / tex) * tex, b = Math.round(focus.dot(u) / tex) * tex, d = focus.dot(this.dir);
    s.target.position.copy(r.multiplyScalar(a)).addScaledVector(u, b).addScaledVector(this.dir, d); s.position.copy(s.target.position).addScaledVector(this.dir, 200); s.target.updateMatrixWorld();
    this.hemi.intensity = lerp(1.7, 0.7, indoor) * this.ambient * (1 + U.uNight.value * 0.9);
    this.scene.environmentIntensity = lerp(0.95, 0.42, indoor) * this.ambient * (1 + U.uNight.value * 0.9);
    if (Math.abs(this.envHour - this.hour) > 0.12 || Math.abs(this.envCloud - U.uCloud.value) > 0.08) {
      this.envHour = this.hour; this.envCloud = U.uCloud.value; const nrt = this.pm.fromScene(this.envScene, 0, 1, 100); this.scene.environment = nrt.texture; this.rt?.dispose(); this.rt = nrt;
    }
  }
}
