import * as THREE from 'three';
import { U } from '../core/uniforms';
import { GLSL_FIELD } from './terrain';
// One sheet of water at y=0: ocean, river and lake. Depth comes from the terrain map, so foam and colour are exact.
export class Water {
  mesh: THREE.Mesh; rt: THREE.WebGLRenderTarget | null = null; cam = new THREE.PerspectiveCamera(); uRefl = { value: null as THREE.Texture | null }; uM = { value: new THREE.Matrix4() }; plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02); ripples: THREE.Vector4[] = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)); private ri = 0;
  constructor(public scale: number) {
    const g = new THREE.PlaneGeometry(1, 1, 128, 128), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) * 2, f = (v: number) => Math.sign(v) * (Math.abs(v) * 260 + Math.pow(Math.abs(v), 5) * 1900); p.setXYZ(i, f(x), 0, f(y)); } const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, side: THREE.DoubleSide, defines: scale ? { REFL: 1 } : {}, uniforms: { ...U, uRefl: this.uRefl, uM: this.uM, uRip: { value: this.ripples }, uPt: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) } },
      vertexShader: `varying vec3 vW; uniform float uTime; uniform vec3 uFocus; ${GLSL_FIELD}
        void main(){ vec3 p=position; vec2 c=floor(uFocus.xz/8.)*8.; p.xz+=c; float r=length(p.xz); float sea=smoothstep(300.,430.,r)*smoothstep(1400.,500.,r); vec4 A=texture2D(uMaskA,fieldUV(p.xz)); float dep=max(abs(p.x),abs(p.z))>510.?12.:-A.r; sea*=smoothstep(0.,5.,dep);
          p.y+=sea*(.34*sin(p.x*.09+uTime*.8)+.22*sin(p.z*.13-uTime*.95+p.x*.05)+.12*sin((p.x+p.z)*.27+uTime*1.4)); p.y+=.05*sin(p.x*.05+uTime*.55)*step(300.,r); vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: /* glsl */`varying vec3 vW; uniform vec3 uSunDir,uSunCol,uHorCol,uSkyCol,uMoonDir; uniform float uTime,uNight,uRain,uCloud,uWind; uniform sampler2D uRefl,uDetail; uniform mat4 uM; uniform vec4 uRip[8]; ${GLSL_FIELD}
        vec2 wn(vec2 p,float s){ vec2 e=vec2(.35,0.); vec2 a=vec2(uTime*.045,uTime*.03)*s, b=vec2(-uTime*.035,uTime*.05)*s; 
          #define W(q) (vnoise((q)*.9+a*14.)*.55+vnoise((q)*2.1+b*22.)*.3+vnoise((q)*.23+a*4.)*.9+vnoise((q)*5.3-a*40.)*.1)
          float h=W(p); return vec2(W(p+e.xy)-h,W(p+e.yx)-h)/e.x; }
        void main(){ vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; bool outm=max(abs(vW.x),abs(vW.z))>510.; vec4 A=texture2D(uMaskA,fieldUV(vW.xz)); float depth=outm?13.:vW.y-A.r; if(depth<-.03) discard; float sea=smoothstep(290.,340.,length(vW.xz));
          vec2 n2=wn(vW.xz,1.)*mix(.16,.34,sea)*(.6+uWind*.6); n2*=mix(1.,.35,smoothstep(60.,500.,dist));
          for(int i=0;i<8;i++){ float age=uTime-uRip[i].z; if(age<3.&&age>0.){ vec2 d=vW.xz-uRip[i].xy; float l=length(d); float w=sin((l-age*1.7)*9.)*exp(-pow((l-age*1.7)*2.2,2.))*exp(-age*1.3)*uRip[i].w; n2+=d/max(l,.01)*w*.7; } }
          if(uRain>.02&&dist<45.){ vec2 q=vW.xz*2.2; vec2 id=floor(q); float h=hash12(id+floor(uTime*1.4+hash12(id)*9.)); vec2 o=fract(q)-.5; float l=length(o); float a=fract(uTime*1.4+hash12(id)*9.); n2+=normalize(o+.001)*sin((l-a*.6)*40.)*exp(-pow((l-a*.6)*14.,2.))*(1.-a)*step(h,uRain)*.6; }
          vec3 N=normalize(vec3(-n2.x,1.,-n2.y)); float ndv=max(dot(N,V),0.); float F=.02+.98*pow(1.-ndv,5.); F=mix(F,F*.8,smoothstep(100.,900.,dist));
          vec3 R=reflect(-V,N); R.y=abs(R.y)+.02; float y=R.y; vec3 refl=mix(uHorCol,uSkyCol*.75,1.-exp(-y*3.4)); refl+=uSunCol*pow(max(dot(R,uSunDir),0.),7.)*.3*(1.-uNight)*smoothstep(-.12,.02,uSunDir.y);
          #ifdef REFL
            vec4 c=uM*vec4(vW.x,0.,vW.z,1.); vec2 uv=c.xy/c.w+N.xz*vec2(.06,.05); vec4 rr=texture2D(uRefl,clamp(uv,.002,.998)); refl=mix(refl,min(rr.rgb,vec3(4.)),.92*smoothstep(1500.,600.,dist));
          #endif
          vec3 deep=mix(vec3(.012,.06,.085),vec3(.02,.05,.1),sea), shal=mix(vec3(.09,.25,.24),vec3(.1,.36,.36),sea); float k=1.-exp(-depth*mix(.75,.42,sea)); float L=(.22+.9*max(uSunDir.y,0.)+.12*uNight)*(1.-.35*uCloud); vec3 body=mix(shal,deep,k)*mix(vec3(1.),uSunCol,.35)*L*1.7;
          // caustics where it is shallow
          float ca=pow(1.-abs(vnoise(vW.xz*1.6+uTime*.35)-vnoise(vW.xz*1.9-uTime*.3+5.)),9.); body+=uSunCol*ca*.22*exp(-depth*1.4)*(1.-uNight)*L;
          vec3 col=mix(body,refl,F); 
          vec3 H=normalize(V+uSunDir); float sp=pow(max(dot(N,H),0.),420.)*7.*smoothstep(-.02,.04,uSunDir.y)*(1.-uCloud*.8); vec3 Hm=normalize(V+uMoonDir); float sm=pow(max(dot(N,Hm),0.),260.)*1.6*uNight; col+=uSunCol*sp*3.+vec3(.8,.85,1.)*sm; col+=uSunCol*pow(max(dot(N,H),0.),40.)*.12*(1.-uNight)*smoothstep(-.02,.1,uSunDir.y);
          // foam: lapping swash on beaches, soft lace along banks
          float fn=vnoise(vW.xz*1.3+uTime*.2)*.6+vnoise(vW.xz*4.2-uTime*.3)*.4; float ph=uTime*.42+vnoise(vW.xz*.045)*5.; float wave=sea*smoothstep(.72,.98,sin(depth*2.6+ph*3.1)*.5+.5)*smoothstep(3.1,.2,depth); float edge=smoothstep(mix(.16,.5,sea),0.,depth+(fn-.5)*.3); float fo=clamp(edge*smoothstep(.3,.65,fn+.25)+wave*smoothstep(.38,.7,fn),0.,1.);
          float fall=.8*exp(-length(vW.xz-vec2(70.,-216.))*.22); fo=max(fo,fall*smoothstep(.2,.6,vnoise(vW.xz*2.2+uTime*vec2(.2,1.6))));
          vec3 fc=(uHorCol*.45+uSunCol*(.25+.75*max(uSunDir.y,0.)))*(1.-.75*uNight)+vec3(.05,.06,.1)*uNight; col=mix(col,fc,fo*.85);
          float al=clamp(mix(smoothstep(0.,.5,depth)*.35+k*.72,1.,F)+fo,0.,1.); al*=smoothstep(-.03,.05,depth); gl_FragColor=vec4(col,al); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.name = 'water';
  }
  ripple(x: number, z: number, s = 1) { this.ripples[this.ri++ % 8].set(x, z, U.uTime.value, s); }
  reflect(r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, hide: THREE.Object3D[], w: number, h: number) {
    if (!this.scale || cam.position.y < 0.05) return; const W = Math.ceil(w * this.scale), H = Math.ceil(h * this.scale); if (!this.rt || this.rt.width !== W || this.rt.height !== H) { this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }); this.uRefl.value = this.rt.texture; }
    const c = this.cam; c.fov = cam.fov; c.aspect = cam.aspect; c.near = cam.near; c.far = 900; c.updateProjectionMatrix();
    const f = new THREE.Vector3(); cam.getWorldDirection(f); const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); c.position.set(cam.position.x, -cam.position.y, cam.position.z); c.up.set(up.x, -up.y, up.z).negate(); c.up.set(-up.x, up.y, -up.z).multiplyScalar(1); c.up.set(up.x, -up.y, up.z).multiplyScalar(-1); c.lookAt(c.position.x + f.x, c.position.y - f.y, c.position.z + f.z); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    this.uM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const vis = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false)); this.mesh.visible = false; const cp = r.clippingPlanes, sh = r.shadowMap.autoUpdate; r.clippingPlanes = [this.plane]; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.clear(); r.render(scene, c); r.clippingPlanes = cp; r.shadowMap.autoUpdate = sh; r.setRenderTarget(null); hide.forEach((o, i) => (o.visible = vis[i])); this.mesh.visible = true;
  }
}
