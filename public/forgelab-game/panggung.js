// panggung.js
import * as THREE from 'three';

export function buatGaris(renderer, camera) {
  const v = new THREE.Vector2(), d = new THREE.DepthTexture(4, 4); d.type = THREE.UnsignedIntType;
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthTexture: d }), datar = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  const m = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { tDepth: { value: d }, texel: { value: new THREE.Vector2() }, near: { value: 0 }, far: { value: 0 }, rad: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `#include <packing>
      uniform sampler2D tDepth; uniform vec2 texel; uniform float near, far, rad; varying vec2 vUv;
      float iz(vec2 u){ return 1. / -perspectiveDepthToViewZ(texture2D(tDepth, u).x, near, far); }
      void main(){
        float c = iz(vUv), e = 0.;
        for (int i = 0; i < 4; i++) {
          float a = float(i) * .7853982; vec2 o = vec2(cos(a), sin(a)) * rad * texel;
          e = max(e, abs(iz(vUv + o) + iz(vUv - o) - 2. * c) / c);
        }
        float k = smoothstep(.035, .075, e) * (1. - smoothstep(9., 24., 1. / c) * .5);
        if (k <= .01) discard;
        gl_FragColor = vec4(.09, .1, .125, k * .9);
      }`
  });
  const s = new THREE.Scene(), kam = new THREE.Camera(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  return scene => {
    renderer.getDrawingBufferSize(v);
    if (rt.width !== v.x || rt.height !== v.y) { rt.setSize(v.x, v.y); m.uniforms.texel.value.set(1 / v.x, 1 / v.y); m.uniforms.rad.value = Math.max(1, v.y / 900); }
    m.uniforms.near.value = camera.near; m.uniforms.far.value = camera.far;
    const lapis = camera.layers.mask, latar = scene.background, bayang = renderer.shadowMap.autoUpdate;
    camera.layers.set(0); scene.overrideMaterial = datar; scene.background = null; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
    camera.layers.mask = lapis; scene.overrideMaterial = null; scene.background = latar; renderer.shadowMap.autoUpdate = bayang;
    renderer.render(scene, camera); renderer.autoClear = false; renderer.render(s, kam); renderer.autoClear = true;
  };
}
