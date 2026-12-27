import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as R from "../public/hunt-rules.js"; import { HUNT_EN, HUNT_ES } from "../public/hunt-text.js"; import { handle } from "../lib/core.mjs";
const ids = [..."abcdefgh"], night = (type = "dog", over = {}, n = 4) => { const N = R.newNight(ids.slice(0, n), "a", type); N.at = "attic"; for (const p of Object.values(N.preys)) p.at = "lab"; for (const [k, v] of Object.entries(over)) Object.assign(N.preys[k], v); return N; };
const kinds = (ev) => ev.map((e) => e.t);
test("the house: doors work both ways and every room can be reached", () => { for (const r of R.ROOMS) { assert(R.DOORS[r].length >= 2); for (const x of R.DOORS[r]) assert(R.DOORS[x].includes(r)); for (const x of R.ROOMS) assert(R.dist(r, x) <= 5); } });
test("hiding saves you from a monster passing by, not from one that stays to search", () => {
  let N = night("dog", { b: { at: "bed", lives: 1 } }); assert(!kinds(R.turn(N, { a: "go:bed", b: "hide" })).includes("caught")); assert(!R.moves(N, "b").includes("hide"));
  N = night("dog", { b: { at: "attic", lives: 1 } }); assert(kinds(R.turn(N, { a: "go:attic", b: "hide" })).includes("caught")); assert.equal(N.preys.b.state, "caught");
  N = night("dog", { b: { at: "bed", lives: 1 } }); assert(kinds(R.turn(N, { a: "go:bed+pow", b: "hide" })).includes("caught")); assert.equal(N.left, R.POWER.dog - 1);
});
test("first a fright, then a flashlight if you have one, then you're a ghost", () => {
  const N = night("clown", { b: { at: "bed", torch: 1 } }); assert(kinds(R.turn(N, { a: "go:bed", b: "stay" })).includes("flash"));
  N.preys.b.at = "bed"; assert(kinds(R.turn(N, { a: "go:bed", b: "stay" })).includes("fright")); assert(R.dist(N.preys.b.at, N.at) > 1);
  N.preys.b.at = "bed"; assert(kinds(R.turn(N, { a: "go:bed", b: "stay" })).includes("caught")); assert(kinds(R.turn(N, { a: "go:attic", b: "go:attic" })).includes("spot"));
});
test("crossing the monster in a doorway counts", () => { const N = night("clown", { b: { at: "bed" } }); assert(kinds(R.turn(N, { a: "go:bed", b: "go:attic" })).includes("fright")); });
test("slipper, balloons and walls", () => {
  let N = night("granny", { b: { at: "bath" } }); assert(!R.legal(N, "a", "go:bed+pow:lab")); assert(kinds(R.turn(N, { a: "go:bed+pow:bath", b: "stay" })).includes("fright"));
  N = night("clown", { b: { at: "bed" } }); R.turn(N, { a: "go:toys+pow", b: "stay" }); const ev = R.turn(N, { a: "go:toys", b: "go:attic" }); assert(kinds(ev).includes("pop")); assert(R.moves(N, "b").every((m) => !m.startsWith("go:")));
  N = night("ghost"); assert(!R.legal(N, "a", "go:lab")); assert(kinds(R.turn(N, { a: "go:lab+pow" })).includes("fright"));
});
test("keys open the door, and only then can you leave", () => {
  const N = night("dog", { b: { at: "hall" }, c: { at: "cellar" } }); assert(!R.legal(N, "b", "leave")); N.keys = N.need - 1; N.items.cellar = "key"; assert(R.turn(N, { a: "go:attic", c: "search" }).some((e) => e.last));
  assert(R.legal(N, "b", "leave")); R.turn(N, { a: "go:attic", b: "leave" }); assert.equal(N.preys.b.state, "out"); assert.equal(R.points(N).b, 4); assert.equal(R.points(N).c, 3);
});
test("two thousand nights stay sane, and neither side runs away with it", () => {
  for (const n of [3, 5, 8]) { let caught = 0, all = 0; for (let g = 0; g < 700; g++) { const N = R.newNight(ids.slice(0, n), "a", R.HUNTERS[g % 4]); let turns = 0;
    while (!R.ended(N)) { const p = { a: R.botHunter(N) }; for (const id of Object.keys(N.preys)) p[id] = R.botPrey(N, id); for (const id in p) if (p[id]) assert(R.legal(N, id, p[id]), p[id]); R.turn(N, p); assert(N.left >= 0 && ++turns <= R.HOURS); }
    assert(Object.values(N.items).filter((x) => x === "key").length === N.need && N.keys <= N.need); for (const v of Object.values(R.points(N))) assert(v >= 0 && Number.isInteger(v)); caught += R.ghosts(N).length; all += n - 1; }
    assert(caught / all > 0.25 && caught / all < 0.65, `${n}: ${caught / all}`); }
});
test("nonsense from a phone is never legal", () => { for (const t of R.HUNTERS) { const N = night(t); for (const x of ["", "x", "go:", "go:mars", "go:lab+pow:x", "leave", "+pow", undefined]) { assert(!R.legal(N, "a", x)); R.turn(structuredClone(N), { a: x, b: x }); } assert(!R.legal(N, "b", "go:boiler+pow")); assert(!R.legal(N, "zz", "stay")); } });
test("both languages say the same things, and nothing clashes", () => {
  assert.deepEqual(Object.keys(HUNT_EN), Object.keys(HUNT_ES)); for (const k in HUNT_EN) assert.deepEqual((HUNT_EN[k].match(/\{\w+\}/g) ?? []).sort(), (HUNT_ES[k].match(/\{\w+\}/g) ?? []).sort(), k);
  const other = readFileSync(new URL("../public/i18n.js", import.meta.url), "utf8"); for (const k in HUNT_EN) assert(!new RegExp(`[ {]${k}:`).test(other), k);
});
test("where the monster is only travels to its own phone", async () => {
  const m = new Map(), store = { get: async (k) => (m.has(k) ? JSON.parse(m.get(k)) : null), delete: async (k) => m.delete(k), setJSON: async (k, v, o) => (o?.onlyIfNew && m.has(k) ? { modified: false } : (m.set(k, JSON.stringify(v)), { modified: true })) };
  const call = async (op, body, h) => (await handle(new Request("http://x/api/" + op, body ? { method: "POST", body: JSON.stringify(body) } : { headers: h }), store)).json();
  const r = await call("create", {}), a = await call("join", { code: r.code, name: "Ana" }), b = await call("join", { code: r.code, name: "Leo" });
  await call("host", { ...r, state: { turn: "t", step: 1, hands: { [a.id]: { role: "hunter", at: "SECRETROOM" }, [b.id]: { role: "in", heart: 2 } } } });
  const see = (h) => call(`state?code=${r.code}&gid=${r.gid}`, null, h ? { "x-seat": h } : {});
  assert.equal((await see(`${a.slot}.${a.token}`)).mine.at, "SECRETROOM"); assert.equal((await see(`${b.slot}.${b.token}`)).mine.heart, 2);
  for (const h of [null, `${b.slot}.${b.token}`, `${b.slot}.${a.token}`, `${b.slot}.x`, "9.x"]) assert(!JSON.stringify(await see(h)).includes("SECRETROOM"));
});
