import test from "node:test"; import assert from "node:assert/strict";
import { deal, power, nightTargets, resolveNight, tally, badClue, guessed } from "../public/carnage-rules.js"; import { CATEGORIES, HINTS } from "../public/carnage-words.js"; import { handle } from "../lib/core.mjs";
test("impostor kills every night, detective checks on 2, 4, 6", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => power("det", n)), [null, "check", null, "check", null, "check"]);
  for (let n = 1; n < 9; n++) assert.equal(power("imp", n), "kill");
});
test("nights", () => {
  const roles = { a: "imp", b: "det", c: "guard", d: "town" }, all = ["a", "b", "c", "d"];
  assert.deepEqual(resolveNight(roles, 1, all, { a: "d", b: "a", c: "b" }), { dead: "d", saved: null, check: null, guarded: "b" });
  assert.deepEqual(resolveNight(roles, 2, all, { a: "d", b: "a", c: "d" }), { dead: null, saved: "d", check: { id: "a", yes: true }, guarded: "d" });
  assert.equal(resolveNight(roles, 2, all, { a: "b", b: "a" }).check, null);
  assert.equal(resolveNight(roles, 3, all, {}).dead, null);
  assert.deepEqual(nightTargets("c", "guard", 2, all, "d"), ["a", "b", "c"]); assert.deepEqual(nightTargets("a", "imp", 2, all), ["b", "c", "d"]);
});
test("votes", () => { assert.equal(tally({ a: "b", b: "a", c: "b" }), "b"); assert.equal(tally({ a: "b", b: "a" }), null); assert.equal(tally({ a: "skip", b: "skip", c: "a" }), null); assert.equal(tally({}), null); });
test("roles by size", () => { for (let n = 4; n < 9; n++) { const r = Object.values(deal([..."abcdefgh"].slice(0, n))); assert.equal(r.filter((x) => x === "imp").length, 1); assert.equal(r.filter((x) => x === "det").length, 1); assert.equal(r.filter((x) => x === "guard").length, n > 4 ? 1 : 0); } });
test("clues and guesses", () => {
  assert.equal(badClue("dos palabras", "Pizza|Pizza", []), "e_one"); assert.equal(badClue("pizzería", "Pizza|Pizza", []), null); assert.equal(badClue("PIZZAS", "Pizza|Pizza", []), "e_secret"); assert.equal(badClue("pizza", "Pizza|Pizza", [], true), null); assert.equal(badClue("Queso", "Pizza|Pizza", ["queso"]), "e_used");
  const animals = CATEGORIES[1].words; assert(guessed("un tiburon", "Tiburón|Shark", animals)); assert(guessed("sharc", "Tiburón|Shark", animals)); assert(!guessed("vaca", "Tiburón|Shark", animals)); assert.equal(HINTS.length, CATEGORIES.length);
});
test("a phone can only read its own hand", async () => {
  const m = new Map(), store = { get: async (k) => (m.has(k) ? JSON.parse(m.get(k)) : null), delete: async (k) => m.delete(k), setJSON: async (k, v, o) => (o?.onlyIfNew && m.has(k) ? { modified: false } : (m.set(k, JSON.stringify(v)), { modified: true })) };
  const call = async (op, body, h) => (await handle(new Request("http://x/api/" + op, body ? { method: "POST", body: JSON.stringify(body) } : { headers: h }), store)).json();
  const r = await call("create", {}), a = await call("join", { code: r.code, name: "Ana" }), b = await call("join", { code: r.code, name: "Leo" });
  await call("host", { ...r, state: { turn: "t", step: 1, hands: { [a.id]: { role: "imp" }, [b.id]: { role: "town", word: "PIZZA" } } } });
  const see = (h) => call(`state?code=${r.code}&gid=${r.gid}`, null, h ? { "x-seat": h } : {});
  assert.equal((await see(`${a.slot}.${a.token}`)).mine.role, "imp"); assert.equal((await see(`${b.slot}.${b.token}`)).mine.word, "PIZZA");
  for (const h of [null, `${b.slot}.${a.token}`, `${b.slot}.x`, "9.x"]) assert(!JSON.stringify(await see(h)).includes("PIZZA"));
});
