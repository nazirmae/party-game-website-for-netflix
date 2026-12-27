// Pure rules for Heist Crew: no screen, no network.
import { shuffle } from "./rules.js";
export const ROOMS = 4, GRACE = 1200, WARN = 2600, HOLD = 3500, DUCK = 7000;
// Level 1 is meant for anybody who can shout: lots of time, lots of chances, and help when stuck.
export const LEVELS = {
  1: { ms: 24000, each: [3, 3, 4, 4], spare: 8, keys: 3, name: 0.4, glow: 0.65, wrong: 0 },
  2: { ms: 16000, each: [4, 4, 5, 5], spare: 6, keys: 4, name: 0.6, glow: 9, wrong: 5 },
  3: { ms: 11500, each: [4, 5, 6, 6], spare: 4, keys: 4, name: 9, glow: 9, wrong: 3 },
};
export const goal = (room, crew, level) => 2 + crew * LEVELS[level].each[room - 1];
export const windowMs = (room, level) => Math.round(LEVELS[level].ms * [1, 0.95, 0.9, 0.85][room - 1]);
export const chances = (crew, level) => LEVELS[level].spare + crew;
export const surpriseAt = (room) => [null, 0.5, null, 0.45][room - 1];
// Every phone gets different pictures. With a big crew everyone gets three.
export function deal(ids, icons, level, rnd = Math.random) {
  const n = Math.min(LEVELS[level].keys, Math.floor(icons.length / ids.length)), bag = shuffle(icons, rnd); return Object.fromEntries(ids.map((id, i) => [id, bag.slice(i * n, i * n + n)]));
}
// Always a picture on someone else's phone, and never one that's already being asked for.
export function order(to, panels, busy, hands, rnd = Math.random) {
  const free = (ids) => ids.flatMap((id) => panels[id].map((_, i) => ({ who: id, i }))).filter((c) => !busy.some((b) => b.who === c.who && b.i === c.i)), theirs = free(hands.filter((id) => id !== to)), pool = theirs.length ? theirs : free(hands);
  if (!pool.length) return null; const who = shuffle([...new Set(pool.map((c) => c.who))], rnd)[0]; return shuffle(pool.filter((c) => c.who === who), rnd)[0];
}
// "3.0.2.1.7.12": how often each picture was tapped, last surprise answered, taps during a freeze.
export function parse(say) { const n = String(say).split(".").map(Number); return n.length === 6 && n.every((x) => Number.isInteger(x) && x >= 0) ? { vals: n.slice(0, 4), duck: n[4], touch: n[5] } : null; }
export const pay = (room, frac) => Math.round((500 * room * (1 + Math.max(0, frac))) / 100) * 100;
