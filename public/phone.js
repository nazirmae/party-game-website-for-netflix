import { t, setLang, getLang } from "./i18n.js"; import { $, $$, api, saved, esc, stayAwake, COLORS } from "./util.js"; import { unlock } from "./sound.js";
import { joinForm } from "./main.js"; import { dress } from "./games.js"; import { farsantePhone } from "./farsante-phone.js"; import { huntPhone } from "./hunt-phone.js"; import { apagonPhone } from "./apagon-phone.js"; import { garagePhone } from "./garage-phone.js"; import { saidPhone } from "./said-phone.js"; import { courtPhone } from "./court-phone.js"; import { brainPhone } from "./brain-phone.js"; import { lastPhone } from "./last-phone.js"; import { heistPhone } from "./heist-phone.js"; import { talePhone } from "./tale-phone.js"; import { debtPhone } from "./debt-phone.js"; import { piratesPhone } from "./pirates-phone.js";
export function runPhone(app, seat) {
  let S = null, shown = "", fails = 0, dead = false, lastV = -1, lastNew = Date.now(), notice = "";
  app.className = "phone"; app.innerHTML = `<div class="ph-wait"><h2>…</h2></div>`; stayAwake();
  addEventListener("pointerdown", unlock, { once: true });
  const leave = (msg) => { dead = true; saved.set("gpSeat", null); joinForm(seat.code, msg); };
  const act = async (kind, to = "", more) => {
    const body = { ...seat, act: { turn: S.turn, kind, to: String(to), ...more } };
    for (let i = 0; i < 4; i++) { try { await api("act", body); return true; } catch (e) { if (e.code === "not_you") { leave(t("gone")); return false; } await new Promise((r) => setTimeout(r, 400)); } }
    return false;
  };
  const own = { pirates: piratesPhone(app, seat, act), court: courtPhone(app, seat, act), said: saidPhone(app, seat, act), garage: garagePhone(app, seat, act), apagon: apagonPhone(app, seat, act), carnage: huntPhone(app, seat, act), brain: brainPhone(app, seat, act), heist: heistPhone(app, seat, act), last: lastPhone(app, seat, act), tale: talePhone(app, seat, act), debt: debtPhone(app, seat, act), farsante: farsantePhone(app, seat, act) }; let hand = null;
  function draw() {
    if (dead || !S) return;
    if (S.lang !== getLang()) setLang(S.lang);
    const me = S.players.find((p) => p.id === seat.id), key = JSON.stringify([S.app, S.phase, S.turn, S.captain, me, S.players.length, S.lang, notice]);
    const hot = own[S.app] && me && S.phase !== "lobby"; if (key === shown && !hot) return; const fresh = key !== shown; shown = key; dress(S.app); app.classList.toggle("grim", S.app === "carnage"); app.classList.toggle("juror", S.app === "court"); app.classList.toggle("minded", S.app === "brain"); app.classList.toggle("shady", S.app === "heist");
    if (!hot) app.classList.remove("hotnow", "lights-off");
    const col = me ? COLORS[me.col] : "#ffc52e"; app.style.setProperty("--me", col);
    const cap = S.captain === seat.id, bar = `<header class="ph-top"><b>${esc(me?.av ?? seat.av)} ${esc(seat.name)}</b><b>${esc(seat.code)}</b></header>`;
    const big = (h, p, extra = "") => (app.innerHTML = `${bar}<div class="ph-wait"><div class="ph-av">${esc(me?.av ?? seat.av)}</div><h2>${h}</h2><p>${p}</p>${notice ? `<p class="err" role="alert">${notice}</p>` : ""}${extra}</div>`);
    if (!me) return big(t("ph_wait", { a: esc(seat.name) }), t(S.phase !== "lobby" ? "ph_late" : S.players.length >= (S.max ?? 8) ? "ph_full" : "ph_wait2", { n: S.max ?? 8 }));
    if (S.phase === "lobby") {
      big(t("ph_wait", { a: esc(me.name) }), cap ? t("ph_cap") : t("ph_wait2"), cap ? `<button class="btn gold big" ${S.players.length < (S.min ?? 2) ? "disabled" : ""}>${S.players.length < (S.min ?? 2) ? t("need", { n: S.min ?? 2 }) : t("play")}</button>` : "");
    } else if (hot) own[S.app](S, bar, big, fresh, hand);
    else big(t("ph_look"), "");
    const go = $(".ph-wait .big"); if (go && fresh) go.onclick = async () => { go.disabled = true; if (!(await act("start"))) go.disabled = false; };
  }
  (async function poll() {
    while (!dead) {
      try {
        const { state, mine } = await api(`/api/state?code=${seat.code}&gid=${seat.gid}`, null, { "x-seat": `${seat.slot}.${seat.token}` }); if (state?.secret && !mine && state.players.some((p) => p.id === seat.id)) { await new Promise((r) => setTimeout(r, 300)); continue; } hand = mine; fails = 0;
        if (state && !dead) {
          if (state.v !== lastV) { lastV = state.v; lastNew = Date.now(); }
          if (state.gone?.includes(seat.id)) return leave(t("gone"));
          if (state.turn !== S?.turn) { if (state.phase === "intro" || state.phase === "pick") navigator.vibrate?.([60, 40, 60]); }
          S = state; notice = Date.now() - lastNew > 40000 ? t("lost") : ""; draw();
        }
      } catch { if (++fails === 4) { notice = t("net"); shown = ""; draw(); } }
      await new Promise((r) => setTimeout(r, document.hidden ? 4000 : S?.app === "heist" && S.phase === "play" || S?.app === "pirates" && S.phase === "cave" || S?.app === "apagon" && !["lobby", "podium"].includes(S.phase) || S?.app === "garage" && ["bid", "seal", "guess"].includes(S.phase) || S?.app === "said" && !["lobby", "podium"].includes(S.phase) || S?.app === "tale" && ["write", "quick"].includes(S.phase) || S?.app === "last" && S.phase !== "podium" && S.phase !== "lobby" ? 400 : 900));
    }
  })();
}
