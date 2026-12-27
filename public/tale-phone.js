// The Tall Tales controller: write one lie (or one truth, or one joke), then vote. Quick rounds are just two buttons.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { sfx } from "./sound.js"; import { puppet, photo } from "./tale-art.js";
export function talePhone(app, seat, act) {
  let S, turn = "", mine = "", sent = false, tried = 0, denied = 0, end = 0, timer = 0, shown = "";
  async function send(auto) {
    const f = $(".ans", app), v = f?.value.trim(), now = turn; if (!v || sent) return; sent = true; mine = v; tried = Date.now(); f.disabled = true; $(".go", app).disabled = true; $(".err", app).textContent = ""; sfx("lock"); if (!auto) navigator.vibrate?.(40);
    if (!(await act("lie", "", { say: v, k: tried })) && now === turn) reopen("");
  }
  function reopen(msg) { sent = false; const f = $(".ans", app); if (!f) return; f.disabled = false; $(".go", app).disabled = false; $(".err", app).textContent = msg; f.select(); }
  return function draw(state, bar, big, fresh) {
    S = state; const me = S.players.find((p) => p.id === seat.id), cap = S.captain === seat.id, now = S.turn + S.kind + S.phase + (S.kind === "quick" ? S.step2 : ""), star = S.kind === "friend" && S.who === seat.id;
    if (now !== turn) { turn = now; sent = false; tried = 0; end = 0; clearInterval(timer); if (S.phase === "intro") mine = ""; }
    if (["write", "vote", "quick"].includes(S.phase) && !end) { end = Date.now() + S.left; timer = setInterval(() => { const i = $(".ph-clock i", app); if (i) i.style.transform = `scaleX(${Math.max(0, (end - Date.now()) / S.ms)})`; if (end - Date.now() < 500) { clearInterval(timer); if (S.phase === "write") send(true); } }, 200); }
    const no = S.phase === "write" && S.deny[seat.id]; if (no && no === tried && denied !== no) { denied = no; sfx("nope"); navigator.vibrate?.([80, 60, 80]); reopen(t("t_istrue")); }
    const done = S.done.includes(seat.id), key = JSON.stringify([now, S.lang, done, cap, me.pts]); if (key === shown && (!fresh || $(".gr", app))) return; shown = key;
    const pup = `<div class="tt-me" style="--c:${COLORS[me.col]};--n:${me.n}">${puppet(COLORS[me.col], me.col)}</div>`;
    if (S.phase === "podium") return big(me.place === 1 ? "👑" : t("place", { n: me.place }), t("wins", { n: me.pts }), `${pup}${cap ? `<button class="btn gold big">${t("play")}</button>` : ""}`);
    const [a, b] = S.prompt.split("___"), hole = `${S.pic ? `<div class="tt-mini">${photo(S.pic)}</div>` : `<h2 class="hole">${esc(a)}${b === undefined ? "" : `<i></i>${esc(b)}`}</h2>`}`, top = `${bar}<div class="ph-clock"><i></i></div><div class="gr">`, joke = S.kind === "photo" || S.kind === "story";
    if (S.phase === "write" && !done) {
      const ph = t(star ? "t_truthph" : joke ? "t_funny" : "t_ph");
      app.innerHTML = `${top}${hole}<p class="tip ${star ? "tt-you" : ""}">${t(star ? "tp_me" : "tp_" + S.kind, { a: esc(S.whoName) })}</p><form><input class="ans" maxlength="${S.kind === "fact" ? 26 : 40}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="${ph}" placeholder="${ph}"><p class="err" role="alert"></p><button class="btn gold go">${t("lock")}</button></form></div>`;
      $("form", app).onsubmit = (e) => { e.preventDefault(); send(); }; if (sent) { $(".ans", app).value = mine; $(".ans", app).disabled = $(".go", app).disabled = true; } return $(".ans", app).focus();
    }
    const choose = (kind, more) => $$("[data-v]", app).forEach((x) => (x.onclick = async () => { if (sent) return; const at = turn; sent = true; x.classList.add("chosen1"); $$("[data-v]", app).forEach((y) => (y.disabled = true)); sfx("lock"); navigator.vibrate?.(40); if (!(await act(kind, "", { n: +x.dataset.v, ...more })) && at === turn) { sent = false; shown = ""; draw(S, bar, big, true); } }));
    if (S.phase === "vote" && star) return big(t("t_watch"), t("t_watch_d"));
    if (S.phase === "vote" && !done) {
      app.innerHTML = `${top}${hole}<p class="tip">${t(joke ? "t_vote_fun" : S.kind === "friend" ? "t_vote_me" : "t_find", { a: esc(S.whoName) })}</p><div class="picks p-tale m${S.opts.length} ${S.kind === "fact" ? "" : "wordy"}">${S.opts.map((o, i) => `<button data-v="${i}" ${S.own[seat.id] === i ? "disabled" : ""}>${esc(o)}${S.own[seat.id] === i ? `<small>${t(joke ? "t_funny" : "t_yours")}</small>` : ""}</button>`).join("")}</div></div>`; return choose("vote");
    }
    if (S.phase === "quick" && !done) { app.innerHTML = `${top}<h2 class="hole">${esc(S.prompt)}</h2><div class="tt-pick"><button data-v="1" class="yes">${t("t_real")}</button><button data-v="0" class="no">${t("t_tale")}</button></div></div>`; return choose("snap", { k: S.step2 + 1 }); }
    if (S.phase === "write") return big(joke || star ? "✔" : "🤥", mine ? `“${esc(mine)}”<br>${t("b_shh")}` : t("b_shh"));
    if (S.phase === "vote" || S.phase === "quick") return big(t("locked"), t("locked_d"));
    if (S.phase === "score") return big(`+${me.delta}`, t(me.delta ? "t_yes" : "b_no"), pup);
    big(t(S.phase === "intro" ? "ph_get" : "ph_look"), "", pup);
  };
}
