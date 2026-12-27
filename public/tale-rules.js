// Pure rules for Tall Tales: no screen, no network.
import { shuffle } from "./rules.js"; import { groups, key, near } from "./brain-rules.js";
const LITTLE = /^(a|an|the|some|un|una|el|la|los|las|unos|unas|of|de|del)$/, core = (s) => key(s).split(" ").filter((w) => !LITTLE.test(w)).join(" ") || key(s);
export const same = (a, b) => near(core(a), core(b));
// Somebody typed the real answer: they have to lie instead.
export const isTruth = (text, fact) => { const x = core(text); return fact.also.some((a) => { const y = core(a); return near(x, y) || ` ${x} `.includes(` ${y} `); }); };
// Truth, every lie (equal lies become one card with several authors) and enough made-up ones for a real choice.
export function cards(fact, lies, rnd = Math.random) {
  const own = groups(lies, []).map((g) => ({ text: g.text, by: g.ids })), out = [];
  for (const c of own) { const twin = out.find((o) => same(o.text, c.text)); if (twin) twin.by.push(...c.by); else out.push(c); }
  const spare = shuffle(fact.d, rnd).filter((d) => !out.some((o) => same(o.text, d)) && !(fact.a && same(fact.a, d))); while (out.length < 4 && spare.length) out.push({ text: spare.pop(), by: [] });
  return shuffle(fact.a ? [...out, { text: fact.a, by: [], real: true }] : out, rnd);
}
// 2 for finding the truth, 1 for each person who fell for your lie. In funny rounds there is no truth: 2 for each vote.
export function score(list, votes, double, funny) {
  const pts = {}, fooled = {}, k = (double ? 2 : 1) * (funny ? 2 : 1);
  for (const [id, i] of Object.entries(votes)) { const c = list[i]; if (!c) continue; if (c.real) pts[id] = (pts[id] ?? 0) + 2 * k; for (const a of c.by) if (a !== id) { pts[a] = (pts[a] ?? 0) + k; fooled[a] = (fooled[a] ?? 0) + 1; } }
  return { pts, fooled };
}
// Lies that caught nobody are skipped; the truth always comes last.
export const order = (list, votes) => { const n = (i) => Object.values(votes).filter((v) => +v === i).length; return list.map((_, i) => i).filter((i) => !list[i].real && n(i)).sort((a, b) => n(a) - n(b)).concat(list.flatMap((c, i) => (c.real ? [i] : []))); };
// Kinds of round. "fact" opens and closes the show; the middle comes from a bag that is saved between nights.
export const KINDS = ["friend", "quick", "photo", "word", "story", "fact"], FUNNY = ["photo", "story"];
export function plan(rounds, left = [], rnd = Math.random) {
  const out = ["fact"], bag = left.filter((k) => KINDS.includes(k));
  const ok = (k) => k !== out.at(-1) && !(k === "fact" && out.length < 3);
  while (out.length < rounds - 1) { if (!bag.some(ok)) bag.push(...shuffle(KINDS, rnd)); out.push(bag.splice(bag.findIndex(ok), 1)[0]); }
  return { kinds: [...out, out.at(-1) === "fact" ? "word" : "fact"], left: bag };
}
