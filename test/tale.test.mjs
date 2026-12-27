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
