// The rules of ¿Quién es el Farsante?, exactly as in the first version of the game: no screen, no network.
import { shuffle } from "./rules.js"; import { fold } from "./carnage-rules.js";
export function deal(ids, night, rnd = Math.random) {
  const d = shuffle(ids, rnd), r = Object.fromEntries(ids.map((id) => [id, "P"])); r[d[0]] = "F";
  if (night && ids.length >= 5) { r[d[1]] = "D"; r[d[2]] = "B"; }
  return r;
}
// Even nights: the faker eliminates and the bodyguard protects. Odd nights: the detective checks somebody.
export const power = (role, round) => (round % 2 === 0 ? { F: "kill", B: "guard" }[role] : { D: "check" }[role]) ?? null;
export const targets = (id, role, round, alive) => (power(role, round) === "guard" ? alive : alive.filter((x) => x !== id));
export function resolveNight(roles, round, alive, picks) {
  const pick = (what) => { const id = alive.find((x) => power(roles[x], round) === what); return (id && picks[id]) || null; }, hit = pick("kill"), saved = !!hit && pick("guard") === hit;
  return { dead: hit && !saved ? hit : null, saved: saved ? hit : null, checked: pick("check") };
}
export function tally(votes) {
  const n = {}; Object.values(votes).forEach((v) => (n[v] = (n[v] ?? 0) + 1));
  const top = Math.max(0, ...Object.values(n)), best = Object.keys(n).filter((k) => n[k] === top); return best.length === 1 ? best[0] : null;
}
export const turnOrder = (alive, round) => { const k = (round - 1) % alive.length; return [...alive.slice(k), ...alive.slice(0, k)]; };
function givesAway(clue, pair) {
  const c = fold(clue);
  return pair.split("|").some((w) => c === fold(w) || w.split(/[\s-]+/).map(fold).some((x) => x.length >= 4 && (c.startsWith(x) || (c.length >= 4 && x.startsWith(c)))));
}
export function badClue(text, pair, used, faker) {
  const c = fold(text); if (!c || /\s/.test(text.trim())) return "k_e_one";
  if (used.some((u) => fold(u) === c)) return "k_e_used";
  // The faker never gets this warning: it would tell them the word.
  return !faker && givesAway(text, pair) ? "k_e_secret" : null;
}
function dist(a, b) { let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; } return r[b.length]; }
export function guessed(text, pair, words) {
  const g = fold(text), want = pair.split("|").map(fold); if (!g) return false; if (want.includes(g)) return true;
  if (words.some((w) => w.split("|").map(fold).includes(g))) return false;
  return want.some((w) => dist(g, w) <= (w.length >= 9 ? 2 : w.length >= 4 ? 1 : 0));
}
