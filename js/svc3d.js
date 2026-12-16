/* Haul & Home — services: our 3D truck in side view, wheels driven by the scroll (window.svState.p) */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { makeTruck, logoTex } from "./truck3d.js?v=2";

const canvas = document.getElementById("sv3d");
const section = document.getElementById("services");
const S = window.svState || (window.svState = { p: 0 });

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0x4A4640, .75));
  const key = new THREE.DirectionalLight(0xFFF4E6, 2.2); key.position.set(-5, 9, 12); scene.add(key);
  const rim = new THREE.DirectionalLight(0xFFD58A, 1.2); rim.position.set(8, 4, -6); scene.add(rim);

  const T = makeTruck(logoTex());
  T.doorPivot.scale.y = 1;
  T.spot.intensity = 0; T.headMat.emissiveIntensity = 1.2;
  T.truck.rotation.y = -.24;           // a hint of the cab front, like a studio side shot
  scene.add(T.truck);

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 100);
  function resize() {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 260;
    renderer.setSize(w, h, false);
    const Wu = 8.9, Hu = Wu * h / w, cy = Hu / 2 - .03;
    Object.assign(cam, { left: -Wu / 2, right: Wu / 2, top: Hu / 2, bottom: -Hu / 2 });
    cam.position.set(-.05, cy, 30); cam.lookAt(-.05, cy, 0); cam.updateProjectionMatrix();
  }
  addEventListener("resize", resize); resize();

  let visible = false, last = performance.now(), t = 0, lastP = S.p, shake = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: "100px" }).observe(section);
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible) return;
    t += dt;
    const v = Math.abs(S.p - lastP); lastP = S.p;
    shake += (Math.min(1, v * 300) - shake) * Math.min(1, dt * 6);
    T.wheels.forEach(w => { w.rotation.z = -S.p * 90; });
    T.body.position.y = Math.sin(t * 30) * (.004 + shake * .02);
    T.body.rotation.z = Math.sin(t * 7) * shake * .006;
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
}

try {
  const c = document.createElement("canvas");
  if (canvas && (c.getContext("webgl2") || c.getContext("webgl"))) init();
} catch (e) { console.warn("3D services truck off:", e); }
