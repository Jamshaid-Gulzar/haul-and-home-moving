/* Haul & Home — shared 3D truck (used by the hero and the services section) */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...o });
export function logoTex() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 446;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const draw = () => {
    const x = c.getContext("2d"); x.clearRect(0, 0, 1024, 446);
    x.fillStyle = "#FFC21A";
    [[30, 50], [104, 26]].forEach(([a, w]) => { x.beginPath(); x.moveTo(a + 130, 24); x.lineTo(a + 130 + w, 24); x.lineTo(a + w, 422); x.lineTo(a, 422); x.closePath(); x.fill(); });
    x.fillStyle = "#12161B"; x.font = "800 168px \"Barlow Condensed\", sans-serif";
    try { x.fontStretch = "semi-expanded"; x.letterSpacing = "-2px"; } catch {}
    x.fillText("HAUL &", 320, 188); x.fillText("HOME", 320, 326);
    x.fillStyle = "#FFC21A"; x.fillRect(324, 350, 560, 18);
    x.fillStyle = "#12161B"; x.font = "600 34px Barlow, sans-serif";
    try { x.fontStretch = "normal"; x.letterSpacing = "4px"; } catch {}
    x.fillText("MOVING CO. · DENVER · (720) 555-0186", 324, 410);
    tex.needsUpdate = true;
  };
  draw(); document.fonts.load("800 168px \"Barlow Condensed\"").then(draw, () => {});
  return tex;
}
export function slatTex() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 256;
  const x = c.getContext("2d"); x.fillStyle = "#E9E7E1"; x.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 16) { x.fillStyle = "#B9B6AE"; x.fillRect(0, y + 12, 64, 3); x.fillStyle = "#F7F6F2"; x.fillRect(0, y, 64, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeTruck(logo) {
  const truck = new THREE.Group(), body = new THREE.Group(); truck.add(body);
  const white = mat(0xF4F3EF, { roughness: .38 }), yellow = mat(0xFFC21A, { roughness: .45 }), dark = mat(0x1B1F22, { roughness: .6 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x1A2733, metalness: .75, roughness: .12 });
  const chrome = mat(0xC4CACD, { metalness: .9, roughness: .25 });
  const add = (geo, m, x, y, z, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; body.add(o); return o; };
  add(new THREE.BoxGeometry(7.4, .32, 2.0), dark, -.2, .78, 0);
  // cargo box is built from walls (open at the rear) so you can see inside
  [1.14, -1.14].forEach(z => add(new THREE.BoxGeometry(5.2, 2.5, .07), white, -1.1, 2.2, z));
  add(new THREE.BoxGeometry(5.2, .08, 2.35), white, -1.1, 3.41, 0);
  add(new THREE.BoxGeometry(.08, 2.5, 2.35), white, 1.46, 2.2, 0);
  const ply = mat(0xB89B72, { roughness: .92 }), plyD = mat(0x8E7451, { roughness: .95 }), frame = mat(0x2A2F33, { roughness: .5, metalness: .3 });
  add(new THREE.BoxGeometry(5.2, .1, 2.25), plyD, -1.1, .98, 0);
  [1.1, -1.1].forEach(z => {
    add(new THREE.BoxGeometry(5.0, 2.3, .02), ply, -1.15, 2.2, z * .995, false);
    [1.55, 2.15, 2.75].forEach(y => add(new THREE.BoxGeometry(5.0, .05, .025), frame, -1.15, y, z * .985, false));
  });
  add(new THREE.BoxGeometry(.02, 2.3, 2.2), ply, 1.41, 2.2, 0, false);
  const ceilLamp = new THREE.MeshStandardMaterial({ color: 0xFFF3DA, emissive: 0xFFE2B0, emissiveIntensity: 1.6 });
  add(new THREE.BoxGeometry(3.4, .03, .14), ceilLamp, -1.4, 3.35, 0, false);
  // rear frame
  [1.1, -1.1].forEach(z => add(new THREE.BoxGeometry(.16, 2.5, .16), frame, -3.66, 2.2, z));
  add(new THREE.BoxGeometry(.16, .22, 2.35), frame, -3.66, 3.34, 0);
  add(new THREE.BoxGeometry(.2, .07, 2.3), mat(0xC4CACD, { metalness: .9, roughness: .3 }), -3.66, 1.04, 0);
  // furniture already loaded at the front: pad-wrapped sofa, mattress, dresser, a few boxes
  const pad = mat(0x2F4A6B, { roughness: 1 }), padG = mat(0x4A5560, { roughness: 1 }), kraftM = mat(0xC89D6B, { roughness: .88 });
  add(new THREE.BoxGeometry(1.0, 1.9, .95), pad, .8, 1.98, -.55);
  add(new THREE.BoxGeometry(.32, 2.05, 1.35), mat(0xDCD4C4, { roughness: .95 }), .1, 2.06, .4);
  add(new THREE.BoxGeometry(.8, 1.15, .7), padG, -.75, 1.6, -.62);
  [[-.85, 1.28, .55], [-.85, 1.78, .55], [-1.5, 1.28, .62], [-1.5, 1.28, -.1]].forEach(([x, y, z]) => add(new THREE.BoxGeometry(.62, .5, .5), kraftM, x, y, z));
  const cargoLight = new THREE.PointLight(0xFFD9A0, 7, 7, 1.6); cargoLight.position.set(-1.6, 3.0, 0); body.add(cargoLight);
  add(new RoundedBoxGeometry(.95, .72, 2.35, 4, .1), white, 1.95, 3.08, 0);
  add(new THREE.BoxGeometry(5.22, .2, 2.37), yellow, -1.1, 1.06, 0);
  const lg = new THREE.PlaneGeometry(4.6, 2.0), lm = new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: .4 });
  const l1 = new THREE.Mesh(lg, lm); l1.position.set(-1.1, 2.25, 1.181); body.add(l1);
  const l2 = new THREE.Mesh(lg, lm); l2.position.set(-1.1, 2.25, -1.181); l2.rotation.y = Math.PI; body.add(l2);
  // cab
  add(new RoundedBoxGeometry(1.9, 2.0, 2.25, 4, .2), white, 2.5, 1.75, 0);
  add(new THREE.BoxGeometry(1.93, .34, 2.28), yellow, 2.5, 1.02, 0);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.95, .9), glass); ws.rotation.y = Math.PI / 2; ws.position.set(3.456, 2.28, 0); body.add(ws);
  [1.126, -1.126].forEach(z => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.95, .72), glass); s.position.set(2.78, 2.28, z); if (z < 0) s.rotation.y = Math.PI; body.add(s); });
  add(new THREE.BoxGeometry(.05, .5, 1.25), dark, 3.46, 1.38, 0, false);
  add(new THREE.BoxGeometry(.32, .32, 2.32), dark, 3.5, .82, 0);
  const headMat = new THREE.MeshStandardMaterial({ color: 0xFFF6E0, emissive: 0xFFF1D2, emissiveIntensity: .4 });
  [.82, -.82].forEach(z => add(new THREE.BoxGeometry(.06, .22, .4), headMat, 3.47, 1.35, z, false));
  [1.3, -1.3].forEach(z => { add(new THREE.BoxGeometry(.08, .38, .1), dark, 3.25, 2.35, z); add(new THREE.BoxGeometry(.3, .04, .04), dark, 3.15, 2.2, z * .93, false); });
  const fuel = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, 1, 20), chrome); fuel.rotation.z = Math.PI / 2; fuel.position.set(.4, .68, 1.0); fuel.castShadow = true; body.add(fuel);
  // rear: dark opening + roll-up door on a pivot at the top
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x5A0E08, emissive: 0xFF2A14, emissiveIntensity: 1.4 });
  [1.02, -1.02].forEach(z => add(new THREE.BoxGeometry(.05, .4, .2), tailMat, -3.73, 1.3, z, false));
  add(new THREE.BoxGeometry(.28, .26, 2.32), dark, -3.64, .82, 0);
  const doorPivot = new THREE.Group(); doorPivot.position.set(-3.72, 3.35, 0); body.add(doorPivot);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.3), new THREE.MeshStandardMaterial({ map: slatTex(), roughness: .5 }));
  door.rotation.y = -Math.PI / 2; door.position.y = -1.15; doorPivot.add(door);
  // wheels (spin on z)
  const wheels = [];
  const tireG = new THREE.CylinderGeometry(.48, .48, .36, 28), hubG = new THREE.CylinderGeometry(.27, .27, .38, 20);
  const tireM = mat(0x131517, { roughness: .95 }), hubM = mat(0xB8C0C4, { metalness: .85, roughness: .3 }), nutM = mat(0x4B5257);
  [[-2.5, 1.0], [-1.45, 1.0], [2.55, 1.0], [-2.5, -1.0], [-1.45, -1.0], [2.55, -1.0]].forEach(([x, z]) => {
    const w = new THREE.Group(); w.position.set(x, .48, z);
    const t = new THREE.Mesh(tireG, tireM); t.rotation.x = Math.PI / 2; t.castShadow = true; w.add(t);
    const h = new THREE.Mesh(hubG, hubM); h.rotation.x = Math.PI / 2; w.add(h);
    for (let k = 0; k < 5; k++) { const n = new THREE.Mesh(new THREE.BoxGeometry(.05, .16, .03), nutM); const a = k / 5 * Math.PI * 2; n.position.set(Math.cos(a) * .15, Math.sin(a) * .15, z > 0 ? .2 : -.2); n.rotation.z = a; w.add(n); }
    truck.add(w); wheels.push(w);
  });
  const spot = new THREE.SpotLight(0xFFF1D2, 0, 34, .45, .7, 1.2); spot.position.set(3.5, 1.4, 0);
  const spotT = new THREE.Object3D(); spotT.position.set(14, 0, 0); spot.target = spotT; body.add(spot, spotT);
  return { truck, body, wheels, doorPivot, headMat, spot, cargoLight };
}

