// Pure rules for Same Brain: no screen, no network.
import { shuffle } from "./rules.js"; import { norm } from "./potato-rules.js";
export const key = (s) => typed(s);
const typed = (s) => { const w = norm(s); return w || String(s ?? "").trim(); };
// One slip of the keyboard, only on longer words, so house and mouse stay apart.
export const near = (a, b) => close(a, b);
function close(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 6 || a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
// answers: {id: text}. merges: [[id, id]] joined by hand. Biggest group first.
// exact: picked answers (emoji, people, numbers) are compared as they are, never by spelling.
export function groups(answers, merges = [], exact = false) {
  const key = exact ? (s) => String(s ?? "") : (s) => typed(s), near = (a, b) => !exact && close(a, b);
  const ids = Object.keys(answers).filter((id) => key(answers[id])), up = Object.fromEntries(ids.map((id) => [id, id]));
  const top = (id) => (up[id] === id ? id : top(up[id])), join = (a, b) => { if (up[a] && up[b]) up[top(b)] = top(a); };
  const same = {}; for (const id of ids) { const k = key(answers[id]); if (same[k]) join(same[k], id); else same[k] = id; }
  const words = Object.keys(same); words.forEach((a, i) => words.slice(i + 1).forEach((b) => { if (near(a, b)) join(same[a], same[b]); }));
  merges.forEach(([a, b]) => join(a, b));
  const by = {}; for (const id of ids) (by[top(id)] ??= []).push(id);
  return Object.values(by).map((g) => { const n = {}; g.forEach((id) => { const s = exact ? answers[id] : answers[id].trim().toLowerCase(); n[s] = (n[s] ?? 0) + 1; }); return { text: Object.keys(n).sort((a, b) => n[b] - n[a])[0], ids: g }; }).sort((a, b) => b.ids.length - a.ids.length);
}
// same/final: a point per person who thought like you. odd: 2 for being alone. target: 2 for reading the star's mind, and the star gets 1 per reader.
// this: 2 for the bigger side. number: 3 for the closest to the average, 1 for being within 10. duo: 3 if your partner matched.
// trap: 2 for staying out of the fullest place, where everyone gets 0. two: 3 when exactly two people match.
// few: 3 for the smaller side. many: 3 for the exact number of people, 1 if one off. act: one point per vote you got.
export function score(kind, gs, star, teams = [], truth = 0) {
  const pts = {};
  if (kind === "few") { const low = Math.min(...gs.map((g) => g.ids.length)), tie = gs.filter((g) => g.ids.length === low).length > 1; for (const g of gs) for (const id of g.ids) pts[id] = gs.length < 2 ? 0 : tie ? 1 : g.ids.length === low ? 3 : 0; return pts; }
  if (kind === "many") { for (const g of gs) for (const id of g.ids) pts[id] = [3, 1][Math.abs(+g.text - truth)] ?? 0; return pts; }
  if (kind === "act") { for (const g of gs) pts[g.text] = g.ids.length; return pts; }
  if (kind === "number") {
    const mid = average(gs), off = (g) => Math.abs(+g.text - mid), best = Math.min(...gs.map(off));
    for (const g of gs) for (const id of g.ids) pts[id] = off(g) === best ? 3 : off(g) <= 10 ? 1 : 0;
    return pts;
  }
  if (kind === "trap") { const top = Math.max(0, ...gs.map((g) => g.ids.length)); for (const g of gs) for (const id of g.ids) pts[id] = top > 1 && g.ids.length === top ? 0 : 2; return pts; }
  if (kind === "two") { for (const g of gs) for (const id of g.ids) pts[id] = g.ids.length === 2 ? 3 : 0; return pts; }
  if (kind === "this" || kind === "rather" || kind === "out") { const top = Math.max(0, ...gs.map((g) => g.ids.length)), tie = gs.filter((g) => g.ids.length === top).length > 1; for (const g of gs) for (const id of g.ids) pts[id] = tie ? 1 : g.ids.length === top ? 2 : 0; return pts; }
  if (kind === "duo") { for (const g of gs) for (const id of g.ids) pts[id] = (teams.find((x) => x.includes(id)) ?? []).some((m) => m !== id && g.ids.includes(m)) ? 3 : 0; return pts; }
  for (const { ids } of gs) for (const id of ids) {
    const n = ids.length - 1;
    pts[id] = kind === "odd" ? (n ? 0 : 2) : starry(kind) ? (!ids.includes(star) ? 0 : id === star ? n : 2) : n * (kind === "final" ? 2 : 1);
  }
  return pts;
}
export const average = (gs) => { const n = gs.reduce((s, g) => s + g.ids.length, 0); return n ? Math.round(gs.reduce((s, g) => s + g.text * g.ids.length, 0) / n) : 0; };
export const PICK = ["this", "emoji", "who", "number", "color", "few", "many", "act", "rather", "out", "spot", "trap", "pref"], KINDS = ["who", "emoji", "target", "this", "duo", "number", "odd", "ban", "fast", "letter", "fill", "color", "few", "many", "act", "rather", "out", "spot", "trap", "pref", "pics", "wheel", "two"], ALONE = ["odd", "number", "few", "many", "act", "trap"];
export const starry = (kind) => kind === "target" || kind === "pref";
// The one-line order for each kind of round, shown on the big screen and on every phone.
export const TIP = { target: "b_write_t", pref: "b_write_t", odd: "b_write_o", ban: "b_write_b", number: "b_write_n", this: "b_write_p", rather: "b_write_p", emoji: "b_write_p", who: "b_write_p", color: "b_write_p", spot: "b_write_p", few: "b_write_f", many: "b_write_m", act: "b_write_v", letter: "b_write_l", fill: "b_write_c", pics: "b_write_i", two: "b_write_2", trap: "b_write_x", out: "b_write_w" };
// Starts easy, ends double, never the same kind twice in a row. Long games get a double round halfway too.
// left: kinds not played yet. Pass the same list again and the next game goes on with the ones still missing.
export function plan(rounds, rnd = Math.random, left = []) {
  const out = ["same"];
  while (out.length < rounds - 1) {
    if (rounds >= 15 && out.length === Math.floor(rounds / 2)) { out.push("final"); continue; }
    if (!left.length) left.push(...shuffle([...KINDS, ...(out.length > 1 ? ["same"] : [])], rnd));
    const i = left.findIndex((k) => k !== out.at(-1)); out.push(left.splice(Math.max(0, i), 1)[0]);
  }
  return [...out, "final"];
}
// Pairs; one group of three when the numbers are odd.
export function pairUp(ids, rnd = Math.random) { const a = shuffle(ids, rnd), out = []; while (a.length) out.push(a.splice(0, a.length === 3 ? 3 : 2)); return out; }
export const banned = (text, word) => { const w = key(word), k = key(text); return near(k, w) || k.split(" ").some((x) => near(x, w)); };
// "An animal with P": the letter is the last character of the prompt.
export const starts = (text, letter) => key(text)[0] === letter.toLowerCase();
export function pickStar(players, had, rnd = Math.random) {
  const real = players.filter((p) => !p.bot).map((p) => p.id); if (!real.length) return null;
  const times = (id) => had.filter((x) => x === id).length, least = Math.min(...real.map(times)); return shuffle(real.filter((id) => times(id) === least), rnd)[0];
}
export function twins(pairs) { const best = Object.entries(pairs).sort((a, b) => b[1] - a[1])[0]; return best && best[1] > 1 ? { ids: best[0].split("|"), n: best[1] } : null; }
