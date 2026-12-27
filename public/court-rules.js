// The Court Case, pure rules: which case comes next, who gets which clue, when a jury agrees and what it earns. Chance comes in as rnd.
import { shuffle } from "./rules.js"; import { CASES } from "./court-cases.js"; import { STORY_IDS, newId } from "./court-maker.js"; import { EVENTS } from "./court-stories.js";
export const TOP = 5, LAST = 5, FAVORS = 5, BRIBE_FROM = 3, BRIBE_CREW = 4;
export const options = (c) => (c.trial ? [0, 1] : c.people.map((_, i) => i));
// Written cases only while nobody here has seen them; all the others come from the case maker, with the story told longest ago (seen is oldest first).
export function nextCase(level, seen, rnd = Math.random) {
  const lv = Math.min(TOP, Math.max(1, level)), fresh = CASES.filter((c) => c.lv === lv && !seen.includes(c.id)); if (fresh.length && rnd() < 0.4) return shuffle(fresh, rnd)[0].id;
  const told = seen.map((x) => x.split("~")[1]), age = (s) => told.lastIndexOf(s), best = Math.min(...STORY_IDS.map(age)); return newId(shuffle(STORY_IDS.filter((s) => age(s) === best), rnd)[0], lv, rnd);
}
// One surprise per case, in round 2, 3 or 4, never the last one used.
export function surprise(last, rnd = Math.random) { const at = 2 + Math.floor(rnd() * 3), i = shuffle(EVENTS.map((_, k) => k).filter((k) => k !== last), rnd)[0]; return [at, i]; }
// Every clue of rounds 2, 3 and 4 lands in at least one hand, and nobody is left without one.
export function deal(ids, rnd = Math.random) { const h = Object.fromEntries(ids.map((id) => [id, []])); for (const r of [2, 3, 4]) { const people = shuffle(ids, rnd), n = Math.max(3, people.length), cards = shuffle([0, 1, 2], rnd); for (let i = 0; i < n; i++) h[people[i % people.length]].push([r, cards[i % 3]]); } return h; }
export const bribery = (level, crew, rnd = Math.random) => level >= BRIBE_FROM && crew >= BRIBE_CREW && rnd() < 0.5;
/* votes: { id: { pin, lock } } with lock "v" (final answer), "n" (more evidence) or "". One bribed juror can't block an honest jury. */
export const needed = (n, bribed) => (bribed ? n - 1 : n);
export function agreed(votes, ids, need) { const c = {}; for (const id of ids) { const v = votes[id]; if (v?.lock === "v" && v.pin != null) c[v.pin] = (c[v.pin] ?? 0) + 1; } const k = Object.keys(c).find((x) => c[x] >= need); return k == null ? null : +k; }
export const settled = (votes, ids) => ids.every((id) => votes[id]?.lock);
export function majority(votes, ids) { const c = {}; for (const id of ids) { const p = votes[id]?.pin; if (p != null) c[p] = (c[p] ?? 0) + 1; } const top = Math.max(0, ...Object.values(c)), best = Object.keys(c).filter((k) => c[k] === top); return top && best.length === 1 ? +best[0] : null; }
export const reward = (right, round) => (!right ? 0 : round <= 2 ? 2 : round === 3 ? 1 : 0);
export const seconded = (n) => Math.max(Math.min(2, n), Math.ceil(n / 2));
export function points(c, { ids, votes, hunch, verdict, round, briber, accuse }) {
  const right = verdict === c.ans, p = Object.fromEntries(ids.map((id) => [id, 0])), honest = ids.filter((id) => id !== briber), caught = !!briber && honest.filter((id) => accuse[id] === briber).length * 2 > honest.length;
  for (const id of honest) { if (hunch[id] === c.ans) p[id] += 1; if (votes[id]?.pin === c.ans) p[id] += right ? 2 : 1; if (right && round <= 3) p[id] += 1; if (briber && accuse[id] === briber) p[id] += 1; }
  if (briber && !right) p[briber] = caught ? 2 : 5; return { p, right, caught };
}
// How long a person needs to read something aloud, in milliseconds.
export const aloud = (s) => 1400 + s.split(/\s+/).length * 370;
