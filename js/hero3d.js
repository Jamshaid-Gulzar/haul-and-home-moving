/* Haul & Home — 3D hero: pack, load, drive away, unload. Scroll sets window.heroState.p (0..1). */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mat, logoTex, makeTruck } from "./truck3d.js?v=3";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const hero = document.getElementById("hero");
const canvas = document.getElementById("h3d");
const S = window.heroState || (window.heroState = { p: 0 });

function webglOK() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eout = t => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function gradientTex() {
  const c = document.createElement("canvas"); c.width = 4; c.height = 512;
  const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#0B1016"); gr.addColorStop(.18, "#18202A"); gr.addColorStop(.3, "#3A3A3F");
  gr.addColorStop(.37, "#A86E45"); gr.addColorStop(.41, "#E6A45E"); gr.addColorStop(1, "#E6A45E");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/* ---------- scene pieces ---------- */
function makeHouse(x, z, wall, doorColor) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.4, 5), mat(wall, { roughness: .92 }));
  body.position.y = 1.7; body.castShadow = body.receiveShadow = true; g.add(body);
  const sh = new THREE.Shape(); sh.moveTo(-3.75, 0); sh.lineTo(3.75, 0); sh.lineTo(0, 2.3); sh.closePath();
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 5.6, bevelEnabled: false }), mat(0x1C2126, { roughness: .7 }));
  roof.position.set(0, 3.4, -2.8); roof.castShadow = true; g.add(roof);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(6.6, .16, 5.2), mat(0xF3F1EC)); trim.position.y = 3.42; g.add(trim);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.4, .6), mat(0x3B3F44)); chim.position.set(2, 4.6, -1); chim.castShadow = true; g.add(chim);
  const winMat = new THREE.MeshStandardMaterial({ color: 0x1D232A, emissive: 0xFFC98A, emissiveIntensity: 0, roughness: .3 });
  [[.4, 1.95], [2.2, 1.95]].forEach(([wx, wy]) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.16, .08), mat(0xF3F1EC)); frame.position.set(wx, wy, 2.52); g.add(frame);
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, .1), winMat); w.position.set(wx, wy, 2.54); g.add(w);
  });
  const round = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), winMat); round.position.set(0, 4.25, 2.81); g.add(round);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.15, .12), mat(doorColor, { roughness: .5 })); door.position.set(-1.6, 1.08, 2.52); g.add(door);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xFFF1D0, emissive: 0xFFD79A, emissiveIntensity: 2 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), lampMat); lamp.position.set(-.8, 2.3, 2.6); g.add(lamp);
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.8, .16, .7), mat(0x8C8F92)); step.position.set(-1.6, .08, 2.85); step.receiveShadow = true; g.add(step);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.2), mat(0x2E3B2C, { roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, .006, 4.1); lawn.receiveShadow = true; g.add(lawn);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.2), mat(0x777B7E)); path.rotation.x = -Math.PI / 2; path.position.set(-1.6, .01, 4.1); path.receiveShadow = true; g.add(path);
  return { g, winMat };
}

function makeBox() {
  const g = new THREE.Group();
  const kraft = mat(0xC89D6B, { roughness: .88 });
  const b = new THREE.Mesh(new RoundedBoxGeometry(.66, .5, .52, 2, .025), kraft); b.position.y = .25; b.castShadow = b.receiveShadow = true; g.add(b);
  const tape = new THREE.Mesh(new THREE.BoxGeometry(.68, .012, .13), mat(0xE2CDA0, { roughness: .4 })); tape.position.y = .506; tape.scale.x = .001; g.add(tape);
  const flaps = [1, -1].map(s => {
    const piv = new THREE.Group(); piv.position.set(0, .5, s * .26); g.add(piv);
    const f = new THREE.Mesh(new THREE.BoxGeometry(.64, .012, .26), kraft); f.position.z = -s * .13; f.castShadow = true; piv.add(f);
    piv.userData.s = s; return piv;
  });
  return { g, tape, flaps };
}

