// The Same Brain controller: write once in secret, then the captain can join answers that mean the same.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { sfx } from "./sound.js"; import { banned, starts } from "./brain-rules.js";
export function brainPhone(app, seat, act) {
  let hot = false, shown = "", turn = "", mine = "", sent = false, end = 0, timer = 0, picked = null, S;
  const name = (id) => S.players.find((p) => p.id === id)?.name ?? "";
  const mates = () => (S.teams.find((x) => x.includes(seat.id)) ?? []).filter((x) => x !== seat.id).map((x) => esc(name(x))).join(" + ");
  async function send(auto) {
    const f = $(".ans", app), v = f?.value.trim(), now = turn; if (!v || sent || (f.type === "range" && !f.dataset.moved)) return; if (S.ban && banned(v, S.ban)) { $(".err", app).textContent = t("b_banned", { a: S.ban }); if (!auto) { sfx("nope"); navigator.vibrate?.(200); f.select(); } return; } if (S.letter && !starts(v, S.letter)) { $(".err", app).textContent = t("b_badl", { a: S.letter }); if (!auto) { sfx("nope"); navigator.vibrate?.(200); f.select(); } return; } sent = true; mine = v; f.disabled = true; $(".go", app).disabled = true; sfx("lock"); if (!auto) navigator.vibrate?.(40);
    if (!(await act("write", "", { say: v, k: hot ? 1 : 0 })) && now === turn) { sent = false; f.disabled = false; const g = $(".go", app); if (g) g.disabled = false; }
  }
  const x2 = () => { const me = S.players.find((p) => p.id === seat.id); if (!me.boost) return; $(".gr", app).insertAdjacentHTML("beforeend", `<button type="button" class="x2" aria-pressed="false">⚡ ${t("b_x2")}</button>`); const b = $(".x2", app); b.onclick = () => { if (sent) return; hot = !hot; b.setAttribute("aria-pressed", hot); b.textContent = "⚡ " + t(hot ? "b_x2on" : "b_x2"); sfx("tap"); }; };
  return function draw(state, bar, big, fresh) {
    S = state; const me = S.players.find((p) => p.id === seat.id), cap = S.captain === seat.id, a = { a: esc(name(S.star)) };
    if (S.turn !== turn) { turn = S.turn; sent = false; hot = false; mine = ""; picked = null; end = 0; clearInterval(timer); }
    if (S.phase !== "write") clearInterval(timer); else if (!end) { end = Date.now() + S.left; timer = setInterval(() => { const i = $(".ph-clock i", app); if (i) i.style.transform = `scaleX(${Math.max(0, (end - Date.now()) / (S.ms || 30000))})`; if (end - Date.now() < 500) { clearInterval(timer); send(true); } }, 200); }
    const done = sent || S.done.includes(seat.id), key = JSON.stringify([S.phase, S.turn, S.lang, S.phase === "write" ? done : [cap, S.groups, S.undo, me.pts, picked]]);
    if (key === shown && (!fresh || $(".gr", app))) return; shown = key;
    if (S.phase === "podium") return big(me.place === 1 ? "👑" : t("place", { n: me.place }), t("wins", { n: me.pts }), cap ? `<button class="btn gold big">${t("play")}</button>` : "");
    if (S.phase === "show") return big("🎭", esc(S.prompt));
    if (S.phase === "intro") return big(t("b_" + S.kind, a), S.star === seat.id ? t("b_you") : S.kind === "duo" ? t("b_mate", { a: mates() }) : t("b_" + S.kind + "_d", a));
    if (S.phase === "write" && !done) {
      const tip = S.star === seat.id ? "b_you" : { target: "b_write_t", odd: "b_write_o", ban: "b_write_b", number: "b_write_n", this: "b_write_p", emoji: "b_write_p", who: "b_write_p", color: "b_write_p", few: "b_write_f", many: "b_write_m", act: "b_write_v", letter: "b_write_l", fill: "b_write_c", duo: "b_mate" }[S.kind] ?? "b_write"; if (S.ban) a.a = `<b class="no">${esc(S.ban)}</b>`; if (S.letter) a.a = `<b class="ltr">${esc(S.letter)}</b>`; if (S.kind === "duo") a.a = mates();
      const top = `${bar}<div class="ph-clock"><i></i></div><div class="gr"><p class="tip">${t(tip, a)}</p><h2>${esc(S.prompt)}</h2>`;
      if (S.kind === "many") {
        app.innerHTML = `${top}<p class="tip">1. ${t("b_you1")}</p><div class="picks p-yn"><button data-y="y">👍 ${t("b_yes1")}</button><button data-y="n">👎 ${t("b_no1")}</button></div><p class="tip">2. ${t("b_guess")}</p><div class="picks p-num">${Array.from({ length: S.players.length + 1 }, (_, i) => `<button data-g="${i}">${i}</button>`).join("")}</div><button class="btn gold go" disabled>${t("lock")}</button></div>`; x2();
        let y = "", g = ""; const mark = (q, b) => { $$(q, app).forEach((x) => x.classList.toggle("chosen1", x === b)); $(".go", app).disabled = !(y && g); sfx("tap"); };
        $$("[data-y]", app).forEach((b) => (b.onclick = () => { if (!sent) { y = b.dataset.y; mark("[data-y]", b); } })); $$("[data-g]", app).forEach((b) => (b.onclick = () => { if (!sent) { g = b.dataset.g; mark("[data-g]", b); } }));
        return void ($(".go", app).onclick = async (e) => { if (sent) return; const now = turn, go = e.currentTarget; sent = true; mine = g; go.disabled = true; sfx("lock"); navigator.vibrate?.(40); if (!(await act("write", "", { say: y + g, k: hot ? 1 : 0 })) && now === turn) { sent = false; go.disabled = false; } });
      }
      if (S.opts.length) {
        app.innerHTML = `${top}<div class="picks p-${S.kind}">${S.opts.filter((o) => S.kind !== "act" || o.v !== seat.id).map((o) => { const p = (S.kind === "who" || S.kind === "act") && S.players.find((x) => x.id === o.v); return `<button data-v="${esc(o.v)}" ${p ? `style="--c:${COLORS[p.col]}"` : ""}>${p ? `<span>${esc(p.av)}</span>` : ""}${esc(o.t)}</button>`; }).join("")}</div></div>`; x2();
        return $$("[data-v]", app).forEach((b) => (b.onclick = async () => { if (sent) return; const now = turn; sent = true; mine = b.textContent; b.classList.add("chosen1"); $$("[data-v]", app).forEach((x) => (x.disabled = true)); sfx("lock"); navigator.vibrate?.(40); if (!(await act("write", "", { say: b.dataset.v, k: hot ? 1 : 0 })) && now === turn) { sent = false; $$("[data-v]", app).forEach((x) => (x.disabled = false)); } }));
      }
      if (S.kind === "number") {
        app.innerHTML = `${top}<form><output class="num">50</output><input class="ans" type="range" min="0" max="100" value="50" aria-label="${t("ans")}"><div class="ends"><span>0</span><span>100</span></div><button class="btn gold go" disabled>${t("lock")}</button></form></div>`; x2();
        const f = $(".ans", app); f.oninput = () => { f.dataset.moved = 1; $(".num", app).textContent = f.value; $(".go", app).disabled = false; }; $("form", app).onsubmit = (e) => { e.preventDefault(); send(); }; return;
      }
      app.innerHTML = `${bar}<div class="ph-clock"><i></i></div><div class="gr"><p class="tip">${t(tip, a)}</p><h2>${esc(S.prompt)}</h2><form><input class="ans" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="${t("ans")}" placeholder="${t("ans")}"><p class="err" role="alert"></p><button class="btn gold go">${t("lock")}</button></form></div>`; x2();
      $("form", app).onsubmit = (e) => { e.preventDefault(); send(); }; return $(".ans", app).focus();
    }
    if (S.phase === "write") return big(mine ? `“${esc(mine)}”` : t("locked"), t("b_shh"));
    if (S.phase === "score") return big(`${me.hot ? "⚡" : ""}+${me.delta}`, t(me.delta ? "b_yes" : "b_no"));
    if (S.phase === "judge" && cap) {
      app.innerHTML = `${bar}<div class="gr"><h2>${t("b_same_q")}</h2><p>${t(picked === null ? "b_tap1" : "b_tap2")}</p><div class="joins">${S.groups.map((g) => `<button data-at="${g.at}" aria-pressed="${picked === g.at}"><b>${esc(g.text)}</b><span>${g.ids.map((id) => esc(S.players.find((p) => p.id === id)?.av ?? "")).join("")}</span></button>`).join("")}</div>${S.undo ? `<button class="btn" data-undo>${t("b_undo")}</button>` : ""}<button class="btn gold" data-next>${t("b_next")}</button></div>`;
      $$("[data-at]", app).forEach((b) => (b.onclick = () => { const i = +b.dataset.at; sfx("tap"); if (picked === null) picked = i; else { if (picked !== i) act("merge", `${picked}+${i}`, { k: Date.now() }); picked = null; } draw(S, bar, big, false); }));
      const tap = (q, kind) => { const b = $(q, app); if (b) b.onclick = () => { b.disabled = true; act(kind, "", { k: Date.now() }); }; }; tap("[data-undo]", "undo"); return tap("[data-next]", "next");
    }
    big(t("ph_look"), S.phase === "judge" ? t("b_argue") : "");
  };
}
