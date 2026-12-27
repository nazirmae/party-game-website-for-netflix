// Pure rules for Same Brain: no screen, no network.
import { shuffle } from "./rules.js"; import { norm } from "./potato-rules.js";
export const key = (s) => { const w = norm(s); return w || String(s ?? "").trim(); };
// One slip of the keyboard, only on longer words, so house and mouse stay apart.
export function near(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 6 || a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
// answers: {id: text}. merges: [[id, id]] joined by hand. Biggest group first.
export function groups(answers, merges = []) {
  const ids = Object.keys(answers).filter((id) => key(answers[id])), up = Object.fromEntries(ids.map((id) => [id, id]));
  const top = (id) => (up[id] === id ? id : top(up[id])), join = (a, b) => { if (up[a] && up[b]) up[top(b)] = top(a); };
  const same = {}; for (const id of ids) { const k = key(answers[id]); if (same[k]) join(same[k], id); else same[k] = id; }
  const words = Object.keys(same); words.forEach((a, i) => words.slice(i + 1).forEach((b) => { if (near(a, b)) join(same[a], same[b]); }));
  merges.forEach(([a, b]) => join(a, b));
  const by = {}; for (const id of ids) (by[top(id)] ??= []).push(id);
  return Object.values(by).map((g) => { const n = {}; g.forEach((id) => { const s = answers[id].trim().toLowerCase(); n[s] = (n[s] ?? 0) + 1; }); return { text: Object.keys(n).sort((a, b) => n[b] - n[a])[0], ids: g }; }).sort((a, b) => b.ids.length - a.ids.length);
}
// same/final: a point per person who thought like you. odd: 2 for being alone. target: 2 for reading the star's mind, and the star gets 1 per reader.
export function score(kind, gs, star) {
  const pts = {};
  for (const { ids } of gs) for (const id of ids) {
    const n = ids.length - 1;
    pts[id] = kind === "odd" ? (n ? 0 : 2) : kind === "target" ? (!ids.includes(star) ? 0 : id === star ? n : 2) : n * (kind === "final" ? 2 : 1);
  }
  return pts;
}
export const kindOf = (round, rounds) => (round >= rounds ? "final" : ["same", "target", "odd"][(round - 1) % 3]);
export function pickStar(players, had, rnd = Math.random) {
  const real = players.filter((p) => !p.bot).map((p) => p.id); if (!real.length) return null;
  const times = (id) => had.filter((x) => x === id).length, least = Math.min(...real.map(times)); return shuffle(real.filter((id) => times(id) === least), rnd)[0];
}
export function twins(pairs) { const best = Object.entries(pairs).sort((a, b) => b[1] - a[1])[0]; return best && best[1] > 1 ? { ids: best[0].split("|"), n: best[1] } : null; }