/* ---------- main ---------- */
function init() {
  const mobile = () => innerWidth <= 640;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.25 : 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = gradientTex();
  scene.fog = new THREE.Fog(0x7A6150, 40, 300);
  scene.environmentIntensity = .35;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 500);

  scene.add(new THREE.HemisphereLight(0xC2D0E2, 0x2E2822, 1.05));
  const sun = new THREE.DirectionalLight(0xFFBE80, 2.7);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 1, far: 140 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0x9DB3CF, .7); fill.position.set(-10, 8, 20); scene.add(fill);

  // ground, road (runs along z, into the distance), sidewalks, lane dashes
  const plane = (w, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
  plane(600, 600, mat(0x262B27, { roughness: 1 }), 0, 0, -150);
  plane(4.6, 420, mat(0x1B1E21, { roughness: .92 }), 1.5, .01, -150);
  plane(1.3, 420, mat(0x4A4E51), -1.5, .012, -150);
  plane(1.3, 420, mat(0x4A4E51), 4.5, .012, -150);
  const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(.13, 1.5), new THREE.MeshStandardMaterial({ color: 0xEAE4D2, emissive: 0x3A3628 }), 130);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < 130; i++) { m4.compose(new THREE.Vector3(1.5, .02, 20 - i * 3.2), q, one); dash.setMatrixAt(i, m4); }
  scene.add(dash);

  // houses: the old one (left of the road) and the new one (right, further on)
  const STOP = -70;
  const h1 = makeHouse(-6.2, -4.8, 0xE9E6DF, 0xFFC21A); scene.add(h1.g); h1.winMat.emissiveIntensity = 1.5;
  const h2 = makeHouse(9.2, STOP - 6.2, 0xD9DEE2, 0x12161B); scene.add(h2.g);

  // trees, street lamps, mountains
  const r = rng(7);
  const trunkG = new THREE.CylinderGeometry(.12, .16, 1.2, 6), leafG = new THREE.IcosahedronGeometry(1, 0), coneG = new THREE.ConeGeometry(1, 2.6, 7);
  const trunkM = mat(0x4A3626), leafM = mat(0x2E4A3A, { flatShading: true, roughness: .9 }), leafM2 = mat(0x3D5A3C, { flatShading: true, roughness: .9 });
  for (let z = 14; z > -170; z -= 3.4 + r() * 3) {
    for (const side of [-1, 1]) {
      if (r() < .3) continue;
      const x = side < 0 ? -9 - r() * 9 : 9.5 + r() * 9;
      if (side > 0 && z < STOP + 4 && z > STOP - 14) continue;
      if (side < 0 && z < 2 && z > -10 && x > -11) continue;
      const t = new THREE.Group(); t.position.set(x, 0, z);
      const tr = new THREE.Mesh(trunkG, trunkM); tr.position.y = .6; t.add(tr);
      const s = .8 + r() * .7;
      const lf = new THREE.Mesh(r() < .5 ? leafG : coneG, r() < .5 ? leafM : leafM2); lf.position.y = 1.2 + s; lf.scale.setScalar(s); t.add(lf);
      scene.add(t);
    }
  }
  const poleM = mat(0x2A2E31, { metalness: .4 }), bulbM = new THREE.MeshStandardMaterial({ color: 0xFFF1D0, emissive: 0xFFD99C, emissiveIntensity: 2.4 });
  for (let z = 8, k = 0; z > -160; z -= 15, k++) {
    if (z > -8) continue;
    const x = k % 2 ? -2.4 : 5.4, l = new THREE.Group(); l.position.set(x, 0, z);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, 3.6, 8), poleM); p.position.y = 1.8; p.castShadow = true; l.add(p);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.6, .06, .06), poleM); arm.position.set(k % 2 ? .3 : -.3, 3.55, 0); l.add(arm);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), bulbM); b.position.set(k % 2 ? .58 : -.58, 3.45, 0); l.add(b);
    scene.add(l);
  }
  const mtnM = mat(0x2E353F, { flatShading: true, roughness: 1 }), snowM = mat(0xDCD8D0, { flatShading: true });
  for (let i = 0; i < 16; i++) {
    const rad = 18 + r() * 22, h = 16 + r() * 22, x = -150 + i * 20 + r() * 10, z = -200 - r() * 50;
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 5 + (i % 3)), mtnM); m.position.set(x, h / 2 - 1, z); m.rotation.y = r() * 3; scene.add(m);
    const s = new THREE.Mesh(new THREE.ConeGeometry(rad * .27, h * .25, 5 + (i % 3)), snowM); s.position.set(x, h - 1 - h * .125 + .05, z); s.rotation.y = m.rotation.y; scene.add(s);
  }

  // truck faces -z (down the road), rear door faces the camera
  const T = makeTruck(logoTex());
  T.truck.rotation.y = Math.PI / 2; T.truck.position.set(1.5, 0, -1); scene.add(T.truck);
  T.doorPivot.scale.y = .02;

  // boxes start in a pile at the old front door
  const PILE = [[-7.3, -.3, 0], [-6.55, -.3, 0], [-6.9, -.3, .5], [-7.3, .45, 0], [-6.55, .45, 0], [-6.9, .45, .5]];
  const DROP = [[7.1, STOP - 2.6, 0], [7.85, STOP - 2.6, 0], [7.45, STOP - 2.6, .5], [7.1, STOP - 1.85, 0], [7.85, STOP - 1.85, 0], [7.45, STOP - 1.85, .5]];
  // where the boxes ride, in the truck's own coordinates (x = along the truck, rear at -3.7; floor top at y≈1.03)
  const SLOTS = [[-2.55, 1.03, -.62], [-2.55, 1.03, 0], [-2.55, 1.03, .62], [-2.55, 1.53, -.31], [-2.55, 1.53, .31], [-2.55, 2.03, 0]].map(a => new THREE.Vector3(...a));
  const ENTRY = new THREE.Vector3(-4.4, 1.25, 0), slotV = new THREE.Vector3();
  const boxes = PILE.map(([x, z, y], i) => { const b = makeBox(); b.g.position.set(x, y, z); b.g.rotation.y = (i % 3 - 1) * .08; scene.add(b.g); return b; });

  // exhaust puffs
  const puffM = new THREE.MeshBasicMaterial({ color: 0xBDB7AE, transparent: true, opacity: 0, depthWrite: false });
  const puffs = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), puffM.clone()); m.userData.age = i / 10; scene.add(m); return m; });
  const exhaustLocal = new THREE.Vector3(-3.5, .42, -.75);

  // camera framing
  const look = new THREE.Vector3(), camPos = new THREE.Vector3();
  let W = 1, H = 1;
  function resize() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.fov = mobile() ? 46 : 34;
    if (!mobile() && W / H > 1.1) camera.setViewOffset(W, H, -W * .2, 0, W, H); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize); resize();

  let px = 0, py = 0, tpx = 0, tpy = 0;
  hero.addEventListener("pointermove", e => { tpx = e.clientX / innerWidth - .5; tpy = e.clientY / innerHeight - .5; });
  hero.addEventListener("pointerleave", () => { tpx = tpy = 0; });

  const tmp = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3();
  function arc(obj, a, b, t, hgt) { obj.position.lerpVectors(a, b, t); obj.position.y += Math.sin(t * Math.PI) * hgt; }

  function update(p, time, dt) {
    // 1) pack: flaps close, tape runs
    boxes.forEach((b, i) => {
      const fc = eout(seg(p, .0 + i * .012, .08 + i * .012));
      b.flaps.forEach(f => { f.rotation.x = f.userData.s * lerp(2.1, 0, fc); });
      b.tape.scale.x = Math.max(.001, eout(seg(p, .07 + i * .012, .13 + i * .012)));
    });
    // truck position along the road
    const drive = eio(seg(p, .44, .8));
    const tz = lerp(-1, STOP, drive);
    T.truck.position.z = tz;
    T.truck.updateMatrixWorld();
    // 2) load: arc to the open rear, then slide onto the cargo floor and STAY there (visible inside)
    // 3) unload: slide back out of the rear and arc onto the new lawn
    const entry = T.truck.localToWorld(tmp.copy(ENTRY));
    boxes.forEach((b, i) => {
      const lt = seg(p, .15 + i * .022, .3 + i * .022);
      const ut = seg(p, .84 + i * .018, .9 + i * .018);
      const [px0, pz0, py0] = PILE[i], [dx, dz, dy] = DROP[i];
      const slot = T.truck.localToWorld(slotV.copy(SLOTS[i]));
      const r0 = (i % 3 - 1) * .08, rT = T.truck.rotation.y;
      b.g.scale.setScalar(1); b.g.visible = true;
      if (ut > 0) {
        const a = eio(seg(ut, 0, .28)), c = eio(seg(ut, .28, 1));
        if (c <= 0) { b.g.position.lerpVectors(slot, entry, a); b.g.rotation.set(0, rT, 0); }
        else { to.set(dx, dy, dz); arc(b.g, entry, to, c, 1.6); b.g.rotation.set(Math.sin(c * Math.PI) * .4, lerp(rT, 0, c), 0); }
      } else if (lt >= 1) {
        b.g.position.copy(slot); b.g.rotation.set(0, rT, T.body.rotation.z * .6);
      } else if (lt > 0) {
        const a = eio(seg(lt, 0, .72)), c = eio(seg(lt, .72, 1));
        from.set(px0, py0, pz0);
        if (c <= 0) { arc(b.g, from, entry, a, 1.9); b.g.rotation.set(Math.sin(a * Math.PI) * .5, lerp(r0, rT, a), 0); }
        else { b.g.position.lerpVectors(entry, slot, c); b.g.rotation.set(0, rT, 0); }
      } else { b.g.position.set(px0, py0, pz0); b.g.rotation.set(0, r0, 0); }
    });
    // roll-up door: down after loading, up again on arrival
    const shut = eio(seg(p, .37, .43)) * (1 - eio(seg(p, .8, .85)));
    T.doorPivot.scale.y = lerp(.02, 1, shut);
    // wheels, body pitch, idle shake
    const dist = Math.abs(tz + 1);
    T.wheels.forEach(w => { w.rotation.z = -dist / .48; });
    T.body.rotation.z = .03 * Math.sin(Math.PI * seg(p, .44, .52)) - .035 * Math.sin(Math.PI * seg(p, .74, .82));
    T.body.position.y = Math.sin(time * 42) * .006 + Math.sin(time * 9) * .004;
    // headlights
    const lights = seg(p, .4, .46) * (1 - seg(p, .88, .94));
    T.spot.intensity = 60 * lights; T.headMat.emissiveIntensity = .4 + 3 * lights;
    // new home lights up
    h2.winMat.emissiveIntensity = 1.6 * eout(seg(p, .93, 1));
    // exhaust
    // puffs live in the truck's own space, so they trail just behind it even at speed
    T.truck.updateMatrixWorld();
    puffs.forEach(m => {
      m.userData.age += dt * .7;
      if (m.userData.age > 1) m.userData.age -= 1;
      const a = m.userData.age;
      tmp.set(exhaustLocal.x - a * 1.6, exhaustLocal.y + a * .9, exhaustLocal.z - a * .3).applyMatrix4(T.truck.matrixWorld);
      m.position.copy(tmp);
      m.scale.setScalar(.35 + a * 1.4); m.material.opacity = .22 * Math.sin(a * Math.PI) * (lights > .2 || p < .4 ? 1 : .3);
    });
    // camera: wide on the old house, chase down the road, swing to the new house
    const k1 = eio(seg(p, .4, .52)), k2 = eio(seg(p, .76, .88));
    const m = mobile();
    const A = [m ? 1.5 : 6.5, m ? 4.6 : 4.4, m ? 24 : 21, m ? -2.5 : -2.4, 1.3, -2];
    const B = [5.2, 4.3, tz + (m ? 19 : 15), 1.2, 1.6, tz - 7];
    const C = [m ? 0 : -1.8, 3.6, STOP + (m ? 18 : 14.5), 4.6, 1.5, STOP - 3.5];
    const v = A.map((a, i) => lerp(lerp(a, B[i], k1), C[i], k2));
    px += (tpx - px) * Math.min(1, dt * 3); py += (tpy - py) * Math.min(1, dt * 3);
    camPos.set(v[0] + px * 1.4, v[1] - py * .7, v[2]); look.set(v[3], v[4], v[5]);
    camera.position.copy(camPos); camera.lookAt(look);
    // sun + shadows follow the action
    sun.target.position.set(1.5, 0, tz); sun.position.set(26, 15, tz + 24);
  }

  let last = performance.now(), t = 0, dp = S.p, inView = true, warmed = false;
  new IntersectionObserver(es => { inView = es[0].isIntersecting; }).observe(hero);
  update(dp, 0, 0); renderer.compile(scene, camera);
  hero.classList.add("has-3d");
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!inView) return;
    // while the loader covers the page, draw one frame (to warm up) and then rest
    if (document.getElementById("pl")) { if (warmed) return; warmed = true; }
    t += dt; dp += (S.p - dp) * Math.min(1, dt * 7);
    update(dp, t, dt);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}

if (canvas && webglOK()) { try { init(); } catch (e) { console.warn("3D hero off:", e); } }
