import * as THREE from 'three';
// One shared set of uniforms. Weather, light and touch reach every shader through this object.
export const U = {
  uTime: { value: 0 }, uWind: { value: 0.5 }, uWet: { value: 0 }, uSnow: { value: 0 }, uNight: { value: 0 }, uRain: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0.5, 0.6, 0.2) }, uSunCol: { value: new THREE.Color(1, 0.9, 0.75) }, uSkyCol: { value: new THREE.Color(0.5, 0.6, 0.9) }, uHorCol: { value: new THREE.Color(0.8, 0.7, 0.8) },
  uMoonDir: { value: new THREE.Vector3(-0.4, 0.6, -0.3) }, uCloud: { value: 0.4 },
  uFocus: { value: new THREE.Vector3() }, uPushA: { value: new THREE.Vector3(0, -99, 0) }, uPushB: { value: new THREE.Vector3(0, -99, 0) },
  uMagic: { value: new THREE.Vector4(0, 0, 0, 0) }, // xz centre, radius, strength: flowers bloom inside
  uMaskA: { value: null as THREE.Texture | null }, uMaskB: { value: null as THREE.Texture | null }, uDetail: { value: null as THREE.Texture | null },
  uIndoor: { value: 0 },
};
