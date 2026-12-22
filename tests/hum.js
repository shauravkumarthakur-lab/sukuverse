const L=lab,D=L.DEFAULTS,mk=(p,x,z,y,n,o={})=>{const h=new L.Human({...p,...o});h.root.position.set(x,L.heightAt(x,z),z);h.root.rotation.y=y;h.m.name=n;h.m.speed=o.sp||0;for(let i=0;i<60;i++)h.update(.033);L.scene.add(h.root);return h};
const t0=performance.now(); mk(D.sukriti,61.6,-61.6,.25,'idle'); console.log('build',performance.now()-t0); mk(D.saurav,62.5,-61.6,-.25,'wave');
mk(D.sukriti,58.6,-64,.3,'idle',{hair:'wavy',crown:true,outfit:{top:'gown',bottom:'gown',over:'cape',shoes:'flats',c1:0x8a63d2,c2:0xc6a8f5,c3:0xffe3a0,pattern:'plain'}});
mk(D.sukriti,64.9,-64,-.3,'bollywood',{hair:'braid',bindi:true,outfit:{top:'choli',bottom:'lehenga',shoes:'flats',c1:0x7b2f8f,c2:0xb0448f,c3:0xe9b04a,pattern:'embroidered'}});
mk(D.saurav,66.2,-64,-.3,'walk',{sp:1.4,glasses:true,hat:'wizard',outfit:{top:'robe',bottom:'robe',over:'cloak',shoes:'boots',c1:0x3a2c6e,c2:0x5a48a0,c3:0xe9bd62,pattern:'stars'}});
