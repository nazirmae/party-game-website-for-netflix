// Greedy Pirates: what happens at every stop of the voyage. No screen, no network, all chance comes in as rnd.
import { shuffle } from "./rules.js";
export const STOPS = ["cave", "kraken", "coves", "mutiny", "customs", "dig"], SEA = 60, BEACH = { w: 7, h: 4 }, VOLLEYS = 2, DIGS = 3;
const add = (deltas, id, d) => d && (deltas[id] = (deltas[id] ?? 0) + d);
// Chests open and close every voyage; in between, no kind of stop repeats until all of them have been seen.
export function chart(rounds, players, last = [], rnd = Math.random) {
  const can = STOPS.filter((s) => players > 2 || !["mutiny", "customs"].includes(s)), twists = shuffle(["fog", "curse", "truce"], rnd), out = [{ kind: "chests", twist: "calm" }]; let bag = [];
  while (out.length < rounds - 1) {
    if (!bag.length) { bag = shuffle(can, rnd); bag.sort((a, b) => last.includes(a) - last.includes(b)); if (out.length > 3) bag.splice(1 + Math.floor(rnd() * 2), 0, "chests"); }
    const i = bag[0] === out.at(-1).kind ? 1 : 0, kind = bag.splice(i, 1)[0]; out.push(kind === "chests" ? { kind, twist: twists.pop() ?? "fog" } : { kind });
  }
  return [...out, { kind: "chests", twist: "double" }];
}
/* The cave: gold for everybody inside, gems for whoever leaves alone, and the second sign of the same danger buries the rest. */
export const DANGERS = ["🦂", "🐍", "🕷️", "🦇", "🔥"];
export function caveDeck(rnd = Math.random) {
  const gold = shuffle([10, 10, 15, 15, 20, 20, 25, 30].map((v) => ({ t: "gold", v })), rnd), first = gold.splice(0, 2);
  return [...first, ...shuffle([...gold, { t: "gem", v: 50 }, { t: "gem", v: 70 }, ...DANGERS.slice(0, 4).flatMap((d) => [{ t: "bad", d }, { t: "bad", d }])], rnd)];
}
export const caveFalls = (card, seen) => card.t === "bad" && seen.includes(card.d);
export function caveLeave(bag, gems, leavers) { const deltas = Object.fromEntries(leavers.map((id) => [id, bag])); if (leavers.length === 1) deltas[leavers[0]] += gems; return { deltas, gems: leavers.length === 1 ? 0 : gems }; }
/* The Kraken: everybody just found 60. Throw enough between all of you or it eats the stingiest ship. */
export const hunger = (n) => n * 30;
export function feed(given) {
  const ids = Object.keys(given), total = ids.reduce((s, id) => s + given[id], 0), fed = total >= hunger(ids.length), most = Math.max(...Object.values(given)), least = Math.min(...Object.values(given)), deltas = {};
  const heroes = fed ? ids.filter((id) => given[id] === most) : [], eaten = fed ? [] : ids.filter((id) => given[id] === least);
  for (const id of ids) add(deltas, id, eaten.includes(id) ? -40 : SEA - given[id] + (heroes.includes(id) ? (heroes.length > 1 ? 30 : 60) : 0));
  return { total, fed, heroes, eaten, deltas };
}
/* The coves: hide in one, fire at another. picks: { id: [hide, target] } */
export const coveCount = (n) => Math.min(9, Math.max(4, n + 2));
export function volley(picks, ids) {
  const deltas = {}, hits = [];
  for (const id of ids) { if (!picks[id]) continue; const sunk = ids.filter((x) => x !== id && picks[x] && picks[x][0] === picks[id][1]); hits.push({ id, at: picks[id][1], sunk }); for (const x of sunk) { add(deltas, id, 40); add(deltas, x, -20); } }
  for (const id of ids) if (picks[id] && !hits.some((h) => h.sunk.includes(id))) add(deltas, id, 15);
  return { hits, deltas };
}
/* Mutiny: the captain shares the loot, the crew votes. Half is enough. */
export const loot = (n, turn = 0) => Math.round((n * 40 * (1 - turn * 0.25)) / 10) * 10;
export function readShare(text, ids, pot) { const v = String(text).split(",").map(Number); return v.length === ids.length && v.every((x) => Number.isInteger(x) && x >= 0 && x % 10 === 0) && v.reduce((a, b) => a + b, 0) === pot ? Object.fromEntries(ids.map((id, i) => [id, v[i]])) : null; }
export function evenShare(ids, pot) { const each = Math.floor(pot / ids.length / 10) * 10, s = Object.fromEntries(ids.map((id) => [id, each])); s[ids[0]] += pot - each * ids.length; return s; }
export const passes = (yes, crew) => yes * 2 >= crew;
/* Customs: bananas are worth little, contraband a lot, and the officer can only open some of the ships. */
export const openings = (crew) => Math.max(1, Math.round(crew / 3));
export function inspect(cargo, officer, opened) {
  const deltas = {}, out = Object.entries(cargo).map(([id, c]) => { const open = opened.includes(id), hot = c === "gold"; if (open && hot) { add(deltas, id, -30); add(deltas, officer, 60); } else if (open) { add(deltas, id, 50); add(deltas, officer, -20); } else add(deltas, id, hot ? 80 : 25); return { id, open, hot }; });
  return { out, deltas };
}
/* Digging: two buried chests. Every hole says how many steps away the nearest one is. */
export const steps = (a, b) => Math.max(Math.abs((a % BEACH.w) - (b % BEACH.w)), Math.abs(Math.floor(a / BEACH.w) - Math.floor(b / BEACH.w)));
export function bury(rnd = Math.random) { const all = shuffle([...Array(BEACH.w * BEACH.h).keys()], rnd), a = all[0], b = all.find((x) => steps(a, x) > 2); return [{ at: a, v: 100 }, { at: b, v: 70 }]; }
export function dig(picks, chests) {
  const deltas = {}, holes = [], found = [], left = chests.filter((c) => !c.gone);
  for (const [id, at] of Object.entries(picks)) { let h = holes.find((x) => x.at === at); if (!h) { const near = Math.min(...left.map((c) => steps(c.at, at))); holes.push((h = { at, near, who: [] })); } h.who.push(id); }
  for (const h of holes) { const c = left.find((x) => x.at === h.at); if (!c) continue; found.push(c.at); h.v = c.v; h.who.forEach((id) => add(deltas, id, Math.floor(c.v / h.who.length / 5) * 5)); }
  return { holes: holes.sort((a, b) => b.near - a.near), found, deltas };
}
/* Bots: a bit greedy, a bit scared. ctx is whatever the stop has on the table. */
export function botMove(kind, id, ctx, rnd = Math.random) {
  const one = (a) => a[Math.floor(rnd() * a.length)];
  if (kind === "cave") return rnd() < 0.08 + ctx.seen.length * 0.13 + (ctx.bag > 60 ? 0.2 : 0) ? "out" : "in";
  if (kind === "kraken") return String(one([10, 20, 30, 30, 40, 40, 50]));
  if (kind === "coves") { const free = [...Array(ctx.n).keys()].filter((i) => i !== ctx.used[id]), h = one(free); return `${h},${one([...Array(ctx.n).keys()].filter((i) => i !== h))}`; }
  if (kind === "share") { const s = evenShare(ctx.crew, ctx.pot), cut = one([0, 0, 10, 10, 20]); for (const x of ctx.crew) if (x !== id) { const d = Math.min(cut, s[x]); s[x] -= d; s[id] += d; } return ctx.crew.map((x) => s[x]).join(); }
  if (kind === "vote") return (ctx.share[id] ?? 0) >= (ctx.pot / ctx.crew.length) * (0.45 + rnd() * 0.4) ? "yes" : "no";
  if (kind === "cargo") return rnd() < 0.55 ? "gold" : "fruit";
  if (kind === "open") return shuffle(ctx.crew, rnd).slice(0, ctx.k).join();
  if (kind === "dig") { const free = [...Array(BEACH.w * BEACH.h).keys()].filter((c) => !ctx.holes.some((h) => h.at === c)), good = free.filter((c) => ctx.holes.every((h) => steps(h.at, c) >= h.near) && (!ctx.holes.length || ctx.holes.some((h) => steps(h.at, c) === h.near))); return String(one(good.length ? good : free)); }
  return "";
}
