// Work you do with your hands, and the loupe. Everything draws on one canvas and works with mouse or finger.
import { GEMS, TYPES, clamp, rnd } from "./rules.js";
import { sfx } from "./sound.js";
const TAU = Math.PI * 2;
export function gemShape(g, x, y, r, gem, fake) {
  const c = GEMS[gem].color; g.save(); g.translate(x, y); g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(Math.cos(i * TAU / 8 + .39) * r, Math.sin(i * TAU / 8 + .39) * r); g.closePath(); g.fillStyle = c; g.fill();
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * TAU / 8 + .39) * r, Math.sin(i * TAU / 8 + .39) * r); g.lineTo(Math.cos((i + 1) * TAU / 8 + .39) * r, Math.sin((i + 1) * TAU / 8 + .39) * r); g.fillStyle = `rgba(${i > 3 && i < 7 ? "255,255,255" : "20,0,20"},${i % 2 ? .16 : .3})`; g.fill(); }
  g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(Math.cos(i * TAU / 8 + .39) * r * .5, Math.sin(i * TAU / 8 + .39) * r * .5); g.closePath(); g.fillStyle = c; g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.fill();
  if (fake === "glass") { g.fillStyle = "rgba(255,255,255,.85)"; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = r * .02; for (const [a, b, s] of [[-.3, .1, .07], [.2, -.25, .05], [.1, .35, .06], [.4, .1, .04], [-.1, -.4, .045]]) { g.beginPath(); g.arc(a * r, b * r, s * r, 0, TAU); g.stroke(); g.beginPath(); g.arc(a * r - s * r * .3, b * r - s * r * .3, s * r * .3, 0, TAU); g.fill(); } }
  g.restore();
}
function strokeMetal(g, path, w, metal) {
  const [d, m, l] = metal === "gold" ? ["#8a5510", "#e0a02a", "#ffe9a0"] : ["#5d636e", "#b4bcc8", "#ffffff"]; g.lineCap = g.lineJoin = "round";
  for (const [c, k, o] of [[d, 1, 0], [m, .8, -.03], [l, .2, -.22]]) { g.save(); g.translate(o * w, o * w); g.beginPath(); path(g); g.strokeStyle = c; g.lineWidth = w * k; g.stroke(); g.restore(); }
}
// Unit space is about -100..100. detail shows what only the loupe can see.
export function drawPiece(g, it, cx, cy, s, o = {}) {
  g.save(); g.translate(cx, cy); g.scale(s, s); const M = it.metal, gem = it.gem !== "none"; let tag = [0, 60, 0], st = [], wear = [-50, 30];
  if (it.type === "ring") { strokeMetal(g, g => g.ellipse(0, 18, 58, 60, 0, 0, TAU), 17, M); st = [[0, -52, 25]]; tag = [0, 78, 0]; wear = [-53, 40]; if (!gem) strokeMetal(g, g => { g.moveTo(-22, -42); g.lineTo(22, -42); }, 20, M); }
  if (it.type === "earrings") { for (const x of [-42, 42]) { strokeMetal(g, g => g.arc(x, -50, 15, .5, 5.6), 6, M); strokeMetal(g, g => { g.moveTo(x, -34); g.lineTo(x, 4); }, 8, M); strokeMetal(g, g => g.arc(x, 32, 27, 0, TAU), 11, M); st.push([x, 32, 19]); } tag = [-42, 59, 0]; wear = [42, 58]; }
  if (it.type === "pendant") { strokeMetal(g, g => { g.moveTo(-80, -90); g.quadraticCurveTo(-20, -30, 0, -26); g.quadraticCurveTo(20, -30, 80, -90); }, 6, M); strokeMetal(g, g => g.arc(0, -20, 9, 0, TAU), 5, M); strokeMetal(g, g => { g.moveTo(0, -10); g.bezierCurveTo(62, 18, 40, 82, 0, 84); g.bezierCurveTo(-40, 82, -62, 18, 0, -10); }, 13, M); st = [[0, 40, 26]]; tag = [0, 84, 0]; wear = [-38, 40]; }
  if (it.type === "bracelet") { strokeMetal(g, g => g.ellipse(0, 0, 86, 58, 0, 0, TAU), 18, M); if (!gem) for (let i = 0; i < 9; i++) { const a = Math.PI * (.12 + i * .095); strokeMetal(g, g => { g.moveTo(Math.cos(a) * 78, Math.sin(a) * 50); g.lineTo(Math.cos(a) * 94, Math.sin(a) * 66); }, 4, M); } st = [[-34, 53, 15], [0, 58, 20], [34, 53, 15]]; tag = [0, -58, 0]; wear = [80, -20]; }
  if (it.type === "necklace") { strokeMetal(g, g => { g.moveTo(-88, -88); g.bezierCurveTo(-86, 20, -46, 54, 0, 58); g.bezierCurveTo(46, 54, 86, 20, 88, -88); }, 11, M); for (const [x, y] of [[-72, 0], [-44, 38], [0, 60], [44, 38], [72, 0]]) { strokeMetal(g, g => g.arc(x, y, x ? 13 : 20, 0, TAU), 7, M); st.push([x, y, x ? 11 : 18]); } tag = [-86, -62, -1.5]; wear = [80, -40]; }
  if (gem && !o.noGem) st.forEach(([x, y, r], i) => { gemShape(g, x, y, r, it.gem, o.detail && (it.fake === "glass" || it.oddStone === i) ? "glass" : null); strokeMetal(g, g => { for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .78; g.moveTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); g.lineTo(x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08); } }, r * .17, M); });
  if (o.detail) {
    g.save(); g.translate(tag[0], tag[1]); g.rotate(tag[2]); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = M === "gold" ? "#4d2a00" : "#23262c"; g.font = "700 6.4px Figtree, sans-serif";
    const mk = it.fake === "plated" ? "18K GP" : M === "gold" ? "750" : "925"; const bend = it.star ? { ring: -4.5, bracelet: 2, necklace: -3 }[it.type] || 0 : 0; g.fillText(mk, it.star ? -23 : it.engraving ? -14 : 0, bend); if (it.engraving) { g.font = "italic 5.6px Georgia, serif"; g.fillText(it.engraving, it.star ? -1 : 12, 0); } if (it.star) { const x = 21, y = bend - 1.5; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.5 : 3.6, a = i * TAU / 10 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); g.font = "700 3.2px Figtree, sans-serif"; g.fillText(it.star, x, y + 5); } g.restore();
    if (it.fake === "plated") { g.fillStyle = "#9c4a26"; for (const [a, b, r] of [[0, 0, 4], [5, 4, 2.6], [-5, 5, 2]]) { g.beginPath(); g.ellipse(wear[0] + a, wear[1] + b, r, r * .6, .6, 0, TAU); g.fill(); } }
    g.strokeStyle = "rgba(60,25,0,.4)"; g.lineWidth = .5; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(wear[0] - 9 + i * 2, wear[1] - 16); g.lineTo(wear[0] - 5 + i * 2, wear[1] - 11); g.stroke(); }
  }
  g.restore(); return st;
}
export function icon(it, size = 64) { const c = document.createElement("canvas"), d = 2; c.width = c.height = size * d; c.className = "ico"; c.style.width = c.style.height = size + "px"; const g = c.getContext("2d"); g.scale(d, d); drawPiece(g, it, size / 2, size / 2, size / 215); return c; }

