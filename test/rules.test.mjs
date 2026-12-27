import test from "node:test"; import assert from "node:assert/strict";
import { resolve, makeChests, botPick, validPick } from "../public/rules.js";
const P = (id, gold = 100, o = {}) => ({ id, gold, raids: 2, guards: 2, ...o });
const C = [{ v: 50 }, { v: 80 }, { v: 20 }], ch = (i) => ({ kind: "chest", to: String(i) });
const raid = (to) => ({ kind: "raid", to }), guard = { kind: "guard", to: "" };
test("alone takes, together clashes", () => {
  const r = resolve([P("a"), P("b"), P("c")], C, { a: ch(0), b: ch(1), c: ch(1) }, "calm");
  assert.deepEqual(r.gold, { a: 150, b: 100, c: 100 });
});
test("truce splits", () => assert.deepEqual(resolve([P("a"), P("b")], C, { a: ch(1), b: ch(1) }, "truce").gold, { a: 140, b: 140 }));
test("curse never goes below zero", () => assert.equal(resolve([P("a", 10)], [{ v: 50, curse: true }], { a: ch(0) }, "curse").gold.a, 0));
test("raid, guard, tangle", () => {
  assert.deepEqual(resolve([P("a"), P("b")], C, { a: raid("b") }, "calm").gold, { a: 130, b: 70 });
  assert.deepEqual(resolve([P("a", 25), P("b")], C, { a: raid("b"), b: guard }, "calm").gold, { a: 0, b: 125 });
  assert.deepEqual(resolve([P("a"), P("b"), P("c")], C, { a: raid("c"), b: raid("c") }, "calm").gold, { a: 100, b: 100, c: 100 });
  assert.equal(resolve([P("a")], C, { a: guard }, "calm").gold.a, 110);
});
test("spent or bogus picks count as asleep", () => {
  const r = resolve([P("a", 1, { raids: 0 }), P("b")], C, { a: raid("b"), b: ch(7) }, "calm");
  assert.deepEqual(r.asleep, ["a", "b"]);
});
test("thousands of random rounds stay sane", () => {
  for (let g = 0; g < 3000; g++) {
    const n = 2 + (g % 7), tw = ["calm", "fog", "curse", "truce", "calm", "fog", "curse", "double"], ps = Array.from({ length: n }, (_, i) => P("p" + i, 0));
    tw.forEach((t, i) => {
      const c = makeChests(n, t), picks = {};
      assert.equal(new Set(c.map((x) => x.v)).size, c.length);
      ps.forEach((p) => { picks[p.id] = botPick(p, ps, c, t, i + 1); assert(validPick(p, picks[p.id], ps, c)); });
      const r = resolve(ps, c, picks, t);
      ps.forEach((p) => { const d = r.events.flatMap((e) => e.deltas).filter((d) => d[0] === p.id).reduce((s, d) => s + d[1], 0);
        assert.equal(p.gold + d, r.gold[p.id]); assert(r.gold[p.id] >= 0 && Number.isInteger(r.gold[p.id])); p.gold = r.gold[p.id]; });
    });
  }
});
