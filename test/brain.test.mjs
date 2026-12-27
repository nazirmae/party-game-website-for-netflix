import test from "node:test"; import assert from "node:assert/strict";
import { groups, score, near, plan, pairUp, banned, average, KINDS, pickStar, twins, key, starts } from "../public/brain-rules.js"; import { PROMPTS, STAR, TAP, MORE, THEMES } from "../public/brain-words.js";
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
  const ps = [{ id: "a" }, { id: "b" }, { id: "z", bot: true }], had = []; for (let i = 0; i < 4; i++) had.push(pickStar(ps, had)); assert.deepEqual([...had].sort(), ["a", "a", "b", "b"]); assert.equal(pickStar([{ id: "z", bot: true }], []), null);
  assert.equal(twins({ "a|b": 1 }), null); assert.deepEqual(twins({ "a|b": 1, "b|c": 3 }), { ids: ["b", "c"], n: 3 });
});
test("prompts are complete in both languages", () => {
  for (const L of ["en", "es"]) { assert(PROMPTS[L].length >= 40 && STAR[L].length >= 20); for (const p of [...PROMPTS[L], ...STAR[L]]) { assert(p.a.length >= 3, p.q); assert(p.a.every((x) => x && x.length <= 24), p.q); } assert(STAR[L].every((p) => p.q.includes("{a}"))); assert.equal(new Set(PROMPTS[L].map((p) => p.q)).size, PROMPTS[L].length); }
});
test("game plans", () => {
  for (let i = 0; i < 300; i++) for (const n of [5, 10, 15, 20]) { const p = plan(n); assert.equal(p.length, n); assert.equal(p[0], "same"); assert.equal(p.at(-1), "final"); assert(p.every((k, j) => k !== p[j - 1]), p.join()); if (n > 10) { assert.equal(p[Math.floor(n / 2)], "final"); const mid = p.filter((k) => k !== "same" && k !== "final"); assert(new Set(mid).size === mid.length || n > KINDS.length); } }
  for (let n = 3; n < 9; n++) { const t = pairUp([..."abcdefgh"].slice(0, n)); assert.equal(t.flat().length, n); assert(t.every((x) => x.length > 1 && x.length < 4)); }
});
test("tapped rounds", () => {
  assert.equal(groups({ a: "8c6285a069", b: "8c6285a068" }, [], true).length, 2); assert.equal(groups({ a: "❤️", b: "💔", c: "❤️" }, [], true).length, 2);
  const n = groups({ a: "0", b: "50", c: "58", d: "100" }, [], true); assert.equal(average(n), 52); assert.deepEqual(score("number", n), { a: 0, b: 3, c: 1, d: 0 });
  assert.deepEqual(score("this", groups({ a: "x", b: "x", c: "y" }, [], true)), { a: 2, b: 2, c: 0 }); assert.deepEqual(score("this", groups({ a: "x", c: "y" }, [], true)), { a: 1, c: 1 });
  assert.deepEqual(score("duo", groups({ a: "sun", b: "sun", c: "sun", d: "moon" }), null, [["a", "b"], ["c", "d"]]), { a: 3, b: 3, c: 0, d: 0 });
});
test("forbidden words", () => { for (const w of ["Pizza", "pizzas", "la pizza", "pizza de queso"]) assert(banned(w, "pizza"), w); for (const w of ["pasta", "tacos"]) assert(!banned(w, "pizza"), w); });
test("tap prompts: same amount in both languages, no repeats", () => {
  for (const k of ["this", "emoji", "who", "number", "color", "many", "act"]) for (const L of ["en", "es"]) { const l = TAP[k][L]; assert.equal(l.length, TAP[k][L === "en" ? "es" : "en"].length); assert(l.length >= 16); assert.equal(new Set(l.map((p) => p.q)).size, l.length); if (k === "this") assert(l.every((p) => p.a.length === 2 && p.a.every((x) => x.length <= 40))); if (k === "emoji") assert(l.every((p) => new Set(p.a).size === 6), l.find((p) => new Set(p.a).size !== 6)?.q); }
});
test("minority, how many of us, show time", () => {
  const g = (o) => groups(o, [], true); assert.deepEqual(score("few", g({ a: "x", b: "x", c: "y" })), { a: 0, b: 0, c: 3 }); assert.deepEqual(score("few", g({ a: "x", b: "x" })), { a: 0, b: 0 }); assert.deepEqual(score("few", g({ a: "x", b: "y" })), { a: 1, b: 1 });
  assert.deepEqual(score("many", g({ a: "2", b: "3", c: "5", d: "1" }), null, [], 2), { a: 3, b: 1, c: 0, d: 1 }); assert.deepEqual(score("act", g({ a: "b", b: "c", c: "b" })), { b: 2, c: 1 });
});
test("letter and sentence rounds", () => {
  for (const L of ["en", "es"]) { for (const p of MORE.letter[L]) assert(/ [A-Z]$/.test(p.q) && p.a.every((x) => starts(x, p.q.slice(-1))), p.q); for (const p of MORE.fill[L]) assert(p.q.includes("___") && p.a.length >= 3 && p.a.every((x) => x.length <= 24), p.q); }
  assert(starts("  Perro", "P") && starts("el perro", "P") && !starts("gato", "P"));
});
test("the new rounds: trap, exactly two, one must go, what would they do", () => {
  const g = groups({ a: "x", b: "x", c: "y" }, [], true); assert.deepEqual(score("trap", g), { a: 0, b: 0, c: 2 }); assert.deepEqual(score("trap", groups({ a: "x", b: "y" }, [], true)), { a: 2, b: 2 }); assert.deepEqual(score("trap", groups({ a: "x", b: "x" }, [], true)), { a: 0, b: 0 });
  assert.deepEqual(score("two", groups({ a: "sun", b: "sun", c: "moon" })), { a: 3, b: 3, c: 0 }); assert.deepEqual(score("two", groups({ a: "sun", b: "sun", c: "sun" })), { a: 0, b: 0, c: 0 });
  for (const k of ["out", "rather"]) assert.deepEqual(score(k, g), { a: 2, b: 2, c: 0 }); assert.deepEqual(score("pref", g, "a"), { a: 1, b: 2, c: 0 });
});
test("a kind of round only comes back once all the others were played, even across games", () => {
  for (let i = 0; i < 100; i++) { const left = [], all = []; for (let g = 0; g < 4; g++) all.push(...plan(10, Math.random, left).slice(1, -1).filter((k) => k !== "same")); assert.equal(new Set(all.slice(0, KINDS.length)).size, KINDS.length); }
});
test("every question is unique, complete and short enough in both languages", () => {
  let total = 0; const long = [];
  for (const L of ["en", "es"]) {
    const lists = { PROMPTS: PROMPTS[L], STAR: STAR[L], ...Object.fromEntries(Object.entries({ ...TAP, ...MORE }).filter(([k]) => k !== "few").map(([k, v]) => [k, v[L]])) };
    for (const [k, l] of Object.entries(lists)) { const seen = new Set(); for (const p of l) { const q = p.q.toLowerCase(); assert(!seen.has(q), `${L} ${k} repeats ${p.q}`); seen.add(q); if (p.q.length > 95) long.push(p.q); } if (L === "es") total += l.length; }
    for (const [k, n] of [["rather", 2], ["out", 4], ["spot", 9], ["trap", 5], ["pref", 4]]) for (const p of TAP[k][L]) { assert.equal(new Set(p.a).size, n, p.q); assert(p.a.every((x) => x && x.length <= 40), p.q); }
    assert(TAP.pref[L].every((p) => p.q.includes("{a}"))); assert(MORE.pics[L].every((p) => p.a.length >= 3)); assert(Object.keys(THEMES).every((k) => PROMPTS[L].filter((p) => p.th === k).length >= 10));
  }
  assert.deepEqual(long, []); assert(total >= 800, String(total));
});
