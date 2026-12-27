// Pure rules for Hot Potato: no screen, no network.
import { shuffle } from "./rules.js";
export const FLIGHT = 1300, GRACE = 700;
export const norm = (s) => {
  let w = String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").replace(/\s+/g, " ").trim();
  w = w.replace(/^(the|an|a|el|la|los|las|un|una|unos|unas) (?=.)/, "");
  if (w.length > 3) w = w.replace(/s$/, "");
  return w.length > 3 ? w.replace(/(?<=[^aeiou])e$/, "") : w; // games = game, camiones = camion
};
// Returns null when the answer is fine, or the reason it isn't.
export function judge(text, used, twist) {
  const w = norm(text);
  if (w.replace(/ /g, "").length < 2) return "short";
  if (twist === "no_s" && /s/i.test(text)) return "letter";
  return used.some((u) => norm(u) === w) ? "dup" : null;
}
// No throwing to yourself, to someone already holding a bomb, or straight back (unless there's nobody else).
export function targets(bomb, bombs, players) {
  const all = players.filter((p) => p.lives > 0 && p.id !== bomb.holder && !bombs.some((b) => b !== bomb && !b.gone && b.holder === p.id));
  const fair = all.filter((p) => p.id !== bomb.from);
  return (fair.length ? fair : all).map((p) => p.id);
}
export function pickTwist(round, alive, prev, rnd = Math.random) {
  if (round === 1) return "plain";
  const bag = ["plain", "short", "no_s", ...(alive >= 5 ? ["double", "double"] : [])].filter((t) => t !== prev);
  return shuffle(bag, rnd)[0];
}
export const fuse = (twist, round, rnd = Math.random) => {
  const [lo, hi] = twist === "short" ? [7000, 14000] : [12000, 26000], k = Math.max(0.6, 1 - (round - 1) * 0.04);
  return Math.round((lo + rnd() * (hi - lo)) * k);
};
// Everyone but the thrower and the receiver may vote, knocked-out players included. Bots never do.
export const voters = (last, players) => players.filter((p) => !p.bot && p.id !== last.by && p.id !== last.to).map((p) => p.id);
export const vetoed = (last, players) => { const v = voters(last, players); return v.length > 0 && last.votes.filter((x) => v.includes(x)).length >= Math.ceil(v.length / 2); };
export const places = (players) => { const score = (p) => (p.lives > 0 ? 1e6 + p.lives : p.out); return Object.fromEntries(players.map((p) => [p.id, 1 + players.filter((q) => score(q) > score(p)).length])); };
