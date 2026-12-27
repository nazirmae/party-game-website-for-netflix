// The Tall Tales controller: write one lie, then find the truth among everybody's lies.
import { t } from "./i18n.js"; import { $, $$, esc } from "./util.js"; import { sfx } from "./sound.js";
export function talePhone(app, seat, act) {
  let S, turn = "", mine = "", sent = false, tried = 0, denied = 0, end = 0, timer = 0, shown = "";
  async function send(auto) {
    const f = $(".ans", app), v = f?.value.trim(), now = turn; if (!v || sent) return; sent = true; mine = v; tried = Date.now(); f.disabled = true; $(".go", app).disabled = true; $(".err", app).textContent = ""; sfx("lock"); if (!auto) navigator.vibrate?.(40);
    if (!(await act("lie", "", { say: v, k: tried })) && now === turn) reopen("");
  }
  function reopen(msg) { sent = false; const f = $(".ans", app); if (!f) return; f.disabled = false; $(".go", app).disabled = false; $(".err", app).textContent = msg; f.select(); }
  return function draw(state, bar, big, fresh) {
    S = state; const me = S.players.find((p) => p.id === seat.id), cap = S.captain === seat.id, now = S.turn + S.phase;
    if (now !== turn) { turn = now; sent = false; tried = 0; end = 0; clearInterval(timer); if (S.phase === "intro") mine = ""; }
    if ((S.phase === "write" || S.phase === "vote") && !end) { end = Date.now() + S.left; timer = setInterval(() => { const i = $(".ph-clock i", app); if (i) i.style.transform = `scaleX(${Math.max(0, (end - Date.now()) / S.ms)})`; if (end - Date.now() < 500) { clearInterval(timer); if (S.phase === "write") send(true); } }, 200); }
    const no = S.phase === "write" && S.deny[seat.id]; if (no && no === tried && denied !== no) { denied = no; sfx("nope"); navigator.vibrate?.([80, 60, 80]); reopen(t("t_istrue")); }
    const done = S.done.includes(seat.id), key = JSON.stringify([now, S.lang, done, cap, me.pts]); if (key === shown && (!fresh || $(".gr", app))) return; shown = key;
    if (S.phase === "podium") return big(me.place === 1 ? "👑" : t("place", { n: me.place }), t("wins", { n: me.pts }), cap ? `<button class="btn gold big">${t("play")}</button>` : "");
    const [a, b] = S.prompt.split("___"), hole = `<h2 class="hole">${esc(a)}<i></i>${esc(b ?? "")}</h2>`, top = `${bar}<div class="ph-clock"><i></i></div><div class="gr">`;
    if (S.phase === "write" && !done) {
      app.innerHTML = `${top}${hole}<p class="tip">${t("t_tip")}</p><form><input class="ans" maxlength="26" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="${t("t_ph")}" placeholder="${t("t_ph")}"><p class="err" role="alert"></p><button class="btn gold go">${t("lock")}</button></form></div>`;
      $("form", app).onsubmit = (e) => { e.preventDefault(); send(); }; if (sent) { $(".ans", app).value = mine; $(".ans", app).disabled = $(".go", app).disabled = true; } return $(".ans", app).focus();
    }
    if (S.phase === "vote" && !done) {
      app.innerHTML = `${top}${hole}<p class="tip">${t("t_find")}</p><div class="picks p-tale m${S.opts.length}">${S.opts.map((o, i) => `<button data-v="${i}" ${S.own[seat.id] === i ? "disabled" : ""}>${esc(o)}${S.own[seat.id] === i ? `<small>${t("t_yours")}</small>` : ""}</button>`).join("")}</div></div>`;
      return $$("[data-v]", app).forEach((x) => (x.onclick = async () => { if (sent) return; const at = turn; sent = true; x.classList.add("chosen1"); $$("[data-v]", app).forEach((y) => (y.disabled = true)); sfx("lock"); navigator.vibrate?.(40); if (!(await act("vote", "", { n: +x.dataset.v })) && at === turn) { sent = false; shown = ""; draw(S, bar, big, true); } }));
    }
    if (S.phase === "write") return big("🤥", mine ? `“${esc(mine)}”<br>${t("b_shh")}` : t("b_shh"));
    if (S.phase === "vote") return big(t("locked"), t("locked_d"));
    if (S.phase === "score") return big(`+${me.delta}`, t(me.delta ? "t_yes" : "b_no"));
    big(t(S.phase === "intro" ? "ph_get" : "ph_look"), "");
  };
}
