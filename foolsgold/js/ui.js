// Dialogue, panels, haggling and the small messages.
import * as R from "./rules.js";
import { icon } from "./hands.js";
import { sfx } from "./sound.js";
export const $ = s => document.querySelector(s), { money } = R;
export function el(tag, o = {}, ...kids) { const e = document.createElement(tag); for (const k in o) { if (k === "cls") e.className = o[k]; else if (k === "on") e.onclick = o[k]; else if (k === "css") e.style.cssText = o[k]; else if (k in e) e[k] = o[k]; else e.setAttribute(k, o[k]); } for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c); return e; }
export const ui = { busy: 0, talker: null, onBusy() { } };
// ---------- Keyboard: arrows or WASD move, E or Enter picks, Esc goes back. The mouse always works too.
const isTouch = () => document.body.classList.contains("touch"), pressable = r => [...r.querySelectorAll("button:not(:disabled),input[type=range]")]; let shownAt = 0;
const topBox = () => { const t = document.querySelector("#talk"); if (t) return t.querySelector(".opts"); return [...document.querySelectorAll(".modal")].pop(); };
function focusIn(r, i = -1) { if (isTouch()) return; const l = pressable(r), sl = l.filter(b => b.type === "range"), go = l.find(b => b.classList.contains("go")); const b = l[i] || (sl.length === 1 && go && r.matches(".haggle,.slim") ? sl[0] : go || l.find(b => !b.closest(".head") && !b.closest(".tabs")) || l[0]); b?.focus({ preventScroll: true }); if (i < 0) shownAt = performance.now(); }
const nudge = (i, d) => { const v = i.value; i.value = +i.value + d * i.step; if (i.value !== v) i.oninput(); };
const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener("keydown", e => {
  const r = topBox(); if (!r || e.ctrlKey || e.metaKey || e.altKey) return; const l = pressable(r), cur = document.activeElement, on = l.includes(cur) ? cur : null, text = cur?.type === "text", take = () => { e.preventDefault(); e.stopImmediatePropagation(); }, early = performance.now() - shownAt < 200;
  if (e.code === "Escape" || !text && (e.code === "Tab" || e.code === "KeyN" || e.code === "KeyM")) { const b = r.querySelector("[data-esc]"); if (!b) { if (e.code === "Tab") take(); return; } take(); if (!e.repeat && !early) b.click(); return; }
  if (text || !l.length) return;
  if (["KeyE", "Enter", "Space"].includes(e.code)) { take(); if (e.repeat || early) return; if (on?.type === "range") r.querySelector("button.go:not(:disabled)")?.click(); else if (on) on.click(); else focusIn(r); return; }
  const d = DIR[e.code]; if (!d) return; take(); if (on?.type === "range" && d[0]) return nudge(on, d[0] * (e.shiftKey ? 5 : 1)); if (!on) return focusIn(r);
  const a = on.getBoundingClientRect(); let best = null, bs = 1e9; for (const b of l) { if (b === on) continue; const q = b.getBoundingClientRect(), along = d[0] ? d[0] * ((q.left + q.right - a.left - a.right) / 2) : d[1] * ((q.top + q.bottom - a.top - a.bottom) / 2), side = d[0] ? Math.max(0, q.top - a.bottom, a.top - q.bottom) : Math.max(0, q.left - a.right, a.left - q.right); if (along < 6 || d[0] && side > 0) continue; const off = d[0] ? 0 : Math.abs(q.left - a.left) * .05, s = along + side * 3 + off; if (s < bs) bs = s, best = b; }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: "nearest" }); }
});
addEventListener("wheel", e => { const r = topBox(), i = e.target.type === "range" ? e.target : r?.querySelector(".haggle input[type=range]"); if (!i || !r?.contains(i)) return; e.preventDefault(); nudge(i, e.deltaY < 0 ? 1 : -1); }, { passive: false });
const hold = d => { ui.busy += d; ui.onBusy(); };
export function toast(t, k = "", ms = 4200) { const p = el("p", { cls: k }, t); $("#toasts").append(p); while ($("#toasts").children.length > 4) $("#toasts").firstChild.remove(); setTimeout(() => p.remove(), ms); }

