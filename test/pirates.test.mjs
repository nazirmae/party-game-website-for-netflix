import test from "node:test"; import assert from "node:assert/strict"; import * as P from "../public/pirates-rules.js"; import { PIRATES_EN, PIRATES_ES } from "../public/pirates-text.js";
test("the map starts calm, ends big, and only asks for what the crew can play", () => {
  for (const n of [2, 3, 5, 8]) for (const r of [5, 7, 10]) for (let g = 0; g < 60; g++) { const c = P.chart(r, n); assert.equal(c.length, r); assert.equal(c[0].kind, "chests"); assert.equal(c.at(-1).kind, "chests"); assert.equal(c.at(-1).twist, "double"); if (n < 3) assert(!c.some((s) => ["mutiny", "customs"].includes(s.kind))); for (let i = 1; i < r; i++) assert(c[i].kind !== c[i - 1].kind || c[i].kind === "chests"); }
});
test("texts match in both languages", () => { assert.deepEqual(Object.keys(PIRATES_EN).sort(), Object.keys(PIRATES_ES).sort()); for (const k in PIRATES_EN) assert.deepEqual([...new Set(PIRATES_EN[k].match(/\{\w+\}/g) ?? [])].sort(), [...new Set(PIRATES_ES[k].match(/\{\w+\}/g) ?? [])].sort(), k); });
test("cave, kraken and coves", () => {
  for (let g = 0; g < 200; g++) { const d = P.caveDeck(); assert.equal(d[0].t, "gold"); assert.equal(d[1].t, "gold"); }
  assert(P.caveFalls({ t: "bad", d: "🐍" }, ["🐍"])); assert(!P.caveFalls({ t: "bad", d: "🐍" }, [])); assert.deepEqual(P.caveLeave(30, 50, ["a"]), { deltas: { a: 80 }, gems: 0 }); assert.deepEqual(P.caveLeave(30, 50, ["a", "b"]), { deltas: { a: 30, b: 30 }, gems: 50 });
  const f = P.feed({ a: 60, b: 0 }); assert(f.fed); assert.deepEqual(f.heroes, ["a"]); assert.equal(f.deltas.b, 60); const h = P.feed({ a: 40, b: 10 }); assert(!h.fed); assert.deepEqual(h.deltas, { a: 20, b: -40 });
  const v = P.volley({ a: [0, 1], b: [1, 3], c: [2, 1] }, ["a", "b", "c", "d"]); assert.equal(v.deltas.a, 55); assert.equal(v.deltas.b, -40); assert.equal(v.deltas.d, undefined);
});
test("mutiny, customs and digging", () => {
  assert.equal(P.readShare("40,40", ["a", "b"], 100), null); assert.equal(P.readShare("-10,110", ["a", "b"], 100), null); assert.deepEqual(P.readShare("40,60", ["a", "b"], 100), { a: 40, b: 60 }); assert.equal(Object.values(P.evenShare([..."abcdefg"], 280)).reduce((a, b) => a + b), 280); assert(P.passes(2, 4)); assert(!P.passes(1, 3));
  const c = P.inspect({ b: "gold", c: "fruit", d: "gold" }, "a", ["b", "c"]); assert.deepEqual(c.deltas, { b: -30, a: 40, c: 50, d: 80 });
  for (let g = 0; g < 300; g++) { const [a, b] = P.bury(); assert(P.steps(a.at, b.at) > 2); const d = P.dig({ x: a.at, y: a.at, z: b.at }, [a, b]); assert.equal(d.deltas.x, 50); assert.equal(d.deltas.z, 70); }
});
