import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';

import { HOTSPOTS } from './data.js';
import { createUI, setLoader, hideLoader, renderFallback } from './ui.js';
import './style.css';

const BASE = import.meta.env.BASE_URL;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const dur = (s) => (reduceMotion ? 0.01 : s);
const isMobile = () => window.innerWidth < 760;

// ---------- Renderer ----------
const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch {
  renderFallback('Your browser could not start WebGL, so here is the portfolio as a plain page.');
  throw new Error('WebGL unavailable');
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0); // the dotted paper shows through (CSS)
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.05, 100);
const HOME = {
  pos: new THREE.Vector3(3.6, 2.7, 3.6),
  target: new THREE.Vector3(-0.35, 0.75, -0.35),
};
camera.position.set(7.5, 6, 7.5);

// On tall / narrow screens, back the camera off so the whole room fits.
function homePos() {
  const aspect = window.innerWidth / window.innerHeight;
  const k = Math.max(1, 1.1 / aspect);
  return HOME.target.clone().add(HOME.pos.clone().sub(HOME.target).multiplyScalar(k));
}

const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enablePan = false;
controls.minDistance = 0.6;
controls.maxDistance = 14;
controls.maxPolarAngle = Math.PI / 2.08;
controls.minAzimuthAngle = -0.2;
controls.maxAzimuthAngle = Math.PI / 2 + 0.2;
controls.enabled = false;

// ---------- Lights ----------
const hemi = new THREE.HemisphereLight(0xfff3e0, 0x3b2c22, 1);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff1dc, 2.5);
sun.position.set(4, 6, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -3;
sun.shadow.camera.right = 3;
sun.shadow.camera.top = 3;
sun.shadow.camera.bottom = -3;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 16;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
scene.add(sun);

const floorLamp = new THREE.PointLight(0xffb45e, 0, 5, 1.6);
floorLamp.position.set(0.5, 1.15, -1.2);
scene.add(floorLamp);

const deskLamp = new THREE.PointLight(0xffc27a, 0, 1.8, 2);
deskLamp.position.set(-1.4, 0.98, 0.45);
scene.add(deskLamp);

const screenGlow = new THREE.PointLight(0x7fb4ff, 0, 2.2, 1.8);
screenGlow.position.set(-0.7, 1.05, -0.85);
scene.add(screenGlow);

// Night rig, taken from the area lights in Gaming+Room.blend (Blender x,y,z -> three x,z,-y):
// magenta from behind-left and above, cyan low from the right, orange low from the front-left.
const roomCenter = new THREE.Object3D();
roomCenter.position.set(0, 0.6, 0);
scene.add(roomCenter);
function neonSpot(color, [x, y, z]) {
  const light = new THREE.SpotLight(color, 0, 0, Math.PI / 4, 1, 2);
  light.position.set(x, y, z);
  light.target = roomCenter;
  scene.add(light);
  return light;
}
const neonMagenta = neonSpot(0xff4fd0, [-5.53, 5.02, -5.08]);
const neonCyan = neonSpot(0x76f0ff, [7.32, 0.29, -2.56]);
const neonOrange = neonSpot(0xff9a6e, [-5.44, 0.06, 5.69]);
const neonFill = new THREE.PointLight(0x3b3f8a, 0, 3, 2); // the dim navy area light by the window
neonFill.position.set(-1.34, 1.8, 0.03);
scene.add(neonFill);

// ---------- Day / night ----------
const THEMES = {
  day: {
    hemi: 1.05, hemiSky: '#fff6e6', hemiGround: '#3b2c22', sun: 2.6, sunColor: '#fff1dc', floorLamp: 0, deskLamp: 0, screen: 0,
    magenta: 0, cyan: 0, orange: 0, fill: 0, floorTint: '#ffffff',
    exposure: 1.0, env: 0.55, emissive: 0.6, dust: 0.35,
  },
  night: {
    hemi: 0.3, hemiSky: '#2f6f7a', hemiGround: '#1a0820', sun: 0.15, sunColor: '#ffe5c2', floorLamp: 0.8, deskLamp: 0.5, screen: 1.2,
    magenta: 170, cyan: 60, orange: 22, fill: 1.5, floorTint: '#3a3442',
    exposure: 0.95, env: 0.05, emissive: 2.2, dust: 0.8,
  },
};
const live = { ...THEMES.day };
// Light by default, like sumaiyya.in; remembers the lamp between visits.
let themeName = (() => {
  try {
    return localStorage.getItem('room-theme') === 'night' ? 'night' : 'day';
  } catch {
    return 'day';
  }
})();
document.documentElement.dataset.theme = themeName;
const emissiveMats = [];
let floorMat = null; // own copy of the floor's material, tinted darker at night

function applyTheme() {
  hemi.color.set(live.hemiSky);
  hemi.groundColor.set(live.hemiGround);
  hemi.intensity = live.hemi;
  neonMagenta.intensity = live.magenta;
  neonCyan.intensity = live.cyan;
  neonOrange.intensity = live.orange;
  neonFill.intensity = live.fill;
  sun.intensity = live.sun;
  sun.color.set(live.sunColor);
  floorLamp.intensity = live.floorLamp;
  deskLamp.intensity = live.deskLamp;
  screenGlow.intensity = live.screen;
  renderer.toneMappingExposure = live.exposure;
  scene.environmentIntensity = live.env;
  for (const { m, base } of emissiveMats) m.emissiveIntensity = base * live.emissive;
  dustMat.opacity = live.dust;
  floorMat?.color.set(live.floorTint);
}

function setTheme(name, animate = true) {
  themeName = name;
  document.documentElement.dataset.theme = name;
  const to = THEMES[name];
  gsap.to(live, { ...to, duration: animate ? dur(1.2) : 0, ease: 'power2.inOut', onUpdate: applyTheme });
  document.getElementById('theme-toggle').setAttribute('aria-label', name === 'day' ? 'Switch the lamp on (dark mode)' : 'Switch the lamp off (light mode)');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', name === 'day' ? '#FFFAF0' : '#3E3C57');
  try {
    localStorage.setItem('room-theme', name);
  } catch {
    /* private mode: fine */
  }
}

// ---------- Floating dust ----------
const DUST = 180;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST * 3);
const dustSeed = new Float32Array(DUST);
for (let i = 0; i < DUST; i++) {
  dustPos[i * 3] = THREE.MathUtils.randFloat(-1.5, 1.4);
  dustPos[i * 3 + 1] = THREE.MathUtils.randFloat(0.1, 2.4);
  dustPos[i * 3 + 2] = THREE.MathUtils.randFloat(-1.5, 1.4);
  dustSeed[i] = Math.random() * 100;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, 'rgba(255,240,210,1)');
  grd.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
