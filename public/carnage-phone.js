// The Carnage controller. Roles and the word arrive privately and only show while the card is held down.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { sfx } from "./sound.js";
const ICON = { imp: "🔪", guard: "🛡️", town: "😇" };
export function carnagePhone(app, seat, act) {
  let shown = "", step = -1, sel = null, sent = false, seen = "", S, H, denied = 0, oops = "", typed = "";
  addEventListener("pointerup", hide); addEventListener("pointercancel", hide); addEventListener("blur", hide); document.addEventListener("visibilitychange", hide);
  function hide() { const c = $(".secret", app); if (c?.classList.contains("open")) { c.classList.remove("open"); c.innerHTML = cover(); } }
  const cover = () => `<span>🤫</span><b>${t("c_hold")}</b>`, name = (id) => S.players.find((p) => p.id === id)?.name ?? "";
  function wire() {
    const c = $(".secret", app); if (!c) return;
    const open = (e) => { e.preventDefault(); c.classList.add("open"); c.innerHTML = `<span>${ICON[H.role]}</span><b>${t("r_" + H.role)}</b>${H.word ? `<small>${t("c_secret")}</small><strong>${esc(H.word)}</strong>` : ""}<small>${t("c_cat")}: ${esc(H.cat)}</small><p>${t("h_" + H.role)}</p>`; seen = S.turn.split("-")[0]; const r = $("[data-ready]", app); if (r && !sent) { r.disabled = false; r.textContent = t("c_ready"); } };
    c.onpointerdown = open; c.oncontextmenu = (e) => e.preventDefault(); c.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) open(e); }; c.onkeyup = hide;
  }
  return function draw(state, bar, big, fresh, hand) {
    S = state; const me = S.players.find((p) => p.id === seat.id);
    if (S.phase === "podium") { if (!fresh && shown === "end") return; shown = "end"; const won = (S.winner === "imp") === (S.imp === seat.id); return big(won ? "🏆" : "🪦", `${t(S.winner === "imp" ? "c_impwin" : "c_towin")}<br>${t("wins", { n: me.pts })}`, S.captain === seat.id ? `<button class="btn gold big">${t("play")}</button>` : ""); }
    if (!hand) return; H = hand;
    if (S.step !== step) { step = S.step; sel = null; sent = false; oops = typed = ""; if (S.who.includes(seat.id) && S.phase !== "deal") navigator.vibrate?.([80, 50, 80]); }
    if (H.deny?.n === step && H.deny.k !== denied) { denied = H.deny.k; sent = false; oops = t(H.deny.why); const e = $(".err", app), f = $(".ans", app); if (e) { e.textContent = t(H.deny.why); f.disabled = false; $(".go", app).disabled = false; f.select(); sfx("nope"); navigator.vibrate?.(200); } }
    const done = sent || S.done.includes(seat.id), key = [step, S.phase, done, me.out, S.captain, S.lang, fresh && !$(".gr", app)].join(); if (key === shown && $(".gr", app)) return; shown = key;
    const mine = S.who.includes(seat.id), card = `<div class="secret" role="button" tabindex="0" aria-label="${t("c_hold")}">${cover()}</div>`, head = (h, p = "") => `<h2>${h}</h2>${p ? `<p>${p}</p>` : ""}`; let b;
    if (me.out) b = `<div class="hp-out">🪦</div>` + head(t("c_out"), t("c_out2"));
    else if (S.phase === "deal") b = card + (done ? head(t("c_done")) : `<button class="btn gold go" data-ready ${seen === S.turn.split("-")[0] ? "" : "disabled"}>${t(seen === S.turn.split("-")[0] ? "c_ready" : "c_first")}</button>`);
    else if ((S.phase === "night" || S.phase === "vote") && !done) b = head(t(S.phase === "vote" ? "c_who" : "p_" + (H.power ?? "fake"))) + `<div class="tos">${H.to.filter((x) => x !== "skip").map((id) => { const p = S.players.find((q) => q.id === id); return `<button data-to="${esc(id)}" aria-pressed="false" style="--c:${COLORS[p.col]}"><span>${esc(p.av)}</span>${esc(p.name)}</button>`; }).join("")}</div>${H.to.includes("skip") ? `<button class="btn" data-to="skip" aria-pressed="false">${t("c_skip")}</button>` : ""}<button class="btn gold go" disabled>${t("lock")}</button>${card}`;
    else if ((S.phase === "clue" || S.phase === "guess") && mine && !done) b = head(t(S.phase === "clue" ? "c_yourclue" : "c_yourguess"), t(S.phase === "clue" ? "c_oneword" : "c_onetry")) + `<form><input class="ans" maxlength="${S.phase === "clue" ? 18 : 40}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="${t("ans")}"><p class="err" role="alert"></p><button class="btn gold go">${t("send")}</button></form>${card}`;
    else if (S.phase === "talk") b = head(t("c_who")) + (S.captain === seat.id ? `<button class="btn" data-now>${t("c_votenow")}</button>` : "") + card;
    else b = head(S.phase === "clue" ? t("c_waitclue", { a: esc(name(S.who[0])) }) : done ? t("c_done") : t("ph_look")) + card;
    app.innerHTML = `${bar}<div class="gr">${b}</div>`; wire(); const box = $(".ans", app); if (box) { if (oops) { box.value = typed; $(".err", app).textContent = oops; box.select(); } box.focus(); }
    const send = async (more, to = "") => { const n = step; sent = true; sfx("lock"); if (!(await act("do", to, { n, k: Date.now(), ...more })) && n === step) sent = false; };
    $$("[data-to]", app).forEach((x) => (x.onclick = () => { sel = x.dataset.to; $$("[data-to]", app).forEach((y) => y.setAttribute("aria-pressed", y === x)); $(".go", app).disabled = false; sfx("tap"); }));
    const go = $(".go", app), f = $("form", app);
    if (f) f.onsubmit = (e) => { e.preventDefault(); const v = $(".ans", app).value.trim(); if (!v || sent) return; if (S.phase === "clue" && /\s/.test(v)) { $(".err", app).textContent = t("e_one"); return; } $(".err", app).textContent = ""; go.disabled = true; $(".ans", app).disabled = true; typed = v; oops = ""; send({ say: v }); };
    else if (go) go.onclick = () => { if (sent) return; go.disabled = true; send({}, sel ?? ""); redraw(); };
    if ($("[data-now]", app)) $("[data-now]", app).onclick = (e) => { e.target.disabled = true; act("now", "", { n: step }); };
    function redraw() { draw(S, bar, big, false, H); }
  };
}
