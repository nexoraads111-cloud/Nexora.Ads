'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import { sceneState } from '@/lib/sceneState';

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 mod289(vec4 x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 permute(vec4 x){return mod289(((x * 34.0) + 1.0) * x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const VERT = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uIntro;
uniform float uPx;
uniform float uSize;
uniform float uNoise;
uniform float uVel;
uniform float uPulse;
uniform float uTint;
uniform float uDim;
uniform float uMouseOn;
uniform vec3 uMouse;
uniform vec3 uPulseO;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColT;
attribute vec4 aRand;
varying float vAlpha;
varying vec3 vColor;

${NOISE}

vec3 shapeSphere(vec4 r){
  float th = r.x * 6.2831853;
  float ph = acos(2.0 * r.y - 1.0);
  float core = step(0.84, r.w);
  float rad = mix(2.1 * (0.94 + 0.06 * r.z), 1.25 * pow(r.z, 0.5), core);
  return rad * vec3(sin(ph) * cos(th), cos(ph), sin(ph) * sin(th));
}
vec3 shapeTerrain(vec4 r){
  float x = (r.x - 0.5) * 15.0;
  float z = (r.y - 0.5) * 11.0;
  float y = -1.7 + sin(x * 0.5 + uTime * 0.3) * 0.45 + sin(z * 0.8 - uTime * 0.25) * 0.35 + sin((x + z) * 0.35 + uTime * 0.18) * 0.4;
  return vec3(x, y, z - 1.0);
}
vec3 shapeHelix(vec4 r){
  float t = (r.x - 0.5) * 2.0;
  float strand = step(0.5, r.z) * 3.14159265;
  float a = t * 6.5 + strand + uTime * 0.2;
  float rad = 1.25 + 0.22 * r.w;
  return vec3(cos(a) * rad, t * 3.7, sin(a) * rad);
}
vec3 shapeGalaxy(vec4 r){
  float rr = pow(r.x, 0.62) * 3.9;
  float arm = floor(r.z * 3.0);
  float a = rr * 1.15 + arm * 2.0943951 + (r.y - 0.5) * (0.9 - rr * 0.1);
  float h = (r.w - 0.5) * 0.5 * (1.0 - rr / 4.4);
  return vec3(cos(a) * rr, h, sin(a) * rr);
}
vec3 shapeTorus(vec4 r){
  float a = r.x * 6.2831853;
  float b = r.y * 6.2831853;
  float R = 2.15;
  float rr = 0.62 + 0.05 * r.z;
  return vec3((R + rr * cos(b)) * cos(a), rr * sin(b), (R + rr * cos(b)) * sin(a));
}
vec3 shapeHole(vec4 r){
  float a = r.x * 6.2831853;
  float ringR = 1.5 + 2.6 * pow(r.y, 1.6);
  vec3 ring = vec3(cos(a) * ringR, (r.w - 0.5) * 0.12, sin(a) * ringR);
  float ph = acos(2.0 * r.y - 1.0);
  vec3 sph = 0.95 * pow(r.w, 0.4) * vec3(sin(ph) * cos(a), cos(ph), sin(ph) * sin(a));
  return mix(sph, ring, step(0.38, r.z));
}
vec3 shapeAt(int i, vec4 r){
  if (i == 0) return shapeSphere(r);
  if (i == 1) return shapeTerrain(r);
  if (i == 2) return shapeHelix(r);
  if (i == 3) return shapeGalaxy(r);
  if (i == 4) return shapeTorus(r);
  return shapeHole(r);
}

void main(){
  vec4 r = aRand;
  float m = clamp(uMorph, 0.0, 5.0);
  int i0 = int(floor(m));
  int i1 = int(min(float(i0 + 1), 5.0));
  float fr = m - float(i0);
  float f = smoothstep(0.0, 1.0, clamp(fr * 1.7 - r.w * 0.7, 0.0, 1.0));
  vec3 p = mix(shapeAt(i0, r), shapeAt(i1, r), f);

  float it = smoothstep(0.0, 1.0, clamp(uIntro * 1.5 - r.z * 0.5, 0.0, 1.0));
  vec3 chaos = (r.xyz - 0.5) * vec3(26.0, 18.0, 30.0);
  p = mix(chaos, p, it);

  float t = uTime * 0.12;
  vec3 q = p * 0.55;
  vec3 n = vec3(snoise(q + vec3(0.0, 0.0, t)), snoise(q + vec3(17.1, 3.7, t)), snoise(q + vec3(5.3, 11.9, t)));
  p += n * (0.16 + uNoise + uVel * 0.55);

  vec4 wp = modelMatrix * vec4(p, 1.0);

  vec2 dm = wp.xy - uMouse.xy;
  float rep = (1.0 - smoothstep(0.0, 2.4, length(dm))) * uMouseOn;
  wp.xy += normalize(dm + 0.0001) * rep * 0.85;
  wp.z += rep * 0.6;

  if (uPulse > 0.0) {
    float pd = distance(wp.xy, uPulseO.xy);
    float ring = 1.0 - smoothstep(0.0, 1.1, abs(pd - uPulse * 9.0));
    wp.xyz += normalize(vec3(wp.xy - uPulseO.xy, 0.6) + 0.0001) * ring * 0.9 * (1.0 - uPulse);
  }

  vec4 mv = viewMatrix * wp;
  float depth = -mv.z;
  float tone = 0.5 + 0.5 * sin(p.y * 0.7 + r.z * 6.0 + uTime * 0.25);
  vec3 col = mix(uColA, uColB, tone);
  col = mix(col, uColT, uTint);
  vColor = col * (0.7 + 0.6 * r.w);
  vAlpha = (0.32 + 0.68 * r.y * r.y) * uDim * (1.0 - smoothstep(6.0, 26.0, depth)) * smoothstep(0.0, 1.0, it + 0.2);
  float sz = uSize * uPx * (0.55 + 1.5 * r.z * r.z) * (13.0 / max(depth, 1.0));
  gl_PointSize = clamp(sz, 1.0, 34.0 * uPx);
  gl_Position = projectionMatrix * mv;
}
`;

const FRAG = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = pow(1.0 - d * 2.0, 2.2);
  gl_FragColor = vec4(vColor * 1.5, a * vAlpha);
}
`;

type Param = { morph: number; x: number; y: number; s: number; cz: number; cy: number; rx: number; spin: number; k: number };

// Состояние сцены под каждый раздел: форма частиц, смещение, масштаб, камера, наклон, вращение.
const DESKTOP: Param[] = [
  { morph: 0, x: 2.2, y: 0.1, s: 1.05, cz: 7.6, cy: 0.2, rx: 0.25, spin: 0.12, k: 0.5 },
  { morph: 1, x: 0, y: 0.3, s: 1.0, cz: 6.4, cy: 1.7, rx: 0.0, spin: 0.0, k: 0 },
  { morph: 2, x: 3.7, y: 0.0, s: 0.95, cz: 7.4, cy: 0.0, rx: 0.0, spin: 0.2, k: 1.2 },
  { morph: 3, x: 0, y: 0.0, s: 1.2, cz: 8.4, cy: 2.2, rx: 0.9, spin: 0.1, k: 3.0 },
  { morph: 4, x: 2.7, y: 0.0, s: 1.0, cz: 7.6, cy: 0.0, rx: 1.15, spin: 0.2, k: 4.0 },
  { morph: 5, x: 2.9, y: 0.1, s: 1.1, cz: 7.8, cy: 0.4, rx: 0.35, spin: 0.1, k: 0 },
];
const MOBILE: Param[] = [
  { morph: 0, x: 0, y: 1.9, s: 0.8, cz: 8.6, cy: 0.0, rx: 0.25, spin: 0.12, k: 0.5 },
  { morph: 1, x: 0, y: 1.2, s: 0.7, cz: 7.6, cy: 1.4, rx: 0.0, spin: 0.0, k: 0 },
  { morph: 2, x: 0, y: 0.0, s: 0.62, cz: 8.4, cy: 0.0, rx: 0.0, spin: 0.2, k: 1.2 },
  { morph: 3, x: 0, y: 1.2, s: 0.8, cz: 9.4, cy: 2.0, rx: 0.9, spin: 0.1, k: 3.0 },
  { morph: 4, x: 0, y: 1.6, s: 0.72, cz: 8.8, cy: 0.0, rx: 1.15, spin: 0.2, k: 4.0 },
  { morph: 5, x: 0, y: 1.8, s: 0.78, cz: 8.8, cy: 0.4, rx: 0.35, spin: 0.1, k: 0 },
];

const TINTS = [0xb68cff, 0x62e6ff, 0xffc86b, 0x7dffb3, 0xff8a7a];

function dotTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.35)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

function start(canvas: HTMLCanvasElement, onReady: () => void): () => void {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = window.innerWidth < 900;
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  const COUNT = coarse || small ? (weak ? 11000 : 16000) : weak ? 30000 : 44000;
  const DPR_MAX = coarse || small ? 1.6 : 1.75;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x050409, 1);
  let dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
  camera.position.set(0, 0.2, 14);

  // ── частицы
  const geo = new THREE.BufferGeometry();
  const rand = new Float32Array(COUNT * 4);
  for (let i = 0; i < rand.length; i++) rand[i] = Math.random();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 4));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uIntro: { value: 0 },
    uPx: { value: dpr },
    uSize: { value: coarse || small ? 2.5 : 2.0 },
    uNoise: { value: 0 },
    uVel: { value: 0 },
    uPulse: { value: 0 },
    uTint: { value: 0 },
    uDim: { value: coarse || small ? 0.8 : 1.0 },
    uMouseOn: { value: 0 },
    uMouse: { value: new THREE.Vector3() },
    uPulseO: { value: new THREE.Vector3() },
    uColA: { value: new THREE.Color(0xb68cff) },
    uColB: { value: new THREE.Color(0xff5fd0) },
    uColT: { value: new THREE.Color(TINTS[0]) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  // ── далёкие звёзды для глубины
  const starCount = coarse || small ? 700 : 1600;
  const sp = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 18 + Math.random() * 40;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    sp[i * 3] = r * Math.sin(ph) * Math.cos(th);
    sp[i * 3 + 1] = r * Math.cos(ph);
    sp[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starTex = dotTexture();
  const starMat = new THREE.PointsMaterial({
    size: 0.5,
    map: starTex,
    color: 0xa99cff,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // ── ввод
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, onT: 0 };
  const onMove = (e: PointerEvent) => {
    ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
    ptr.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    ptr.onT = 1;
    if (e.pointerType === 'touch') ptr.on = 1;
  };
  const onLeave = () => (ptr.onT = 0);
  const onUp = (e: PointerEvent) => {
    if (e.pointerType === 'touch') ptr.onT = 0;
  };
  let pulseSeen = sceneState.pulseCount;
  const onDown = (e: PointerEvent) => onMove(e);
  // Всплеск волны — по клику или касанию, но не при начале прокрутки пальцем
  const onClick = () => {
    sceneState.pulseCount++;
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('click', onClick, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);

  // ── размеры
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    sceneState.mobile = w < 900;
  };
  resize();
  window.addEventListener('resize', resize);

  // ── сглаженные значения
  const cur = { morph: 0, x: 0, y: 0, s: 1, cz: 12, cy: 0, rx: 0, spin: 0, tint: 0, vel: 0, roll: 0 };
  const tintColor = new THREE.Color(TINTS[0]);
  const ray = new THREE.Vector3();
  const mouseW = new THREE.Vector3();
  let pulseT = -1;
  let frames = 0;
  let acc = 0;
  let accN = 0;
  let level = 2;
  let ready = false;
  let rotBase = 0;
  const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
  const slow = sceneState.reduced ? 0.25 : 1;

  const tick = (_time: number, deltaMs: number) => {
    const dt = Math.min(deltaMs / 1000, 0.05);
    const params = sceneState.mobile ? MOBILE : DESKTOP;
    const P = params[Math.max(0, Math.min(5, sceneState.section))];

    uniforms.uTime.value += dt * slow;

    // цель сцены по текущему разделу
    cur.morph = damp(cur.morph, P.morph, 1.5, dt);
    cur.x = damp(cur.x, P.x, 2.4, dt);
    cur.y = damp(cur.y, P.y, 2.4, dt);
    cur.s = damp(cur.s, P.s, 2.4, dt);
    cur.cz = damp(cur.cz, P.cz, 2.0, dt);
    cur.cy = damp(cur.cy, P.cy, 2.0, dt);
    cur.rx = damp(cur.rx, P.rx, 2.2, dt);
    cur.spin = damp(cur.spin, P.spin, 2.0, dt);

    const vTarget = sceneState.reduced ? 0 : Math.min(Math.abs(sceneState.velocity) / 70, 1);
    cur.vel = damp(cur.vel, vTarget, 5, dt);
    cur.roll = damp(cur.roll, sceneState.reduced ? 0 : Math.max(-1, Math.min(1, sceneState.velocity / 90)), 4, dt);

    // подсветка наведённой услуги
    const hv = sceneState.section === 2 ? sceneState.hover : 0;
    tintColor.set(TINTS[Math.max(0, Math.min(4, hv))]);
    uniforms.uColT.value.lerp(tintColor, 1 - Math.exp(-6 * dt));
    cur.tint = damp(cur.tint, hv > 0 ? 0.75 : 0, 4, dt);

    // мышь
    ptr.x = damp(ptr.x, ptr.tx, 5, dt);
    ptr.y = damp(ptr.y, ptr.ty, 5, dt);
    ptr.on = damp(ptr.on, ptr.onT, 6, dt);

    // камера: въезд после загрузчика + параллакс мыши + орбита от прокрутки
    const intro = sceneState.intro;
    const dolly = (1 - intro) * (1 - intro) * 6.5;
    camera.position.x = ptr.x * 0.55 + Math.sin(sceneState.scroll * Math.PI * 2) * 0.5;
    camera.position.y = cur.cy + ptr.y * 0.38;
    camera.position.z = cur.cz + dolly;
    camera.lookAt(0, 0, 0);
    camera.rotation.z += cur.roll * -0.05;

    // группа частиц
    rotBase += dt * cur.spin * slow;
    points.position.set(cur.x, cur.y, 0);
    points.scale.setScalar(cur.s);
    points.rotation.x = cur.rx + ptr.y * 0.08;
    points.rotation.y = rotBase + sceneState.local * P.k + ptr.x * 0.12;
    stars.rotation.y += dt * 0.006;
    stars.rotation.x = sceneState.scroll * 0.6;

    uniforms.uMorph.value = cur.morph;
    uniforms.uIntro.value = intro;
    uniforms.uVel.value = cur.vel;
    uniforms.uTint.value = cur.tint;
    uniforms.uNoise.value = 0.04 * (hv > 0 ? 3 : 1);
    uniforms.uMouseOn.value = ptr.on;

    // мышь → мировые координаты на плоскости z=0
    ray.set(ptr.x, ptr.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const k = -camera.position.z / (ray.z || -1);
    mouseW.copy(camera.position).addScaledVector(ray, k);
    uniforms.uMouse.value.copy(mouseW);

    // всплеск по клику
    if (sceneState.pulseCount !== pulseSeen) {
      pulseSeen = sceneState.pulseCount;
      pulseT = 0;
      uniforms.uPulseO.value.copy(mouseW);
    }
    if (pulseT >= 0) {
      pulseT += dt * 0.85;
      uniforms.uPulse.value = Math.min(pulseT, 1);
      if (pulseT >= 1) {
        pulseT = -1;
        uniforms.uPulse.value = 0;
      }
    }

    renderer.render(scene, camera);

    frames++;
    if (!ready && frames >= 3) {
      ready = true;
      onReady();
    }

    // адаптивное качество: если кадры дольше ~26 мс, снижаем плотность и разрешение
    if (frames > 40) {
      acc += deltaMs;
      accN++;
      if (accN >= 90) {
        const avg = acc / accN;
        acc = 0;
        accN = 0;
        if (avg > 26 && level > 0) {
          level--;
          const share = level === 1 ? 0.68 : 0.42;
          geo.setDrawRange(0, Math.floor(COUNT * share));
          dpr = Math.min(dpr, level === 1 ? 1.4 : 1.0);
          renderer.setPixelRatio(dpr);
          uniforms.uPx.value = dpr;
          resize();
        }
      }
    }
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('click', onClick);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
    geo.dispose();
    mat.dispose();
    starGeo.dispose();
    starMat.dispose();
    starTex.dispose();
    renderer.dispose();
  };
}

export default function Scene3D({ onReady }: { onReady: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cb = useRef(onReady);
  cb.current = onReady;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let dispose: (() => void) | undefined;
    try {
      dispose = start(canvas, () => cb.current());
    } catch (err) {
      // WebGL недоступен: остаётся фон из CSS, сайт работает полностью.
      console.warn('[3D] WebGL недоступен, показываем упрощённый фон', err);
      cb.current();
    }
    return () => dispose?.();
  }, []);

  return <canvas ref={ref} className="gl" aria-hidden="true" />;
}
