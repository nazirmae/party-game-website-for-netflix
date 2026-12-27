// Apagón: the rules without any drawing, so they can be tested.
import { shuffle } from "./rules.js"; import { DILEMMAS, NIGHTS, JOBS, FLAWS, CARRY, MISSIONS, PASSES } from "./apagon-bank.js";
export const LENGTHS = [4, 6, 8], JOBSDO = ["food", "batt", "dig", "spy", "steal"], CHECKS = ["hold", "memo", "count", "find"], BOARD = 5, MISSION = 3, SNITCH = 6, CAUGHT = 3, light = (n) => (n < 5 ? 1 : 2);
const die = (a, b, rnd) => a + Math.floor(rnd() * (b - a + 1)), low = (x) => Math.max(0, x);
export const eats = (n) => Math.ceil(n / 2), seats = (n, out) => (out ? Math.max(2, Math.floor(n * 0.6)) : 1), goal = (n, len) => Math.round(3 + (len - 1) * (0.5 * n - 0.15)), need = (len) => (len < 5 ? 2 : 3);
export const log = () => ({ food: 0, batt: 0, dig: 0, steal: 0, spy: 0, cave: 0, seen: [], jail: 0, quiet: 0, with: 0, against: 0 });
// What was seen least recently comes first.
export const fresh = (tag, n, seen, rnd = Math.random) => shuffle(Array.from({ length: n }, (_, i) => tag + i), rnd).sort((a, b) => seen.lastIndexOf(a) - seen.lastIndexOf(b)).map((x) => +x.slice(1));
export function deal(ids, len, seen = [], rnd = Math.random) {
  const j = fresh("j", JOBS.length, seen, rnd), f = fresh("f", FLAWS.length, seen, rnd), c = fresh("c", CARRY.length, seen, rnd), m = fresh("m", MISSIONS.length, seen, rnd), who = Object.fromEntries(ids.map((id, i) => [id, { j: j[i], f: f[i], c: c[i], m: m[i] }]));
  const n = ids.length, q = fresh("q", DILEMMAS.length, seen, rnd).slice(0, len), z = fresh("z", NIGHTS.length, seen, rnd).slice(0, len); let k = []; while (k.length < len) k.push(...shuffle(CHECKS, rnd));
  return { who, snitch: rnd() < (n < 4 ? 0.6 : 0.85) ? ids[Math.floor(rnd() * n)] : null, q, z, checks: k.slice(0, len), food: n + 1, batt: 4, dug: 0, goal: goal(n, len) };
}
export const seenNow = (d, ids) => [...ids.flatMap((id) => ["j", "f", "c", "m"].map((k) => k + d.who[id][k])), ...d.q.map((x) => "q" + x), ...d.z.map((x) => "z" + x)];
export const apply = (w, x) => ({ food: low(w.food + (x.f ?? 0)), batt: low(w.batt + (x.b ?? 0)), dug: low(w.dug + (x.d ?? 0)) });
export const pickOf = (votes, rnd = Math.random) => { const c = [0, 0]; votes.forEach((v) => c[v]++); return c[0] === c[1] ? Math.floor(rnd() * 2) : c[1] > c[0] ? 1 : 0; };
// One day of work. "did" is { id: { a, to } }; returns the new supplies, what everybody can see and what only some know.
export function work(w, did, who, rnd = Math.random) {
  const out = { food: w.food, batt: w.batt, dug: w.dug, n: { food: 0, batt: 0, dig: 0, spy: 0, else: 0 }, got: { food: 0, batt: 0, dig: 0 }, cave: 0, gone: 0, stash: {}, spy: {} }, good = (id, a) => JOBS[who[id].j].p === a;
  for (const [id, { a }] of Object.entries(did)) {
    if (a === "food" || a === "batt") { const x = die(2, 4, rnd) - (a === "batt" ? 1 : 0) + (good(id, a) ? 1 : 0); out.n[a]++; out.got[a] += x; out[a] += x; }
    else if (a === "dig") { const x = die(1, 3, rnd) + (good(id, a) ? 1 : 0); out.n.dig++; out.got.dig += x; out.dug += x; } else if (a === "cave") { out.n.dig++; out.cave += 2; } else if (a === "spy") out.n.spy++; else out.n.else++;
  }
  out.dug = low(out.dug - out.cave);
  for (const [id, { a }] of shuffle(Object.entries(did), rnd)) if (a === "steal") { let k = 0; for (let i = 0; i < (good(id, a) ? 3 : 2); i++) { const from = out.food >= out.batt ? "food" : "batt"; if (out[from] > 0) { out[from]--; k++; } } out.stash[id] = k; out.gone += k; }
  const said = (id) => (did[id] ? (did[id].a === "cave" ? "dig" : did[id].a) : "none");
  for (const [id, { a, to }] of Object.entries(did)) if (a === "spy" && to) { const l = [to]; if (good(id, a)) { const more = shuffle(Object.keys(did).filter((x) => x !== id && x !== to), rnd)[0]; if (more) l.push(more); } out.spy[id] = l.map((x) => ({ id: x, a: said(x) })); }
  return out;
}
// The guard's round: what the TV shows, and what counts as right.
export function check(kind, level = 0, rnd = Math.random) { if (kind === "memo") { const n = 3 + Math.min(2, level >> 1), set = shuffle(PASSES, rnd).slice(0, 6); return { k: kind, set, ans: shuffle([0, 1, 2, 3, 4, 5], rnd).slice(0, n).join("") }; } if (kind === "count") { const n = die(4, 9, rnd), first = Math.max(2, n - die(0, 3, rnd)); return { k: kind, set: [0, 1, 2, 3].map((i) => first + i), ans: String(n) }; } if (kind === "find") return { k: kind, ans: String(die(0, 19, rnd)) }; return { k: "hold", ans: "ok" }; }
export const caught = (ok, all) => (ok * 2 < all ? 2 : ok < all ? 1 : 0);
export function supper(w, n) { const f = eats(n), dark = w.batt < light(n); return { food: low(w.food - f), batt: low(w.batt - light(n)), hungry: w.food < f, dark, dug: low(w.dug - (dark ? 2 : 0)) }; }
export function verdict(votes) { const c = {}; Object.values(votes).forEach((v) => (c[v] = (c[v] ?? 0) + 1)); const top = Math.max(0, ...Object.values(c)), l = Object.keys(c).filter((k) => c[k] === top); return { c, id: l.length === 1 && l[0] !== "-" ? l[0] : null, top: l }; }
export function board(ids, votes, k, rnd = Math.random) { const c = Object.fromEntries(ids.map((id) => [id, 0])); Object.values(votes).flat().forEach((v) => v in c && c[v]++); return { c, on: shuffle(ids, rnd).sort((a, b) => c[b] - c[a]).slice(0, k) }; }
export const missionOk = (d, p, len) => MISSIONS[d.who[p.id].m][2](p.log, need(len), p);
export function score(p, d, len, on, right) { const out = d.dug >= d.goal, r = []; if (on.includes(p.id)) r.push(["on", BOARD]); if (p.stash) r.push(["stash", p.stash]); if (p.star) r.push(["star", p.star]); if (missionOk(d, p, len)) r.push(["miss", MISSION]); if (d.snitch === p.id && !out) r.push(["snitch", SNITCH]); if (right.includes(p.id)) r.push(["right", CAUGHT]); return r; }