const dustMat = new THREE.PointsMaterial({
  size: 0.025, map: dustTex, transparent: true, depthWrite: false,
  blending: THREE.AdditiveBlending, opacity: 0.4, color: 0xffe2b0,
});
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);

// ---------- UI ----------
let focused = null;
let introDone = false;
const ui = createUI({
  onSelect: (key) => focusOn(key),
  onClose: () => goHome(),
  onToggleTheme: () => toggleTheme(),
});

// Shift the rendered view so the focused object isn't hidden behind the panel.
const viewShift = { x: 0, y: 0 };
function targetShift(open) {
  if (!open) {
    // Leave clear paper for the intro: room nudged right on wide screens, up on phones.
    if (isMobile()) return { x: 0, y: Math.round(window.innerHeight * 0.07) };
    if (window.innerWidth > 1000) return { x: -Math.round(window.innerWidth * 0.16), y: 0 };
    return { x: 0, y: 0 };
  }
  if (isMobile()) return { x: 0, y: Math.round(window.innerHeight * 0.26) };
  return { x: Math.round(Math.min(440, window.innerWidth * 0.4) / 2), y: 0 };
}
function applyViewShift() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (viewShift.x === 0 && viewShift.y === 0) camera.clearViewOffset();
  else camera.setViewOffset(w, h, viewShift.x, viewShift.y, w, h);
}

