// The Norte y Sur controller: your money, your plots and whatever the TV is asking you right now.
import { t } from "./i18n.js"; import { $, $$, esc } from "./util.js"; import { sfx } from "./sound.js"; import { formatoDinero as cash, lista } from "./debt-engine.js";
export function debtPhone(app, seat, act) {
  let S, asked = 0, sent = 0, open = false, shown = "", amount = null;
  const ask = (q) => {
    const num = q.num && `<div class="dp-row"><button data-d="-${q.num.paso}" aria-label="-">−</button><output>${cash(amount)}</output><button data-d="${q.num.paso}" aria-label="+">+</button></div><div class="dp-row small"><button data-s="${q.num.min}">${t("d_min")}</button><button data-d="${q.num.paso * 5}">+${cash(q.num.paso * 5)}</button><button data-s="${q.num.max}">${t("d_max")}</button></div>`;
    return `${num || ""}${q.acts.map((a, i) => `<button class="${a.id === "roll" ? "dp-roll" : "dp-act"}" data-a="${i}">${a.id === "roll" ? "🎲<br>" : ""}${esc(a.x)}</button>`).join("")}`;
  };
  return function draw(state, bar, big, fresh) {
    S = state; const me = S.players.find((p) => p.id === seat.id), cap = S.captain === seat.id;
    if (S.phase === "podium") { const k = "end" + cap + S.turn; if (k === shown && !fresh) return; shown = k; return big(me.place === 1 ? "👑" : t("place", { n: me.place }), cash(me.pts), cap ? `<button class="btn gold big">${t("play")}</button>` : ""); }
    if (!me.sum) return big(t("ph_get"), "");
    const q = me.ask && me.ask.k !== sent ? me.ask : null, key = JSON.stringify([me, S.now, S.note, !q, S.lang]); if (key === shown && (!fresh || $(".dp", app))) return; shown = key;
    if (!$(".dp", app)) { app.innerHTML = `${bar}<div class="dp"><div class="dp-top"><b></b><span></span></div><div class="dp-debt"><s></s><em></em></div><h2 class="dp-q"></h2><div class="dp-acts"></div><p class="dp-note"></p><section></section><details ${open ? "open" : ""}><summary>${t("d_how")}</summary><ul>${Array.from({ length: 10 }, (_, i) => `<li>${t("dr" + (i + 1))}</li>`).join("")}</ul></details></div>`; $("details", app).ontoggle = (e) => (open = e.target.open); asked = -1; }
    $(".dp-top b", app).textContent = cash(me.cash); $(".dp-top span", app).textContent = me.at; const [debt, gold, dice] = me.sum.datos; $(".dp-debt em", app).textContent = `${debt[0]} ${debt[1]}`; $(".dp-debt s", app).style.width = Math.min(100, Number(debt[1].replace(/\D/g, "")) / 300) + "%"; $(".dp-note", app).textContent = S.note;
    $(".dp-q", app).textContent = me.out ? t("d_broke") : q ? q.q : S.now === seat.id ? t("d_look") : t("d_turn", { a: S.players.find((p) => p.id === S.now)?.name ?? "" });
    // Buttons are only rebuilt for a new question, so an amount half chosen is never lost.
    const id = q?.k ?? 0; if (id !== asked) {
      asked = id; const box = $(".dp-acts", app); if (!q) box.innerHTML = ""; else {
        amount = q.num ? q.num.valor : null; box.innerHTML = ask(q); navigator.vibrate?.([60, 40, 60]); app.scrollTo?.(0, 0); scrollTo(0, 0); const set = (v) => { amount = Math.min(q.num.max, Math.max(q.num.min, v)); $("output", box).textContent = cash(amount); sfx("tap"); };
        $$("[data-d]", box).forEach((b) => (b.onclick = () => set(amount + +b.dataset.d))); $$("[data-s]", box).forEach((b) => (b.onclick = () => set(+b.dataset.s)));
        $$("[data-a]", box).forEach((b) => (b.onclick = async () => { $$("button", box).forEach((x) => (x.disabled = true)); b.classList.add("chosen1"); sfx("lock"); navigator.vibrate?.(30); if (await act("deal", "", { n: +b.dataset.a, k: q.k, say: amount === null ? "" : String(amount) })) sent = q.k; else { asked = -1; shown = ""; draw(S, bar, big, true); } }));
      }
    }
    $("section", app).innerHTML = `<div class="dp-chips"><span>🪙 ${gold[1]}</span><span>🎲 ${dice[1]}</span></div>${me.sum.socios.length ? `<p class="dp-pals">🤝 ${t("d_pals", { a: esc(lista(me.sum.socios)) })}</p>` : ""}<h3>${t("d_mine")}</h3>${me.sum.propiedades.length ? `<ul class="dp-lands">${me.sum.propiedades.map((p) => `<li style="--k:${p.color}"><b>${esc(p.nombre)}${p.cadena ? " 🔗" : ""}</b><span>${"🏭".repeat(p.nacionales) || "—"}${p.exportaciones ? ` · ${"🚢".repeat(p.exportaciones)}` : ""}</span></li>`).join("")}</ul>` : `<p class="dp-none">${t("d_nothing")}</p>`}`;
  };
}
