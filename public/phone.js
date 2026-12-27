import { t, setLang, getLang } from "./i18n.js"; import { $, $$, api, saved, esc, stayAwake, COLORS } from "./util.js"; import { chest } from "./art.js"; import { sfx, unlock } from "./sound.js";
import { joinForm } from "./main.js"; import { dress } from "./games.js"; import { farsantePhone } from "./farsante-phone.js"; import { potatoPhone } from "./potato-phone.js"; import { carnagePhone } from "./carnage-phone.js"; import { brainPhone } from "./brain-phone.js"; import { lastPhone } from "./last-phone.js"; import { heistPhone } from "./heist-phone.js"; import { talePhone } from "./tale-phone.js";
export function runPhone(app, seat) {
  let S = null, sel = null, locked = null, whom = false, deadline = 0, shown = "", fails = 0, dead = false, lastV = -1, lastNew = Date.now(), notice = "";
  app.className = "phone"; app.innerHTML = `<div class="ph-wait"><h2>…</h2></div>`; stayAwake();
  addEventListener("pointerdown", unlock, { once: true });
  const leave = (msg) => { dead = true; saved.set("gpSeat", null); joinForm(seat.code, msg); };
  const act = async (kind, to = "", more) => {
    const body = { ...seat, act: { turn: S.turn, kind, to: String(to), ...more } };
    for (let i = 0; i < 4; i++) { try { await api("act", body); return true; } catch (e) { if (e.code === "not_you") { leave(t("gone")); return false; } await new Promise((r) => setTimeout(r, 400)); } }
    return false;
  };
  const lock = async () => {
    if (!sel || locked) return; const mine = (locked = { ...sel, turn: S.turn }); saved.set("gpPick", mine); sfx("lock"); navigator.vibrate?.(40); draw();
    if (!(await act(mine.kind, mine.to)) && !dead && locked === mine) { locked = null; notice = t("net"); draw(); }
  };
  const own = { potato: potatoPhone(app, seat, act), carnage: carnagePhone(app, seat, act), brain: brainPhone(app, seat, act), heist: heistPhone(app, seat, act), last: lastPhone(app, seat, act), tale: talePhone(app, seat, act), farsante: farsantePhone(app, seat, act) }; let hand = null;
  function draw() {
    if (dead || !S) return;
    if (S.lang !== getLang()) setLang(S.lang);
    const me = S.players.find((p) => p.id === seat.id), key = JSON.stringify([S.app, S.phase, S.turn, S.captain, me, sel, locked, whom, S.players.length, S.lang, notice]);
    const hot = own[S.app] && me && S.phase !== "lobby"; if (key === shown && !hot) return; const fresh = key !== shown; shown = key; dress(S.app); app.classList.toggle("spudly", S.app === "potato"); app.classList.toggle("grim", S.app === "carnage"); app.classList.toggle("minded", S.app === "brain"); app.classList.toggle("shady", S.app === "heist");
    if (!hot) app.classList.remove("hotnow", "lights-off");
    const col = me ? COLORS[me.col] : "#ffc52e"; app.style.setProperty("--me", col);
    const cap = S.captain === seat.id, bar = `<header class="ph-top"><b>${esc(me?.av ?? seat.av)} ${esc(seat.name)}</b>${me && S.app === "pirates" && S.phase !== "lobby" ? `<b class="purse">${me.gold} ${t("gold")}</b>` : `<b>${esc(seat.code)}</b>`}</header>`;
    const big = (h, p, extra = "") => (app.innerHTML = `${bar}<div class="ph-wait"><div class="ph-av">${esc(me?.av ?? seat.av)}</div><h2>${h}</h2><p>${p}</p>${notice ? `<p class="err" role="alert">${notice}</p>` : ""}${extra}</div>`);
    if (!me) return big(t("ph_wait", { a: esc(seat.name) }), t(S.phase !== "lobby" ? "ph_late" : S.players.length >= (S.max ?? 8) ? "ph_full" : "ph_wait2", { n: S.max ?? 8 }));
    if (S.phase === "lobby") {
      big(t("ph_wait", { a: esc(me.name) }), cap ? t("ph_cap") : t("ph_wait2"), cap ? `<button class="btn gold big" ${S.players.length < (S.min ?? 2) ? "disabled" : ""}>${S.players.length < (S.min ?? 2) ? t("need", { n: S.min ?? 2 }) : t("play")}</button>` : "");
    } else if (hot) own[S.app](S, bar, big, fresh, hand);
    else if (S.phase === "podium") {
      const place = 1 + S.players.filter((p) => p.gold > me.gold).length;
      big(place === 1 ? "👑" : t("place", { n: place }), `${me.gold} ${t("gold")}`, cap ? `<button class="btn gold big">${t("again")}</button>` : "");
    } else if (S.phase === "intro") big(t(S.twist), t(S.twist + "_d"));
    else if (S.phase === "standings") big(`${me.delta >= 0 ? "+" : "−"}${Math.abs(me.delta)}`, `${me.gold} ${t("gold")}`);
    else if (S.phase === "pick" && !locked) {
      const on = (k, v) => sel?.kind === k && String(sel.to) === String(v);
      app.innerHTML = `${bar}<div class="ph-clock"><i></i></div><div class="ph-pick"><h2>${t(whom ? "ph_whom" : "ph_choose")}</h2>${notice ? `<p class="err" role="alert">${notice}</p>` : ""}
      ${whom ? `<div class="foes">${S.players.filter((p) => p.id !== me.id).map((p) => `<button data-raid="${esc(p.id)}" aria-pressed="${on("raid", p.id)}" style="--c:${COLORS[p.col]}"><span>${esc(p.av)}</span><b>${esc(p.name)}</b><em>${p.gold}</em></button>`).join("")}</div><button class="link" data-back>← ${t("ph_choose")}</button>`
      : `<div class="ph-chests n${S.chests.length}">${S.chests.map((c, i) => `<button data-chest="${i}" aria-label="${t("chestn", { n: i + 1 })}: ${c.v ?? "?"}" aria-pressed="${on("chest", i)}">${chest()}<b>${c.v ?? "?"}</b><small>${i + 1}</small></button>`).join("")}</div>
      <div class="ph-acts"><button data-open ${me.raids ? "" : "disabled"} aria-pressed="false"><b>⚔️ ${t("ph_raid")}</b><small>${t("raid_d")} · ${me.raids ? t("left", { n: me.raids }) : t("none")}</small></button>
      <button data-guard ${me.guards ? "" : "disabled"} aria-pressed="${sel?.kind === "guard"}"><b>🛡️ ${t("ph_guard")}</b><small>${t("guard_d")} · ${me.guards ? t("left", { n: me.guards }) : t("none")}</small></button></div>`}
      </div><button class="btn gold big lockbtn" ${sel ? "" : "disabled"}>${t("lock")}</button>`;
      const pick = (kind, to = "") => () => { sel = { kind, to }; notice = ""; sfx("tap"); draw(); };
      $$("[data-chest]").forEach((b) => (b.onclick = pick("chest", b.dataset.chest))); $$("[data-raid]").forEach((b) => (b.onclick = pick("raid", b.dataset.raid)));
      if ($("[data-guard]")) $("[data-guard]").onclick = pick("guard");
      if ($("[data-open]")) $("[data-open]").onclick = () => { whom = true; sel = null; draw(); };
      if ($("[data-back]")) $("[data-back]").onclick = () => { whom = false; sel = null; draw(); };
      $(".lockbtn").onclick = lock; clock();
    } else if (S.phase === "pick") {
      const foe = S.players.find((p) => p.id === locked.to);
      big(t("locked"), t("locked_d"), `<p class="chosen">${locked.kind === "chest" ? `${t("chestn", { n: +locked.to + 1 })} · ${S.chests[locked.to]?.v ?? "?"}` : locked.kind === "raid" ? `⚔️ ${esc(foe?.name ?? "")}` : `🛡️ ${t("ph_guard")}`}</p>`);
    } else big(t("ph_look"), "");
    const go = $(".ph-wait .big"); if (go && fresh) go.onclick = async () => { go.disabled = true; if (!(await act("start"))) go.disabled = false; };
  }
  function clock() { const i = $(".ph-clock i"); if (i) i.style.transform = `scaleX(${Math.max(0, Math.min(1, (deadline - Date.now()) / (S.time || 1)))})`; }
  setInterval(() => { if (dead || S?.phase !== "pick") return; clock(); if (!locked && sel && deadline - Date.now() < 300) lock(); }, 150);
  (async function poll() {
    while (!dead) {
      try {
        const { state, mine } = await api(`/api/state?code=${seat.code}&gid=${seat.gid}`, null, { "x-seat": `${seat.slot}.${seat.token}` }); if (state?.secret && !mine && state.players.some((p) => p.id === seat.id)) { await new Promise((r) => setTimeout(r, 300)); continue; } hand = mine; fails = 0;
        if (state && !dead) {
          if (state.v !== lastV) { lastV = state.v; lastNew = Date.now(); }
          if (state.gone?.includes(seat.id)) return leave(t("gone"));
          if (state.turn !== S?.turn) { sel = locked = null; whom = false; if (state.phase === "intro" || state.phase === "pick") navigator.vibrate?.([60, 40, 60]); }
          if (state.phase === "pick" && (S?.phase !== "pick" || S.turn !== state.turn)) { deadline = Date.now() + state.left; if (!locked && state.locked.includes(seat.id)) { const k = saved.get("gpPick"); if (k?.turn === state.turn) locked = k; } }
          S = state; notice = Date.now() - lastNew > 40000 ? t("lost") : ""; draw();
        }
      } catch { if (++fails === 4) { notice = t("net"); shown = ""; draw(); } }
      await new Promise((r) => setTimeout(r, document.hidden ? 4000 : ["potato", "heist"].includes(S?.app) && S.phase === "play" || S?.app === "tale" && S.phase === "write" || S?.app === "last" && S.phase !== "podium" && S.phase !== "lobby" ? 400 : 900));
    }
  })();
}