// ---------- Camera moves ----------
let tl = null;
function flyTo(pos, target, duration, onDone) {
  tl?.kill();
  controls.enabled = false;
  tl = gsap.timeline({
    onUpdate: () => controls.update(),
    onComplete: () => {
      controls.enabled = true;
      onDone?.();
    },
  });
  tl.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: dur(duration), ease: 'power3.inOut' }, 0);
  tl.to(controls.target, { x: target.x, y: target.y, z: target.z, duration: dur(duration), ease: 'power3.inOut' }, 0);
}

const hotspots = new Map(); // key -> { object, center, anchor, view, mats, glow }
const GLOW = new THREE.Color('#ffd84a');
const tmpColor = new THREE.Color();

// Warm emissive glow on the hovered / focused object.
function updateGlow(t, dt) {
  for (const [key, spot] of hotspots) {
    const want = key === focused ? 0.55 : key === hovered ? 1 : 0;
    spot.glow += (want - spot.glow) * Math.min(1, dt * 8);
    if (spot.glow < 0.002 && want === 0) {
      if (spot.lit) {
        for (const { m, base } of spot.mats) m.emissive.copy(base);
        spot.lit = false;
      }
      continue;
    }
    spot.lit = true;
    const pulse = reduceMotion ? 1 : 0.8 + 0.2 * Math.sin(t * 4);
    for (const { m, base } of spot.mats) {
      const k = (0.3 * spot.glow * pulse) / Math.max(m.emissiveIntensity, 0.05);
      m.emissive.copy(base).add(tmpColor.copy(GLOW).multiplyScalar(k));
    }
  }
}

const toggleTheme = () => setTheme(themeName === 'day' ? 'night' : 'day');

function focusOn(key) {
  const h = hotspots.get(key);
  if (!h) return;
  if (h.action === 'theme') return toggleTheme();
  focused = key;
  // Pull back far enough that the object (plus a bit of context) fits in the
  // part of the screen the panel doesn't cover.
  const w = window.innerWidth;
  const hgt = window.innerHeight;
  const shift = targetShift(true);
  const visW = w - shift.x * 2;
  const visH = hgt - shift.y * 2;
  const vFov = THREE.MathUtils.degToRad(camera.fov) * (visH / hgt);
  const hFov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * (visW / hgt));
  const fit = (h.radius * 2.3) / Math.sin(Math.min(vFov, hFov) / 2);
  const dist = Math.max(h.view.length(), fit);
  const pos = h.center.clone().add(h.view.clone().setLength(dist));
  flyTo(pos, h.center, 1.4);
  gsap.to(viewShift, { ...targetShift(true), duration: dur(1.0), ease: 'power3.inOut', onUpdate: applyViewShift });
  ui.open(key);
}

function goHome() {
  focused = null;
  ui.close();
  flyTo(homePos(), HOME.target, 1.2);
  gsap.to(viewShift, { ...targetShift(false), duration: dur(1.0), ease: 'power3.inOut', onUpdate: applyViewShift });
}

// ---------- Picking ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null;
let pickables = [];

function pick(clientX, clientY) {
  pointer.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(pickables, true)[0];
  if (!hit) return null;
  // Is the first thing hit part of a hotspot? (walls etc. block it)
  let o = hit.object;
  while (o) {
    if (o.userData.hotspot) return o.userData.hotspot;
    o = o.parent;
  }
  return null;
}

function setHovered(key) {
  if (key === hovered) return;
  hovered = key;
  canvas.style.cursor = key ? 'pointer' : '';
  ui.setHovered(key);
}

canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !controls.enabled) return;
  setHovered(pick(e.clientX, e.clientY));
});
canvas.addEventListener('pointerleave', () => setHovered(null));

let downAt = null;
canvas.addEventListener('pointerdown', (e) => (downAt = { x: e.clientX, y: e.clientY, t: performance.now() }));
canvas.addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
  const quick = performance.now() - downAt.t < 400;
  downAt = null;
  if (moved > 6 || !quick) return; // it was a drag
  const key = pick(e.clientX, e.clientY);
  if (key) focusOn(key);
  else if (focused) goHome();
});

// Pins follow their objects on screen
const tmp = new THREE.Vector3();
function updatePins() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (const [key, spot] of hotspots) {
    const el = ui.pins.get(key);
    tmp.copy(spot.anchor).project(camera);
    const visible = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
    el.classList.toggle('is-hidden', !introDone || !visible || focused !== null);
    el.style.transform = `translate3d(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px, 0)`;
  }
}

