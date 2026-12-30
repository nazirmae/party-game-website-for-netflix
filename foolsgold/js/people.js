// Low-poly people who walk, stand and look at you.
import { T, mat } from "./world.js";
const cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 10);
export function person(k) {
  const g = new T.Group(), H = k.h || 1, sk = mat(k.skin), hair = mat(k.hair), top = mat(k.top), low = mat(k.low), dark = mat("#1c161a");
  const add = (p, geo, m, x, y, z) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
  const body = new T.Group(); g.add(body);
  const t = add(body, cap(.2, .34), top, 0, 1.13, 0); t.scale.set(1.12, 1, .74); add(body, new T.CylinderGeometry(.06, .07, .1, 8), sk, 0, 1.46, 0);
  if (k.skirt) add(body, new T.CylinderGeometry(.19, .33, .62, 12), low, 0, .68, 0); else { const hip = add(body, cap(.17, .06), low, 0, .86, 0); hip.scale.z = .8; }
  const head = new T.Group(); head.position.y = 1.62; body.add(head); const hd = add(head, new T.SphereGeometry(.145, 16, 12), sk, 0, 0, 0); hd.scale.set(.92, 1.14, .98);
  for (const x of [-.05, .05]) { add(head, new T.SphereGeometry(.026, 8, 6), mat("#fffaf2"), x, .015, .122); add(head, new T.SphereGeometry(.014, 6, 6), dark, x, .015, .146); const b = add(head, new T.BoxGeometry(.05, .011, .02), hair, x, .062, .135); b.rotation.z = x > 0 ? -.12 : .12; }
  add(head, new T.SphereGeometry(.02, 8, 6), sk, 0, -.022, .15); const mouth = add(head, new T.BoxGeometry(.055, .011, .012), mat("#7a2b2b"), 0, -.075, .132);
  if (!k.bald) { const h = add(head, new T.SphereGeometry(.156, 16, 10, 0, 7, 0, 1.55), hair, 0, .025, -.016); h.scale.set(.97, 1.12, 1.02); h.rotation.x = -.35; }
  if (k.long) { const h = add(head, cap(.12, .2), hair, 0, -.12, -.075); h.scale.z = .6; } if (k.bun) add(head, new T.SphereGeometry(.075, 10, 8), hair, 0, .17, -.08);
  if (k.beard) { const b = add(head, new T.SphereGeometry(.1, 10, 8), hair, 0, -.1, .07); b.scale.set(1, .8, .75); mouth.position.z = .146; }
  if (k.glasses) for (const x of [-.052, .052]) add(head, new T.TorusGeometry(.034, .006, 6, 14), dark, x, .015, .148);
  if (k.cap) { add(head, new T.SphereGeometry(.163, 14, 8, 0, 7, 0, 1.45), mat(k.cap), 0, .04, 0); add(head, new T.BoxGeometry(.18, .018, .15), mat(k.cap), 0, .07, .19); }
  if (k.hat) { add(head, new T.CylinderGeometry(.13, .15, .13, 14), mat(k.hat), 0, .18, 0); add(head, new T.CylinderGeometry(.24, .24, .018, 18), mat(k.hat), 0, .115, 0); }
  if (k.police) { add(head, new T.CylinderGeometry(.18, .15, .08, 14), mat("#1b2747"), 0, .15, 0); add(head, new T.SphereGeometry(.024, 8, 6), mat("#ffd56b", { metalness: .6, roughness: .3 }), 0, .15, .165); }
  if (k.hood) { const h = add(head, new T.SphereGeometry(.18, 14, 10, 0, 7, 0, 1.9), top, 0, .01, -.035); h.rotation.x = -.45; } if (k.chain) { const c = add(body, new T.TorusGeometry(.11, .014, 6, 18), mat("#f2b632", { metalness: .8, roughness: .2 }), 0, 1.33, .1); c.rotation.x = -.35; }
  if (k.tie) add(body, new T.BoxGeometry(.05, .3, .02), mat(k.tie), 0, 1.24, .155); if (k.pin) add(body, new T.OctahedronGeometry(.024), mat("#ffd56b", { metalness: .7, roughness: .2, emissive: "#a86a00" }), .11, 1.33, .15);
  const limb = (x, y, r, l, m, end, em) => { const p = new T.Group(); p.position.set(x, y, 0); body.add(p); add(p, cap(r, l), m, 0, -l / 2 - r * .5, 0); add(p, new T.SphereGeometry(r * 1.05, 8, 6), em, 0, end, .02).scale.set(1, .9, 1.25); return p; };
  const aL = limb(-.27, 1.36, .056, .42, top, -.56, sk), aR = limb(.27, 1.36, .056, .42, top, -.56, sk), lL = limb(-.09, .82, .075, .6, k.skirt ? sk : low, -.74, dark), lR = limb(.09, .82, .075, .6, k.skirt ? sk : low, -.74, dark); aL.rotation.z = -.12; aR.rotation.z = .12;
  g.scale.setScalar(H); const P = { g, head, mouth, path: [], speed: 1.9, ph: Math.random() * 6, talk: 0, face: null, walking: false };
  P.go = (pts, then) => { P.path = pts.slice(); P.then = then; };
  P.update = (dt, now) => {
    const p = g.position; P.walking = false;
    if (P.path.length) { const [x, z] = P.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), st = P.speed * dt; if (d <= st + .02) { p.x = x; p.z = z; P.path.shift(); if (!P.path.length && P.then) { const f = P.then; P.then = null; f(); } } else { p.x += dx / d * st; p.z += dz / d * st; P.walking = true; turn(Math.atan2(dx, dz), dt); } }
    else if (P.face) turn(Math.atan2(P.face[0] - p.x, P.face[1] - p.z), dt);
    if (P.walking) P.ph += dt * P.speed * 3.6; const s = P.walking ? Math.sin(P.ph) * .55 : 0, k2 = Math.min(1, dt * 10);
    lL.rotation.x += (s - lL.rotation.x) * k2; lR.rotation.x += (-s - lR.rotation.x) * k2; aL.rotation.x += (-s * .8 - aL.rotation.x) * k2; aR.rotation.x += ((P.talk > 0 ? -.7 - Math.sin(now * 7) * .25 : s * .8) - aR.rotation.x) * k2;
    body.position.y = P.walking ? Math.abs(Math.sin(P.ph)) * .035 : Math.sin(now * 1.7 + P.ph) * .006; if (P.talk > 0) { P.talk -= dt; mouth.scale.y = 1 + Math.abs(Math.sin(now * 16)) * 3; head.rotation.x = Math.sin(now * 5) * .05; } else mouth.scale.y = 1;
  };
  function turn(a, dt) { let d = a - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 8); }
  return P;
}
export const CAST = {
  salcedo: { name: "Mr. Salcedo", look: { skin: "#d9ab86", hair: "#26201e", top: "#5b2a86", low: "#2a1a38", beard: 1, tie: "#f1b53b", h: 1.08 } },
  vera: { name: "Detective Vera", look: { skin: "#a8714d", hair: "#1a1210", top: "#c2a878", low: "#33302e", bun: 1, tie: "#33302e", h: 1 } },
  valcourt: { name: "Mr. Valcourt", look: { skin: "#f0d0b4", hair: "#d8d2c6", top: "#15121a", low: "#15121a", tie: "#ffd56b", pin: 1, h: 1.07 } },
  emilio: { name: "Don Emilio", look: { skin: "#cf9d78", hair: "#e9e4dc", top: "#4f6b62", low: "#4a3f36", glasses: 1, h: .95 } },
  nico: { name: "Nico", look: { skin: "#94603f", hair: "#1b120d", top: "#f1b53b", low: "#33425e", h: .97 } },
  teo: { name: "Teo", look: { skin: "#b98860", hair: "#15100d", top: "#2c2f38", low: "#1b1c22", hood: 1, h: 1.03 } },
  cop: { name: "Officer Pardo", look: { skin: "#d6a37c", hair: "#3a2a1c", top: "#24386b", low: "#1b2747", police: 1, h: 1.05 } },
  dad: { name: "Dad" }, god: { name: "The Godmother" }, you: { name: "You" }, unknown: { name: "Unknown caller" },
};
