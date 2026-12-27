export const COLORS = ["#ff5a4d", "#ffc52e", "#35c78a", "#4aa8ff", "#c58bff", "#ff8fc4", "#ff9636", "#d9f05a", "#7fe3e6", "#d2a679"];
export const AVATARS = ["🦜", "🐙", "🦀", "🐵", "💀", "🦈", "🐢", "🐳", "🦑", "🐸", "🦊", "🐼"];
// Two people with the same animal would be impossible to tell apart: the second one gets a free one.
export const freeAv = (av, players) => (players.some((p) => p.av === av) ? AVATARS.find((a) => !players.some((p) => p.av === a)) ?? av : av);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const $ = (q, el = document) => el.querySelector(q);
export const $$ = (q, el = document) => [...el.querySelectorAll(q)];
export async function api(op, body, headers) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(body ? `/api/${op}` : op, body ? { method: "POST", body: JSON.stringify(body), signal: ctl.signal } : { signal: ctl.signal, headers });
    const j = await r.json();
    if (!r.ok) throw Object.assign(new Error(j.error), { code: j.error });
    return j;
  } finally { clearTimeout(timer); }
}
export const saved = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
export async function stayAwake() {
  const ask = () => navigator.wakeLock?.request("screen").catch(() => {});
  ask(); document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && ask());
}