// ---------- Load the room ----------
const draco = new DRACOLoader().setDecoderPath(`${BASE}draco/`);
const loader = new GLTFLoader().setDRACOLoader(draco);
const maxAniso = renderer.capabilities.getMaxAnisotropy();

loader.load(
  `${BASE}models/room.glb`,
  (gltf) => {
    const room = gltf.scene;
    const byName = (n) => {
      const clean = THREE.PropertyBinding.sanitizeNodeName(n);
      let found = null;
      room.traverse((o) => {
        if (!found && (o.userData.name === n || o.name === clean)) found = o;
      });
      return found;
    };

    for (const h of HOTSPOTS) {
      const object = byName(h.mesh);
      if (!object) {
        console.warn(`Hotspot mesh "${h.mesh}" not found in room.glb`);
        ui.pins.get(h.key)?.remove();
        continue;
      }
      object.userData.hotspot = h.key;
      // Own copies of the materials so the glow doesn't leak onto other objects.
      const mats = [];
      object.traverse((o) => {
        if (!o.isMesh) return;
        const clone = (m) => {
          const c = m.clone();
          mats.push({ m: c, base: c.emissive ? c.emissive.clone() : new THREE.Color() });
          return c;
        };
        o.material = Array.isArray(o.material) ? o.material.map(clone) : clone(o.material);
      });
      const box = new THREE.Box3().setFromObject(object);
      const center = box.getCenter(new THREE.Vector3());
      const anchor = new THREE.Vector3(center.x, box.max.y + 0.08, center.z);
      hotspots.set(h.key, {
        radius: box.getBoundingSphere(new THREE.Sphere()).radius,
        object, center, anchor, action: h.action, view: new THREE.Vector3(...(h.view || [1, 0, 1])),
        mats: mats.filter(({ m }) => m.emissive), glow: 0, lit: false,
      });
    }

    room.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const seeThrough = mats.some((m) => m.transmission > 0 || (m.transparent && m.opacity < 0.9));
      o.castShadow = !seeThrough;
      o.receiveShadow = true;
      for (const m of mats) {
        for (const t of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (m[t]) m[t].anisotropy = maxAniso;
        if (m.emissive && (m.emissiveMap || m.emissive.getHex() !== 0)) {
          emissiveMats.push({ m, base: m.emissiveIntensity || 1 });
        }
      }
    });
    const floor = byName('floor.010');
    if (floor?.isMesh) {
      floorMat = floor.material.clone();
      floor.material = floorMat;
    }
    scene.add(room);
    pickables = [room];
    if (import.meta.env.DEV) Object.assign(window, { __scene: scene, __camera: camera, __controls: controls, __renderer: renderer, __gsap: gsap, THREE });


    setTheme(themeName, false);
    applyTheme();
    setLoader(1);
    hideLoader();
    Object.assign(viewShift, targetShift(false));
    applyViewShift();
    flyTo(homePos(), HOME.target, 2.6, () => (introDone = true));
  },
  (xhr) => {
    if (xhr.total) setLoader(Math.min(0.98, xhr.loaded / xhr.total));
  },
  (err) => {
    console.error(err);
    renderFallback('The 3D room failed to load, so here is the portfolio as a plain page.');
  },
);

// ---------- Loop ----------
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  const t = clock.elapsedTime;
  if (!reduceMotion) {
    const p = dustGeo.attributes.position.array;
    for (let i = 0; i < DUST; i++) {
      const s = dustSeed[i];
      p[i * 3 + 1] += Math.sin(t * 0.3 + s) * 0.0004 + 0.0002;
      p[i * 3] += Math.cos(t * 0.2 + s) * 0.0003;
      if (p[i * 3 + 1] > 2.5) p[i * 3 + 1] = 0.1;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }
  if (controls.enabled) controls.update();
  updatePins();
  updateGlow(t, dt);
  renderer.render(scene, camera);
});

// ---------- Resize ----------
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  renderer.setSize(w, h);
  Object.assign(viewShift, targetShift(focused !== null));
  applyViewShift();
  camera.updateProjectionMatrix();
});
