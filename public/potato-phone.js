// The Hot Potato controller. The text box stays put for the whole round so you can type ahead and the keyboard never closes.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { spud } from "./art.js"; import { sfx } from "./sound.js";
export function potatoPhone(app, seat, act) {
  let round = "", held = 0, tries = 0, sent = 0, denied = "", voted = 0, targetKey = "";
  return function draw(S, bar, big, fresh) {
    const me = S.players.find((p) => p.id === seat.id), hearts = me.lives > 0 ? "❤️".repeat(me.lives) : "💀";
    if (S.phase !== "play") { round = ""; app.classList.remove("hotnow"); if (!fresh) return; }
    if (S.phase === "podium") return big(me.place === 1 ? "👑" : t("out_at", { n: me.place }), me.place === 1 ? t("surv") : "", S.captain === seat.id ? `<button class="btn gold big">${t("play")}</button>` : "");
    if (S.phase === "intro") return big(t(S.twist), t(S.twist + "_d"), `<p class="chosen">${hearts}</p>`);
    if (S.phase !== "play") return;
    if (round !== S.turn || !$(".hp", app)) {
      round = S.turn; held = tries = sent = voted = 0; denied = targetKey = "";
      app.innerHTML = `${bar}<div class="hp"><p class="hp-tip" aria-live="assertive"></p><h2>${esc(S.prompt)}</h2>${me.lives > 0 ? `<input class="ans" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${t("ans")}" aria-label="${t("ans")}"><p class="err" role="alert"></p><div class="tos"></div>` : `<div class="hp-out">💀</div>`}<button class="btn nope" hidden></button></div>`;
      const box = $(".ans", app); if (box) { box.focus(); box.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); toss(""); } }; }
    }
    const mine = S.bombs.find((b) => b.holder === seat.id), hot = mine && !mine.fly, box = $(".ans", app), err = $(".hp .err", app);
    $(".hp-tip", app).innerHTML = `<span class="hp-h">${hearts}</span> ${t(me.lives <= 0 ? "you_out" : hot ? "you_bomb" : mine ? "inflight" : "you_wait")}`;
    app.classList.toggle("hotnow", !!hot);
    if (hot && held !== mine.n) { held = mine.n; tries = 0; sent = 0; err.textContent = ""; navigator.vibrate?.([120, 60, 120]); sfx("block"); box.focus(); }
    if (!hot) { held = 0; if (box?.dataset.sent) { box.value = ""; delete box.dataset.sent; err.textContent = ""; } }
    const no = S.deny?.[seat.id];
    if (hot && no?.n === mine.n && denied !== no.n + "/" + no.k) { denied = no.n + "/" + no.k; sent = 0; delete box.dataset.sent; err.textContent = t({ dup: "dup", letter: "letter", short: "tooshort" }[no.why]); navigator.vibrate?.(200); sfx("nope"); box.select(); }
    if (box) {
      const foes = S.players.filter((p) => p.id !== seat.id && p.lives > 0), key = JSON.stringify([hot && mine.to, foes.map((p) => p.id), sent]);
      if (key !== targetKey) {
        targetKey = key; $(".tos", app).innerHTML = foes.map((p) => `<button data-to="${esc(p.id)}" style="--c:${COLORS[p.col]}" ${hot && !sent && mine.to.includes(p.id) ? "" : "disabled"}><span>${esc(p.av)}</span>${esc(p.name)}</button>`).join("");
        $$("[data-to]", app).forEach((b) => { b.onpointerdown = (e) => e.preventDefault(); b.onclick = () => toss(b.dataset.to); });
      }
    }
    const L = S.last, nope = $(".nope", app), can = L && L.can.includes(seat.id) && voted !== L.n && !hot;
    nope.hidden = !can; if (can && nope.dataset.n !== String(L.n)) { nope.dataset.n = L.n; nope.textContent = t("nope", { a: L.text }); nope.onclick = () => { voted = L.n; nope.hidden = true; act("nope", "", { n: L.n }); }; }
    async function toss(to) {
      const cur = held, text = $(".ans", app).value.trim(); if (!cur || sent) return;
      if (text.length < 2) { $(".hp .err", app).textContent = t("tooshort"); $(".ans", app).focus(); return; }
      sent = ++tries; const b = $(".ans", app); b.dataset.sent = 1; $(".hp .err", app).textContent = ""; $$(".tos button", app).forEach((x) => (x.disabled = true)); targetKey = ""; sfx("throw");
      if (!(await act("throw", to, { say: text, n: cur, k: Date.now() })) && held === cur) { sent = 0; targetKey = ""; }
    }
    draw.toss = toss;
  };
}
