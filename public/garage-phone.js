// The bidder's phone: a secret tip, your money and big buttons.
import { t, getLang } from "./i18n.js"; import { $, $$, esc } from "./util.js"; import { sfx } from "./sound.js"; import { inLang } from "./rules.js"; import { raises, OPEN, GUESS } from "./garage-rules.js"; import { thing, LABELS, CATS, ICON } from "./garage-stuff.js"; import { cash } from "./garage.js";
export function garagePhone(app, seat, act) {
  let S, H, bar = "", big = () => {}, step = -1, due = 0, sent = null, tried = 0, amt = 0, shown = "";
  setInterval(() => { const b = $(".gq-clock i", app); if (b && S) b.style.transform = `scaleX(${Math.max(0, Math.min(1, (due - Date.now()) / (S.secs * 1000)))})`; }, 200);
  const L = (s) => inLang(s, getLang());
  function send(say, k = 0) { if (sent) return; sent = { say, k }; const n = step; sfx("lock"); navigator.vibrate?.(30); draw(true); act("do", "", { n, say, k }).then((ok) => { if (!ok && n === step) { sent = null; draw(true); } }); }
  // The button stays pressed until the big screen answers, one way or the other.
  function bid(k) { if (tried > S.price) return; tried = k; const n = step; sfx("coin"); navigator.vibrate?.(35); draw(true); act("bid", "", { n, k }); setTimeout(() => { if (n === step && tried === k) { tried = 0; draw(true); } }, 2600); }
  const tips = () => { const l = H?.tips ?? []; return l.length ? `<h3>🤫 ${t(l.length > 1 ? "g_tips" : "g_tip")}</h3>${l.map((x) => (x.id ? `<div class="gq-tip ${x.v >= 100 ? "yes" : "no"}"><i>${thing(x.id).e}</i><div><b>${L(thing(x.id).n)}</b><p>${L(thing(x.id).o[x.k].t)}</p><em>${t("g_val", { n: cash(x.v) })}</em></div></div>` : `<div class="gq-tip ${x.good ? "yes" : "no"}"><i>📦</i><div><b>${t("g_box", { x: L(LABELS[x.box]) })}</b><p>${t(x.good ? "g_nice" : "g_nasty")}</p></div></div>`)).join("")}<p class="gq-sm">${t("g_nobody")}</p>` : ""; };
  function draw(force) {
    const me = S.players.find((p) => p.id === seat.id), key = JSON.stringify([step, S.phase, S.captain, S.lang, S.price, S.lead, S.inc, S.out[seat.id], S.done.includes(seat.id), H, me.pts, S.got[seat.id]]); if (!force && key === shown) return; shown = key;
    if (S.phase === "podium") return big(me.place === 1 ? "💰 👑" : t("g_place", { n: me.place }), cash(me.pts), S.captain === seat.id ? `<button class="btn gold big">${t("play")}</button>` : "");
    const on = S.who.includes(seat.id), did = sent || S.done.includes(seat.id), who = (id) => esc(S.players.find((p) => p.id === id)?.name ?? ""), tick = `<div class="gq-clock"><i></i></div>`, mine = S.got[seat.id] ?? {}, have = CATS.filter((c) => mine[c]); let html;
    if (S.phase === "bid" && on) {
      const lead = S.lead === seat.id, out = S.out[seat.id], opts = raises(S.price, S.inc, me.pts), wait = tried > S.price;
      html = `${tick}<div class="gq-now ${lead ? "me" : ""}"><small>${lead ? t("g_yours") : S.lead ? who(S.lead) : t("g_no")}</small><b>${cash(S.price || OPEN)}</b></div>${lead ? "" : out ? `<p class="gq-mid">${t("g_isout")}</p><button class="btn big" data-out="0">${t("g_back")}</button>` : opts.length ? `<div class="gq-bids">${opts.map((x) => `<button data-bid="${x}" ${wait ? "disabled" : ""} class="${tried === x ? "hit" : ""}">${cash(x)}</button>`).join("")}</div><button class="gq-link" data-out="1">${t("g_out")}</button>` : `<p class="gq-mid">${t("g_poor")}</p>`}${tips()}`;
    } else if (S.phase === "seal" && on) {
      if (did) html = `<p class="gq-mid big3">✔ ${sent ? t("g_sent", { n: cash(sent.k) }) : t("g_tv")}</p>${tips()}`;
      else { amt = Math.min(amt, me.pts); html = `${tick}<h2>${t("g_amt")}</h2><div class="gq-now me"><b>${cash(amt)}</b></div><div class="gq-steps">${[-500, -100, -25, 25, 100, 500].map((x) => `<button data-add="${x}">${x > 0 ? "+" : "−"}${Math.abs(x)}</button>`).join("")}</div><button class="btn gold big" data-lock ${amt < OPEN ? "disabled" : ""}>${t("g_send")}</button><button class="gq-link" data-none>${t("g_zero")}</button>${tips()}`; }
    } else if (S.phase === "guess" && on) html = did ? `<p class="gq-mid big3">${sent ? t("g_betd", { x: t(sent.say === "w" ? "g_win" : "g_lose") }) : t("g_tv")}</p>` : `${tick}<h2>${t("g_bet", { a: who(S.buyer) })}</h2><button class="gq-g w" data-do="w">📈 ${t("g_win")}</button><button class="gq-g l" data-do="l">📉 ${t("g_lose")}</button><p class="gq-sm">${t("g_bet_d", { n: cash(GUESS) })}</p>`;
    else if (S.phase === "look") html = `${tick}<p class="gq-mid">👀 ${t("g_tv")}</p>${tips()}`;
    else html = `<p class="gq-mid big3">${S.buyer === seat.id ? "🔑 " + t("g_opens") : t("g_tv")}</p>${have.length ? `<h3>${t("g_mine")}</h3><div class="gq-got">${have.map((c) => `<span>${ICON[c]} ${t("g_" + c)} <b>${mine[c]}</b></span>`).join("")}</div>` : ""}`;
    const y = scrollY; app.innerHTML = `${bar}<div class="gq"><div class="gq-cash">💵 ${t("g_money", { n: `<b>${cash(me.pts)}</b>` })}</div>${html}</div>`; scrollTo(0, y);
    $$("[data-bid]", app).forEach((b) => (b.onclick = () => bid(+b.dataset.bid))); $$("[data-out]", app).forEach((b) => (b.onclick = () => { sfx("tap"); act("out", "", { n: step, say: b.dataset.out }); b.disabled = true; })); $$("[data-do]", app).forEach((b) => (b.onclick = () => send(b.dataset.do)));
    $$("[data-add]", app).forEach((b) => (b.onclick = () => { amt = Math.max(0, Math.min(me.pts, amt + +b.dataset.add)); sfx("tap"); draw(true); })); if ($("[data-lock]", app)) $("[data-lock]", app).onclick = () => send("", amt); if ($("[data-none]", app)) $("[data-none]", app).onclick = () => send("", 0);
  }
  return (s, b, g, fresh, hand) => { S = s; H = hand; bar = b; big = g; due = Date.now() + s.left; if (s.step !== step) { step = s.step; sent = null; tried = 0; amt = 200; if (s.who.includes(seat.id)) navigator.vibrate?.([70, 40, 70]); } if (tried && s.price >= tried) tried = 0; draw(fresh); };
}
