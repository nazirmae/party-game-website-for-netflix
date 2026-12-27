// Pure rules for Heist Crew: no screen, no network.
import { shuffle } from "./rules.js";
export const ROOMS = 4, GRACE = 900, WARN = 2400, HOLD = 4500, DUCK = 6500;
export const missCost = (crew) => 100 / (5 + crew);
export const goal = (room, crew) => 3 + crew * (3 + room);
export const windowMs = (room, level) => Math.round([14000, 12500, 11000, 10000][room - 1] * [1.25, 1, 0.8][level - 1]);
export const eventsAt = (room) => [[], [0.5], [0.4], [0.3, 0.7]][room - 1];
// Everyone gets two buttons, a switch and a dial. No name appears twice in the same room.
export function deal(ids, bank, used = [], rnd = Math.random) {
  const take = (k, n) => { let bag = shuffle(bank[k].filter((x) => !used.includes(x)), rnd); if (bag.length < n) { const old = shuffle(bank[k].filter((x) => used.includes(x)), rnd); bag = [...bag, ...old]; } const got = bag.slice(0, n); used.push(...got.filter((x) => !used.includes(x))); return got; };
  const taps = take("taps", ids.length * 2), sw = take("switches", ids.length), di = take("dials", ids.length);
  return Object.fromEntries(ids.map((id, i) => [id, shuffle([{ k: "tap", s: taps[2 * i] }, { k: "tap", s: taps[2 * i + 1] }, { k: "switch", s: sw[i] }, { k: "dial", s: di[i] }], rnd)]));
}
export const start = (panel) => panel.map((c) => (c.k === "dial" ? 1 : 0));
export const label = (c) => { const s = c.k === "tap" ? c.s.split("|")[0] : c.s.replace(/^(the|el|la|los|las) /, ""); return s[0].toUpperCase() + s.slice(1); };
// Picks a control for `to`: usually someone else's, never one that's already wanted, never one that's already right.
export function order(to, panels, vals, busy, hands, rnd = Math.random) {
  const free = hands.flatMap((id) => panels[id].map((_, i) => ({ who: id, i }))).filter((c) => !busy.some((b) => b.who === c.who && b.i === c.i));
  const theirs = free.filter((c) => c.who !== to), own = free.filter((c) => c.who === to), pool = theirs.length && (rnd() > 0.12 || !own.length) ? theirs : own; if (!pool.length) return null;
  const who = shuffle([...new Set(pool.map((c) => c.who))], rnd)[0], c = shuffle(pool.filter((x) => x.who === who), rnd)[0], k = panels[c.who][c.i].k, v = vals[c.who][c.i];
  return { ...c, want: k === "tap" ? null : k === "switch" ? 1 - v : shuffle([1, 2, 3, 4].filter((x) => x !== v), rnd)[0] };
}
// "3.0.2.1.7.12": four controls, last event ducked, touches so far.
export function parse(say) { const n = String(say).split(".").map(Number); return n.length === 6 && n.every((x) => Number.isInteger(x) && x >= 0) ? { vals: n.slice(0, 4), duck: n[4], touch: n[5] } : null; }
export const legal = (panel, vals) => vals.every((v, i) => (panel[i].k === "tap" ? true : panel[i].k === "switch" ? v < 2 : v >= 1 && v <= 4));
export const hit = (o, who, i, v) => o.who === who && o.i === i && (o.want === null || o.want === v);
export const pay = (room, frac) => Math.round((500 * room * (1 + Math.max(0, frac))) / 50) * 50;
