import test from "node:test"; import assert from "node:assert/strict";
import { norm, judge, targets, pickTwist, fuse, vetoed, places } from "../public/potato-rules.js"; import { WORDS } from "../public/potato-words.js";
test("repeats are caught through accents, articles and plurals", () => {
  for (const [a, b] of [["Limón", "limon"], ["the dogs", "dog"], ["Los Tacos", "taco"], ["Mushrooms!", "mushroom"], ["un camión", "Camiones"]]) assert.equal(norm(a), norm(b), a);
  assert.equal(judge("TACOS", ["taco"]), "dup"); assert.equal(judge("x", []), "short"); assert.equal(judge("  !!", []), "short");
  assert.equal(judge("salsa", [], "no_s"), "letter"); assert.equal(judge("queso", ["taco"]), null);
});
const P = (id, lives = 1, o = {}) => ({ id, lives, out: 0, ...o });
test("targets: no self, no other holder, no straight back unless forced", () => {
  const b = { holder: "a", from: "b" }, c = { holder: "c" }, ps = ["a", "b", "c", "d"].map((x) => P(x));
  assert.deepEqual(targets(b, [b, c], ps), ["d"]); assert.deepEqual(targets(b, [b], ps.slice(0, 2)), ["b"]);
  assert.deepEqual(targets(b, [b], [P("a"), P("b"), P("d", 0), P("e")]), ["e"]);
  assert.deepEqual(targets(b, [b, { holder: "d", gone: true }], ps), ["c", "d"]);
});
test("votes: receiver and thrower can't, half of the rest is enough", () => {
  const ps = ["a", "b", "c", "d", "e"].map((x) => P(x)), last = { by: "a", to: "b", votes: ["b", "a", "c"] };
  assert.equal(vetoed(last, ps), false); last.votes.push("d"); assert.equal(vetoed(last, ps), true);
  assert.equal(vetoed({ by: "a", to: "b", votes: ["b"] }, ps.slice(0, 2)), false);
});
test("twists, fuses, places", () => {
  for (let i = 0; i < 2000; i++) { assert.notEqual(pickTwist(3, 4, "short"), "double"); assert.notEqual(pickTwist(3, 8, "double"), "double"); const f = fuse("short", 20); assert(f >= 4000 && f <= 14000); }
  assert.deepEqual(places([P("a", 2), P("b", 0, { out: 3 }), P("c", 0, { out: 5 })]), { a: 1, c: 2, b: 3 });
});
test("prompt lists are clean and bots always have an S-free answer", () => {
  for (const [l, list] of Object.entries(WORDS)) { assert.equal(new Set(list.map((p) => p.q)).size, list.length); for (const p of list) { assert(p.q.length < 45 && p.a.length > 5, p.q); assert.equal(new Set(p.a.map(norm)).size, p.a.length, l + p.q); assert(p.a.filter((x) => !judge(x, [], "no_s")).length > 2, l + ": " + p.q); assert(p.a.every((x) => x.length < 25)); } }
});
