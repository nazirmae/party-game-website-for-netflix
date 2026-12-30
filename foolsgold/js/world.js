// The street, the shop and everything you can walk up to.
import * as T from "../lib/three.module.min.js";
import { GEMS } from "./rules.js";
export { T };
export const solids = []; // [x0,z0,x1,z1,height]
const mats = new Map();
export function mat(c, o = {}) {
  const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o })); return mats.get(k);
}
const boxG = new T.BoxGeometry(1, 1, 1);
export function box(p, w, h, d, x, y, z, m, o = {}) {
  const b = new T.Mesh(boxG, typeof m === "string" ? mat(m) : m); b.scale.set(w, h, d); b.position.set(x, y + h / 2, z);
  b.castShadow = o.cast ?? true; b.receiveShadow = true; p.add(b);
  if (o.solid) solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + h]); return b;
}
export function cyl(p, r0, r1, h, x, y, z, m, seg = 14) {
  const b = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), typeof m === "string" ? mat(m) : m); b.position.set(x, y + h / 2, z); b.castShadow = b.receiveShadow = true; p.add(b); return b;
}
function canvas(w, h, draw, rep) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t;
}
export function sign(p, text, w, h, x, y, z, { bg = "#2a0d18", fg = "#f3cf7a", ry = 0, glow = 0, font = "Yeseva One", sub } = {}) {
  const t = canvas(1024, Math.round(1024 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(16, 16, W - 32, H - 32);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; let s = H * (sub ? .46 : .6);
    do { g.font = `${s}px "${font}", Georgia, serif`; s -= 4; } while (g.measureText(text).width > W - 90 && s > 12);
    g.fillText(text, W / 2, H * (sub ? .4 : .53)); if (sub) { g.font = `${H * .19}px Figtree, sans-serif`; g.fillText(sub, W / 2, H * .76); }
  });
  const m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: glow, roughness: .7 });
  const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; p.add(q); q.userData.glow = glow; return q;
}
const grain = (base, dots, n) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = .1 + Math.random() * .25; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } g.globalAlpha = 1; };

export function pieceMesh(it) {
  const g = new T.Group(), gold = it.metal === "gold";
  const m = mat(gold ? "#f2b632" : "#d5dbe3", { metalness: .75, roughness: .24, emissive: gold ? "#4a2c00" : "#20242a" });
  const gem = it.gem !== "none" ? mat(GEMS[it.gem].color, { metalness: .1, roughness: .05, emissive: GEMS[it.gem].color, emissiveIntensity: .35 }) : null;
  const add = (geo, x, y, z, rx = 0, mm = m) => { const q = new T.Mesh(geo, mm); q.position.set(x, y, z); q.rotation.x = rx; g.add(q); return q; };
  const stone = (x, y, z, r) => gem ? add(new T.OctahedronGeometry(r), x, y, z, 0, gem) : add(new T.SphereGeometry(r * .7, 8, 6), x, y, z);
  if (it.type === "ring") { add(new T.TorusGeometry(.05, .011, 8, 22), 0, .06, 0); stone(0, .125, 0, .024); }
  if (it.type === "earrings") for (const x of [-.045, .045]) { add(new T.TorusGeometry(.022, .005, 6, 14), x, .11, 0); add(new T.CylinderGeometry(.004, .004, .04), x, .075, 0); stone(x, .045, 0, .02); }
  if (it.type === "bracelet") { add(new T.TorusGeometry(.085, .013, 8, 26), 0, .03, 0, 1.35); stone(0, .045, .085, .024); }
  if (it.type === "pendant" || it.type === "necklace") {
    const big = it.type === "necklace", r = big ? .1 : .075;
    add(new T.CylinderGeometry(.045, .08, .16, 12), 0, .08, -.02, 0, mat("#3b1524")); const c = add(new T.TorusGeometry(r, big ? .008 : .004, 6, 26), 0, .12, .03, 1.05);
    c.scale.y = 1.15; if (big) for (let i = -2; i <= 2; i++) stone(i * .035, .075 - Math.abs(i) * -.012, .115 - Math.abs(i) * .012, i ? .014 : .024); else stone(0, .075, .105, .028);
  }
  return g;
}

