/* Vigil · the opening scene. The five letters of the wordmark, built as solid objects in the browser.
   They hang in front of the colour field, cast shadows on it, give way to the pointer or a touch and
   swing back into the word. The page works without this file: a still frame stays in its place. */
import * as THREE from '../vendor/three.module.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const hero = document.querySelector('.hero'), canvas = document.getElementById('hero-canvas');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { ink: 0x0b0b0d, bone: 0xf2eee3, sig: 0xff4a1c, uv: 0x5b35f5 };

/* ---------- letter outlines: the same geometry as assets/vigil-wordmark.svg (cap height 100, y up) ---------- */
function gOutline() {
  const p = [], R = 50, r = 20, d = Math.PI / 180;
  for (let a = 40; a <= 373.9; a += 4) p.push([R * Math.cos(a * d), R * Math.sin(a * d)]);
  p.push([48.54, 12], [2, 12], [2, -18], [8.72, -18]);
  for (let a = 295.8; a >= 40; a -= 4) p.push([r * Math.cos(a * d), r * Math.sin(a * d)]);
  return p;
}
const OUT = {
  V: [[-55, 50], [-23, 50], [0, -18], [23, 50], [55, 50], [17, -50], [-17, -50]],
  I: [[-15, 50], [15, 50], [15, -50], [-15, -50]],
  G: gOutline(),
  L: [[-37.5, 50], [-7.5, 50], [-7.5, -20], [37.5, -20], [37.5, -50], [-37.5, -50]]
};
const WIDTH = { V: 110, I: 30, G: 100, L: 75 }, GAP = 14;

function letterGeo(k) {
  const s = new THREE.Shape(OUT[k].map(q => new THREE.Vector2(q[0] / 100, q[1] / 100)));
  const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -.15); g.computeVertexNormals(); return g;
}

