// 09_cel3d.js: Generalized Blender 2.5D Anime Cel lighting, shadow map, and two-step + deep occlusion shader.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';

export const INK_HEX = '#181416';

export function createCelRenderer(width, height) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(width, height);
  renderer.setPixelRatio(1);
  // Rule L3: shadowMap MUST be enabled with PCFSoftShadowMap
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const grad = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 0, 0, 255, 255, 255, 255]), 10, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;

  const inkCol = new THREE.Color(INK_HEX).convertSRGBToLinear();
  const effect = new OutlineEffect(renderer, { defaultThickness: 0.004, defaultColor: inkCol.toArray(), defaultAlpha: 1 });
  return { renderer, grad, inkCol, effect };
}

export function addCelLights(scene, opts = {}) {
  // Rule L3: AmbientLight <= 0.35 * Math.PI (0.26 * Math.PI default) so shaded regions step into shadow cleanly
  const ambIntensity = Math.min(opts.ambientIntensity ?? (0.26 * Math.PI), 0.35 * Math.PI);
  const amb = new THREE.AmbientLight(opts.ambientColor || '#cde2f5', ambIntensity);
  scene.add(amb);

  const sun = new THREE.DirectionalLight(opts.sunColor || '#fff4de', opts.sunIntensity ?? (1.02 * Math.PI));
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 65;
  const r = opts.shadowRadius || 7.5;
  sun.shadow.camera.left = -r;
  sun.shadow.camera.right = r;
  sun.shadow.camera.top = r;
  sun.shadow.camera.bottom = -r;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.022;
  scene.add(sun, sun.target);
  return { amb, sun };
}

export function createCelPainter(grad, inkCol, rimHex = '#ffe8b8') {
  const outlined = [];
  const rimUniform = { value: new THREE.Color(rimHex) };

  function paint(base, sh, outline = true, rimK = 0.16, hiK = 0.0) {
    const m = new THREE.MeshToonMaterial({ color: base, gradientMap: grad });
    const uB = new THREE.Color(base), uS = new THREE.Color(sh);
    const uDeep = uS.clone().multiplyScalar(0.80);
    const uHi = uB.clone().lerp(new THREE.Color('#ffffff'), 0.24);
    m.onBeforeCompile = s => {
      s.uniforms.uBase = { value: uB };
      s.uniforms.uSh = { value: uS };
      s.uniforms.uDeep = { value: uDeep };
      s.uniforms.uHi = { value: uHi };
      s.uniforms.uRim = rimUniform;
      s.uniforms.uRimK = { value: rimK };
      s.uniforms.uHiK = { value: hiK };
      s.fragmentShader =
        'uniform vec3 uBase; uniform vec3 uSh; uniform vec3 uDeep; uniform vec3 uHi; uniform vec3 uRim; uniform float uRimK; uniform float uHiK;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `float lit_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) / max(1e-4, dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)));
           float litM_ = smoothstep(0.46, 0.51, lit_);
           float deepM_ = smoothstep(0.28, 0.33, lit_);
           vec3 shCol_ = mix(uDeep, uSh, deepM_);
           vec3 col_ = mix(shCol_, uBase, litM_);
           vec3 vDir_ = normalize(vViewPosition);
           float hiBand_ = smoothstep(0.82, 0.88, lit_) * smoothstep(0.55, 0.65, max(dot(normal, vDir_), 0.0));
           col_ = mix(col_, uHi, uHiK * hiBand_ * litM_);
           float fr_ = 1.0 - max(dot(normal, vDir_), 0.0);
           outgoingLight = mix(col_, uRim, uRimK * smoothstep(0.83, 0.89, fr_) * (1.0 - litM_));
           #include <opaque_fragment>`
        );
    };
    m.customProgramCacheKey = () => `${base}|${sh}|${rimK}|${hiK}`;
    m.userData.outlineParameters = outline
      ? { thickness: 0.0038, color: inkCol.toArray(), alpha: 1 }
      : { visible: false };
    if (outline) outlined.push(m);
    return m;
  }

  return { paint, outlined, rimUniform };
}

export async function loadCelScene(url, scene, painter, matMap, actorsMeta) {
  const { paint } = painter;
  const headMask = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true });
  headMask.userData.outlineParameters = { visible: false };
  const floorMat = matMap.floor || Object.assign(paint('#d6ba88', '#b59766', false, 0.0, 0.0), { userData: { outlineParameters: { visible: false } } });

  const gltf = await new GLTFLoader().loadAsync(url);
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    if (/^head_/.test(o.name)) {
      o.material = headMask;
      o.castShadow = false;
      o.receiveShadow = false;
      o.frustumCulled = false;
      return;
    }
    const arr = Array.isArray(o.material) ? o.material : [o.material];
    const pick = m => {
      const b = (m?.name || '').replace(/\.\d+$/, '');
      if (b === 'floor') return floorMat;
      return matMap[b] || paint('#ccc', '#a8a8a8');
    };
    const mm = arr.map(pick);
    const isFloor = arr.some(m => m?.name === 'floor');
    o.material = Array.isArray(o.material) ? mm : mm[0];
    o.castShadow = !isFloor;
    o.receiveShadow = true;
    o.frustumCulled = false;
    if (isFloor) o.scale.set(6, 1, 6);
  });
  scene.add(gltf.scene);

  const discMat = new THREE.MeshBasicMaterial({ color: '#9c7e4e', transparent: true, opacity: 0.30, depthWrite: false });
  discMat.userData.outlineParameters = { visible: false };
  const contactShadows = {};
  for (const id of Object.keys(actorsMeta)) {
    const geo = new THREE.CircleGeometry(1, 24);
    geo.rotateX(-Math.PI / 2);
    const disc = new THREE.Mesh(geo, discMat);
    disc.scale.set(0.28, 1, 0.18);
    scene.add(disc);
    contactShadows[id] = disc;
  }

  const mixer = new THREE.AnimationMixer(gltf.scene);
  for (const clip of gltf.animations) mixer.clipAction(clip).play();
  return { gltf, mixer, contactShadows };
}
