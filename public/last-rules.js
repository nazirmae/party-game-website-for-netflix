// Pure rules for Last One Standing: no screen, no network.
import { shuffle } from "./rules.js";
export const KINDS = ["tap", "stop", "green", "find", "order", "color", "flip", "balloon", "simon", "count"];
export const LIMIT = { tap: 6000, stop: 16000, green: 14000, find: 25000, order: 25000, color: 25000, flip: 25000, balloon: 12000, simon: 25000, count: 14000 };
export const LOOK = 4500, WRONG = 1000, INKS = ["#ff4b3e", "#2f8bff", "#23c06a", "#ffc52e"];
const TWINS = ["😀😎", "🐱🦁", "🍎🍅", "🐶🐻", "🌞🌝", "🍋🍌", "🐸🐢", "⚽🏀", "🙈🙉", "🍩🍪", "🐟🐠", "🌮🍕"].map((x) => [...x]), SEA = ["🐟", "🦀", "🐙", "🐢", "🐳", "🦑"];
const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (l, rnd) => l[Math.floor(rnd() * l.length)];
// A run of picks where the same answer never comes twice in a row.
const run = (n, size, rnd) => { const out = []; while (out.length < n) { const x = int(rnd, 0, size - 1); if (x !== out.at(-1)) out.push(x); } return out; };
// Everything one challenge needs. Everybody gets exactly the same one. hard goes 0, 1, 2 as the game goes on.
export function make(kind, hard = 0, rnd = Math.random) {
  if (kind === "stop") return { target: int(rnd, 4, 6 + hard) * 1000 };
  if (kind === "green") return { waits: Array.from({ length: 1 + int(rnd, 0, 1 + Math.min(1, hard)) }, () => int(rnd, 1100, 2600)) };
  if (kind === "find") { const tw = shuffle(TWINS, rnd); return { boards: [4, 5, 5 + Math.min(1, hard)].map((n, i) => { const [a, b] = shuffle(tw[i], rnd); return { n, a, b, at: int(rnd, 0, n * n - 1) }; }) }; }
  if (kind === "order") return { cells: shuffle(Array.from({ length: hard ? 12 : 9 }, (_, i) => i + 1), rnd) };
  if (kind === "color") return { qs: run(6 + hard, 4, rnd).map((w) => [w, (w + int(rnd, 1, 3)) % 4]) };
  if (kind === "flip") return { qs: run(6 + hard, 4, rnd) };
  if (kind === "balloon") return { pop: int(rnd, 450, 970) };
  if (kind === "simon") return { seq: run(4 + hard, 4, rnd) };
  if (kind === "count") {
    const [e, x] = shuffle(SEA, rnd), n = int(rnd, 7, 13 + hard * 3), extra = hard ? int(rnd, 3, 7) : 0, spots = shuffle(Array.from({ length: 40 }, (_, i) => i), rnd).slice(0, n + extra), low = Math.max(1, n - int(rnd, 0, 5));
    return { e, n, dots: spots.map((s, i) => ({ e: i < n ? e : x, x: (s % 10) * 10 + int(rnd, 1, 6), y: Math.floor(s / 10) * 25 + int(rnd, 2, 9) })), opts: Array.from({ length: 6 }, (_, i) => low + i) };
  }
  return {};
}
// Phones send one whole number. Bigger value = better, whatever the challenge measures.
export const pack = (main, ms) => main * 100000 + Math.min(99999, Math.max(0, Math.round(ms)));
const open = (n) => [Math.floor(n / 100000), n % 100000];
export function value(kind, spec, r) {
  if (!r || !r.ok) return null;
  if (kind === "tap" || kind === "balloon") return r.n;
  if (kind === "stop") return -Math.abs(r.n - spec.target);
  if (kind === "simon") return pack(open(r.n)[0], 99999 - open(r.n)[1]);
  if (kind === "count") return -pack(Math.abs(open(r.n)[0] - spec.n), open(r.n)[1]);
  return -r.n;
}
export const valid = (n) => Number.isInteger(n) && n >= 0 && n < 1e8;
export function label(kind, spec, r) {
  if (!r) return "💤"; if (!r.ok) return kind === "balloon" ? "💥" : "❌";
  if (kind === "tap") return String(r.n); if (kind === "balloon") return Math.round(r.n / 10) + "%"; if (kind === "count") return String(open(r.n)[0]);
  if (kind === "simon") return open(r.n)[0] + "/" + spec.seq.length; return (r.n / 1000).toFixed(2) + " s";
}
export const cutFor = (alive) => (alive <= 3 ? 1 : alive <= 5 ? 2 : 3);
// Who loses a heart. No result always does. Then the worst, but never whoever did best, and a full tie is safe.
export function losers(alive, vals) {
  const none = alive.filter((id) => vals[id] == null), rest = alive.filter((id) => vals[id] != null), out = [...none], steps = [...new Set(rest.map((id) => vals[id]))].sort((a, b) => a - b);
  for (const v of steps.slice(0, -1)) { const g = rest.filter((id) => vals[id] === v); if (out.length && out.length + g.length > cutFor(alive.length)) break; out.push(...g); }
  return out;
}
export function best(ids, vals) { const l = ids.filter((id) => vals[id] != null), m = Math.max(...l.map((id) => vals[id])); return l.filter((id) => vals[id] === m); }
// Never the same challenge twice until all of them have been played.
export function next(bag, last, rnd = Math.random) { let b = bag.length ? [...bag] : shuffle(KINDS, rnd); if (b[0] === last) b.push(b.shift()); return [b[0], b.slice(1)]; }