// One stage for every hands-on game.
const PC_TIP = { "Melt the metal": "Hold Space or the mouse button to heat, let go to cool. Keep the needle in the gold band.", "Shape it": "Press Space or click when the hammer is over the bright mark. Five hits.", "Set the stone": "Move the mouse to hold the stone over the setting. It shakes, so follow it until the ring closes.", "Polish it": "Move the mouse over every dark spot until it shines. No need to hold the button." };
const hold = n => globalThis.FG?.hold?.(n);
function stage(title, tip, run) {
  hold(1);
  return new Promise(done => {
    const w = document.createElement("div"); w.className = "modal hands"; w.innerHTML = `<div class="stage"><h2></h2><p class="tip"></p><canvas width="1100" height="760"></canvas></div>`; if (!document.body.classList.contains("touch")) tip = PC_TIP[title] || tip; w.querySelector("h2").textContent = title; w.querySelector(".tip").textContent = tip; document.body.append(w);
    const c = w.querySelector("canvas"), g = c.getContext("2d"), P = { x: 550, y: 380, down: false, moved: 0, taps: 0 }; let last = performance.now(), end = false, t = 0;
    const at = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * 1100 / r.width, y = (e.clientY - r.top) * 760 / r.height; P.moved += Math.hypot(x - P.x, y - P.y); P.x = x; P.y = y; P.mouse = e.pointerType === "mouse"; };
    c.addEventListener("pointerdown", e => { at(e); P.down = true; P.taps++; try { c.setPointerCapture(e.pointerId); } catch { } }); c.addEventListener("pointermove", at); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => P.down = false);
    const key = e => { if (e.code !== "Space" || e.repeat) return; e.preventDefault(); if (e.type === "keydown") { P.down = true; P.taps++; } else P.down = false; }; addEventListener("keydown", key); addEventListener("keyup", key);
    const frame = run(g, P); const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; if (!w.isConnected) return; const q = frame(dt, t); if (q != null && !end) { end = true; showQ(q); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    function showQ(q) { const b = document.createElement("div"); b.className = "grade"; b.textContent = q > .9 ? "Perfect" : q > .72 ? "Very good" : q > .5 ? "Good" : q > .3 ? "Rough" : "Bad"; w.firstChild.append(b); sfx(q > .72 ? "good" : q > .4 ? "ok" : "bad"); setTimeout(() => { removeEventListener("keydown", key); removeEventListener("keyup", key); w.remove(); hold(-1); done(clamp(q, .05, 1)); }, 850); }
  });
}
const bg = g => { g.fillStyle = "#2b1118"; g.fillRect(0, 0, 1100, 760); g.fillStyle = "#6b3f28"; g.fillRect(0, 560, 1100, 200); g.fillStyle = "#7d4d31"; g.fillRect(0, 560, 1100, 12); for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(30,10,5,.2)"; g.fillRect(0, 600 + i * 27, 1100, 2); } };
const text = (g, s, x, y, z = 30, c = "#ffeccb", a = "center") => { g.font = `600 ${z}px Figtree, sans-serif`; g.fillStyle = c; g.textAlign = a; g.textBaseline = "middle"; g.fillText(s, x, y); };

function meltGame(S, it) {
  const wide = S.upg.torch ? .1 : .065; return stage("Melt the metal", "Hold to heat, let go to cool. Keep the needle in the gold band.", (g, P) => {
    let heat = .1, v = 0, melted = 0, good = 0, tot = 0, burn = 0, band = .62, bt = 0, drops = [];
    return (dt, t) => {
      if (melted < 1) { v += ((P.down ? .75 : -.55) - v * 1.5) * dt; heat = clamp(heat + v * dt, 0, 1); if (heat === 0 || heat === 1) v = 0; bt += dt; band = .62 + Math.sin(bt * .8) * .13; const inn = Math.abs(heat - band) < wide; if (heat > band - wide) { tot += dt; if (inn) good += dt; else burn += dt; melted += dt / 6; } if (P.down && Math.random() < .5) drops.push({ x: 380 + rnd(-60, 60), y: 520, v: rnd(80, 190), l: 1 }); }
      bg(g); const hot = heat; g.fillStyle = `rgba(255,120,30,${hot * .28})`; g.beginPath(); g.arc(380, 430, 290, 0, TAU); g.fill();
      if (P.down) for (let i = 0; i < 5; i++) { g.fillStyle = ["#ff5a10", "#ff8a2a", "#ffc05a"][i % 3]; const x = 300 + i * 40, h = 70 + Math.sin(t * 22 + i * 2) * 26; g.beginPath(); g.moveTo(x - 22, 596); g.quadraticCurveTo(x - 20, 560, x, 596 - h); g.quadraticCurveTo(x + 20, 560, x + 22, 596); g.fill(); }
      g.fillStyle = "#4d4d55"; g.beginPath(); g.moveTo(230, 330); g.lineTo(530, 330); g.lineTo(480, 550); g.quadraticCurveTo(380, 590, 280, 550); g.fill(); g.fillStyle = "#6a6a74"; g.beginPath(); g.ellipse(380, 330, 150, 38, 0, 0, TAU); g.fill(); g.fillStyle = "#25252b"; g.beginPath(); g.ellipse(380, 332, 130, 30, 0, 0, TAU); g.fill();
      const gold = it.metal === "gold"; g.save(); g.beginPath(); g.ellipse(380, 332, 130, 30, 0, 0, TAU); g.clip(); g.fillStyle = gold ? "#ffb52a" : "#dfe6ee"; g.beginPath(); g.ellipse(380, 344, 125 * Math.sqrt(melted), 26 * Math.sqrt(melted), 0, 0, TAU); g.fill(); for (let i = 0; i < 6; i++) { const s = 24 * (1 - melted); g.fillStyle = gold ? "#e0a02a" : "#aab3bf"; g.fillRect(300 + i * 28, 334 - s, s, s); } g.restore();
      drops = drops.filter(d => (d.y -= d.v * dt, d.l -= dt * 1.4) > 0); for (const d of drops) { g.fillStyle = `rgba(255,190,90,${d.l})`; g.fillRect(d.x, d.y, 5, 5); }
      g.fillStyle = "#17090e"; g.fillRect(760, 90, 90, 440); g.fillStyle = "#e0a02a"; g.fillRect(760, 530 - (band + wide) * 440, 90, wide * 880); g.fillStyle = "#c2361f"; g.fillRect(760, 90, 90, Math.max(0, 440 - (band + wide) * 440)); g.fillStyle = "#fff"; g.fillRect(738, 526 - heat * 440, 134, 8); text(g, "Too hot", 880, 105, 24, "#ffb3a0", "left"); text(g, "Cold", 880, 515, 24, "#b9c7e0", "left");
      g.fillStyle = "#17090e"; g.fillRect(180, 660, 740, 26); g.fillStyle = "#ffd56b"; g.fillRect(180, 660, 740 * Math.min(1, melted), 26); if (melted >= 1) return clamp(good / tot * 1.06 - burn * .06, 0, 1);
    };
  });
}
function hammerGame(S, it) {
  return stage("Shape it", "Tap when the hammer is over the bright mark. Five hits.", (g, P) => {
    let x = 0, n = 0, sc = 0, seen = P.taps, tx = rnd(.25, .75), hit = 0, fl = "", ph = 0;
    return (dt, t) => {
      if (n < 5) { ph += dt * (1.9 + n * .28); x = .5 + Math.sin(ph) * .5; if (P.taps > seen && hit <= 0) { seen = P.taps; const d = Math.abs(x - tx), q = d < .045 ? 1 : d < .1 ? .8 : d < .18 ? .45 : 0; sc += q; n++; hit = .32; fl = q === 1 ? "Perfect" : q > .7 ? "Good" : q ? "Off" : "Miss"; sfx("hammer"); setTimeout(() => tx = rnd(.12, .88), 260); } seen = P.taps; }
      hit = Math.max(0, hit - dt); bg(g); g.fillStyle = "#5d5d68"; g.fillRect(190, 470, 720, 80); g.fillStyle = "#83838f"; g.fillRect(170, 440, 760, 36); g.fillStyle = "#4a4a53"; g.fillRect(420, 550, 260, 90);
      const gold = it.metal === "gold", w = 420 + n * 60; g.fillStyle = gold ? "#8a5510" : "#6d7480"; g.fillRect(550 - w / 2, 412 + n * 3, w, 30 - n * 3); g.fillStyle = gold ? "#ffb52a" : "#d5dbe3"; g.fillRect(550 - w / 2, 406 + n * 3, w, 20 - n * 2);
      const px = v => 250 + v * 600; g.fillStyle = "rgba(255,240,190,.35)"; g.fillRect(px(tx) - 60, 396, 120, 46); g.fillStyle = "#fff6d6"; g.fillRect(px(tx) - 27, 396, 54, 46);
      const hy = hit > .16 ? 330 : 230 - Math.abs(Math.cos(ph)) * 10; g.fillStyle = "#8a5a36"; g.fillRect(px(x) - 12, hy - 170, 24, 200); g.fillStyle = "#3d3d46"; g.fillRect(px(x) - 58, hy, 116, 66); g.fillStyle = "#6a6a76"; g.fillRect(px(x) - 58, hy, 116, 14); if (hit > .16) for (let i = 0; i < 8; i++) { g.fillStyle = "#ffd56b"; g.fillRect(px(x) + Math.cos(i * 2.4) * 90, 400 - Math.abs(Math.sin(i * 1.7)) * 70, 7, 7); }
      if (hit) text(g, fl, 550, 90, 50); for (let i = 0; i < 5; i++) { g.fillStyle = i < n ? "#ffd56b" : "#4d2230"; g.beginPath(); g.arc(450 + i * 50, 690, 13, 0, TAU); g.fill(); } if (n >= 5 && !hit) return sc / 5;
    };
  });
}
function setGame(S, it) {
  const gem = it.gem === "none" ? "garnet" : it.gem, R = S.upg.vise ? 40 : 28; return stage("Set the stone", "Hold the stone over the setting. It shakes, so follow it until the ring closes.", (g, P) => {
    let hold = 0, time = 0, good = 0, gx = 300, gy = 250, off = 0; const amp = S.upg.vise ? 55 : 92;
    return (dt, t) => {
      const cx = 550 + Math.sin(t * 1.15) * amp + Math.sin(t * 2.3) * amp * .4, cy = 390 + Math.cos(t * 1.45) * amp * .6; if (hold < 1) { time += dt; gx += (P.x - gx) * Math.min(1, dt * 11); gy += (P.y - gy) * Math.min(1, dt * 11); const d = Math.hypot(gx - cx, gy - cy); if (d < R * 1.5) { hold += dt / 3.6; good += dt * (d < R * .7 ? 1 : d < R ? .8 : .45); } else { hold = Math.max(0, hold - dt * .12); if (time > 1.5) off += dt; } }
      bg(g); drawPiece(g, { ...it, type: "ring", gem: "none" }, cx, cy + 170, 3.2); g.fillStyle = "#17090e"; g.beginPath(); g.arc(cx, cy, 54, 0, TAU); g.fill(); g.strokeStyle = it.metal === "gold" ? "#ffd56b" : "#e5ebf2"; g.lineWidth = 11; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .78; g.beginPath(); g.moveTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 50); g.lineTo(cx + Math.cos(a) * (74 - hold * 26), cy + Math.sin(a) * (74 - hold * 26)); g.stroke(); }
      g.strokeStyle = "#ffd56b"; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, 96, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, hold)); g.stroke(); gemShape(g, gx, gy, 48, gem); g.strokeStyle = "#cfd3d8"; g.lineWidth = 9; g.beginPath(); g.moveTo(gx + 30, gy - 34); g.lineTo(gx + 250, gy - 270); g.moveTo(gx + 44, gy - 20); g.lineTo(gx + 275, gy - 250); g.stroke(); text(g, `${Math.max(0, 14 - time).toFixed(0)}`, 1000, 80, 46); if (hold >= 1) return clamp(good / 3.5 + .1 - off * .045, 0, 1); if (time > 14) return hold * .5;
    };
  });
}
function polishGame(S, it) {
  return stage("Polish it", "Rub every dark spot until it shines.", (g, P) => {
    const mask = document.createElement("canvas"); mask.width = 275; mask.height = 190; const m = mask.getContext("2d", { willReadFrequently: true }); drawPiece(m, it, 137, 95, .78); m.globalCompositeOperation = "source-in"; m.fillStyle = "#2f2618"; m.fillRect(0, 0, 275, 190); m.globalCompositeOperation = "destination-out"; const count = () => { const d = m.getImageData(0, 0, 275, 190).data; let n = 0; for (let i = 3; i < d.length; i += 16) n += d[i]; return n; }; const all = count(); let left = 1, tick = 0, time = 0, lx = P.x, ly = P.y, sp = []; const r = S.upg.wheel ? 21 : 13;
    return (dt, t) => {
      time += dt; if (P.down || P.mouse && (P.x !== lx || P.y !== ly)) { const n = Math.ceil(Math.hypot(P.x - lx, P.y - ly) / 20) + 1; for (let i = 0; i <= n; i++) { const x = (lx + (P.x - lx) * i / n) / 4, y = (ly + (P.y - ly) * i / n) / 4, gr = m.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(0,0,0,.42)"); gr.addColorStop(1, "rgba(0,0,0,0)"); m.fillStyle = gr; m.fillRect(x - r, y - r, r * 2, r * 2); } if (Math.random() < .4) sp.push({ x: P.x + rnd(-30, 30), y: P.y + rnd(-30, 30), l: 1 }), sfx("rub"); } lx = P.x; ly = P.y; tick += dt; if (tick > .25) { tick = 0; left = count() / all; }
      bg(g); g.fillStyle = "#4b0f24"; g.beginPath(); g.ellipse(550, 390, 480, 340, 0, 0, TAU); g.fill(); drawPiece(g, it, 548, 380, 3.12); g.globalAlpha = .82; g.drawImage(mask, 0, 0, 1100, 760); g.globalAlpha = 1; sp = sp.filter(s => (s.l -= dt * 2.4) > 0); for (const s of sp) { g.fillStyle = `rgba(255,245,210,${s.l})`; g.fillRect(s.x - 2, s.y - 11, 4, 22); g.fillRect(s.x - 11, s.y - 2, 22, 4); }
      g.fillStyle = "#e9dfcd"; g.beginPath(); g.ellipse(P.x, P.y, r * 4 * .8, r * 4 * .5, .4, 0, TAU); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; g.fillStyle = "#17090e"; g.fillRect(180, 710, 740, 22); g.fillStyle = "#ffd56b"; g.fillRect(180, 710, 740 * clamp((1 - left) * 1.06, 0, 1), 22); const lim = 16; text(g, Math.max(0, lim - time).toFixed(0), 1030, 60, 46); if (left < .06) return clamp(1.1 - Math.max(0, time - 7) * .04, .6, 1); if (time > lim) return clamp((1 - left) * .85, 0, 1);
    };
  });
}
const GAMES = { melt: meltGame, hammer: hammerGame, set: setGame, polish: polishGame };
export async function play(kind, S, it) { return globalThis.FG_AUTO != null ? globalThis.FG_AUTO : GAMES[kind](S, it); }
export async function craft(S, it) { const a = []; for (const k of ["melt", "hammer", ...(it.gem !== "none" ? ["set"] : []), "polish"]) a.push(await play(k, S, it)); return a.reduce((x, y) => x + y) / a.length; }

// The loupe. extra: buttons shown under the piece; resolves with the button's id.
export function inspect(S, it, { title = "Look closely", buttons = [["ok", "Done"]], onSee } = {}) {
  hold(1);
  return new Promise(done => {
    const w = document.createElement("div"); w.className = "modal hands inspect"; w.innerHTML = `<div class="stage"><h2></h2><p class="tip">Move the loupe over the piece. Look for stamps, writing, worn spots and bubbles.</p><div class="split"><canvas width="1100" height="860"></canvas><div class="side"><div class="tools"></div><p class="read" aria-live="polite">Pick a tool to test it.</p><div class="list"></div></div></div><div class="row btns"></div></div>`; w.querySelector("h2").textContent = title; document.body.append(w);
    const c = w.querySelector("canvas"), g = c.getContext("2d"); let x = 550, y = 300, live = true, sticks = 0; const read = w.querySelector(".read"), R = S.upg.lens ? 200 : 145, Z = 3.1;
    c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); x = (e.clientX - r.left) * 1100 / r.width; y = (e.clientY - r.top) * 860 / r.height; }); c.addEventListener("pointerdown", e => { const r = c.getBoundingClientRect(); x = (e.clientX - r.left) * 1100 / r.width; y = (e.clientY - r.top) * 860 / r.height; e.preventDefault(); });
    const tool = (n, f) => { const b = document.createElement("button"); b.textContent = n; b.onclick = f; w.querySelector(".tools").append(b); };
    tool("Magnet", () => { sticks = it.fake === "plated" ? 1 : 0; sfx(sticks ? "hammer" : "click"); read.textContent = sticks ? "It sticks to the magnet. Real gold and silver never do." : "The magnet does nothing. That is a good sign."; });
    tool("Scale", () => { sfx("click"); const n = TYPES[it.type].g, r = it.fake === "plated" ? n * .58 : n * 1.02; read.textContent = `It weighs ${r.toFixed(1)} g. A real one should be close to ${n} g.`; });
    if (S.bulletin.length) { const l = w.querySelector(".list"); l.innerHTML = "<h3>Police list of stolen pieces</h3>"; for (const b of S.bulletin) { const p = document.createElement("p"); p.textContent = `${b.metal} ${TYPES[b.type].name}${b.gem !== "none" ? `, ${b.gem}` : ""}. It says “${b.mark}”.`; l.append(p); } }
    for (const [id, n, cls] of buttons) { const b = document.createElement("button"); b.textContent = n; if (buttons.length === 1) b.dataset.esc = ""; if (cls) b.className = cls; b.onclick = () => { live = false; w.remove(); hold(-1); done(id); }; w.querySelector(".btns").append(b); }
    let looked = 0; const loop = () => {
      if (!live) return; if (!globalThis.FG?.noRender) {
        g.fillStyle = "#3b0d1e"; g.fillRect(0, 0, 1100, 860); g.fillStyle = "#4b1228"; g.beginPath(); g.ellipse(550, 430, 520, 400, 0, 0, TAU); g.fill(); drawPiece(g, it, 550, 430, 3.2); if (sticks) { g.fillStyle = "#c2361f"; g.fillRect(500, 20, 100, 70); g.fillStyle = "#cfd3d8"; g.fillRect(500, 90, 30, 26); g.fillRect(570, 90, 30, 26); }
      g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.fillStyle = "#5a1932"; g.fillRect(x - R, y - R, R * 2, R * 2); drawPiece(g, it, x + (550 - x) * Z, y + (430 - y) * Z, 3.2 * Z, { detail: true }); g.fillStyle = "rgba(255,255,255,.05)"; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore(); g.strokeStyle = "#17121a"; g.lineWidth = 20; g.beginPath(); g.arc(x, y, R + 8, 0, TAU); g.stroke(); g.strokeStyle = "#d8a441"; g.lineWidth = 5; g.beginPath(); g.arc(x, y, R + 15, 0, TAU); g.stroke();
      }
      if (onSee && ++looked > 40) { const tag = { ring: [0, 78], earrings: [-42, 59], pendant: [0, 84], bracelet: [0, -58], necklace: [-86, -62] }[it.type]; if (Math.hypot(550 + tag[0] * 3.2 - x, 430 + tag[1] * 3.2 - y) < R * .85) { onSee(read); onSee = null; } } requestAnimationFrame(loop);
    }; loop();
  });
}