export function buildWorld(renderer) {
  const scene = new T.Scene(), W = { scene, spots: {}, lamps: [], glows: [] };
  scene.fog = new T.Fog("#c9a58c", 30, 85);
  const hemi = new T.HemisphereLight("#ffe9cf", "#5b4038", 1.1); scene.add(hemi);
  const sun = new T.DirectionalLight("#ffd9a3", 2.2); sun.position.set(-18, 26, 22); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 24, bottom: -24, near: 4, far: 80 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target); W.sun = sun;
  const world = new T.Group(); scene.add(world);

  // Ground
  const road = new T.Mesh(new T.PlaneGeometry(90, 8), new T.MeshStandardMaterial({ map: canvas(256, 256, grain("#4b454b", ["#322d33", "#6a626a"], 1800), [22, 2]), roughness: .95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 7); road.receiveShadow = true; world.add(road);
  const pave = canvas(256, 256, (g, w, h) => { grain("#a5907f", ["#806b5d", "#c0aa97"], 1200)(g, w, h); g.strokeStyle = "#7d695c"; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [45, 25]);
  const ground = new T.Mesh(new T.PlaneGeometry(90, 50), new T.MeshStandardMaterial({ map: pave, roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.position.z = 0; ground.receiveShadow = true; world.add(ground);
  for (let x = -40; x < 42; x += 4) box(world, 1.8, .02, .14, x, .01, 7, "#d9c9a0", { cast: false });
  for (const z of [2.9, 11.1]) box(world, 90, .1, .25, 0, 0, z, "#8d7b70", { cast: false });

  // Building facades, each with windows that light up at night
  const winMats = [];
  function facade(x, w, h, z, dir, col, seed) {
    const mk = lit => canvas(512, Math.round(512 * h / w), (g, W2, H2) => {
      g.fillStyle = lit ? "#000" : col; g.fillRect(0, 0, W2, H2); const cols = Math.max(2, Math.round(w / 2.2)), rows = Math.floor((h - 3.6) / 2.6), cw = W2 / cols, rh = 2.6 * H2 / h;
      if (!lit) { g.fillStyle = "rgba(0,0,0,.14)"; for (let i = 0; i < 90; i++) g.fillRect((i * 67) % W2, (i * 131) % H2, 24, 6); g.fillStyle = "rgba(255,240,220,.25)"; g.fillRect(0, 0, W2, 12); }
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const wx = c * cw + cw * .26, wy = 26 + r * rh, on = ((seed * 7 + r * 5 + c * 11) % 10) < 5;
        if (lit) { if (on) { g.fillStyle = ["#ffb45e", "#ffd796", "#ff9a5a"][(r + c + seed) % 3]; g.fillRect(wx, wy, cw * .48, rh * .56); } continue; }
        g.fillStyle = "#f0dcc4"; g.fillRect(wx - 5, wy - 5, cw * .48 + 10, rh * .56 + 10); g.fillStyle = "#3a3540"; g.fillRect(wx, wy, cw * .48, rh * .56); g.fillStyle = "rgba(255,220,190,.28)"; g.beginPath(); g.moveTo(wx, wy + rh * .5); g.lineTo(wx + cw * .4, wy); g.lineTo(wx, wy); g.fill();
      }
    });
    const m = new T.MeshStandardMaterial({ map: mk(false), emissiveMap: mk(true), emissive: "#fff", emissiveIntensity: 0, roughness: .95 }); winMats.push(m);
    const side = mat(col), b = new T.Mesh(boxG, [side, side, mat("#5d4a45"), side, dir > 0 ? m : side, dir > 0 ? side : m]);
    b.scale.set(w, h, 8); b.position.set(x, h / 2, z - dir * 4); b.castShadow = b.receiveShadow = true; world.add(b); solids.push([x - w / 2, b.position.z - 4, x + w / 2, b.position.z + 4, h]);
  }
  function front(x, z, dir, name, col, o = {}) {
    const g = new T.Group(); g.position.set(x, 0, z); if (dir < 0) g.rotation.y = Math.PI; world.add(g);
    box(g, 5.4, 2.7, .12, 0, 0, .06, col); const glass = new T.MeshStandardMaterial({ color: "#3c3440", emissive: o.glass || "#ffbf73", emissiveIntensity: 0, roughness: .2, metalness: .3 }); winMats.push(glass);
    box(g, 2.9, 1.6, .06, -.9, .7, .13, glass); box(g, 1.1, 2.2, .06, 1.7, 0, .13, "#33232a"); cyl(g, .04, .04, .2, 1.3, 1, .2, "#d8a441");
    const aw = box(g, 5.6, .1, 1.3, 0, 2.75, .65, o.awn || col); aw.rotation.x = .28;
    W.glows.push(sign(g, name, 4.6, .8, 0, 3.6, .16, { bg: o.bg || "#231820", fg: o.fg || "#ffe2b0", glow: .15, sub: o.sub }));
  }
  // Our side (z<0) with a gap for the shop and the alley
  facade(-13.5, 9, 9, 0, 1, "#b5654a", 2); facade(-23, 10, 12, 0, 1, "#8c5a68", 5); facade(-34, 12, 8, 0, 1, "#c08a5a", 1);
  facade(9.6, 9.2, 11, 0, 1, "#a34f45", 7); facade(19.7, 11, 8.5, 0, 1, "#c98f5c", 4); facade(32, 13.6, 12.5, 0, 1, "#7a4a5c", 3);
  // Other side
  facade(-32, 14, 10, 14, -1, "#9c6048", 6); facade(-16, 12, 8, 14, -1, "#c47d52", 3); facade(-3.5, 9, 11, 14, -1, "#86505a", 8); facade(7.5, 9, 8.4, 14, -1, "#d09a68", 2); facade(20, 13, 10.5, 14, -1, "#4a2c3c", 9); facade(34, 13, 9, 14, -1, "#a8654c", 5);
  front(-16, 14, -1, "Chucho's Metals", "#7d3f2a", { sub: "gold, silver, stones, tools", awn: "#c9572e" });
  front(-3.5, 14, -1, "Café Luna", "#5e3b52", { awn: "#e08a3c" }); front(7.5, 14, -1, "Emilio & Sons", "#6b5a3c", { sub: "jewelers since 1961", awn: "#4f6b62" });
  front(20, 14, -1, "AURUM", "#17121a", { bg: "#0d0a10", fg: "#ffd56b", awn: "#17121a", glass: "#ffe9b8" }); front(-23, 0, 1, "Laundromat", "#4f7d8c", { awn: "#e9e0d0" }); front(9.6, 0, 1, "Tacos El Güero", "#c2452d", { awn: "#f1b53b" }); front(19.7, 0, 1, "Pharmacy", "#3d7f6b", { awn: "#e9e0d0" });
  W.emilioClosed = box(world, 5.2, 2.6, .1, 7.5, .05, 13.75, "#6d6660"); W.emilioClosed.visible = false; W.emilioSign = sign(world, "CLOSED FOREVER", 3, .7, 7.5, 1.6, 13.68, { ry: Math.PI, bg: "#e9dfcd", fg: "#7a1a1a" }); W.emilioSign.visible = false;

  // Alley
  const brick = canvas(256, 256, (g, w, h) => { g.fillStyle = "#6d3f35"; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { g.fillStyle = ["#8c5142", "#7d4539", "#99604c"][(r * 3 + c * 5 + 9) % 3]; g.fillRect(c * 34 + (r % 2) * 17, r * 16, 31, 13); } }, [5, 2.4]);
  const brickM = new T.MeshStandardMaterial({ map: brick, roughness: .95 });
  box(world, .3, 5, 17, -5.15, 0, -8.5, brickM, { solid: 1 }); box(world, .3, 5, 17, -8.95, 0, -8.5, brickM, { solid: 1 }); box(world, 4, 5, .3, -7, 0, -16.9, brickM, { solid: 1 });
  box(world, 1.5, 1.2, .9, -8, 0, -6, "#3f6156", { solid: 1 }); box(world, 1.6, .1, 1, -8, 1.2, -6, "#2e4a41"); box(world, .8, .7, .7, -5.8, 0, -11, "#a5773f", { solid: 1 }); box(world, .6, .5, .6, -5.8, .7, -11.05, "#8f6433");

  const al = new T.PointLight('#ffb765', 0, 11, 1.3); al.position.set(-7, 3.1, -11.5); world.add(al); W.alley = al; box(world, .3, .2, .3, -5.4, 3.1, -11.5, '#ffe0a8', { cast: false });

  // The shop
  const wood = canvas(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ["#6b3f28", "#75472d", "#633922", "#7d4d31"][i % 4]; g.fillRect(i * 64, 0, 63, h); g.fillStyle = "rgba(30,10,5,.25)"; for (let k = 0; k < 14; k++) g.fillRect(i * 64 + Math.random() * 60, Math.random() * h, 1, 90); g.fillRect(i * 64, (i * 197) % h, 64, 2); } }, [3, 5]);
  const shop = new T.Group(); world.add(shop);
  const fl = new T.Mesh(new T.PlaneGeometry(10, 17), new T.MeshStandardMaterial({ map: wood, roughness: .6 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .03, -8.5); fl.receiveShadow = true; shop.add(fl);
  const wall = canvas(256, 256, (g, w, h) => { g.fillStyle = "#6e2036"; g.fillRect(0, 0, w, h); g.fillStyle = "#7d2a42"; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 30, h); g.fillStyle = "#96405a"; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.ellipse(x * 64 + 47, y * 64 + (x % 2) * 32 + 14, 5, 9, 0, 0, 7); g.fill(); } }, [5, 1.6]);
  const wm = new T.MeshStandardMaterial({ map: wall, roughness: .9 }), ext = "#4d1a2a";
  const w = (a, b, c, x, y, z) => box(shop, a, b, c, x, y, z, wm, { solid: 1 });
  w(.2, 3.6, 17, 4.95, 0, -8.5); w(.1, 3.6, 17, -4.97, 0, -8.5); w(6.3, 3.6, .2, -1.85, 0, -12); w(2.5, 3.6, .2, 3.75, 0, -12); w(1.2, 1.3, .2, 1.9, 2.3, -12); solids.pop(); w(10, 3.6, .2, 0, 0, -16.95);
  box(shop, 10.2, .25, 17, 0, 3.6, -8.5, "#d9c3a6"); for (const z of [-4, -8]) box(shop, 9.8, .16, .2, 0, 3.44, z, "#5b321f");
  for (const x of [-4.84, 4.82]) box(shop, .05, 1, 11.8, x, .03, -6, "#4a2718");
  // Front: windows and door gap (x 1.9..3.1)
  const fr = "#3a1420"; box(shop, 5.2, .7, .25, -2.4, 0, 0, fr, { solid: 1 }); box(shop, .25, 3.6, .25, -4.9, 0, 0, fr, { solid: 1 }); box(shop, 1.75, .7, .25, 4.1, 0, 0, fr, { solid: 1 }); box(shop, .2, 3.6, .25, 1.75, 0, 0, fr, { solid: 1 }); box(shop, .2, 3.6, .25, 3.25, 0, 0, fr, { solid: 1 }); box(shop, 10, 1, .25, 0, 2.6, 0, fr); box(shop, .1, 2, .15, -1.6, .7, 0, fr);
  const gl = new T.MeshStandardMaterial({ color: "#ffe9d0", transparent: true, opacity: .13, roughness: .05, metalness: .3, depthWrite: false });
  for (const [a, x] of [[6.6, -1.6], [1.6, 4.1]]) { const q = box(shop, a, 1.9, .03, x, .7, 0, gl, { cast: false }); q.renderOrder = 3; }
  facadeTop(); function facadeTop() { box(shop, 10.4, 4.5, 9, 0, 3.85, -4.6, "#93434a"); const tex = [-3.4, -1.1, 1.2, 3.5]; for (const x of tex) { box(shop, 1.3, 1.7, .1, x, 5.2, -.06, "#f0dcc4"); const m = new T.MeshStandardMaterial({ color: "#3a3540", emissive: "#ffb45e", emissiveIntensity: 0 }); if (x < 1) winMats.push(m); box(shop, 1.05, 1.45, .1, x, 5.32, -.02, m); } }
  W.shopSign = sign(shop, "Ramón's Jewelry", 6.4, 1, 0, 4.25, .06, { glow: .25, sub: "repairs, gold, rings since 1987" }); W.glows.push(W.shopSign);
  const door = new T.Group(); door.position.set(1.9, 0, 0); shop.add(door); box(door, 1.25, 2.55, .07, .63, .03, 0, "#5b2233"); const dg = box(door, .85, 1.5, .09, .63, .8, 0, gl, { cast: false }); dg.renderOrder = 3; box(door, .85, 1.5, .075, .63, .8, 0, "#83695f", { cast: false }).visible = true; cyl(door, .03, .03, .16, 1.13, 1.05, .08, "#d8a441"); W.door = door; W.doorT = 0;
  const flip = (s, bg) => { const q = sign(door, s, .62, .26, .63, 1.75, -.06, { bg, ry: Math.PI, fg: "#fff3dc" }); const r = sign(door, s, .62, .26, .63, 1.75, .06, { bg, fg: "#fff3dc" }); return [q, r]; };
  W.openS = flip("OPEN", "#1d6b4a"); W.shutS = flip("CLOSED", "#8c1d2c");

  // Counter, till, rug
  box(shop, 6.6, .95, .7, 1.6, 0, -5, "#5b321f", { solid: 1 }); box(shop, 6.8, .08, .86, 1.6, .95, -5, mat("#5a2434", { roughness: .25 })); for (let i = 0; i < 5; i++) box(shop, 1, .6, .05, -1.05 + i * 1.32, .18, -4.64, "#744430");
  box(shop, .5, .32, .4, 4.1, 1.03, -5.05, "#c9983f"); box(shop, .42, .2, .1, 4.1, 1.3, -4.95, "#7a5520"); const rug = box(shop, 3.6, .02, 2.6, 1.6, .03, -2.4, "#a2742f", { cast: false }); box(shop, 3.3, .02, 2.3, 1.6, .04, -2.4, "#7a1f35", { cast: false });
  cyl(shop, .22, .26, .6, .9, 0, -6.1, "#4a2718"); cyl(shop, .25, .25, .08, .9, .6, -6.1, "#9c2e48");
  // Display cases
  W.cases = []; const velvet = mat("#4b0f24", { roughness: 1 });
  for (const [x, z, id] of [[-4.35, -2.6, 0], [4.35, -2.4, 1]]) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; shop.add(g); box(g, 2.9, .85, .8, 0, 0, 0, "#5b321f"); box(g, 2.8, .05, .72, 0, .85, 0, velvet);
    const q = box(g, 2.86, .5, .76, 0, .88, 0, gl, { cast: false }); q.renderOrder = 4; for (const sx of [-1.42, 1.42]) for (const sz of [-.37, .37]) box(g, .03, .52, .03, sx, .88, sz, "#d8a441"); for (const sz of [-.37, .37]) box(g, 2.86, .03, .03, 0, 1.38, sz, "#d8a441");
    const inside = new T.Group(); inside.position.y = .9; g.add(inside); const sol = [x - .4, z - 1.45, x + .4, z + 1.45, 1.4]; W.cases.push({ g, inside, sol }); if (!id) solids.push(sol); else g.visible = false;
  }
  // Workbench and furnace
  box(shop, 2.6, .1, .95, -2.9, .85, -11.35, "#8a5a36", { solid: 1 }); for (const sx of [-4.1, -1.7]) box(shop, .12, .85, .8, sx, 0, -11.35, "#5b321f"); box(shop, 2.6, .9, .06, -2.9, 1.25, -11.86, "#6d4327");
  for (let i = 0; i < 7; i++) { cyl(shop, .015, .015, .3, -3.9 + i * .3, 1.55, -11.8, "#cfd3d8", 6); box(shop, .06, .13, .05, -3.9 + i * .3, 1.45, -11.8, ["#c9572e", "#d8a441", "#4f7d8c"][i % 3]); }
  cyl(shop, .1, .13, .2, -3.4, .95, -11.35, "#4d4d55"); box(shop, .3, .06, .16, -2.6, .95, -11.2, "#767680"); cyl(shop, .02, .02, .55, -2, .95, -11.6, "#2b2b30"); const lamp = cyl(shop, .05, .17, .16, -2.15, 1.45, -11.5, "#c9572e"); lamp.rotation.z = -.5;
  const bl = new T.PointLight("#ffb765", 5, 4.5, 1.6); bl.position.set(-2.4, 1.7, -11); shop.add(bl);
  box(shop, .95, 1.1, .85, -.65, 0, -11.45, "#7b6a62", { solid: 1 }); cyl(shop, .3, .36, .5, -.65, 1.1, -11.45, "#5a4c47"); W.fire = box(shop, .4, .3, .05, -.65, .35, -11.01, new T.MeshStandardMaterial({ color: "#ff7a2a", emissive: "#ff5a10", emissiveIntensity: 1.6 }));
  // Desk, ledger, phone, safe
  box(shop, .9, .08, 1.9, 4.35, .78, -8.6, "#6d3f28", { solid: 1 }); for (const z of [-9.4, -7.8]) box(shop, .8, .78, .1, 4.35, 0, z, "#4a2718"); box(shop, .36, .06, .5, 4.2, .86, -8.9, "#1f5c55"); box(shop, .34, .02, .48, 4.2, .92, -8.9, "#f3e6cc");
  W.phone = new T.Group(); W.phone.position.set(4.3, .86, -8.05); shop.add(W.phone); box(W.phone, .26, .1, .24, 0, 0, 0, "#b3122e"); box(W.phone, .1, .07, .32, -.04, .12, 0, "#8c0d22");
  box(shop, .8, 1, .8, 4.4, 0, -11.4, "#3b3f46", { solid: 1 }); cyl(shop, .12, .12, .05, 3.97, .5, -11.4, "#d8a441").rotation.z = Math.PI / 2;
  // Mom's ring in a frame, stairs door, clock
  box(shop, .04, .6, .5, 4.83, 1.5, -6.6, "#d8a441"); box(shop, .05, .48, .38, 4.82, 1.56, -6.6, "#f3e6cc"); const mr = pieceMesh({ type: "ring", metal: "gold", gem: "garnet" }); mr.position.set(4.77, 1.68, -6.6); mr.rotation.y = Math.PI / 2; mr.scale.setScalar(1.7); shop.add(mr);
  box(shop, .08, 2.2, 1.05, -4.88, .03, -8.2, "#7d4d31"); cyl(shop, .035, .035, .08, -4.82, 1, -8.55, "#d8a441"); sign(shop, "Upstairs", .7, .22, -4.82, 2.45, -8.2, { ry: Math.PI / 2 });
  W.back = new T.Group(); W.back.position.set(1.3, 0, -12); shop.add(W.back); box(W.back, 1.2, 2.3, .1, .6, 0, 0, "#4b4f57"); box(W.back, .2, .3, .05, 1.02, 1.1, .08, "#17121a"); for (let i = 0; i < 9; i++) box(W.back, .035, .035, .02, .965 + (i % 3) * .055, 1.18 + (i / 3 | 0) * .06, .11, "#e9dfcd"); W.backSolid = [1.3, -12.1, 2.5, -11.9, 3]; solids.push(W.backSolid);
  // Back room: the wall of clues
  box(shop, 3, .9, .8, -2.8, 0, -16.2, "#5b321f", { solid: 1 }); cyl(shop, .3, .4, .8, -4, .9, -16.2, "#5a4c47"); const cork = box(shop, 4.6, 1.9, .06, 1.6, .95, -16.8, "#b07c4a");
  const notes = [["AURUM", -.1, 2.3], ["ALBA", 1.6, 2.35], ["WHO PAYS?", 3.2, 2.3], ["Emilio", .4, 1.6], ["insurance", 1.8, 1.5], ["TEO?", 3, 1.45]]; for (const [s, x, y] of notes) sign(shop, s, .8, .5, x, y, -16.75, { bg: "#f3e6cc", fg: "#6e1020" });
  const red = mat("#d11c36"); for (let i = 0; i < notes.length - 1; i++) { const [, x, y] = notes[i], [, x2, y2] = notes[i + 1], l = Math.hypot(x2 - x, y2 - y), r = box(shop, l, .015, .015, (x + x2) / 2, (y + y2) / 2, -16.71, red, { cast: false }); r.rotation.z = Math.atan2(y2 - y, x2 - x); }
  // Lamps inside
  const inL = [[0, 3, -3, 14, 9], [1.5, 3, -8, 11, 8], [0, 3, -14.4, 6, 6]].map(([x, y, z, i, d]) => { const l = new T.PointLight("#ffcf94", i, d, 1.4); l.position.set(x, y, z); shop.add(l); cyl(shop, .02, .02, .35, x, 3.25, z, "#2b1118"); const s = cyl(shop, .1, .28, .2, x, 3.05, z, "#c9983f"); const b = new T.Mesh(new T.SphereGeometry(.09, 10, 8), new T.MeshBasicMaterial({ color: "#fff0cc" })); b.position.set(x, 3.04, z); shop.add(b); return l; });

  // Street furniture
  const poolT = canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, "rgba(255,190,110,.75)"); r.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  for (const [x, z] of [[-26, 2.3], [-11, 2.3], [5.3, 2.3], [16, 2.3], [29, 2.3], [-20, 11.7], [1.5, 11.7], [26, 11.7]]) {
    cyl(world, .06, .1, 4.4, x, 0, z, "#2e2830", 8); const d = z < 7 ? 1 : -1; box(world, .08, .08, 1.1, x, 4.35, z + d * .5, "#2e2830"); const bulb = new T.MeshBasicMaterial({ color: "#6b5f58" }); box(world, .3, .1, .5, x, 4.25, z + d, bulb);
    const p = new T.Mesh(new T.CircleGeometry(3.4, 24), new T.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, opacity: 0, blending: T.AdditiveBlending })); p.rotation.x = -Math.PI / 2; p.position.set(x, .05, z + d); world.add(p); W.lamps.push({ x, z: z + d, bulb, p }); solids.push([x - .1, z - .1, x + .1, z + .1, 4]);
  }
  const car = (x, z, c, r) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r; world.add(g); box(g, 3.9, .6, 1.7, 0, .3, 0, mat(c, { roughness: .35, metalness: .3 })); const top = box(g, 2.1, .55, 1.5, -.15, .9, 0, mat("#2a2630", { roughness: .15, metalness: .4 })); box(g, 1.9, .06, 1.45, -.15, 1.43, 0, mat(c, { roughness: .35, metalness: .3 })); for (const a of [-1.2, 1.2]) for (const b of [-.8, .8]) { const t = cyl(g, .33, .33, .2, a, .2, b, "#1a171c", 12); t.rotation.x = Math.PI / 2; } for (const b of [-.55, .55]) box(g, .05, .14, .3, 1.96, .6, b, "#fff0c4"); solids.push([x - 2, z - .9, x + 2, z + .9, 1.4]); };
  car(-19, 4.1, "#b3362c", 0); car(13.5, 4.1, "#2f6f78", 0); car(-8.5, 9.9, "#d8a441", Math.PI); car(28, 9.9, "#e3d8c6", Math.PI);
  for (const x of [-30, 14, 0]) { const z = x === 0 ? 12.6 : 1.6; cyl(world, .35, .28, .5, x + 4, 0, z, "#a5573a"); const l = new T.Mesh(new T.IcosahedronGeometry(.6, 1), mat("#5d8a4a")); l.position.set(x + 4, 1, z); l.castShadow = true; world.add(l); }
  // Bus stop with lockers
  box(world, .1, 2.4, 1.4, -31.6, 0, 1.4, "#4f7d8c"); box(world, .1, 2.4, 1.4, -27.4, 0, 1.4, "#4f7d8c"); box(world, 4.4, .1, 1.6, -29.5, 2.4, 1.4, "#33545e"); box(world, 2.4, 1.7, .5, -29.9, 0, .5, "#c9572e", { solid: 1 }); for (let i = 0; i < 8; i++) box(world, .5, .7, .04, -30.8 + (i % 4) * .58, .12 + (i / 4 | 0) * .78, .77, i === 6 ? "#f1b53b" : "#a13f1d"); sign(world, "Bus stop", 1.6, .4, -29.5, 2.75, 2.2, { bg: "#33545e", fg: "#fff3dc" });
  for (const x of [-44, 44]) { box(world, 1, 14, 50, x, 0, 6, "#6b4550"); solids.push([x - 5, -20, x + 5, 30, 14]); }
  solids.push([-45, 13.6, 45, 15, 10]);

  // Sky
  const sky = new T.Mesh(new T.SphereGeometry(80, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, n: { value: 0 } }, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p;uniform vec3 a,b;uniform float n;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}void main(){float t=smoothstep(-.02,.55,p.y);vec3 c=mix(b,a,t);vec2 g=floor(p.xz/(p.y+.3)*170.);c+=n*step(.996,h(g))*t*.9;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}" })); scene.add(sky);
  const moon = new T.Mesh(new T.CircleGeometry(3, 24), new T.MeshBasicMaterial({ color: "#fff1d6", fog: false, transparent: true })); moon.position.set(24, 40, 60); moon.lookAt(0, 0, 0); scene.add(moon);

  // Marker over the current goal
  const mk = new T.Mesh(new T.OctahedronGeometry(.16), new T.MeshBasicMaterial({ color: "#ffd56b", depthTest: false, transparent: true, opacity: .95 })); mk.renderOrder = 10; scene.add(mk); W.marker = mk;

  // Where you can press the action button: position, reach
  W.spots = {
    sign: [2.5, 1.5, -.1, 2], counter: [2.4, 1.1, -5, 2.3], stool: [.9, .7, -6.1, 1.9], case0: [-4.3, 1.1, -2.6, 2.3], case1: [4.3, 1.1, -2.4, 2.3], bench: [-2.9, 1, -11.3, 2.4], books: [4.2, .95, -8.9, 2],
    phone: [4.3, 1, -8.05, 2], safe: [4.4, .7, -11.4, 2.1], frame: [4.8, 1.8, -6.6, 2], stairs: [-4.85, 1.2, -8.2, 2], back: [2.2, 1.2, -12, 2], wall: [1.6, 1.8, -16.7, 3], chucho: [-16, 1.3, 13.8, 3.2], emilio: [7.5, 1.3, 13.8, 3], aurum: [20, 1.3, 13.8, 3], locker: [-29.6, 1.2, .7, 2.6], cafe: [-3.5, 1.3, 13.8, 3],
  };
  const cA = new T.Color(), cB = new T.Color(), KEY = [[0, "#0b0a1e", "#2a1830"], [330, "#141232", "#4a2438"], [420, "#5a7fae", "#ffb98a"], [560, "#4f96c9", "#ffe3bf"], [960, "#4b8dc4", "#ffd9ac"], [1090, "#4a5590", "#ff8a4e"], [1170, "#1c1a44", "#7a3148"], [1250, "#0c0b22", "#2c1a34"], [1440, "#0b0a1e", "#2a1830"]];
  W.setTime = min => {
    let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] < min) i++; const k = KEY[i], n = KEY[i + 1], t = T.MathUtils.clamp((min - k[0]) / (n[0] - k[0]), 0, 1);
    cA.set(k[1]).lerp(new T.Color(n[1]), t); cB.set(k[2]).lerp(new T.Color(n[2]), t); sky.material.uniforms.a.value.copy(cA); sky.material.uniforms.b.value.copy(cB); scene.fog.color.copy(cB);
    const night = T.MathUtils.smoothstep(min, 1060, 1200) + (1 - T.MathUtils.smoothstep(min, 330, 430)), s = T.MathUtils.clamp(night, 0, 1); W.night = s; al.intensity = s * 9; sky.material.uniforms.n.value = s;
    sun.intensity = 2.4 * (1 - s) + .35 * s; sun.color.set(s > .5 ? "#8fa3ff" : min > 960 ? "#ffb070" : "#ffdcae"); const a = (min - 780) / 600; sun.position.set(-20 * a + 4, 24, 24); hemi.intensity = 2.1 * (1 - s) + 1.15 * s; hemi.color.set(s > .6 ? "#8a86c9" : "#ffe9cf");
    for (const m of winMats) m.emissiveIntensity = s * .85; for (const g of W.glows) g.material.emissiveIntensity = .1 + s * .85; for (const l of W.lamps) { l.p.material.opacity = s * .8; l.bulb.color.set(s > .3 ? "#ffe0a8" : "#6b5f58"); } moon.material.opacity = s; scene.fog.near = 30 - s * 14; scene.fog.far = 85 - s * 20;
  };
  W.setCases = S => {
    const on = !!S.upg.case2; if (on && !W.cases[1].g.visible) { W.cases[1].g.visible = true; solids.push(W.cases[1].sol); }
    for (const c of W.cases) c.inside.clear();
    S.items.filter(i => i.where === "case").forEach((it, i) => { const c = W.cases[i / 6 | 0]; if (!c) return; const m = pieceMesh(it); m.scale.setScalar(1.55); m.position.set(-1.15 + (i % 6) * .46, .01, 0); m.rotation.y = 0; c.inside.add(m); });
  };
  W.openBack = () => { W.back.rotation.y = 1.7; const i = solids.indexOf(W.backSolid); if (i >= 0) solids.splice(i, 1); };
  W.renderer = renderer; return W;
}
export function blocked(x, z, r) { for (const s of solids) if (x + r > s[0] && x - r < s[2] && z + r > s[1] && z - r < s[3]) return true; return false; }
// Can a person at a see b? Low things like counters do not hide you.
export function sees(ax, az, bx, bz) {
  for (const s of solids) { if (s[4] < 1.3) continue; let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az, ok = (p, d, a, b) => { if (Math.abs(d) < 1e-6) return p >= a && p <= b; let u = (a - p) / d, v = (b - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); return t0 <= t1; }; if (ok(ax, dx, s[0], s[2]) && ok(az, dz, s[1], s[3])) return false; }
  return true;
}
