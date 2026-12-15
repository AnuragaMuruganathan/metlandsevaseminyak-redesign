import * as THREE from "three";

/**
 * A candi bentar, the split gate of Bali, standing on a photographed beach.
 * The world is one 360-degree photograph projected onto real ground, so the camera can walk
 * through it; the gate is modelled masonry with scanned brick and stone, lit by that sun.
 * progress 0 = in front of the gate; progress 1 = through it, at the water.
 */
export type GateScene = {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

const GAP = 1.5, SIZE = 0.82, GATE_Z = 2.4, EYE = 1.6;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const BACK_VERT = /* glsl */ `
varying vec3 vRay; uniform mat4 uInv; uniform vec3 uCam;
void main(){ vec4 f = uInv * vec4(position.xy, 1., 1.); vRay = f.xyz / f.w - uCam; gl_Position = vec4(position.xy, 1., 1.); }`;
const BACK_FRAG = /* glsl */ `
varying vec3 vRay;
uniform sampler2D uBeach, uSand, uSea; uniform vec3 uCam; uniform float uTime, uDusk;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
const float DEG = 57.29578;
void main(){
  vec3 d = normalize(vRay);
  // where the ray meets the ground, or the far dome; then look that point up from where the photo was taken
  float b = dot(uCam.xz, d.xz), far = 70.;
  float T = -b + sqrt(max(b*b - dot(uCam.xz, uCam.xz) + far*far, 0.));
  float t = d.y < 0. ? min(-uCam.y / d.y, T) : T;
  vec3 hit = uCam + d * t, s = normalize(hit - vec3(0., ${EYE.toFixed(2)}, 0.));
  float az = atan(s.x, -s.z) * DEG, el = asin(clamp(s.y, -1., 1.)) * DEG;
  vec2 uv = vec2((az * 22.7556 + 1820.) / 3640., 1. - ((90. - el) * 22.7556 - 569.) / 1979.);
  float sea = el < .4 ? texture2D(uSea, uv).r : 0.;
  if (sea > .01) { // the photographed surf keeps rolling in
    vec2 w = hit.xz; float near = smoothstep(60., 10., length(w));
    float a = vn(vec2(w.x * .35, w.y * .9 - uTime * .9)) - .5, c = vn(vec2(w.x * 1.6 + uTime * .3, w.y * 3. - uTime * 1.5)) - .5;
    uv += sea * vec2(a * .0016 + c * .0008, (a * .0062 + c * .0022) * mix(.16, 1., near));
  }
  vec3 col = texture2D(uBeach, uv).rgb;
  float inside = smoothstep(0., .04, uv.x) * smoothstep(1., .96, uv.x) * smoothstep(0., .12, uv.y);
  if (inside < 1.) {
    vec3 sand = texture2D(uSand, vec2(fract((4916. + az * 22.7556) / 8192.), 1. - clamp(-el / 90., 0., 1.))).rgb;
    col = mix(sand, col, inside);
  }
  // evening grade: the same photograph, later in the day
  float l = dot(col, vec3(.2126, .7152, .0722)), up = smoothstep(0., 42., el);
  vec3 tint = mix(vec3(1.34, .86, .58), vec3(.86, .74, .92), up);
  col = mix(col, l * tint * 1.04, mix(.5, .62, uDusk) * (el > 0. ? 1. : .62));
  col *= mix(vec3(.97, .9, .86), vec3(.66, .5, .56), uDusk);
  col *= mix(1., .7, smoothstep(5., 30., el)); // deeper overhead, so white type reads
  float ang = length(vec2(az, (el - 1.9) * 1.25));
  col += vec3(1., .5, .2) * (exp(-ang * .16) * .34 + exp(-ang * .55) * .55) * (el > 0. ? 1. : .55);
  if (sea > .01) { float g = vn(vec2(hit.x * 5., hit.z * 9. - uTime * 2.6)); col += vec3(1., .62, .3) * sea * smoothstep(.62, .95, g) * exp(-abs(az) * .16) * .3 * smoothstep(48., 26., length(hit.xz)); }
  col += (h21(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .012;
  gl_FragColor = vec4(max(col, 0.), 1.);
  #include <colorspace_fragment>
}`;

async function loadGate() {
  const res = await fetch("/scene/gate.bin");
  const stream = res.body!.pipeThrough(new DecompressionStream("gzip"));
  const buf = await new Response(stream).arrayBuffer();
  const [n, a, b, c] = new Uint32Array(buf, 0, 4);
  let o = 16;
  const pos = new Int16Array(buf, o, n * 4); o += n * 8;
  const nor = new Int8Array(buf, o, n * 4); o += n * 4;
  const uv = new Int16Array(buf, o, n * 2); o += n * 4;
  const idx = new Uint16Array(buf, o, a + b + c); o += (a + b + c) * 2;
  const ao = new Uint8Array(buf, o, n);
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3), q = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = pos[i * 4 + k] / 3000; q[i * 2] = uv[i * 2] / 1500; q[i * 2 + 1] = uv[i * 2 + 1] / 1500; }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute("uv", new THREE.BufferAttribute(q, 2));
  g.setAttribute("bake", new THREE.BufferAttribute(ao, 1, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.addGroup(0, a, 0); g.addGroup(a, b, 1); g.addGroup(a + b, c, 2);
  return g;
}

export async function createGateScene(canvas: HTMLCanvasElement): Promise<GateScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const phone = Math.min(innerWidth, innerHeight) < 700;
  const trash: { dispose(): void }[] = [];
  const tex = async (name: string, o: { srgb?: boolean; tile?: number; mips?: boolean; small?: [number, number] } = {}) => {
    // decoded (and, on phones, scaled down) off the main thread
    const size = phone && o.small ? { resizeWidth: o.small[0], resizeHeight: o.small[1], resizeQuality: "medium" as const } : {};
    const blob = await (await fetch(`/scene/${name}.webp`)).blob();
    const t = new THREE.Texture(await createImageBitmap(blob, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none", ...size }));
    t.flipY = false;
    if (o.srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (o.tile) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(o.tile); }
    t.generateMipmaps = o.mips !== false;
    t.minFilter = t.generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    t.anisotropy = t.generateMipmaps ? maxAniso : 1;
    t.needsUpdate = true;
    trash.push(t);
    return t;
  };
  const [geo, beach, sand, sea, env, brickD, brickN, stoneD, stoneN, carveN] = await Promise.all([
    loadGate(), tex("beach", { srgb: true, small: [2400, 1305], mips: !phone }), tex("sand", { srgb: true, mips: false, small: [2048, 512] }), tex("sea", { mips: false }), tex("env", { srgb: true, mips: false }),
    tex("brick-d", { srgb: true, tile: 1, small: [512, 512] }), tex("brick-n", { tile: 1, small: [512, 512] }), tex("stone-d", { srgb: true, tile: 1, small: [512, 512] }), tex("stone-n", { tile: 1, small: [512, 512] }), tex("carve-n", { tile: 1 }),
  ]);
  trash.push(geo);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

  // ---- photograph ----
  const back = new THREE.ShaderMaterial({
    vertexShader: BACK_VERT, fragmentShader: BACK_FRAG, depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: { uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uBeach: { value: beach }, uSand: { value: sand }, uSea: { value: sea }, uTime: { value: 0 }, uDusk: { value: 0 } },
  });
  const tri = new THREE.BufferGeometry();
  tri.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sky = new THREE.Mesh(tri, back);
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);
  trash.push(back, tri);

  // ---- light taken from the same photograph ----
  env.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  const envRT = pm.fromEquirectangular(env);
  pm.dispose(); trash.push(envRT);
  scene.environment = envRT.texture;
  scene.environmentRotation.set(0, (4916 / 8192 - 0.25) * Math.PI * 2, 0);
  scene.environmentIntensity = 1.75;
  const sun = new THREE.DirectionalLight("#ff9a52", 5.5);
  sun.position.set(0.6, 4.6, -24); sun.target.position.set(0, 2.2, GATE_Z);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 5, far: 70 });
  scene.add(sun, sun.target);

  // ---- masonry ----
  const masonry = (map: THREE.Texture, normalMap: THREE.Texture, tint: string, bump: number) => {
    const m = new THREE.MeshStandardMaterial({ map, normalMap, color: tint, roughness: 0.93, metalness: 0 });
    m.normalScale.setScalar(bump);
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float bake; varying float vBake; varying vec3 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBake = bake; vAt = position;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vBake; varying vec3 vAt;")
        .replace("#include <map_fragment>", `#include <map_fragment>
          float grime = smoothstep(.75, .1, vBake) * .45 + smoothstep(1.3, 0., vAt.y) * .22;
          diffuseColor.rgb *= mix(vec3(1.), vec3(.42, .43, .36), grime);`)
        .replace("#include <aomap_fragment>", `float ao = pow(vBake, 1.25);
          reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directDiffuse *= mix(.55, 1., ao);`);
    };
    trash.push(m);
    return m;
  };
  const mats = [masonry(brickD, brickN, "#f0b79c", 1.1), masonry(stoneD, stoneN, "#c9beb2", 1.2), masonry(stoneD, carveN, "#cfc3b6", 1.5)];
  for (const side of [1, -1]) {
    const m = new THREE.Mesh(geo, mats);
    m.scale.set(side * SIZE, SIZE, SIZE); m.position.set((side * GAP * SIZE) / 2, 0, GATE_Z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }
  // the sand takes the gate's long shadow and a soft contact shade
  const shade = new THREE.ShadowMaterial({ color: "#2b1510", opacity: 0.5, depthWrite: false });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), shade);
  ground.receiveShadow = true; ground.renderOrder = -5;
  scene.add(ground);
  trash.push(shade, ground.geometry);

  const spot = (stops: [number, string][]) => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const x = c.getContext("2d")!, g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([k, v]) => g.addColorStop(k, v));
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; trash.push(t);
    return t;
  };
  const contact = new THREE.MeshBasicMaterial({ map: spot([[0, "rgba(22,10,8,.85)"], [0.55, "rgba(22,10,8,.5)"], [1, "rgba(22,10,8,0)"]]), transparent: true, depthWrite: false, toneMapped: false });
  const pool = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  for (const side of [1, -1]) {
    const a = new THREE.Mesh(pool, contact); a.scale.set(5.2, 1, 4.6); a.position.set(side * 2, 0.01, GATE_Z + 0.2); a.renderOrder = -4;
    const b = new THREE.Mesh(pool, contact); b.scale.set(9, 1, 1.5); b.position.set(side * 5.4, 0.012, GATE_Z + 0.1); b.renderOrder = -4;
    scene.add(a, b);
  }
  trash.push(contact, pool);
  // sunlight spilling round the stone, as a lens sees it
  const glare = new THREE.SpriteMaterial({ map: spot([[0, "rgba(255,196,130,.75)"], [0.12, "rgba(255,160,90,.34)"], [0.4, "rgba(255,120,70,.1)"], [1, "rgba(255,110,70,0)"]]), blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, toneMapped: false });
  const flare = new THREE.Sprite(glare);
  flare.scale.setScalar(34); flare.renderOrder = 10;
  scene.add(flare);
  trash.push(glare);

  let progress = 0, px = 0, py = 0, cx = 0, cy = 0, raf = 0, last = 0, time = 0, W = 1, H = 1, slow = 0, quality = 1;
  const inv = new THREE.Matrix4();
  const render = () => {
    const tall = W / H < 0.85, walk = smooth(0.02, 0.86, progress), settle = smooth(0.0, 0.42, progress);
    const z0 = tall ? 25 : 21.5;
    camera.position.set(cx * 0.45 * (1 - walk * 0.6), EYE + cy * 0.12, mix(z0, -3.2, walk));
    camera.rotation.set(0, 0, 0);
    camera.fov = tall ? mix(46, 54, walk) : 42;
    // lens shift, as with an architectural camera: verticals stay true, the gate sits where the copy leaves room
    const sx = tall ? 0 : mix(W / H > 1.25 ? 0.2 : 0, 0, settle), sy = tall ? mix(0.2, 0.12, settle) : mix(0.235, 0.13, walk);
    camera.setViewOffset(W, H, -sx * W, -sy * H, W, H);
    camera.updateMatrixWorld();
    back.uniforms.uInv.value.copy(inv.copy(camera.projectionMatrixInverse).premultiply(camera.matrixWorld));
    back.uniforms.uCam.value.copy(camera.position);
    back.uniforms.uTime.value = time;
    back.uniforms.uDusk.value = smooth(0.35, 1, progress);
    const seen = camera.position.z > GATE_Z ? smooth(0.75, 0.25, Math.abs(camera.position.x)) : 1;
    flare.position.set(camera.position.x, camera.position.y + 1.6, camera.position.z - 48);
    glare.opacity = seen * mix(1, 0.75, smooth(0.4, 1, progress));
    shade.opacity = mix(0.5, 0.36, walk);
    renderer.render(scene, camera);
  };
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    const gap = t - last, dt = Math.min(0.05, gap / 1000 || 0.016); last = t; time += dt;
    // if frames keep arriving late, trade resolution for smoothness
    slow = gap > 24 && gap < 200 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && quality > 0.55) { quality -= 0.2; slow = 0; resize(); }
    cx += (px - cx) * Math.min(1, dt * 3); cy += (py - cy) * Math.min(1, dt * 3);
    render();
  };
  function resize() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.max(0.8, Math.min(devicePixelRatio, 1.5) * quality));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    render();
  }
  const rest = () => new Promise((r) => setTimeout(r, 30));
  // upload in slices, so the main thread is never held for long
  for (const t of [beach, sand, sea, brickD, brickN, stoneD, stoneN, carveN]) { renderer.initTexture(t); await rest(); }
  await renderer.compileAsync(scene, camera);
  // first draw in two steps: geometry, then the one-off shadow map
  await rest(); resize();
  await rest(); renderer.shadowMap.needsUpdate = true; render();

  return {
    setProgress(p) { progress = p; if (!raf) render(); },
    setPointer(x, y) { px = x; py = y; },
    resize,
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    dispose() { cancelAnimationFrame(raf); raf = 0; trash.forEach((t) => t.dispose()); renderer.dispose(); },
  };
}
