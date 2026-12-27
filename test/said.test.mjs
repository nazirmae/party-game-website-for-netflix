import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { BANK } from "../public/said-bank.js"; import * as R from "../public/said-rules.js"; import { SAID_EN, SAID_ES, QUIPS } from "../public/said-text.js"; import { luck, host, saidCard, papel } from "../public/said-art.js";
const Q = (s) => BANK.find((q) => q.q.includes(s)), said = (s, x, open) => Q(s).a[R.find(Q(s), x, open)]?.t.split("|")[0];
test("every question is complete, in both languages, most popular first", () => {
  assert(BANK.length >= 95); assert.equal(new Set(BANK.map((q) => q.q)).size, BANK.length);
  for (const q of BANK) { assert.equal(q.q.split("|").length, 2, q.q); q.q.split("|").forEach((x) => assert(x.length > 10 && x.length < 75, x)); assert(q.a.length >= 4 && q.a.length <= 8, q.q); let last = 101, sum = 0;
    for (const a of q.a) { assert.equal(a.t.split("|").length, 2, a.t); a.t.split("|").forEach((x) => assert(x.length < 42, x)); assert(a.p > 0 && a.p <= last, q.q); last = a.p; sum += a.p; } assert(sum <= 100 && sum >= 88, q.q + sum); }
});
test("both labels and every other word count for the right answer", () => { for (const q of BANK) q.a.forEach((a, i) => { for (const k of a.k) assert.equal(R.find(q, k), i, `${q.q}: ${k}`); }); });
test("people type fast: accents, typos, verbs, small words, the other language", () => {
  for (const [s, x, want] of [["mamá te dice", "ponte tu sueter mijo", "Ponte un suéter"], ["aterriza", "aplauden", "Aplaudir"], ["aterriza", "claping", "Aplaudir"], ["llegar tarde", "habia un traffico", "El tráfico"], ["refrigerador de toda", "juevos", "Huevos"], ["terminar con", "he cheated", "Infidelidad"], ["sillón", "se duerme", "Dormirse"], ["para todo", "un té", "Un té"], ["para todo", "tecito", "Un té"], ["mochila", "LAPICES!!", "Lápices"]]) assert.equal(said(s, x), want, x);
  for (const x of ["", "   ", "???", "un", "elefante", "dinosaurio azul", "asdfgh"]) assert.equal(R.find(Q("aterriza"), x), -1, x);
});
test("a face-off: the popular answer wins, then the faster one", () => {
  const q = Q("aterriza"), d = (a, b) => R.duel(q, [{ id: "a", ...a }, { id: "b", ...b }]).win; assert.equal(d({ say: "llamar", ms: 1 }, { say: "aplaudir", ms: 9 }), "b"); assert.equal(d({ say: "aplaudir", ms: 9 }, { say: "clap", ms: 5 }), "b"); assert.equal(d({ say: "zzz", ms: 1 }, { say: "maleta", ms: 9 }), "b"); assert.equal(d({ say: "", ms: 1 }, { say: "zzz", ms: 9 }), null);
});
test("teams are fair, champions are the best two", () => { for (let n = 2; n <= 10; n++) for (let k = 0; k < 50; k++) { const ids = [..."abcdefghij"].slice(0, n), t = R.split(ids), a = ids.filter((i) => t[i] === 0).length; assert(Math.abs(n - 2 * a) <= 1); } assert.deepEqual(R.champions(["a", "b", "c"], { a: 1, b: 9, c: 5 }), ["b", "c"]); assert.deepEqual(R.champions(["a"], {}), ["a"]); });
test("questions come back only after all the others", () => { let seen = []; for (let i = 0; i < BANK.length; i++) seen.push(R.pick(1, seen)[0]); assert.equal(new Set(seen).size, BANK.length); assert.equal(R.pick(1, seen)[0], seen[0]); assert.equal(new Set(R.pick(5, seen)).size, 5); });
test("points, cards and appeals", () => {
  assert.deepEqual([1, 2, 3, 4, 8].map(R.mult), [1, 1, 2, 3, 3]); assert.equal(R.worth(Q("aterriza"), [0, 1], 3), 134); assert.equal(R.strikesFor(0, null), 3); assert.equal(R.strikesFor(0, { k: "heart", team: 0 }), 4); assert.equal(R.strikesFor(0, { k: "devil", team: 1 }), 2); assert.equal(R.strikesFor(1, { k: "devil", team: 1 }), 3); assert.equal(R.triesFor(1, { k: "moon", team: 1 }), 2);
  const T = { a: 0, b: 0, c: 0, d: 1 }; assert(!R.granted(["a", "b", "c"], T, 0)); assert(R.granted(["a", "b", "d"], T, 0)); assert(!R.granted(["a", "d"], T, 0)); assert(R.granted(["a", "b"], { a: 0, b: 1 }, 0)); assert(!R.granted(["a"], { a: 0, b: 1 }, 0));
});
test("the jackpot counts a repeated answer once", () => { const q = BANK.indexOf(Q("aterriza")), r = R.jackpot([q, q], [["aplaudir", "nada que ver"], ["clap", "llamar"]]); assert.equal(r.total, 48 + 11); assert(r.rows[0][1].twice); assert.equal(r.goal, 200); assert.equal(R.jackpot([q], [["clap"]]).goal, 100); for (let k = 0; k < 200; k++) { const qs = R.pick(5, []); assert(R.jackpot(qs, [0, 1].map((n) => qs.map((id) => BANK[id].a[n].t.split("|")[0]))).total >= 200, "always possible"); } });
test("texts and drawings", () => {
  assert.deepEqual(Object.keys(SAID_EN).sort(), Object.keys(SAID_ES).sort()); for (const k in SAID_EN) assert.deepEqual([...new Set(SAID_EN[k].match(/\{\w\}/g))].sort(), [...new Set(SAID_ES[k].match(/\{\w\}/g))].sort(), k);
  const src = ["said.js", "said-phone.js"].map((f) => readFileSync(new URL("../public/" + f, import.meta.url), "utf8")).join(""); for (const [, k] of src.matchAll(/["`](y_[a-z0-9_]+)["`]/g)) if (!/^y_(t|x|)$/.test(k)) assert(k in SAID_EN, k);
  Object.values(QUIPS).flat().forEach((x) => assert.equal(x.split("|").length, 2)); for (const x of [...R.CARDS.map((k) => luck(k, "x")), host(), host("shock"), saidCard(), papel(3)]) assert(!/undefined|NaN/.test(x)); for (const k of R.CARDS) assert(SAID_EN[`y_${k}_d`]);
});
