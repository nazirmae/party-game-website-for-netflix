// Pure rules for Carnage: no screen, no network.
import { shuffle } from "./rules.js";
export const fold = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^\s*(el|la|los|las|un|una|the|a|an)\s+/, "").replace(/[^a-z0-9]/g, "");
export function deal(ids, rnd = Math.random) {
  const d = shuffle(ids, rnd), r = Object.fromEntries(ids.map((id) => [id, "town"]));
  r[d[0]] = "imp"; r[d[1]] = "wit"; if (ids.length >= 5) r[d[2]] = "guard"; return r;
}
// The witness starts with a short list of suspects. One of them is the impostor.
export function hint(roles, rnd = Math.random) {
  const ids = Object.keys(roles), imp = ids.find((id) => roles[id] === "imp"), rest = shuffle(ids.filter((id) => !["imp", "wit"].includes(roles[id])), rnd);
  return shuffle([imp, ...rest.slice(0, ids.length >= 6 ? 2 : 1)], rnd);
}
// Round 1 has no night. From round 2 on, the impostor kills and the bodyguard protects every night.
export const power = (role, night) => (night < 2 ? null : role === "imp" ? "kill" : role === "guard" ? "guard" : null);
export const nightTargets = (id, role, night, alive, lastGuard) => (power(role, night) === "guard" ? alive.filter((x) => x !== lastGuard) : alive.filter((x) => x !== id));
export function resolveNight(roles, night, alive, picks) {
  const by = (role) => alive.find((id) => roles[id] === role), pick = (role) => (power(role, night) && picks[by(role)]) || null;
  const target = pick("imp"), guarded = pick("guard"), saved = !!target && target === guarded, dead = target && !saved ? target : null;
  return { dead, saved: saved ? target : null, guarded };
}
// Most votes goes; a tie, or "skip" on top, means nobody does.
export function tally(votes) {
  const n = {}; Object.values(votes).forEach((v) => (n[v] = (n[v] ?? 0) + 1));
  const top = Math.max(0, ...Object.values(n)), best = Object.keys(n).filter((k) => n[k] === top);
  return best.length === 1 && best[0] !== "skip" ? best[0] : null;
}
export function badClue(text, pair, used, impostor) {
  const c = fold(text); if (!c || /\s/.test(text.trim())) return "e_one";
  if (used.some((u) => fold(u) === c)) return "e_used";
  // The impostor is never told "that's the word": the warning itself would give it away.
  if (!impostor && pair.split("|").some((w) => { const x = fold(w); return c === x || (x.length > 3 && c.includes(x)) || (c.length > 3 && x.includes(c)); })) return "e_secret";
  return null;
}
const dist = (a, b) => { let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; } return r[b.length]; };
export function guessed(text, pair, words) {
  const g = fold(text), want = pair.split("|").map(fold); if (!g) return false; if (want.includes(g)) return true;
  if (words.some((w) => w !== pair && w.split("|").map(fold).includes(g))) return false;
  return want.some((w) => w.length >= 5 && dist(g, w) <= (w.length > 8 ? 2 : 1));
}
