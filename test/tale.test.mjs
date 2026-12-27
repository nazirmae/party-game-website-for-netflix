import test from "node:test"; import assert from "node:assert/strict";
import { FACTS } from "../public/tale-words.js"; import { cards, score, order, isTruth, same } from "../public/tale-rules.js";
test("facts are complete in both languages", () => {
  assert(FACTS.en.length >= 60 && FACTS.en.length === FACTS.es.length);
  for (const L of ["en", "es"]) for (const f of FACTS[L]) { assert.equal(f.q.split("___").length, 2, f.q); assert(f.a && f.d.length >= 3, f.q); for (const x of [f.a, ...f.d]) assert(x.trim() === x && x.length <= 26, x); for (const d of f.d) assert(!isTruth(d, f), `${f.q} ${d}`); for (const a of f.also) assert(isTruth(a, f), a); assert.equal(new Set(f.d).size, f.d.length); }
});
test("the real answer is caught however it is typed, lies are not", () => {
  const f = FACTS.es.find((x) => x.a === "la campana"), g = FACTS.en.find((x) => x.a === "cat"); for (const s of ["La Campana", "campana", "una campana", "campanas"]) assert(isTruth(s, f), s); assert(!isTruth("el reloj", f)); assert(isTruth("a fat cat", g)); assert(!isTruth("cattle", g)); assert(!isTruth("dog", g));
});
test("cards: one truth, equal lies share a card, always at least five to choose from", () => {
  const f = FACTS.en[0]; for (let i = 0; i < 200; i++) { const c = cards(f, { a: "The cow", b: "cow", c: "Sheep" }); assert.equal(c.filter((x) => x.real).length, 1); assert.equal(c.length, 5); assert.deepEqual(c.find((x) => x.by.includes("a")).by.sort(), ["a", "b"]); assert.equal(c.filter((x) => same(x.text, "sheep")).length, 1); }
  assert.equal(cards(f, {}).length, 4); assert.equal(cards(f, Object.fromEntries([..."abcdefgh"].map((x, i) => [x, ["moose", "whale", "lion", "goose", "tiger", "snail", "horse", "bear"][i]]))).length, 9);
});
test("scoring and reveal order", () => {
  const l = [{ text: "x", by: ["a", "b"] }, { text: "t", by: [], real: true }, { text: "y", by: ["c"] }, { text: "z", by: [] }], v = { a: 1, b: 2, c: 0, d: 0 };
  assert.deepEqual(score(l, v), { pts: { a: 4, b: 2, c: 1 }, fooled: { a: 2, b: 2, c: 1 } }); assert.deepEqual(score(l, v, true).pts, { a: 8, b: 4, c: 2 }); assert.deepEqual(order(l, v), [2, 0, 1]); assert.deepEqual(order(l, {}), [1]);
});
import { WORDS, FRIEND, PHOTO, STORY, QUICK } from "../public/tale-more.js"; import { plan, KINDS } from "../public/tale-rules.js"; import { TALE_EN, TALE_ES } from "../public/tale-text.js";
test("every kind of round has plenty to ask, short enough for a phone, in both languages", () => {
  assert(FACTS.es.length >= 150 && QUICK.length >= 50 && QUICK.every((q) => q.en && q.es && (q.ok || (q.fix.en && q.fix.es))));
  for (const [X, n] of [[WORDS, 30], [FRIEND, 35], [PHOTO, 30], [STORY, 25]]) for (const L of ["en", "es"]) { assert(X[L].length >= n); for (const q of X[L]) { assert(q.d.length >= 2); for (const x of [...q.d, ...(q.a ? [q.a] : [])]) assert(x.trim() === x && x.length <= 44, x); if (q.also) for (const d of q.d) assert(!isTruth(d, q), `${q.q}: ${d}`); } }
  for (const L of ["en", "es"]) assert(FRIEND[L].every((q) => q.q.includes("{a}"))); assert.deepEqual(Object.keys(TALE_EN), Object.keys(TALE_ES));
});
test("the plan opens and closes well and never repeats a kind twice in a row", () => {
  let left = []; const seen = new Set(); for (let i = 0; i < 200; i++) for (const n of [4, 7, 10]) { const p = plan(n, left); left = p.left; assert.equal(p.kinds.length, n); assert.equal(p.kinds[0], "fact"); assert(["fact", "word"].includes(p.kinds.at(-1))); p.kinds.forEach((k, j) => { seen.add(k); assert(j === 0 || k !== p.kinds[j - 1], p.kinds.join()); }); } assert.equal(seen.size, KINDS.length);
});
test("funny rounds: no truth, 2 points for each vote", () => {
  const c = cards({ d: ["x one", "y two", "z three"] }, { a: "hello there", b: "good night" }); assert(!c.some((x) => x.real) && c.length === 4); const l = [{ text: "p", by: ["a"] }, { text: "q", by: ["b"] }]; assert.deepEqual(score(l, { b: 0, c: 0, a: 1 }, false, true).pts, { a: 4, b: 2 }); assert.deepEqual(order(l, { b: 0, c: 0, a: 1 }), [1, 0]);
});
