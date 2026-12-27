import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { CASES, byId } from "../public/court-cases.js"; import * as R from "../public/court-rules.js"; import { makeCase, newId, STORY_IDS } from "../public/court-maker.js"; import { EVENTS } from "../public/court-stories.js"; import { COURT_EN, COURT_ES } from "../public/court-text.js"; import { face } from "../public/court-art.js";
const pair = (s, w) => { const p = String(s).split("|"); assert.equal(p.length, 2, `${w}: ${s}`); assert(p.every((x) => x.trim()), `${w}: ${s}`); };
function check(c) { [c.ti, c.ch, c.lab, c.why].forEach((x) => pair(x, c.id)); assert(R.options(c).includes(c.ans)); for (const [n, job, look, says, lie] of c.people) { assert(n); pair(job, c.id); pair(says, c.id); assert([0, 1].includes(lie)); const f = face(look); assert(!f.includes("undefined"), look); assert(/#[0-9a-f]{6}$/i.test(look)); }
    assert.equal(c.ex.length, 3); for (const [k, i, ti, l] of c.ex) { assert(["paper", "cam", "photo", "chat", "lab", "map"].includes(k)); assert(i); pair(ti, c.id); assert(l.length && l.length < 5); l.forEach((x) => pair(x, c.id)); }
    assert.equal(c.cl.length, 3); for (const r of c.cl) { assert.equal(r.length, 3); r.forEach(([x]) => { pair(x, c.id); x.split("|").forEach((y) => assert(y.length < 190, y)); }); } assert(!/\{\w\}|undefined|NaN/.test(JSON.stringify(c)), c.id); if (!c.trial) assert(c.people[c.ans][4] === 1, c.id + ": the guilty one lies"); }
test("every case is complete, in both languages", () => {
  assert.equal(new Set(CASES.map((c) => c.id)).size, CASES.length); for (let l = 1; l <= R.TOP; l++) assert(CASES.filter((c) => c.lv === l).length >= 4);
  CASES.forEach(check);
});
test("whodunits can be solved in round 3, but only by sharing", () => {
  for (const c of CASES.filter((c) => !c.trial)) { const all = [...c.ex.map((e) => e[4]), ...c.cl.flat().map((x) => x[1])], rest = (sets) => R.options(c).filter((i) => !sets.flat().includes(i)); assert(all.every(Array.isArray), c.id); assert(!all.flat().includes(c.ans), c.id + " clears the guilty one");
    assert.deepEqual(rest([...c.ex.slice(0, 2).map((e) => e[4]), ...c.cl.slice(0, 2).flat().map((x) => x[1])]), [c.ans], c.id); assert(rest(c.ex.slice(0, 2).map((e) => e[4])).length > 1, c.id); assert(rest([c.ex[0][4], ...c.cl[0].map((x) => x[1])]).length > 1, c.id + " too easy in round 2"); assert(R.options(c).includes(c.frame) && c.frame !== c.ans); }
  for (const c of CASES.filter((c) => c.trial)) { const good = c.ans ? "n!" : "g!", bad = c.ans ? "g!" : "n!", tags = [...c.ex.map((e) => e[4]), ...c.cl.flat().map((x) => x[1])]; assert(!tags.includes(bad)); assert(c.cl[1].some((x) => x[1] === good), c.id); assert(!c.cl[0].some((x) => x[1] === good)); }
});
test("made cases: thousands of them, all complete, all solvable, always the same from the same id", () => {
  const { length } = STORY_IDS, seen = new Set(), who = new Set(); assert(length >= 24);
  for (const sid of STORY_IDS) for (let lv = 1; lv <= 5; lv++) for (let k = 0; k < 40; k++) {
    const id = newId(sid, lv), c = makeCase(id); assert.deepEqual(makeCase(id), c); check(c); assert(id.length <= 40); seen.add(JSON.stringify([c.people, c.ex, c.cl])); who.add(sid + c.people[c.ans]?.[0]);
    if (c.trial) { const good = c.ans ? "n!" : "g!", bad = c.ans ? "g!" : "n!", tags = [...c.ex.map((e) => e[4]), ...c.cl.flat().map((x) => x[1])]; assert(lv <= 2 && !tags.includes(bad) && c.cl[1].some((x) => x[1] === good)); assert.equal(!c.people[0][4], !!c.ans); continue; }
    const left = (r) => R.options(c).filter((i) => ![...c.ex.slice(0, r - 1).map((e) => e[4]), ...c.cl.slice(0, r - 1).flat().map((x) => x[1])].flat().includes(i)); assert(left(4).includes(c.ans), id); assert(left(2).length >= 2, id); assert.equal(left(3).length, lv === 5 ? 2 : 1, id); assert.deepEqual(left(4), [c.ans]); assert.equal(c.people[c.ans][4], 1); assert.equal(c.people.filter((p) => p[4]).length, lv >= 3 ? 2 : 1);
  }
  assert(seen.size > length * 5 * 39); assert(who.size > length * 5); for (const bad of ["g~nope~2~a", "g~zoo~9~a", "g~zoo", "x"]) assert.equal(byId(bad), undefined);
});
test("a story comes back only after all the others, and never as the same case", () => { for (let l = 1; l <= 5; l++) { const seen = []; for (let i = 0; i < 100; i++) seen.push(R.nextCase(l, seen)); assert.equal(new Set(seen).size, 100); assert(seen.every((x) => byId(x).lv === l)); const made = seen.filter((x) => x.startsWith("g~")).map((x) => x.split("~")[1]); assert.equal(new Set(made.slice(0, STORY_IDS.length)).size, STORY_IDS.length); } });
test("courtroom surprises", () => { for (const [i, a, b, s] of EVENTS) { assert(i); pair(a, i); pair(b, i); assert(Math.abs(s) < 60); b.split("|").forEach((x) => assert(x.length <= 42, x)); } for (let k = 0; k < 200; k++) { const [r, i] = R.surprise(3); assert([2, 3, 4].includes(r) && i !== 3 && EVENTS[i]); } });
test("clues: all of them are out there and nobody goes without", () => { for (let n = 2; n <= 8; n++) for (let g = 0; g < 100; g++) { const h = R.deal([..."abcdefgh"].slice(0, n)); for (const r of [2, 3, 4]) { assert.equal(new Set(Object.values(h).flat().filter((x) => x[0] === r).map((x) => x[1])).size, 3); for (const x of Object.values(h)) assert(x.some((y) => y[0] === r)); } for (const x of Object.values(h)) assert.equal(new Set(x.map(String)).size, x.length); } });
test("agreeing", () => {
  const v = (pin, lock = "v") => ({ pin, lock }), ids = ["a", "b", "c", "d"], votes = { a: v(1), b: v(1), c: v(1), d: v(2) };
  assert.equal(R.agreed(votes, ids, 4), null); assert.equal(R.agreed(votes, ids, R.needed(4, true)), 1); assert.equal(R.agreed({ ...votes, d: v(1, "") }, ids, 4), null); assert.equal(R.agreed({ ...votes, d: v(1) }, ids, 4), 1); assert.equal(R.agreed({ a: v(0), b: v(0) }, ["a", "b"], 2), 0);
  assert(R.settled(votes, ids)); assert(!R.settled({ a: v(1) }, ids)); assert.equal(R.majority(votes, ids), 1); assert.equal(R.majority({ a: v(1), b: v(2) }, ids), null); assert.equal(R.majority({}, ids), null); assert.equal(R.majority({ a: v(0, "") }, ids), 0);
  assert.deepEqual([2, 3, 4, 5].map((r) => R.reward(true, r)), [2, 1, 0, 0]); assert.equal(R.reward(false, 2), 0); assert.deepEqual([2, 3, 4, 8].map(R.seconded), [2, 2, 2, 4]);
});
test("points", () => {
  const c = byId("violin"), ids = ["a", "b", "c", "d"], votes = { a: { pin: 3 }, b: { pin: 3 }, c: { pin: 3 }, d: { pin: 1 } };
  let r = R.points(c, { ids, votes, hunch: { a: 3 }, verdict: 3, round: 3, briber: "d", accuse: { a: "d", b: "d", c: "a" } }); assert(r.right && r.caught); assert.deepEqual(r.p, { a: 5, b: 4, c: 3, d: 0 });
  r = R.points(c, { ids, votes, hunch: {}, verdict: 1, round: 5, briber: "d", accuse: {} }); assert(!r.right && !r.caught); assert.deepEqual(r.p, { a: 1, b: 1, c: 1, d: 5 }); assert.equal(R.points(c, { ids, votes, hunch: {}, verdict: null, round: 5, accuse: {} }).right, false);
});
test("texts match and don't clash", () => { assert.deepEqual(Object.keys(COURT_EN), Object.keys(COURT_ES)); const ph = (s) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort(); for (const k in COURT_EN) assert.deepEqual(ph(COURT_EN[k]), ph(COURT_ES[k]), k); for (const f of ["i18n", "tale-text", "debt-text", "pirates-text", "hunt-text"]) { const s = readFileSync(new URL(`../public/${f}.js`, import.meta.url), "utf8"); for (const k in COURT_EN) assert(!new RegExp(`[ {]${k}:`).test(s), `${k} in ${f}`); } });
