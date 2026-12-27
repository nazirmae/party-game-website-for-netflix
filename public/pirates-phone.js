// The Greedy Pirates controller: one little screen for every kind of stop.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { sfx } from "./sound.js"; import { chest } from "./art.js"; import { buccaneer } from "./pirates-art.js";
export function piratesPhone(app, seat, act) {
  let S, step = -1, sent = false, shown = "", sel, due = 0, cur = 0;
  const who = (id) => S.players.find((p) => p.id === id) ?? { name: "", av: "🐸", col: 0 }, face = (p) => `<i class="pp-face" style="--c:${COLORS[p.col]}">${buccaneer(p.av)}</i>`;
  setInterval(() => { const b = $(".pp-clock i", app); if (!b || !S) return; const left = due - Date.now(); b.style.transform = `scaleX(${Math.max(0, Math.min(1, left / S.time))})`; if (left < 350 && !sent && ready() && ["chests", "kraken", "coves", "open", "dig"].includes(S.phase)) send(); }, 150);
  // What would be sent right now; null while the choice is not finished. "raid" is the menu, not a choice.
  const ready = () => { const c = S?.ctx; if (!S || !S.who.includes(seat.id)) return null; if (S.phase === "chests") return sel.to && sel.to !== "raid" ? { to: sel.to } : null; if (S.phase === "kraken") return { to: String(sel.n) }; if (S.phase === "coves") return sel.hide != null && sel.aim != null ? { say: `${sel.hide},${sel.aim}` } : null; if (S.phase === "share") return left() === 0 ? { say: sel.s.join() } : null; if (S.phase === "open") return sel.o.length === c.k ? { say: sel.o.join() } : null; if (S.phase === "dig") return sel.at != null ? { to: String(sel.at) } : null; return sel.to ? { to: sel.to } : null; };
  const left = () => S.ctx.pot - sel.s.reduce((a, b) => a + b, 0);
  async function send() { const v = ready(); if (!v || sent) return; const n = step; sent = true; sfx("lock"); navigator.vibrate?.(35); draw(); if (!(await act("do", v.to ?? "", { n, say: v.say ?? "" })) && n === step) { sent = false; draw(); } }
  let bar = "", big = () => {}; const head = (h, p = "") => `<h2>${h}</h2>${p ? `<p>${p}</p>` : ""}`, lock = () => `<button class="btn gold big pp-go" ${ready() ? "" : "disabled"}>${t("p_lock")}</button>`;
  const SCREEN = {
    chests(me, c) {
      if (sel.whom) return head(t("p_whom")) + `<div class="foes">${S.players.filter((p) => p.id !== me.id).map((p) => `<button data-set="to:${esc(p.id)}" aria-pressed="${sel.to === p.id}" style="--c:${COLORS[p.col]}">${face(p)}<b>${esc(p.name)}</b><em>${p.gold}</em></button>`).join("")}</div><button class="link" data-back>← ${t("back")}</button>${lock()}`;
      return head(t("ph_choose")) + `<div class="ph-chests n${c.chests.length}">${c.chests.map((v, i) => `<button data-set="to:c${i}" aria-label="${t("p_chest", { n: i + 1 })}: ${v ?? "?"}" aria-pressed="${sel.to === "c" + i}">${chest()}<b>${v ?? "?"}</b><small>${i + 1}</small></button>`).join("")}</div><div class="ph-acts"><button data-raid ${me.raids ? "" : "disabled"}><b>⚔️ ${t("p_raidb")}</b><small>${t("p_raid_d")} · ${me.raids ? t("left", { n: me.raids }) : t("none")}</small></button><button data-set="to:guard" ${me.guards ? "" : "disabled"} aria-pressed="${sel.to === "guard"}"><b>🛡️ ${t("p_guardb")}</b><small>${t("p_guard_d")} · ${me.guards ? t("left", { n: me.guards }) : t("none")}</small></button></div>${lock()}`;
    },
    cave: (me, c) => `<div class="pp-bag"><b>${c.bag}</b>${c.gems ? `<span>💎 ${c.gems}</span>` : ""}</div><p class="pp-dang">${c.seen.join(" ")}</p><button class="pp-huge in" data-now="in">⛏️ ${t("p_in")}</button><button class="pp-huge out" data-now="out">🏃 ${t("p_out")}</button>`,
    kraken: (me, c) => head(t("p_feedp"), t("p_feed", { n: c.need })) + `<output class="pp-num">${sel.n}</output><div class="pp-steps"><button data-by="-10">−</button><input type="range" min="0" max="${c.purse}" step="10" value="${sel.n}" aria-label="${t("p_feedp")}"><button data-by="10">+</button></div><p class="pp-keep">${t("p_keep", { n: c.purse - sel.n })}</p>${lock()}`,
    coves: (me, c) => { const grid = (k, off) => `<div class="pp-nums">${Array.from({ length: c.n }, (_, i) => `<button data-set="${k}:${i}" aria-pressed="${sel[k] === i}" ${off(i) ? "disabled" : ""}>${i + 1}</button>`).join("")}</div>`; return `<h3>🙈 ${t("p_hide")}</h3>${grid("hide", (i) => c.used[seat.id] === i)}<h3>💣 ${t("p_aim")}</h3>${grid("aim", (i) => sel.hide === i)}${lock()}`; },
    share: (me, c) => { const each = S.players.length > 6 ? "slim" : ""; return head(t("p_sharep"), t("p_shareh", { n: left() })) + `<div class="pp-split ${each}">${c.crew.map((id, i) => `<div style="--c:${COLORS[who(id).col]}">${face(who(id))}<b>${esc(who(id).name)}</b><button data-give="${i}:-10" ${sel.s[i] ? "" : "disabled"} aria-label="−10 ${esc(who(id).name)}">−</button><output>${sel.s[i]}</output><button data-give="${i}:10" ${left() ? "" : "disabled"} aria-label="+10 ${esc(who(id).name)}">+</button></div>`).join("")}</div><button class="btn" data-even>${t("p_even")}</button>${lock()}`; },
    vote: (me, c) => `<div class="pp-bag"><b>${c.share[seat.id]}</b></div>` + head(t("p_votep", { a: esc(who(c.cap).name), n: c.share[seat.id] })) + `<button class="pp-huge in" data-now="yes">👍 ${t("p_yes")}</button><button class="pp-huge out" data-now="no">🦈 ${t("p_no")}</button>`,
    cargo: () => head(t("p_cargo")) + `<button class="pp-huge in" data-now="fruit">🍌 ${t("p_fruit")}<small>${t("p_fruit_d")}</small></button><button class="pp-huge hot" data-now="gold">🪙 ${t("p_hot")}<small>${t("p_hot_d")}</small></button>`,
    open: (me, c) => head(t("p_open"), t(c.k > 1 ? "p_open_d" : "p_open_d1", { n: c.k })) + `<div class="pp-crew">${c.crew.map((id, i) => `<button data-open="${i}" aria-pressed="${sel.o.includes(i)}" style="--c:${COLORS[who(id).col]}">${face(who(id))}<b>${esc(who(id).name)}</b></button>`).join("")}</div>${lock()}`,
    dig: (me, c) => head(t("p_digp")) + `<div class="pp-beach" style="--w:${c.w}">${Array.from({ length: 28 }, (_, i) => { const h = c.holes.find((x) => x.at === i); return h ? `<span class="${h.v ? "won" : ""}">${h.v ? "🧰" : h.near}</span>` : `<button data-set="at:${i}" aria-label="${i + 1}" aria-pressed="${sel.at === i}">${sel.at === i ? "✕" : ""}</button>`; }).join("")}</div>${c.holes.length ? `<p class="pp-keep">${t("p_away")}</p>` : ""}${lock()}`,
  };
  function waiting() {
    const c = S.ctx, id = seat.id; if (S.phase === "share") return big("⚖️", t("p_waitcap", { a: esc(who(c.cap).name) })); if (S.phase === "cargo" && c.boss === id) return big("👮", t("p_wait_o"));
    if (S.phase === "open") return big("🤥", t("p_lie")); if (S.phase === "cave" && !c.inside?.includes(id)) return big("🏖️", t("p_safe")); return big("🤫", t("p_sent"));
  }
  function draw() {
    const me = who(seat.id), mine = S.who.includes(seat.id) && !S.done.includes(seat.id) && !sent, key = JSON.stringify([step, S.phase, mine, S.lang, S.captain, me.gold, S.phase === "podium" && me.place]); if (key === shown && cur === app.firstChild) return; shown = key;
    if (S.phase === "podium") big(me.place === 1 ? "👑" : t("place", { n: me.place }), t("p_end", { n: me.gold }), S.captain === seat.id ? `<button class="btn gold big">${t("again")}</button>` : "");
    else if (S.phase === "intro") big(t("pn_" + S.stop), t("pd_" + S.stop)); else if (!SCREEN[S.phase]) big(t("p_end", { n: me.gold }), t("p_watch")); else if (!mine) waiting();
    else {
      app.innerHTML = `${bar}<div class="pp-clock"><i></i></div><div class="pp pp-${S.phase}">${SCREEN[S.phase](me, S.ctx)}</div>`;
      $$("[data-set]", app).forEach((b) => (b.onclick = () => { const [k, v] = b.dataset.set.split(":"); sel[k] = k === "to" ? v : +v; if (k === "hide" && sel.aim === sel.hide) sel.aim = null; sfx("tap"); paint(); }));
      $$("[data-now]", app).forEach((b) => (b.onclick = () => { sel.to = b.dataset.now; send(); })); $$("[data-by]", app).forEach((b) => (b.onclick = () => { sel.n = Math.max(0, Math.min(S.ctx.purse, sel.n + +b.dataset.by)); sfx("tap"); paint(); }));
      $$("[data-give]", app).forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.give.split(":").map(Number); if (sel.s[i] + d >= 0 && (d < 0 || left() >= d)) sel.s[i] += d; sfx("tap"); paint(); })); $$("[data-open]", app).forEach((b) => (b.onclick = () => { const i = +b.dataset.open; sel.o = sel.o.includes(i) ? sel.o.filter((x) => x !== i) : [...sel.o, i].slice(-S.ctx.k); sfx("tap"); paint(); }));
      const on = (q, f) => { const e = $(q, app); if (e) e.onclick = f; }; on("[data-raid]", () => { sel = { whom: true }; paint(); }); on("[data-back]", () => { sel = {}; paint(); }); on("[data-even]", () => { sel.s = even(); paint(); }); on(".pp-go", send);
      const r = $("input[type=range]", app); if (r) { r.oninput = () => { sel.n = +r.value; $(".pp-num", app).textContent = sel.n; $(".pp-keep", app).textContent = t("p_keep", { n: S.ctx.purse - sel.n }); }; r.onchange = paint; }
    }
    cur = app.firstChild;
  }
  const paint = () => { shown = ""; draw(); };
  const even = () => { const n = S.ctx.crew.length, each = Math.floor(S.ctx.pot / n / 10) * 10; return S.ctx.crew.map((_, i) => each + (i ? 0 : S.ctx.pot - each * n)); };
  return function (state, b, bg, fresh) {
    S = state; big = bg; const me = who(seat.id); bar = b; if (fresh) shown = "";
    if (S.step !== step) { step = S.step; sent = false; due = Date.now() + S.left; sel = { n: 30, o: [], s: S.phase === "share" ? even() : [] }; if (S.who.includes(seat.id)) navigator.vibrate?.([60, 40, 60]); }
    draw();
  };
}
