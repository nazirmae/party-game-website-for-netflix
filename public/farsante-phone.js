// The Farsante controller. The secret card only exists on screen while a finger holds it.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { sfx } from "./sound.js"; import { actor, emblem } from "./cast.js";
const ICON = { F: "🎭", D: "🔍", B: "🛡️", P: "😇" };
export function farsantePhone(app, seat, act) {
  let shown = "", step = -1, sel = null, sent = false, seen = "", S, H, denied = 0, oops = "", typed = ""; const game = () => S.turn.split("-")[0];
  const hide = () => { const c = $(".kcard", app); if (c?.classList.contains("open")) { c.classList.remove("open"); $(".front", c).innerHTML = ""; } };
  for (const e of ["pointerup", "pointercancel", "blur"]) addEventListener(e, hide); document.addEventListener("visibilitychange", hide);
  const cover = () => `<div class="kcard" role="button" tabindex="0" aria-label="${t("k_hold")}"><div class="flip"><div class="back">${emblem()}<b>${t("k_hold")}</b></div><div class="front"></div></div></div>`;
  const face = (p) => `<i class="mug" style="--c:${COLORS[p.col]}">${actor(p.av)}</i>`;
  function wire() {
    const c = $(".kcard", app); if (!c) return;
    const open = (e) => {
      e.preventDefault(); if (c.classList.contains("open")) return; c.classList.add("open"); sfx("tap");
      const help = H.role === "F" ? [t("k_hF"), H.night && t("k_hFn")] : [t("k_h" + H.role)];
      $(".front", c).innerHTML = `<div class="role r-${H.role}">${ICON[H.role]} ${t("k_r" + H.role)}</div>${H.word ? `<small>${t("k_secret")}</small><strong>${esc(H.word)}</strong><em>${esc(H.cat)}</em>` : `<small>${t("k_cat")}</small><strong>${esc(H.cat)}</strong>`}${H.notes.map(([a, yes]) => `<p class="note2">🔍 ${t(yes ? "k_yes" : "k_no", { a: esc(a) })}</p>`).join("")}<p>${help.filter(Boolean).join("<br>")}</p>`;
      seen = game(); const r = $("[data-ready]", app); if (r && !sent) { r.disabled = false; r.textContent = t("k_ready"); }
    };
    c.onpointerdown = open; c.oncontextmenu = (e) => e.preventDefault(); c.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) open(e); }; c.onkeyup = hide;
  }
  return function draw(state, bar, big, fresh, hand) {
    S = state; const me = S.players.find((p) => p.id === seat.id); app.classList.toggle("lights-off", !!S.dark && S.phase !== "podium");
    if (S.phase === "podium") {
      if (!fresh && shown === "end") return; shown = "end"; const won = (S.winner === "F") === (S.faker === seat.id);
      big(t(S.winner === "F" ? "k_fwin" : "k_pwin"), `${won ? `+${S.winner === "F" ? 2 : 1} ⭐ · ` : ""}${t("wins", { n: me.pts })}`, S.captain === seat.id ? `<button class="btn gold big">${t("play")}</button>` : "");
      $(".ph-av", app).innerHTML = actor(me.av, { mask: false, mood: won ? (S.faker === seat.id ? "evil" : "") : "sad", cls: "hero2" }); return $(".ph-av", app).style.setProperty("--c", COLORS[me.col]);
    }
    if (!hand) return; H = hand;
    if (S.step !== step) { step = S.step; sel = null; sent = false; oops = typed = ""; if (S.who.includes(seat.id) && S.phase !== "deal") navigator.vibrate?.(120); }
    if (H.deny?.n === step && H.deny.k !== denied) { denied = H.deny.k; sent = false; oops = t(H.deny.why); const e = $(".err", app), f = $(".ans", app); if (e && f) { e.textContent = t(H.deny.why); f.disabled = false; $(".go", app).disabled = false; f.select(); sfx("nope"); navigator.vibrate?.(200); } }
    const done = sent || S.done.includes(seat.id), key = [step, S.phase, done, me.out, S.captain, S.lang, fresh && !$(".gr", app)].join(); if (key === shown && $(".gr", app)) return; shown = key;
    const mine = S.who.includes(seat.id), head = (h, p = "") => `<h2>${h}</h2>${p ? `<p>${p}</p>` : ""}`, name = (id) => esc(S.players.find((p) => p.id === id)?.name ?? ""), knows = seen === game(); let b;
    if (me.out) b = `<div class="hero3" style="--c:${COLORS[me.col]}">${actor(me.av, { mood: "sad", mask: false })}</div>` + head(t("k_isout"), t("k_isout_d"));
    else if (S.phase === "deal") b = head(t("k_yourcard")) + cover() + (done ? `<p class="hint">${t("k_wait")}</p>` : `<button class="btn gold go" data-ready ${knows ? "" : "disabled"}>${t(knows ? "k_ready" : "k_first")}</button>`);
    else if ((S.phase === "night" || S.phase === "vote") && !done) b = head(S.phase === "vote" ? t("k_who") : `🌙 ${t("k_p_" + (H.power ?? "fake"))}`) + `<div class="mugs">${H.to.map((id) => { const p = S.players.find((q) => q.id === id); return `<button data-to="${esc(id)}" aria-pressed="false" style="--c:${COLORS[p.col]}">${face(p)}<b>${esc(p.name)}</b></button>`; }).join("")}</div><button class="btn gold go" disabled>${t("k_ok")}</button>${cover()}`;
    else if ((S.phase === "clue" || S.phase === "guess") && mine && !done) b = head(t(S.phase === "clue" ? "k_yourclue" : "k_yourguess"), t(S.phase === "clue" ? "k_one" : "k_try")) + `<form><input class="ans" maxlength="${S.phase === "clue" ? 18 : 40}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="${t(S.phase === "clue" ? "k_yourclue" : "k_yourguess")}"><p class="err" role="alert"></p><button class="btn gold go">${t("send")}</button></form>${cover()}`;
    else if (S.phase === "talk") b = head(t("k_say"), t("k_who")) + (S.captain === seat.id ? `<button class="btn" data-now>${t("k_votenow")}</button>` : "") + cover();
    else b = head(S.phase === "clue" && !mine ? t("k_waitclue", { a: name(S.who[0]) }) : done ? t("k_wait") : t("ph_look"), S.phase === "night" ? t("k_ndone") : "") + cover();
    app.innerHTML = `${bar}<div class="gr">${b}</div>`; wire(); const box = $(".ans", app); if (box) { if (oops) { box.value = typed; $(".err", app).textContent = oops; box.select(); } box.focus(); }
    const send = async (more, to = "") => { const n = step; sent = true; sfx("lock"); if (!(await act("do", to, { n, k: Date.now(), ...more })) && n === step) { sent = false; shown = ""; } };
    $$("[data-to]", app).forEach((x) => (x.onclick = () => { sel = x.dataset.to; $$("[data-to]", app).forEach((y) => y.setAttribute("aria-pressed", y === x)); $(".go", app).disabled = false; sfx("tap"); }));
    const go = $(".go", app), f = $("form", app);
    if (f) f.onsubmit = (e) => { e.preventDefault(); const v = $(".ans", app).value.trim(); if (!v || sent) return; if (S.phase === "clue" && /\s/.test(v)) { $(".err", app).textContent = t("k_e_one"); return; } $(".err", app).textContent = ""; go.disabled = true; $(".ans", app).disabled = true; typed = v; oops = ""; send({ say: v }); };
    else if (go) go.onclick = () => { if (sent) return; go.disabled = true; send({}, sel ?? ""); draw(S, bar, big, false, H); };
    if ($("[data-now]", app)) $("[data-now]", app).onclick = (e) => { e.target.disabled = true; act("now", "", { n: step }); };
  };
}
