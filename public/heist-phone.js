// The Heist Crew controller. Taps show at once here; the panel's whole position is what gets sent.
import { t } from "./i18n.js"; import { $, $$, esc } from "./util.js"; import { sfx } from "./sound.js";
export function heistPhone(app, seat, act) {
  let deal = 0, vals = [], touch = 0, duck = 0, busy = false, dirty = false, on = 0, end = 0, ms = 1, miss = 0, evn = 0, shown = "", S;
  async function push() {
    dirty = true; if (busy) return; busy = true;
    while (dirty) { dirty = false; const d = deal; await act("panel", String(d), { say: [...vals, duck, touch].join("."), n: Date.now() }); }
    busy = false;
  }
  setInterval(() => { const i = $(".hx-bar i", app); if (i) i.style.transform = `scaleX(${end ? Math.max(0, Math.min(1, (end - Date.now()) / ms)) : 0})`; }, 120);
  const paint = () => $$(".ctl", app).forEach((c, i) => { c.classList.toggle("on", vals[i] === 1 && c.classList.contains("switch")); $$("[data-v]", c).forEach((b) => b.setAttribute("aria-pressed", c.classList.contains("dial") ? +b.dataset.v === vals[i] : vals[i] === 1)); const s = $("em", c); if (s) s.textContent = t(vals[i] ? "h_is_on" : "h_is_off"); });
  function press(i, v) { touch++; const k = $$(".ctl", app)[i]; if (k.classList.contains("tap")) { vals[i]++; k.classList.remove("hit"); void k.offsetWidth; k.classList.add("hit"); } else vals[i] = k.classList.contains("dial") ? v : 1 - vals[i]; sfx("tap"); navigator.vibrate?.(25); paint(); push(); }
  return function draw(state, bar, big, fresh) {
    S = state; const me = S.players.find((p) => p.id === seat.id), cap = S.captain === seat.id;
    if (S.phase !== "play") {
      const key = [S.phase, S.turn, S.lang, cap].join(); if (key === shown && !fresh) return; shown = key; app.classList.remove("ev-freeze", "ev-duck");
      if (S.phase === "podium") return big(S.won ? "💰" : "🚓", `${t(S.won ? "h_win" : "h_lose")}<br>🖐️ ${me.hands} · 📣 ${me.voice}`, cap ? `<button class="btn gold big">${t("play")}</button>` : "");
      if (S.phase === "intro") return big(t("h_r" + S.room), t("h_ready"));
      return big(S.phase === "clear" ? "💸" : "🚨", t(S.phase === "clear" ? "h_next" : "h_bust"));
    }
    if (deal !== S.deal || !$(".hx", app) || shown !== S.lang) {
      if (deal !== S.deal) { deal = S.deal; vals = [...me.vals]; touch = me.touch; duck = me.duck; on = evn = 0; end = 0; miss = me.miss; } shown = S.lang;
      app.innerHTML = `${bar}<div class="hx"><div class="hx-o" aria-live="assertive"><small></small><h2></h2><div class="hx-bar"><i></i></div></div><div class="ctls">${me.panel.map((c, i) => `<div class="ctl ${c.k} x${i}"><b>${esc(c.label)}</b>${c.k === "tap" ? `<button data-v="0" aria-label="${esc(c.label)}"></button>` : c.k === "switch" ? `<button data-v="0" aria-label="${esc(c.label)}" aria-pressed="false"><i></i></button><em></em>` : `<div>${[1, 2, 3, 4].map((v) => `<button data-v="${v}" aria-label="${esc(c.label)} ${v}">${v}</button>`).join("")}</div>`}</div>`).join("")}</div><button class="duck" hidden>${t("h_duckb")}</button></div>`;
      $$(".ctl", app).forEach((c, i) => $$("[data-v]", c).forEach((b) => (b.onclick = () => press(i, +b.dataset.v)))); paint();
      $(".duck", app).onclick = (e) => { duck = evn; e.target.disabled = true; sfx("lock"); push(); };
    }
    const small = $(".hx-o small", app), h = $(".hx-o h2", app), d = $(".duck", app), e = S.ev;
    app.classList.toggle("ev-freeze", e?.kind === "freeze"); app.classList.toggle("ev-duck", e?.kind === "duck"); d.hidden = e?.kind !== "duck";
    if (e) { if (evn !== e.n) { evn = e.n; on = -1; end = Date.now() + e.left; ms = e.left || 1; d.disabled = duck === e.n; small.textContent = t(e.kind === "freeze" ? "h_fz1" : "h_dk1"); h.textContent = t(e.kind === "freeze" ? "h_fz2" : "h_dk2"); navigator.vibrate?.([200, 80, 200]); sfx("curse"); } return; }
    if (me.miss > miss) { miss = me.miss; app.classList.remove("oops"); void app.offsetWidth; app.classList.add("oops"); navigator.vibrate?.(250); }
    const o = me.order; if (!o) { if (on) { on = 0; end = 0; small.textContent = ""; h.textContent = "…"; } else if (!h.textContent) h.textContent = "…"; return; }
    if (o.n !== on) { on = o.n; end = Date.now() + o.left; ms = o.ms; small.textContent = t("h_yell"); h.textContent = o.text; h.classList.remove("new"); void h.offsetWidth; h.classList.add("new"); }
  };
}
