import test from "node:test"; import assert from "node:assert/strict";
import { KINDS, LIMIT, make, value, label, losers, best, next, pack, cutFor } from "../public/last-rules.js";
test("challenges are always solvable", () => {
  for (let i = 0; i < 400; i++) for (const h of [0, 1, 2]) {
    const f = make("find", h); assert(f.boards.every((b) => b.at < b.n * b.n && b.a !== b.b)); const c = make("count", h); assert.equal(c.opts.length, 6); assert(c.opts.includes(c.n)); assert.equal(c.dots.filter((d) => d.e === c.e).length, c.n); assert(c.dots.every((d) => d.x < 100 && d.y < 90));
    assert(make("color", h).qs.every(([w, k]) => w !== k)); const p = make("balloon", h).pop; assert(p >= 450 && p < 1000); const g = make("green", h).waits; assert(g.reduce((a, b) => a + b) < LIMIT.green - 5000); assert(make("stop", h).target < LIMIT.stop - 5000); assert(make("simon", h).seq.every((x, j, a) => x !== a[j - 1]));
  }
});
test("better results are worth more", () => {
  const v = (k, s, n) => value(k, s, { ok: true, n }); assert(v("tap", {}, 40) > v("tap", {}, 30)); assert(v("stop", { target: 5000 }, 5100) > v("stop", { target: 5000 }, 4800)); assert(v("green", {}, 250) > v("green", {}, 400));
  assert(v("count", { n: 9 }, pack(9, 9000)) > v("count", { n: 9 }, pack(8, 100))); assert(v("count", { n: 9 }, pack(9, 100)) > v("count", { n: 9 }, pack(9, 900))); assert(v("simon", {}, pack(5, 9000)) > v("simon", {}, pack(4, 100))); assert(v("simon", {}, pack(5, 100)) > v("simon", {}, pack(5, 900)));
  assert.equal(value("tap", {}, { ok: false, n: 9 }), null); assert.equal(label("stop", {}, { ok: true, n: 4820 }), "4.82 s"); assert.equal(label("balloon", {}, { ok: false, n: 0 }), "💥"); assert.equal(label("simon", { seq: [1, 2, 3, 0] }, { ok: true, n: pack(3, 5) }), "3/4");
});
test("who loses a heart", () => {
  assert.deepEqual(losers(["a", "b"], { a: 1, b: 2 }), ["a"]); assert.deepEqual(losers(["a", "b"], { a: 2, b: 2 }), []); assert.deepEqual(losers(["a", "b"], { a: 2, b: null }), ["b"]); assert.deepEqual(losers(["a", "b"], { a: null, b: null }), ["a", "b"]);
  assert.deepEqual(losers([..."abcd"], { a: 1, b: 2, c: 3, d: 4 }), ["a", "b"]); assert.deepEqual(losers([..."abcd"], { a: 1, b: 2, c: 2, d: 4 }), ["a"]); assert.deepEqual(losers([..."abc"], { a: 1, b: 1, c: 2 }), ["a", "b"]); assert.equal(cutFor(8), 3); assert.deepEqual(best([..."abc"], { a: 1, b: 3, c: 3 }), ["b", "c"]);
});
test("all ten challenges before any repeats", () => { let bag = [], last = null, seen = []; for (let i = 0; i < 200; i++) { [last, bag] = next(bag, last); assert.notEqual(last, seen.at(-1)); seen.push(last); } assert.equal(new Set(seen.slice(0, 10)).size, KINDS.length); });
