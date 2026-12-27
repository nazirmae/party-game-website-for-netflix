import { t, getLang, setLang } from "./i18n.js"; import { $, $$, api, saved, esc, AVATARS } from "./util.js";
import { SOLO } from "./site.js"; import { runBrain } from "./brain.js"; import { runHeist } from "./heist.js"; import { ship, spud, manor, minds } from "./art.js"; import { runLast } from "./last.js"; import { arena } from "./last-art.js"; import { trio } from "./heist-art.js"; import { runHost } from "./host.js"; import { runPotato } from "./potato.js"; import { runCarnage } from "./carnage.js"; import { runPhone } from "./phone.js"; import * as snd from "./sound.js";
const app = $("#app"), room = (new URLSearchParams(location.search).get("room") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);

const GAMES = { pirates: runHost, potato: runPotato, carnage: runCarnage, brain: runBrain, heist: runHeist, last: runLast };
const LOOK = { brain: ["minds", minds, "pinky"], heist: ["rac", trio, "sneaky"], last: ["arena", arena, "tidal"] }[SOLO];
export const launch = (name, r) => GAMES[name](app, r);
export function home() {
  const old = saved.get("gpHost"), alive = old && Date.now() - old.at < 6 * 3600e3;
  document.title = t("brand"); app.className = "hub";
  if (SOLO) { app.className = "solo"; app.innerHTML = `<button class="lang" data-lang>${t("lang")}</button><div class="${LOOK[0]}">${LOOK[1]()}</div><h1>${t(SOLO)}</h1><p class="sub">${t(SOLO + "_d")}</p><div class="go2"><button class="btn gold" data-game="${SOLO}">${t("play")}</button><button class="btn" data-join>${t("join")}</button>${alive ? `<button class="btn" data-resume>${t("resume", { a: esc(old.code) })}</button>` : ""}</div><p class="err" role="alert"></p>`; }
  else app.innerHTML = `<header><h1>${t("brand")}</h1><p>${t("brand_d")}</p><button class="lang" data-lang>${t("lang")}</button></header>
  <div class="cards"><button class="card sea" data-game="pirates"><div class="art">${ship("#ff5a4d", "💀")}</div><h2>${t("pirates")}</h2><p>${t("pirates_d")}</p><b class="btn gold">${t("play")}</b></button>
  <button class="card fire" data-game="potato"><div class="art">${spud()}</div><h2>${t("potato")}</h2><p>${t("potato_d")}</p><b class="btn gold">${t("play")}</b></button>
  <button class="card night" data-game="carnage"><div class="art">${manor()}</div><h2>${t("carnage")}</h2><p>${t("carnage_d")}</p><b class="btn gold">${t("play")}</b></button></div>
  <footer><button class="btn" data-join>${t("join")}</button>${alive ? `<button class="btn" data-resume>${t("resume", { a: esc(old.code) })}</button>` : ""}<p class="err" role="alert"></p></footer>`;
  $("[data-lang]").onclick = () => { setLang(getLang() === "en" ? "es" : "en"); home(); };
  $("[data-join]").onclick = () => joinForm();
  $("[data-resume]")?.addEventListener("click", () => { snd.unlock(); launch(old.app ?? SOLO ?? "pirates", old); });
  $$("[data-game]").forEach((b) => (b.onclick = async () => {
    snd.unlock(); $$("[data-game]").forEach((x) => (x.disabled = true));
    try { const r = await api("create", {}); launch(b.dataset.game, { ...r, at: Date.now() }); } catch { $(".err").textContent = t("net"); $$("[data-game]").forEach((x) => (x.disabled = false)); }
  }));
}
export function joinForm(code = room, msg = "") {
  const me = saved.get("gpMe") || {}; let av = me.av || AVATARS[Math.floor(Math.random() * AVATARS.length)];
  document.title = t("brand"); app.className = "phone";
  app.innerHTML = `<form class="join"><button type="button" class="link" data-back>← ${t("back")}</button><h1 class="small">${t("brand")}</h1>
  <label>${t("code")}<input name="code" class="codein" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(code)}" required></label>
  <label>${t("name")}<input name="name" maxlength="12" autocomplete="off" value="${esc(me.name || "")}" required></label>
  <div class="avs">${AVATARS.map((a) => `<button type="button" data-av="${a}" aria-pressed="${a === av}">${a}</button>`).join("")}</div>
  <p class="err" role="alert">${esc(msg)}</p><button class="btn gold big">${t("go")}</button></form>`;
  const f = $("form"); if (code) f.name.focus();
  f.elements.code.oninput = (e) => (e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ""));
  $("[data-back]").onclick = home;
  $$("[data-av]").forEach((b) => (b.onclick = () => { av = b.dataset.av; $$("[data-av]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
  f.onsubmit = async (e) => {
    e.preventDefault(); snd.unlock(); const btn = $(".big"), name = f.elements.name.value.trim(); btn.disabled = true;
    try {
      const s = { ...(await api("join", { code: f.elements.code.value, name, av })), name, av, at: Date.now() };
      saved.set("gpMe", { name, av }); saved.set("gpSeat", s); runPhone(app, s);
    } catch (err) { $(".err").textContent = t(["no_room", "full", "no_name"].includes(err.code) ? err.code : "net"); btn.disabled = false; }
  };
}
if (SOLO) document.documentElement.classList.add(LOOK[2]);
const seat = saved.get("gpSeat");
if (seat && Date.now() - seat.at < 6 * 3600e3 && (room === seat.code || (!room && !saved.get("gpHost")))) runPhone(app, seat);
else if (room) joinForm(); else home();