let box = null, shutT; function talkBox() { clearTimeout(shutT); if (!box) { hold(1); const s = el("div", { id: "shade" }), b = el("div", { id: "talk", role: "dialog" }); document.body.append(s, b); box = { s, b }; } return box; }
function release() { clearTimeout(shutT); shutT = setTimeout(() => { if (box) { box.s.remove(); box.b.remove(); box = null; hold(-1); } }, 60); }
export function say(name, text) {
  const { s, b } = talkBox(); return new Promise(done => {
    const t = el("div", { cls: "t" }), m = el("div", { cls: "more" }, isTouch() ? "Tap" : "E or click"); b.replaceChildren(name ? el("h3", {}, name) : "", t, m); let i = 0; if (ui.talker) ui.talker.talk = Math.min(4, text.length * .035);
    const iv = setInterval(() => { i += 2; t.textContent = text.slice(0, i); if (i % 6 === 0) sfx("talk"); if (i >= text.length) clearInterval(iv); }, 26);
    const go = e => { if (e.type === "keydown" && !["KeyE", "Space", "Enter"].includes(e.code)) return; if (e.repeat) return; e.preventDefault(); if (i < text.length) { i = text.length; t.textContent = text; clearInterval(iv); return; } clearInterval(iv); s.onclick = b.onclick = null; removeEventListener("keydown", go); release(); done(); };
    s.onclick = b.onclick = go; addEventListener("keydown", go);
  });
}
export function choose(name, text, opts) {
  const { s, b } = talkBox(); s.onclick = b.onclick = null; if (ui.talker && text) ui.talker.talk = 1.2; return new Promise(done => {
    let fin = false; const end = id => { if (fin) return; fin = true; removeEventListener("keydown", key); release(); sfx("click"); done(id); }, bs = opts.map(([id, l, cls, off], i) => el("button", { cls: cls || "", disabled: !!off, ...(id === "n" ? { "data-esc": "" } : {}), on: () => end(id) }, `${i + 1}. ${l}`)), key = e => { const n = +e.key - 1; if (bs[n] && !bs[n].disabled) end(opts[n][0]); };
    b.replaceChildren(name ? el("h3", {}, name) : "", text ? el("div", { cls: "t" }, text) : "", el("div", { cls: "opts" }, bs)); focusIn(b); addEventListener("keydown", key);
  });
}
// A panel that redraws itself. draw(redraw, close) returns its content.
export function panel(title, draw, { cls = "", closeText = "Close", locked } = {}) {
  hold(1); return new Promise(done => {
    const c = el("div", { cls: "card " + cls }), m = el("div", { cls: "modal" }, c); document.body.append(m);
    const close = v => { m.remove(); hold(-1); done(v); };
    const redraw = () => { const y = c.scrollTop, was = pressable(c).indexOf(document.activeElement); c.replaceChildren(el("div", { cls: "head" }, el("h2", {}, title), !locked && el("button", { "data-esc": "", on: () => close() }, closeText, el("kbd", { cls: "pc" }, "Esc"))), ...[draw(redraw, close)].flat(9).filter(Boolean)); c.scrollTop = y; focusIn(c, was); }; redraw();
  });
}
export const starRow = q => "★".repeat(R.stars(q)) + "☆".repeat(5 - R.stars(q));
export function tile(it, sub, on, o = {}) { return el(on ? "button" : "div", { cls: "it" + (it.hot ? " hot" : ""), on }, icon(it, o.size || 72), el("b", {}, R.label(it)), el("span", { cls: "small" }, starRow(it.q)), sub && el("span", { cls: "num" }, sub)); }
export function slider(id, min, max, v, step, on) { const i = el("input", { type: "range", id, min, max, step, value: v, "aria-label": id }); i.oninput = () => on(+i.value); return i; }

export function haggle(S, h, { name, it, title, note, seen }) {
  const lo = Math.max(5, R.nice(h.side === "sell" ? h.now : h.now * .25)), top = h.side === "sell" ? Math.max(it ? R.worth(S, it) * 1.9 : h.now * 2, h.now * 1.6) : h.now, hi = R.nice(top); let v = R.nice(h.side === "sell" ? Math.min(hi, h.now * 1.3) : h.now * .6), msg = h.side === "sell" ? `“I can give you ${money(h.now)}.”` : `“I want ${money(h.now)} for it.”`;
  const SAID = { closer: ["Hmm. Meet me at", "You are getting warmer. How about", "Fine, let's say"], toofar: ["No. My number is", "That is too far. I can do", "Not possible. Maybe"], insult: ["Are you joking? Still", "Do not insult me. It is", "Try that again and I leave."] };
  return panel(title, (draw, close) => {
    const end = r => close(r), big = el("div", { cls: "big" }, money(v)), poor = h.side === "buy" && v > S.cash;
    const act = o => { const r = R.offer(h, o); if (r === "deal") { sfx("cash"); return end(h.price); } if (r === "final") { sfx("cash"); toast(`Last word: ${money(h.price)}. Deal.`); return end(h.side === "buy" && h.price > S.cash ? null : h.price); } if (r === "gone") { sfx("bad"); toast(`${name} walks out.`, "bad"); return end("gone"); } sfx(r === "insult" ? "bad" : "click"); const x = R.pick(SAID[r]); msg = x.endsWith(".") ? `“${x}”` : `“${x} ${money(h.now)}.”`; draw(); };
    return [el("div", { cls: "two" }, el("div", { cls: "box", css: "justify-items:center;text-align:center" }, it ? icon(it, 130) : "", it ? el("b", {}, R.label(it)) : "", note ? el("span", { cls: "small" }, note) : "", seen ? el("button", { on: seen }, "Look closer") : ""),
      el("div", { cls: "box" }, el("h3", {}, msg), el("p", { cls: "small" }, R.TELL[h.style] || ""), el("div", { cls: "row" }, el("span", { cls: "small" }, "Patience"), el("div", { cls: "pat" }, Array.from({ length: h.max }, (_, i) => el("i", { cls: i < h.left ? "" : "x" })))), el("span", { cls: "small" }, h.side === "sell" ? "You ask for" : "You offer"), big, slider("offer", lo, hi, v, hi > 400 ? 10 : 5, n => { v = n; big.textContent = money(n); go.disabled = h.side === "buy" && n > S.cash; }))),
      el("div", { cls: "row" }, go = el("button", { cls: "go", disabled: poor, on: () => act(v) }, h.side === "sell" ? "Ask for this" : "Offer this"), el("button", { disabled: h.side === "buy" && h.now > S.cash, on: () => act(h.now) }, `Accept ${money(h.now)}`), el("button", { "data-esc": "", on: () => end(null) }, "No deal"), h.side === "buy" && el("span", { cls: "small" }, `You have ${money(S.cash)}`)), el("p", { cls: "small pc keys" }, el("kbd", {}, "A"), el("kbd", {}, "D"), " or mouse wheel: change the price   ", el("kbd", {}, "E"), h.side === "sell" ? " ask   " : " offer   ", el("kbd", {}, "Esc"), " no deal")];
  }, { locked: true, cls: "haggle" }); var go;
}
