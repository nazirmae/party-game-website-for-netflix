import test from "node:test"; import assert from "node:assert/strict";
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { hostname: "localhost", search: "", pathname: "/" }; const { t } = await import("../public/i18n.js");
import { KINDS, GROUP, LIMIT, make, value, label, losers, best, next, pack, cutFor } from "../public/last-rules.js";
import { SET } from "../public/last-set.js"; import { ICON, MORE_ES, MORE_EN } from "../public/last-text.js";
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
test("the twenty newer challenges make sense", () => {
  const uniq = (l) => new Set(l).size === l.length;
  for (let i = 0; i < 300; i++) for (const h of [0, 1, 2]) {
    const m = Object.fromEntries(KINDS.map((k) => [k, make(k, h)])); for (const x of m.math.qs) { const [a, o, b] = x.q.split(" "); assert.equal(x.o[x.i], { "+": +a + +b, "−": a - b, "×": a * b }[o]); assert.equal(x.o.length, 4); assert(uniq(x.o)); }
    const cnt = {}; for (const c of m.pairs.cards) cnt[c] = (cnt[c] ?? 0) + 1; assert(Object.values(cnt).every((x) => x === 2)); assert(m.more.qs.every(([a, b]) => a !== b && Math.max(a, b) <= 35)); assert(m.both.qs.every(([a, b]) => uniq(a) && uniq(b) && a.filter((x) => b.includes(x)).length === 1));
    assert(m.missing.qs.every((q) => q.all.includes(q.gone) && q.o.filter((x) => q.all.includes(x)).length === 1)); for (const w of m.spell.words) for (const L of ["en", "es"]) { assert.notEqual(w[L].w, w[L].mix); assert.equal([...w[L].w].sort().join(), [...w[L].mix].sort().join()); assert(w[L].w.length <= 8); }
    assert(m.parade.opts.includes(m.parade.right) && uniq(m.parade.opts)); assert.equal(m.parade.line[+m.parade.e.slice(1) - 1], m.parade.right); assert(m.eye.goals.every((g) => g > 0 && g < 100) && uniq(m.eye.goals)); assert(m.bubble.pops.every(([x, y]) => x < 80 && y < 85) && m.bubble.pops.some((p) => !p[2])); assert(m.catch.drops.at(-1)[1] + m.catch.fall < LIMIT.catch); assert(m.mole.pops.length * (m.mole.up + 170) < LIMIT.mole);
  }
  assert.equal(value("parade", { opts: ["a", "b"], right: "b" }, { ok: true, n: pack(1, 9000) }) > value("parade", { opts: ["a", "b"], right: "b" }, { ok: true, n: pack(0, 10) }), true); for (const k of KINDS) { assert(LIMIT[k]); assert.notEqual(t(`x_${k}_d`), `x_${k}_d`); }
});
test("all 130 challenges before any repeats, even across nights", () => { let bag = [], last = null, seen = []; for (let i = 0; i < 520; i++) { [last, bag] = next(JSON.parse(JSON.stringify(bag)), last); assert.notEqual(last, seen.at(-1)); seen.push(last); } const same = seen.filter((k, i) => i && GROUP[k] === GROUP[seen[i - 1]]).length; assert(same < 40, String(same)); assert.equal(KINDS.length, 130); assert.equal(new Set(seen.slice(0, 130)).size, 130); });
test("the hundred newest: solvable, in both languages, and small enough to send", () => {
  assert.equal(Object.keys(SET).length, 100); const uniq = (l) => new Set(l).size === l.length;
  for (const [k, s] of Object.entries(SET)) for (let i = 0; i < 60; i++) for (const h of [0, 1, 2]) {
    const q = s.make(h, Math.random); assert(JSON.stringify(q).length < 15000, k); for (const w of ["dots", "n", "line", "right"]) assert(!(w in q), k + " uses " + w);
    if (s.quiz) for (const x of q.qs) for (const y of x.es ? [x.es, x.en] : [x]) { for (const L of ["es", "en"]) { const o = Array.isArray(y.o) ? y.o : y.o[L]; if (y.c === "xo") { assert.equal(y.p.length, 9); assert.equal(y.p[y.i], ""); } else { assert(o.length >= 2 && uniq(o.map(String)), k); assert(y.i >= 0 && y.i < o.length, k); } } }
    if (s.order) for (const b of q.boards) assert.deepEqual(b.cells.map((c) => c.k).sort((a, b) => a - b), b.cells.map((_, j) => j)); if (s.all) assert(q.cells.some((c) => c.ok) && q.cells.some((c) => !c.ok));
    if (k === "makesum") for (const { l, sum } of q.qs) assert(Array.from({ length: 1 << l.length }, (_, m) => l.reduce((a, x, j) => a + ((m >> j) & 1 ? x : 0), 0)).includes(sum)); if (k === "wires") assert.deepEqual([...q.a].sort(), [...q.b].sort()); if (k === "blinks") assert(q.opts.includes(q.waits.length)); if (k === "flash") assert(q.seq.every((x) => q.opts.includes(x)));
  }
  for (const k of KINDS) { assert(ICON[k], k); for (const D of [MORE_ES, MORE_EN]) if (SET[k]) assert(D["x_" + k] && D[`x_${k}_d`], k); }
  for (const [k, s] of Object.entries(SET)) { const q = s.make(0, Math.random), a = value(k, q, { ok: true, n: s.bot[0] }), b = value(k, q, { ok: true, n: s.bot[1] }); assert(s.up ? b > a : a > b, k); assert.equal(typeof label(k, q, { ok: true, n: s.bot[0] }), "string"); assert.equal(value(k, q, { ok: false, n: 5 }), null); }
});
test("hot potato is a special round of this game, not a game on the menu", async () => {
  const { potatoTurn } = await import("../public/last-potato.js"); assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(potatoTurn), [3, 7, 11]); assert(!KINDS.includes("potato")); assert(ICON.potato);
  const { SHELF } = await import("../public/games.js"); assert(!SHELF.some((g) => g.id === "potato")); assert.equal(SHELF.length, 12);
});
test("no text of the newer challenges overwrites another text", async () => { const { readFile } = await import("node:fs/promises"), src = await readFile(new URL("../public/i18n.js", import.meta.url), "utf8"); for (const k of Object.keys(MORE_ES)) assert(!new RegExp(`[ ,{]${k}: "`).test(src), k); assert.deepEqual(Object.keys(MORE_ES), Object.keys(MORE_EN)); });
