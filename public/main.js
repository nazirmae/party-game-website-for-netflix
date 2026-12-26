import { t, getLang, setLang } from "./i18n.js"; import { $, $$, api, saved, esc, AVATARS } from "./util.js";
import { ship, scene, frontWave } from "./art.js"; import { runHost } from "./host.js"; import { runPhone } from "./phone.js"; import * as snd from "./sound.js";
const app = $("#app"), room = (new URLSearchParams(location.search).get("room") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);

export function home() {
  const old = saved.get("gpHost"), alive = old && Date.now() - old.at < 6 * 3600e3;
  app.className = "home";
  app.innerHTML = `${scene()}<div class="hero-ship">${ship("#ff5a4d", "💀")}</div>${frontWave()}
  <button class="lang" data-lang>${t("lang")}</button>
  <div class="hero"><h1><span>Greedy</span><span>Pirates</span></h1><p>${t("tag")}</p>
  <div class="hero-btns"><button class="btn gold" data-host>${t("host")}</button><button class="btn" data-join>${t("join")}</button></div>
  ${alive ? `<button class="btn" data-resume>${t("resume", { a: esc(old.code) })}</button>` : ""}<p class="err" role="alert"></p></div>`;
  $("[data-lang]").onclick = () => { setLang(getLang() === "en" ? "es" : "en"); home(); };
  $("[data-join]").onclick = () => joinForm();
  $("[data-resume]")?.addEventListener("click", () => { snd.unlock(); runHost(app, old); });
  $("[data-host]").onclick = async (e) => {
    snd.unlock(); e.target.disabled = true;
    try { runHost(app, { ...(await api("create", {})), at: Date.now() }); } catch { $(".err").textContent = t("net"); e.target.disabled = false; }
  };
}
export function joinForm(code = room, msg = "") {
  const me = saved.get("gpMe") || {}; let av = me.av || AVATARS[Math.floor(Math.random() * AVATARS.length)];
  app.className = "phone";
  app.innerHTML = `<form class="join"><button type="button" class="link" data-back>← ${t("back")}</button><h1 class="small">Greedy Pirates</h1>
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
const seat = saved.get("gpSeat");
if (seat && Date.now() - seat.at < 6 * 3600e3 && (room === seat.code || (!room && !saved.get("gpHost")))) runPhone(app, seat);
else if (room) joinForm(); else home();
