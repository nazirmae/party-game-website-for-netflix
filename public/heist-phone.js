// The Heist Crew controller: one order to shout on top, your own pictures to tap below.
import { t } from "./i18n.js"; import { $, $$, esc } from "./util.js"; import { sfx } from "./sound.js"; import { pic } from "./heist-art.js"; import { HOLD } from "./heist-rules.js";
export function heistPhone(app, seat, act) {
  let deal = 0, vals = [], touch = 0, duck = 0, busy = false, dirty = false, on = 0, end = 0, ms = 1, miss = 0, evn = 0, shown = "", hint = "";
  async function push() {
    dirty = true; if (busy) return; busy = true;
    while (dirty) { dirty = false; await act("panel", String(deal), { say: [...vals, duck, touch].join("."), n: Date.now() }); }
    busy = false;
  }
  setInterval(() => { const i = $(".hx-bar i", app); if (i) i.style.transform = `scaleX(${end ? Math.max(0, Math.min(1, (end - Date.now()) / ms)) : 0})`; }, 120);
  function press(i, b) { vals[i]++; b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); sfx("tap"); navigator.vibrate?.(25); push(); }
  return function draw(S, bar, big, fresh) {
    const me = S.players.find((p) => p.id === seat.id), cap = S.captain === seat.id;
    if (S.phase !== "play") {
      const key = [S.phase, S.turn, S.lang, cap].join(); if (key === shown && !fresh) return; shown = key; app.classList.remove("ev-freeze", "ev-duck");
      if (S.phase === "podium") return big(S.won ? "💰" : "🚓", `${t(S.won ? "h_win" : "h_lose")}<br>👆 ${me.hands} · 📣 ${me.voice}`, cap ? `<button class="btn gold big">${t("play")}</button>` : "");
      if (S.phase === "intro") { if (S.room > 1) return big(t("h_r" + S.room), t("h_ready")); app.innerHTML = `${bar}<div class="learn"><div>${pic("red")}<p><b>1.</b> ${t("h_s1")}</p></div><div><span>📣</span><p><b>2.</b> ${t("h_s2")}</p></div><div><span>👆</span><p><b>3.</b> ${t("h_s3")}</p></div></div>`; return; }
      return big(S.phase === "clear" ? "💸" : "🚨", t(S.phase === "clear" ? "h_next" : "h_bust"));
    }
    if (deal !== S.deal || !$(".hx", app) || shown !== S.lang) {
      if (deal !== S.deal) { deal = S.deal; vals = [...me.vals]; touch = me.touch; duck = me.duck; miss = me.miss; } on = evn = end = 0; hint = ""; shown = S.lang;
      app.innerHTML = `${bar}<div class="hx"><div class="hx-o" aria-live="assertive"><small></small><div class="hx-r"><div class="hx-p"></div><h2></h2></div><div class="hx-bar"><i></i></div></div><p class="mine">${t("h_mine")}</p><div class="keys k${me.panel.length}">${me.panel.map((c) => `<button data-i>${pic(c.k)}<b>${esc(c.label)}</b></button>`).join("")}</div><button class="cover" hidden><span></span><b></b></button></div>`;
      $$("[data-i]", app).forEach((b, i) => (b.onclick = () => press(i, b)));
      $(".cover", app).onclick = (e) => { const c = e.currentTarget; if (c.dataset.kind === "duck") { duck = evn; c.classList.add("ok"); $("b", c).textContent = t("h_hidden"); sfx("lock"); push(); } else if (Date.now() > end - HOLD) { touch++; c.classList.add("bad"); navigator.vibrate?.(200); push(); } };
    }
    const small = $(".hx-o small", app), h = $(".hx-o h2", app), p = $(".hx-p", app), c = $(".cover", app), e = S.ev;
    app.classList.toggle("ev-freeze", e?.kind === "freeze"); app.classList.toggle("ev-duck", e?.kind === "duck"); c.hidden = !e;
    if (e) { if (evn !== e.n) { evn = e.n; on = -1; end = Date.now() + e.left; ms = e.left || 1; c.className = "cover " + (duck === e.n ? "ok" : ""); c.dataset.kind = e.kind; $("span", c).textContent = e.kind === "freeze" ? "🤫" : "🔦"; $("b", c).textContent = t(e.kind === "freeze" ? "h_fz2" : "h_duckb"); navigator.vibrate?.([200, 80, 200]); sfx("curse"); } return; }
    if (me.miss > miss) { miss = me.miss; app.classList.remove("oops"); void app.offsetWidth; app.classList.add("oops"); navigator.vibrate?.(250); }
    $$("[data-i]", app).forEach((b, i) => b.classList.toggle("wanted", me.glow.includes(i)));
    const o = me.order;
    if (!o) { if (on || !small.textContent) { on = end = 0; hint = ""; small.textContent = t("h_listen"); h.textContent = "👂"; p.innerHTML = ""; } return; }
    if (o.n !== on) { on = o.n; hint = ""; end = Date.now() + o.left; ms = o.ms; small.textContent = t("h_yell"); h.textContent = o.text; p.innerHTML = pic(o.k); const r = $(".hx-r", app); r.classList.remove("new"); void r.offsetWidth; r.classList.add("new"); }
    if (o.who && hint !== o.who) { hint = o.who; small.innerHTML = `👉 ${t("h_has", { a: `<b>${esc(o.who)}</b>` })}`; navigator.vibrate?.(60); }
  };
}
