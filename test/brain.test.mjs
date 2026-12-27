import test from "node:test"; import assert from "node:assert/strict";
import { groups, score, near, kindOf, pickStar, twins, key } from "../public/brain-rules.js"; import { PROMPTS, STAR } from "../public/brain-words.js";
const sizes = (g) => g.map((x) => x.ids.length);
test("answers group through case, accents, plurals and one typo", () => {
  assert.deepEqual(sizes(groups({ a: "Pepperoni", b: "peperoni", c: "PEPPERONI!", d: "ham" })), [3, 1]); assert.deepEqual(sizes(groups({ a: "Plátano", b: "platanos", c: "platnao" })), [3]);
  for (const [a, b] of [["house", "mouse"], ["horse", "house"], ["cat", "car"], ["7", "8"]]) assert.equal(near(key(a), key(b)), false, a);
  assert.deepEqual(groups({ a: "", b: "  " }), []); assert.deepEqual(sizes(groups({ a: "🍕", b: "🍕", c: "🌮" })), [2, 1]);
});
test("joining by hand, chained, and harmless when repeated", () => {
  const A = { a: "phone", b: "cell", c: "mobile", d: "keys" }; assert.deepEqual(sizes(groups(A, [["a", "b"], ["b", "c"], ["c", "a"]])), [3, 1]); assert.deepEqual(sizes(groups(A, [["a", "zz"]])), [1, 1, 1, 1]);
});
test("scoring", () => {
  const g = groups({ a: "x1", b: "x1", c: "x1", d: "y2" });
  assert.deepEqual(score("same", g), { a: 2, b: 2, c: 2, d: 0 }); assert.deepEqual(score("final", g), { a: 4, b: 4, c: 4, d: 0 }); assert.deepEqual(score("odd", g), { a: 0, b: 0, c: 0, d: 2 });
  assert.deepEqual(score("target", g, "a"), { a: 2, b: 2, c: 2, d: 0 }); assert.deepEqual(score("target", g, "d"), { a: 0, b: 0, c: 0, d: 0 }); assert.deepEqual(score("target", g, "nobody"), { a: 0, b: 0, c: 0, d: 0 });
});
test("rounds, stars, twins", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((r) => kindOf(r, 5)), ["same", "target", "odd", "same", "final"]);
  const ps = [{ id: "a" }, { id: "b" }, { id: "z", bot: true }], had = []; for (let i = 0; i < 4; i++) had.push(pickStar(ps, had)); assert.deepEqual([...had].sort(), ["a", "a", "b", "b"]); assert.equal(pickStar([{ id: "z", bot: true }], []), null);
  assert.equal(twins({ "a|b": 1 }), null); assert.deepEqual(twins({ "a|b": 1, "b|c": 3 }), { ids: ["b", "c"], n: 3 });
});
test("prompts are complete in both languages", () => {
  for (const L of ["en", "es"]) { assert(PROMPTS[L].length >= 40 && STAR[L].length >= 20); for (const p of [...PROMPTS[L], ...STAR[L]]) { assert(p.a.length >= 3, p.q); assert(p.a.every((x) => x && x.length <= 24), p.q); } assert(STAR[L].every((p) => p.q.includes("{a}"))); assert.equal(new Set(PROMPTS[L].map((p) => p.q)).size, PROMPTS[L].length); }
});
