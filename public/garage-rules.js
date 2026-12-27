// Garage Wars: the rules without any drawing, so they can be tested.
import { shuffle } from "./rules.js"; import { ALL, BOXES, CATS, LABELS, OWNERS, thing } from "./garage-stuff.js";
export const LENGTHS = [5, 8, 12], START = 2000, PAY = 200, LATE = 200, OPEN = 50, GUESS = 100, AWARD = 300, GOOD = 0.4;
export const TWISTS = ["dark", "quick", "sealed", "double", "boxes"], LOOK = { dark: 25, quick: 10, grand: 32 };
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
// The first garage is a plain one and the last is the big one; no two alike in between until all have been out.
export function plan(n, rnd = Math.random) { let bag = shuffle(TWISTS, rnd); return Array.from({ length: n }, (_, i) => { if (!i) return "plain"; if (i === n - 1) return "grand"; if (!bag.length) bag = shuffle([...TWISTS, "plain"], rnd); return bag.pop(); }); }
// Things and owners nobody has seen lately come first.
const fresh = (list, seen, rnd) => { const at = (x) => seen.lastIndexOf(x); return shuffle(list, rnd).sort((a, b) => at(a) - at(b)); };
export function fill(twist, seen = [], rnd = Math.random) {
  const o = fresh(OWNERS.map((_, i) => "o" + i), seen, rnd)[0], cat = OWNERS[+o.slice(1)][0], big = twist === "grand", open = twist === "boxes" ? 2 : big ? 7 : 5, shut = twist === "boxes" ? 5 : big ? 3 : 2;
  const mine = fresh(ALL.filter((x) => x.cat === cat).map((x) => x.id), seen, rnd), rest = fresh(ALL.filter((x) => x.cat !== cat).map((x) => x.id), seen, rnd), odd = fresh(BOXES.map((x) => x.id), seen, rnd), same = twist === "boxes" ? 1 : big ? 4 : 3;
  const ids = [...mine.slice(0, same), ...rest.slice(0, open - same)], hid = Array.from({ length: shut }, (_, i) => (rnd() < 0.7 ? odd[i] : rest[open - same + i])), tags = shuffle(LABELS.map((_, i) => i), rnd), x2 = twist === "double" || big ? 2 : 1;
  const make = (id, box) => { const x = thing(id), k = x.o.length > 1 && rnd() >= GOOD ? 1 : 0, b = x.o[k].v, v = Math.abs(b) < 30 ? b : Math.round((b * (0.85 + rnd() * 0.3)) / 10) * 10; return { id, k, v: v * x2, box }; };
  return { tw: twist, o: +o.slice(1), it: [...shuffle(ids, rnd).map((id) => make(id, null)), ...hid.map((id, i) => make(id, tags[i]))] };
}
export const worth = (g) => g.it.reduce((s, x) => s + x.v, 0);
export const best = (id, g) => Math.max(...thing(id).o.map((x) => x.v)) * (g.tw === "double" || g.tw === "grand" ? 2 : 1); // the most it could be worth, more or less
export const names = (g) => ["o" + g.o, ...g.it.map((x) => x.id)];
// Everybody knows something different, for as long as there is enough to know.
export function tips(ids, g, rnd = Math.random) { const each = ids.length < 4 ? 2 : 1, out = Object.fromEntries(ids.map((id) => [id, []])); let bag = []; for (let r = 0; r < each; r++) for (const id of shuffle(ids, rnd)) { if (!bag.some((i) => !out[id].includes(i))) bag = shuffle(g.it.map((_, i) => i), rnd); const j = bag.findIndex((i) => !out[id].includes(i)); out[id].push(bag.splice(j, 1)[0]); } return out; }
export const step = (sec) => (sec > 60 ? 100 : sec > 35 ? 50 : 25);
export const raises = (now, inc, money) => { const from = now || 0, l = now ? [inc, inc * 2, inc * 4, inc * 10] : [OPEN, 100, 200, 500]; return [...new Set(l.map((x) => from + x))].filter((x) => x <= money); };
export const okBid = (x, now, inc, money) => Number.isInteger(x) && x <= money && x >= (now ? now + inc : OPEN);
export function sealed(bids, rnd = Math.random) { const l = shuffle(Object.entries(bids).filter(([, v]) => v >= OPEN), rnd).sort((a, b) => b[1] - a[1]); return l.length ? { id: l[0][0], pay: l[0][1] } : null; }
// The poorest get a little more, so nobody is out of the game.
export const payday = (ids, money) => { const low = Math.min(...ids.map((id) => money[id])), all = ids.every((id) => money[id] === low); return Object.fromEntries(ids.map((id) => [id, PAY + (!all && money[id] === low ? LATE : 0)])); };
export function awards(ids, got) { return CATS.map((c) => { const n = (id) => got[id]?.[c] ?? 0, top = Math.max(0, ...ids.map(n)); return { c, n: top, ids: top > 1 ? ids.filter((id) => n(id) === top) : [] }; }); }
