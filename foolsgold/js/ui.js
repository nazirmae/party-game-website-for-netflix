// Dialogue, panels, haggling and the small messages.
import * as R from "./rules.js";
import { icon } from "./hands.js";
import { sfx } from "./sound.js";
export const $ = s => document.querySelector(s), { money } = R;
export function el(tag, o = {}, ...kids) { const e = document.createElement(tag); for (const k in o) { if (k === "cls") e.className = o[k]; else if (k === "on") e.onclick = o[k]; else if (k === "css") e.style.cssText = o[k]; else if (k in e) e[k] = o[k]; else e.setAttribute(k, o[k]); } for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c); return e; }
export const ui = { busy: 0, talker: null, onBusy() { } };
const hold = d => { ui.busy += d; ui.onBusy(); };
export function toast(t, k = "", ms = 4200) { const p = el("p", { cls: k }, t); $("#toasts").append(p); while ($("#toasts").children.length > 4) $("#toasts").firstChild.remove(); setTimeout(() => p.remove(), ms); }

let box = null, shutT; function talkBox() { clearTimeout(shutT); if (!box) { hold(1); const s = el("div", { id: "shade" }), b = el("div", { id: "talk", role: "dialog" }); document.body.append(s, b); box = { s, b }; } return box; }
function release() { clearTimeout(shutT); shutT = setTimeout(() => { if (box) { box.s.remove(); box.b.remove(); box = null; hold(-1); } }, 60); }
export function say(name, text) {
  const { s, b } = talkBox(); return new Promise(done => {
    const t = el("div", { cls: "t" }), m = el("div", { cls: "more" }, "Tap or press E"); b.replaceChildren(name ? el("h3", {}, name) : "", t, m); let i = 0; if (ui.talker) ui.talker.talk = Math.min(4, text.length * .035);
    const iv = setInterval(() => { i += 2; t.textContent = text.slice(0, i); if (i % 6 === 0) sfx("talk"); if (i >= text.length) clearInterval(iv); }, 26);
    const go = e => { if (e.type === "keydown" && !["KeyE", "Space", "Enter"].includes(e.code)) return; if (e.repeat) return; e.preventDefault(); if (i < text.length) { i = text.length; t.textContent = text; clearInterval(iv); return; } clearInterval(iv); s.onclick = b.onclick = null; removeEventListener("keydown", go); release(); done(); };
    s.onclick = b.onclick = go; addEventListener("keydown", go);
  });
}
export function choose(name, text, opts) {
  const { s, b } = talkBox(); s.onclick = b.onclick = null; if (ui.talker && text) ui.talker.talk = 1.2; return new Promise(done => {
    let fin = false; const end = id => { if (fin) return; fin = true; removeEventListener("keydown", key); release(); sfx("click"); done(id); }, bs = opts.map(([id, l, cls, off], i) => el("button", { cls: cls || "", disabled: !!off, on: () => end(id) }, `${i + 1}. ${l}`)), key = e => { const n = +e.key - 1; if (bs[n] && !bs[n].disabled) end(opts[n][0]); };
    b.replaceChildren(name ? el("h3", {}, name) : "", text ? el("div", { cls: "t" }, text) : "", el("div", { cls: "opts" }, bs)); addEventListener("keydown", key);
  });
}
// A panel that redraws itself. draw(redraw, close) returns its content.
export function panel(title, draw, { cls = "", closeText = "Close", locked } = {}) {
  hold(1); return new Promise(done => {
    const c = el("div", { cls: "card " + cls }), m = el("div", { cls: "modal" }, c); document.body.append(m);
    const close = v => { removeEventListener("keydown", key); m.remove(); hold(-1); done(v); }, key = e => { if (!locked && e.code === "Escape" && m === [...document.querySelectorAll(".modal")].pop()) close(); };
    const redraw = () => { const y = c.scrollTop; c.replaceChildren(el("div", { cls: "head" }, el("h2", {}, title), !locked && el("button", { on: () => close() }, closeText)), ...[draw(redraw, close)].flat(9).filter(Boolean)); c.scrollTop = y; }; redraw(); addEventListener("keydown", key);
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
      el("div", { cls: "row" }, go = el("button", { cls: "go", disabled: poor, on: () => act(v) }, h.side === "sell" ? "Ask for this" : "Offer this"), el("button", { disabled: h.side === "buy" && h.now > S.cash, on: () => act(h.now) }, `Accept ${money(h.now)}`), el("button", { on: () => end(null) }, "No deal"), h.side === "buy" && el("span", { cls: "small" }, `You have ${money(S.cash)}`))];
  }, { locked: true, cls: "haggle" }); var go;
}