function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { hero.classList.add('nogl'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 100);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(-4.5, 6.5, 8); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 7;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 40 });
  const rim = new THREE.PointLight(C.uv, 160, 40); rim.position.set(6, -2.5, 3.5);
  const warm = new THREE.PointLight(0xffb49a, 60, 40); warm.position.set(-6, 1, 4);
  scene.add(key, rim, warm);

  /* the field behind the letters shows only their shadows; its colour is the page's own */
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x5c0f00, opacity: .24 }));
  wall.position.z = -1.15; wall.receiveShadow = true; scene.add(wall);

  const M = {
    ink: new THREE.MeshPhysicalMaterial({ color: 0x08080a, roughness: .3, specularIntensity: .6, envMapIntensity: .22 }),
    bone: new THREE.MeshPhysicalMaterial({ color: C.bone, roughness: .5, clearcoat: .3, clearcoatRoughness: .4 }),
    uv: new THREE.MeshPhysicalMaterial({ color: C.uv, roughness: .26, clearcoat: .9, clearcoatRoughness: .14 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe9e6df, metalness: 1, roughness: .14 })
  };
  const geo = { V: letterGeo('V'), I: letterGeo('I'), G: letterGeo('G'), L: letterGeo('L') };
  const root = new THREE.Group(); scene.add(root);
  const bodies = [];
  function add(mesh, o) {
    mesh.castShadow = true; root.add(mesh);
    const b = Object.assign({ m: mesh, home: new THREE.Vector3(), p: new THREE.Vector3(), v: new THREE.Vector3(), rest: new THREE.Euler(), w: new THREE.Vector3(), a: new THREE.Vector3(), rad: .5, mass: 1, ph: Math.random() * 6.28, out: new THREE.Vector3() }, o);
    bodies.push(b); return b;
  }
  /* the word, then the dot that sits in the V, then a few loose pieces around it */
  const word = [['V', M.ink, [.08, -.16, -.06]], ['I', M.bone, [-.07, .2, .05]], ['G', M.uv, [.05, -.2, -.04]], ['I', M.ink, [.08, .18, -.05]], ['L', M.bone, [-.06, .17, .07]]]
    .map(([k, mat, r], i) => add(new THREE.Mesh(geo[k], mat), { k, i, rest: new THREE.Euler(r[0], r[1], r[2]), rad: k === 'I' ? .34 : .52 }));
  const dot = add(new THREE.Mesh(new THREE.SphereGeometry(.135, 48, 32), M.bone), { k: 'dot', rad: .16, mass: .5 });
  const loose = [
    [new THREE.SphereGeometry(.2, 40, 28), M.uv, [-1.02, .62, .5]], [new THREE.TorusGeometry(.2, .075, 20, 56), M.ink, [.98, .66, .3]],
    [new THREE.CapsuleGeometry(.085, .34, 10, 28), M.bone, [1.06, -.5, .6]], [new THREE.SphereGeometry(.12, 40, 28), M.chrome, [-.86, -.6, .7]],
    [new THREE.CylinderGeometry(.19, .19, .09, 48), M.bone, [-.3, .78, -.5]], [new THREE.SphereGeometry(.09, 32, 22), M.ink, [.36, -.74, .8]],
    [new THREE.TorusGeometry(.13, .05, 18, 48), M.chrome, [-.56, -.78, -.3]], [new THREE.CapsuleGeometry(.06, .26, 10, 24), M.uv, [.62, .82, -.4]]
  ].map(([g, mat, at], i) => add(new THREE.Mesh(g, mat), { k: 'loose', at, rad: .2, mass: .45, rest: new THREE.Euler(i * 1.3, i * .7, i * 2.1) }));

  /* ---------- layout: one line on wide screens, two lines on tall ones ---------- */
  let W = 1, H = 1, visW = 1, visH = 1, S = 1, portrait = false, prog = 0;
  function layout() {
    const d = cam.position.z; visH = 2 * d * Math.tan(cam.fov * Math.PI / 360); visW = visH * cam.aspect;
    portrait = cam.aspect < .9;
    const rows = portrait ? [[0, 1], [2, 3, 4]] : [[0, 1, 2, 3, 4]];
    const widths = rows.map(r => r.reduce((s, i) => s + WIDTH[word[i].k], 0) + GAP * (r.length - 1));
    const maxW = Math.max(...widths) / 100;
    S = portrait ? Math.min(visW * .7 / maxW, visH * .36 / 2.16) : Math.min(visW * .62 / maxW, visH * .37);
    const cy = portrait ? visH * .2 : visH * .19, lead = 1.16 * S;
    rows.forEach((r, ri) => {
      let x = -widths[ri] / 200 * S;
      const y = cy + (rows.length - 1) * lead / 2 - ri * lead;
      r.forEach(i => { const b = word[i], w = WIDTH[b.k] / 100 * S; b.home.set(x + w / 2, y, 0); x += w + GAP / 100 * S; });
    });
    dot.home.set(word[0].home.x, word[0].home.y + .36 * S, .02 * S);
    const lx = portrait ? visW * .44 : visW * .47, ly = portrait ? visH * .23 : visH * .4;
    loose.forEach(b => b.home.set(b.at[0] * lx, (portrait ? visH * .2 : visH * .1) + b.at[1] * ly, b.at[2] * S));
    bodies.forEach(b => { b.m.scale.setScalar(S); b.out.copy(b.home).setZ(0).normalize(); if (!b.placed) { b.placed = true; b.p.copy(b.home); if (!still) { b.p.x += (Math.random() - .5) * 3 * S; b.p.y += (2.2 + Math.random() * 2) * S; b.p.z += 2 * S; b.a.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); } } });
    wall.position.z = -1.05 * S;
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    W = w; H = h; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 0, 11); cam.updateProjectionMatrix(); layout(); if (!running) step(0);
  }

  /* ---------- motion: a spring back to the word, a push away from the pointer, soft collisions ---------- */
  const ptr = new THREE.Vector3(999, 999, 0), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), tmp = new THREE.Vector3(), nd = new THREE.Vector2();
  let ptrOn = false, t = 0;
  function aim(e) { const r = canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(nd, cam); ptrOn = !!ray.ray.intersectPlane(plane, ptr); }
  function burst(force) { bodies.forEach(b => { tmp.copy(b.p).sub(ptr); const d = tmp.length() || 1; if (d < 2.6 * S) { b.v.addScaledVector(tmp.setZ(tmp.z + .4 * S).normalize(), force * S * (1 - d / (2.6 * S)) / b.mass); b.w.set((Math.random() - .5) * 7, (Math.random() - .5) * 7, (Math.random() - .5) * 5); } }); }
  function step(dt) {
    t += dt;
    for (const b of bodies) {
      const hx = b.home.x + b.out.x * prog * 3.2 * S, hy = b.home.y + b.out.y * prog * 2.4 * S + prog * .8 * S, hz = b.home.z + prog * (b.k === 'loose' ? 2.4 : 1.2) * S * (b.i % 2 ? -1 : 1);
      const k = 46, c = 7.5;
      b.v.x += ((hx - b.p.x) * k - b.v.x * c) * dt; b.v.y += ((hy + Math.sin(t * .7 + b.ph) * .035 * S - b.p.y) * k - b.v.y * c) * dt; b.v.z += ((hz - b.p.z) * k - b.v.z * c) * dt;
      if (ptrOn) { tmp.copy(b.p).sub(ptr).setZ(0); const d = tmp.length(), reach = (b.rad + .62) * S; if (d < reach && d > 1e-4) { const f = (1 - d / reach) * 150 * S / b.mass; b.v.addScaledVector(tmp.normalize(), f * dt); b.v.z += f * .35 * dt; b.w.x += -tmp.y * 9 * dt; b.w.y += tmp.x * 9 * dt; } }
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j]; if (a.k === 'V' && b.k === 'dot') continue;
      tmp.copy(b.p).sub(a.p); const d = tmp.length(), min = (a.rad + b.rad) * S * .92;
      if (d < min && d > 1e-4) { tmp.multiplyScalar((min - d) / d * 30 * dt); a.v.addScaledVector(tmp, -1 / a.mass); b.v.addScaledVector(tmp, 1 / b.mass); }
    }
    for (const b of bodies) {
      b.p.addScaledVector(b.v, dt); b.w.multiplyScalar(Math.exp(-2.4 * dt)); b.a.addScaledVector(b.w, dt);
      /* turning eases back to the rest pose */
      b.a.multiplyScalar(Math.exp(-1.7 * dt));
      const sway = b.k === 'loose' ? .5 : .11, spin = prog * (b.k === 'loose' ? 3 : 1.5);
      b.m.position.copy(b.p);
      const q = portrait && b.k !== 'loose' ? .45 : 1;
      b.m.rotation.set(b.rest.x * q + b.a.x + Math.sin(t * .5 + b.ph) * sway * .6 + spin * b.out.y, b.rest.y * q + b.a.y + Math.sin(t * .38 + b.ph * 1.7) * sway + spin * b.out.x, b.rest.z + b.a.z + Math.sin(t * .31 + b.ph) * sway * .25);
    }
    cam.position.z = 11 - prog * 1.6; cam.position.y = -prog * .5; cam.lookAt(0, -prog * .2, 0);
    renderer.render(scene, cam);
  }

  let running = false, visible = true, raf = 0, last = 0, lost = false;
  function frame(now) { raf = 0; if (!running) return; const dt = Math.min(.033, (now - last) / 1000 || 0); last = now; step(dt); raf = requestAnimationFrame(frame); }
  function sync() { const on = visible && !document.hidden && !lost && !still; if (on && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } else if (!on && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; } }

  size();
  if (still) { for (let i = 0; i < 3; i++) step(0); }
  hero.classList.add('live');
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; sync(); }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; hero.classList.remove('live'); hero.classList.add('nogl'); sync(); });
  if (!still) {
    hero.addEventListener('pointermove', aim, { passive: true });
    hero.addEventListener('pointerleave', () => { ptrOn = false; ptr.set(999, 999, 0); });
    hero.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; aim(e); if (ptrOn) burst(9); if (e.pointerType !== 'mouse') setTimeout(() => { ptrOn = false; ptr.set(999, 999, 0); }, 500); }, { passive: true });
    addEventListener('vigil:hero', e => { prog = e.detail; });
  }
  sync();
  (window.VIGIL = window.VIGIL || {}).scene = { bodies, cam, get S() { return S; }, settle() { bodies.forEach(b => { b.p.copy(b.home); b.v.set(0, 0, 0); b.a.set(0, 0, 0); b.w.set(0, 0, 0); }); t = 0; step(0); } };
}

if (hero && canvas) {
  /* text and buttons come first; the scene starts once the page has painted */
  const go = () => { try { start(); } catch (e) { hero.classList.add('nogl'); console.error(e); } };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
}
