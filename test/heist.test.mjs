import test from "node:test"; import assert from "node:assert/strict";
import { deal, order, parse, goal, windowMs, chances, pay, LEVELS } from "../public/heist-rules.js"; import { WORDS } from "../public/heist-words.js"; import { ICONS } from "../public/heist-art.js";
const ids = [..."abcdefgh"];
test("every picture has a name and a shout in both languages", () => { for (const L of ["en", "es"]) { assert.deepEqual(Object.keys(WORDS[L]).sort(), [...ICONS].sort()); for (const [k, [n, s]] of Object.entries(WORDS[L])) assert(n.length <= 16 && s.length <= 27, k + s); assert.equal(new Set(Object.values(WORDS[L]).map((x) => x[0])).size, ICONS.length); } });
test("panels: no picture appears on two phones", () => { for (const lv of [1, 2, 3]) for (let n = 2; n < 9; n++) { const p = deal(ids.slice(0, n), ICONS, lv), all = Object.values(p).flat(); assert.equal(new Set(all).size, all.length); assert(Object.values(p).every((x) => x.length >= 3 && x.length <= LEVELS[lv].keys && x.every(Boolean))); } });
test("orders: always someone else's picture, never asked twice at once", () => {
  const p = deal(ids.slice(0, 3), ICONS, 1); for (let n = 0; n < 500; n++) { const busy = []; for (const to of ["a", "b", "c"]) { const o = order(to, p, busy, ["a", "b", "c"]); assert.notEqual(o.who, to); assert(p[o.who][o.i]); assert(!busy.some((b) => b.who === o.who && b.i === o.i)); busy.push(o); } }
  assert.equal(order("a", p, [], ["a"]).who, "a");
});
test("phone messages", () => { assert.deepEqual(parse("3.0.2.1.7.12"), { vals: [3, 0, 2, 1], duck: 7, touch: 12 }); for (const x of ["", "1.2", "a.0.0.0.0.0", "1.1.1.1.1.-1", "1.1.1.1.1.1.5"]) assert.equal(parse(x), null, x); });
test("easy is really easier", () => { for (const r of [1, 2, 3, 4]) { assert(windowMs(r, 1) >= 20000 && windowMs(r, 1) > windowMs(r, 2) && windowMs(r, 2) > windowMs(r, 3)); assert(goal(r, 4, 1) < goal(r, 4, 2)); } assert(chances(4, 1) > chances(4, 2) && chances(4, 2) > chances(4, 3)); assert(pay(4, 0) > pay(1, 0)); });
