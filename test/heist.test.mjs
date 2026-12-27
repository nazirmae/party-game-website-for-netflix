import test from "node:test"; import assert from "node:assert/strict";
import { deal, start, label, order, parse, legal, hit, goal, windowMs, missCost, pay, eventsAt } from "../public/heist-rules.js"; import { BANK } from "../public/heist-words.js";
const ids = [..."abcdefgh"];
test("panels: 4 controls each, nothing repeated in a room, bank never runs dry", () => {
  for (const L of ["en", "es"]) { const used = []; for (let r = 0; r < 12; r++) { const p = deal(ids, BANK[L], used), all = ids.flatMap((id) => p[id]); assert.equal(new Set(all.map((c) => c.s)).size, 32); assert(all.every((c) => c.s)); assert.equal(new Set(all.map(label)).size, 32); for (const id of ids) assert.deepEqual(p[id].map((c) => c.k).sort(), ["dial", "switch", "tap", "tap"]); } }
});
test("word bank is complete and orders fit on a phone", () => {
  for (const L of ["en", "es"]) { const b = BANK[L]; assert(b.taps.length >= 32 && b.switches.length >= 16 && b.dials.length >= 16); for (const x of b.taps) { const [l, o] = x.split("|"); assert(l && o && l.length <= 20 && o.length <= 32, x); } for (const x of [...b.switches, ...b.dials]) assert.match(x, /^(the|el|la|los|las) /); }
});
test("orders are always doable, never already done, never doubled", () => {
  const p = deal(ids.slice(0, 3), BANK.en), v = Object.fromEntries(ids.slice(0, 3).map((id) => [id, start(p[id])]));
  let own = 0; for (let n = 0; n < 900; n++) { const busy = []; for (const to of ["a", "b", "c"]) { const o = order(to, p, v, busy, ["a", "b", "c"]), c = p[o.who][o.i]; assert(!busy.some((b) => b.who === o.who && b.i === o.i)); if (c.k === "tap") assert.equal(o.want, null); else assert.notEqual(o.want, v[o.who][o.i]); assert(legal(p[o.who], v[o.who].map((x, i) => (i === o.i ? o.want ?? x + 1 : x)))); own += o.who === to; busy.push(o); if (c.k !== "tap") v[o.who][o.i] = o.want; } }
  assert(own > 100 && own < 700); assert.equal(order("a", p, v, [], ["b"]).who, "b");
});
test("phone messages", () => {
  assert.deepEqual(parse("3.0.2.1.7.12"), { vals: [3, 0, 2, 1], duck: 7, touch: 12 }); for (const x of ["", "1.2", "a.0.0.0.0.0", "1.1.1.1.1.-1", "1.1.1.1.1.1.5"]) assert.equal(parse(x), null, x);
  const p = [{ k: "tap" }, { k: "switch" }, { k: "dial" }, { k: "tap" }]; assert(legal(p, [99, 1, 4, 0])); assert(!legal(p, [0, 2, 1, 0])); assert(!legal(p, [0, 1, 0, 0]));
  assert(hit({ who: "a", i: 1, want: 1 }, "a", 1, 1)); assert(!hit({ who: "a", i: 1, want: 1 }, "a", 1, 0)); assert(hit({ who: "a", i: 0, want: null }, "a", 0, 9)); assert(!hit({ who: "a", i: 0, want: null }, "b", 0, 9));
});
test("it gets harder", () => {
  for (const r of [2, 3, 4]) { assert(windowMs(r, 2) < windowMs(r - 1, 2)); assert(goal(r, 4) > goal(r - 1, 4)); assert(pay(r, 0.5) > pay(r - 1, 0.5)); } assert(windowMs(1, 1) > windowMs(1, 3)); assert(missCost(2) > missCost(8)); assert.deepEqual([1, 2, 3, 4].map((r) => eventsAt(r).length), [0, 1, 1, 2]);
});
