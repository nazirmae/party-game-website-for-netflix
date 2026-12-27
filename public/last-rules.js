// Pure rules for Last One Standing: no screen, no network.
import { shuffle } from "./rules.js"; import { SET } from "./last-set.js";
// What each challenge is about, so two of the same sort never come one after the other.
export const GROUP = { tap: "hand", stop: "time", green: "time", find: "eyes", order: "eyes", color: "brain", flip: "brain", balloon: "time", simon: "memory", count: "tv", mole: "hand", pairs: "memory", math: "brain", catch: "hand", cups: "eyes", jump: "arcade", stack: "arcade", rps: "brain", more: "eyes", swipe: "brain", aim: "time", bubble: "hand", follow: "hand", missing: "memory", both: "eyes", spell: "brain", wash: "hand", brake: "arcade", eye: "time", parade: "tv" };
for (const [k, s] of Object.entries(SET)) GROUP[k] = s.g;
export const KINDS = Object.keys(GROUP), HANDS = ["✊", "✋", "✌️"], MAXJUMP = 20000;
export const LIMIT = { tap: 6000, stop: 16000, green: 14000, find: 25000, order: 25000, color: 25000, flip: 25000, balloon: 12000, simon: 25000, count: 14000, mole: 24000, pairs: 45000, math: 30000, catch: 20000, cups: 40000, jump: 22500, stack: 30000, rps: 25000, more: 25000, swipe: 25000, aim: 20000, bubble: 25000, follow: 13000, missing: 40000, both: 35000, spell: 40000, wash: 25000, brake: 15000, eye: 25000, parade: 18000 };
for (const [k, s] of Object.entries(SET)) LIMIT[k] = s.lim;
export const LOOK = 4500, WRONG = 1000, INKS = ["#ff4b3e", "#2f8bff", "#23c06a", "#ffc52e"];
const TWINS = ["😀😎", "🐱🦁", "🍎🍅", "🐶🐻", "🌞🌝", "🍋🍌", "🐸🐢", "⚽🏀", "🙈🙉", "🍩🍪", "🐟🐠", "🌮🍕"].map((x) => [...x]), SEA = ["🐟", "🦀", "🐙", "🐢", "🐳", "🦑"];
const ZOO = [..."🐶🐱🐭🐰🦊🐻🐼🐸🐵🐔🦁🐮🐷🐙🦀🦋"];
const WORDS = [["🏠", "HOUSE", "CASA"], ["🌙", "MOON", "LUNA"], ["🐴", "HORSE", "CABALLO"], ["🧀", "CHEESE", "QUESO"], ["🍕", "PIZZA", "PIZZA"], ["🍌", "BANANA", "BANANA"], ["🐰", "RABBIT", "CONEJO"], ["🐸", "FROG", "RANA"], ["🌹", "ROSE", "ROSA"], ["⭐", "STAR", "ESTRELLA"], ["🐢", "TURTLE", "TORTUGA"], ["👑", "CROWN", "CORONA"], ["🔥", "FIRE", "FUEGO"], ["🍎", "APPLE", "MANZANA"], ["🐒", "MONKEY", "MONO"], ["🌳", "FOREST", "BOSQUE"], ["🐑", "SHEEP", "OVEJA"], ["🪑", "CHAIR", "SILLA"]];
const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (l, rnd) => l[Math.floor(rnd() * l.length)];
// A run of picks where the same answer never comes twice in a row.
const run = (n, size, rnd) => { const out = []; while (out.length < n) { const x = int(rnd, 0, size - 1); if (x !== out.at(-1)) out.push(x); } return out; };
// Everything one challenge needs. Everybody gets exactly the same one. hard goes 0, 1, 2 as the game goes on.
export function make(kind, hard = 0, rnd = Math.random) {
  if (SET[kind]) return SET[kind].make(hard, rnd);
  if (kind === "stop") return { target: int(rnd, 4, 6 + hard) * 1000 };
  if (kind === "green") return { waits: Array.from({ length: 1 + int(rnd, 0, 1 + Math.min(1, hard)) }, () => int(rnd, 1100, 2600)) };
  if (kind === "find") { const tw = shuffle(TWINS, rnd); return { boards: [4, 5, 5 + Math.min(1, hard)].map((n, i) => { const [a, b] = shuffle(tw[i], rnd); return { n, a, b, at: int(rnd, 0, n * n - 1) }; }) }; }
  if (kind === "order") return { cells: shuffle(Array.from({ length: hard ? 12 : 9 }, (_, i) => i + 1), rnd) };
  if (kind === "color") return { qs: run(6 + hard, 4, rnd).map((w) => [w, (w + int(rnd, 1, 3)) % 4]) };
  if (kind === "flip") return { qs: run(6 + hard, 4, rnd) };
  if (kind === "balloon") return { pop: int(rnd, 450, 970) };
  if (kind === "simon") return { seq: run(4 + hard, 4, rnd) };
  if (kind === "count") {
    const [e, x] = shuffle(SEA, rnd), n = int(rnd, 7, 13 + hard * 3), extra = hard ? int(rnd, 3, 7) : 0, spots = shuffle(Array.from({ length: 40 }, (_, i) => i), rnd).slice(0, n + extra), low = Math.max(1, n - int(rnd, 0, 5));
    return { e, n, dots: spots.map((s, i) => ({ e: i < n ? e : x, x: (s % 10) * 10 + int(rnd, 1, 6), y: Math.floor(s / 10) * 25 + int(rnd, 2, 9) })), opts: Array.from({ length: 6 }, (_, i) => low + i) };
  }
  if (kind === "mole") { const cells = run(13 + hard, 9, rnd); return { up: 900 - hard * 120, pops: cells.map((c, i) => [c, i > 1 && rnd() < 0.25 ? 1 : 0]) }; }
  if (kind === "pairs") { const l = shuffle(ZOO, rnd).slice(0, hard ? 6 : 4); return { cards: shuffle([...l, ...l], rnd) }; }
  if (kind === "math") return { qs: Array.from({ length: 5 + hard }, () => { const k = int(rnd, 0, hard ? 2 : 1); let a = int(rnd, 3, 9 + hard * 4), b = int(rnd, 2, 9), v = a + b; if (k === 1) { if (b > a) [a, b] = [b, a]; v = a - b; } if (k === 2) { a = int(rnd, 2, 6); b = int(rnd, 2, 5); v = a * b; } const o = new Set([v]); while (o.size < 4) o.add(Math.max(0, v + int(rnd, -4, 5))); const list = shuffle([...o], rnd); return { q: `${a} ${"+−×"[k]} ${b}`, o: list, i: list.indexOf(v) }; }) };
  if (kind === "catch") { let at = 0; return { fall: 2300 - hard * 300, drops: Array.from({ length: 16 }, (_, i) => [int(rnd, 10, 90), (at += int(rnd, 420, 720)), i > 1 && rnd() < 0.28 ? 1 : 0]) }; }
  if (kind === "cups") return { pace: 430 - hard * 70, rounds: Array.from({ length: 3 }, (_, i) => ({ ball: int(rnd, 0, 2), swaps: Array.from({ length: 4 + i + hard }, () => pick([[0, 1], [1, 2], [0, 2]], rnd)) })) };
  if (kind === "jump") return { gaps: Array.from({ length: 34 }, (_, i) => (i ? 0.72 + rnd() * 0.5 : 1.5)) };
  if (kind === "rps") return { qs: run(6 + hard, 3, rnd).map((h) => [h, hard && rnd() < 0.5 ? 0 : 1]) };
  if (kind === "more") return { qs: Array.from({ length: 5 + hard }, () => { const a = int(rnd, 9, 22), b = a + int(rnd, 3 - Math.min(hard, 1), 7 - hard); return rnd() < 0.5 ? [a, b] : [b, a]; }) };
  if (kind === "swipe") return { qs: run(8 + hard, 4, rnd).map((d, i) => [d, i > 1 && rnd() < 0.35 ? 1 : 0]) };
  if (kind === "aim") return { speed: [0.9, 1.15, 1.45].map((v) => +(v + hard * 0.2 + rnd() * 0.15).toFixed(2)) };
  if (kind === "bubble") { const s = shuffle(Array.from({ length: 24 }, (_, i) => i), rnd).slice(0, 15 + hard); return { pops: s.map((c, i) => [(c % 4) * 24 + int(rnd, 1, 6), Math.floor(c / 4) * 15.5 + int(rnd, 0, 3), i < 3 + hard ? 1 : 0]) }; }
  if (kind === "follow") return { a: +(1.1 + rnd() * 0.5 + hard * 0.15).toFixed(2), b: +(1.6 + rnd() * 0.5 + hard * 0.15).toFixed(2), c: +(rnd() * 6).toFixed(2) };
  if (kind === "missing") return { see: 3000 - hard * 300, qs: Array.from({ length: 3 }, (_, i) => { const l = shuffle(ZOO, rnd), n = 4 + i + Math.min(hard, 1), all = l.slice(0, n), gone = pick(all, rnd); return { all, gone, o: shuffle([gone, ...l.slice(n, n + 3)], rnd) }; }) };
  if (kind === "both") return { qs: Array.from({ length: 4 }, () => { const n = 5 + Math.min(hard, 1), l = shuffle(ZOO, rnd); return [shuffle([l[0], ...l.slice(1, n)], rnd), shuffle([l[0], ...l.slice(n, 2 * n - 1)], rnd)]; }) };
  if (kind === "spell") return { words: shuffle(WORDS, rnd).slice(0, 2 + Math.min(1, hard)).map(([e, en, es]) => { const mix = (w) => { let m = w; while (m === w) m = shuffle([...w], rnd).join(""); return { w, mix: m }; }; return { e, en: mix(en), es: mix(es) }; }) };
  if (kind === "wash") return { e: pick(["🏝️", "🐳", "🦜", "🍕", "🏆"], rnd) };
  if (kind === "brake") return { v: +(0.08 + rnd() * 0.08).toFixed(3), acc: +(0.1 + rnd() * 0.12 + hard * 0.03).toFixed(3) };
  if (kind === "eye") return { goals: shuffle(Array.from({ length: 17 }, (_, i) => 10 + i * 5), rnd).slice(0, 3).map((x) => x + int(rnd, -2, 2)) };
  if (kind === "parade") { const l = shuffle(ZOO, rnd), n = 5 + hard, line = l.slice(0, n), k = int(rnd, 1, n - 2); return { line, right: line[k], e: "#" + (k + 1), opts: shuffle([line[k], ...shuffle(line.filter((_, i) => i !== k), rnd).slice(0, 4), l[n]], rnd) }; }
  return {};
}
// Phones send one whole number. Bigger value = better, whatever the challenge measures.
export const pack = (main, ms) => main * 100000 + Math.min(99999, Math.max(0, Math.round(ms)));
const open = (n) => [Math.floor(n / 100000), n % 100000];
// Challenges where a bigger number is simply better, and how the big screen writes it.
export const SCORE = { tap: (n) => n, balloon: (n) => Math.round(n / 10) + "%", mole: (n) => n + " 🐹", catch: (n) => n + " 🍌", jump: (n) => (n >= MAXJUMP ? "🏁" : (n / 1000).toFixed(1) + " s"), stack: (n) => Math.floor(n / 1000) + " 🧱", aim: (n) => n + "/300", follow: (n) => (n / 10).toFixed(0) + "%", brake: (n) => ((1000 - n) / 10).toFixed(1) + " m", eye: (n) => (n === 300 ? "🎯" : "±" + (300 - n)) };
for (const [k, s] of Object.entries(SET)) if (s.up) SCORE[k] = s.lb;
export function value(kind, spec, r) {
  if (!r || !r.ok) return null;
  if (kind === "parade") { const [i, late] = open(r.n); return -pack(spec.opts[i] === spec.right ? 0 : 1, late); }
  if (kind in SCORE) return r.n;
  if (kind === "stop") return -Math.abs(r.n - spec.target);
  if (kind === "simon" || kind === "cups") return pack(open(r.n)[0], 99999 - open(r.n)[1]);
  if (kind === "count") return -pack(Math.abs(open(r.n)[0] - spec.n), open(r.n)[1]);
  return -r.n;
}
export const valid = (n) => Number.isInteger(n) && n >= 0 && n < 1e8;
export function label(kind, spec, r) {
  if (!r) return "💤"; if (!r.ok) return kind === "balloon" || kind === "brake" || SET[kind]?.boom ? "💥" : "❌";
  if (SET[kind]?.lb) return SET[kind].lb(r.n, spec);
  if (kind in SCORE) return String(SCORE[kind](r.n)); if (kind === "cups") return open(r.n)[0] + "/" + spec.rounds.length; if (kind === "parade") return spec.opts[open(r.n)[0]] ?? "❌"; if (kind === "count") return String(open(r.n)[0]);
  if (kind === "simon") return open(r.n)[0] + "/" + spec.seq.length; return (r.n / 1000).toFixed(2) + " s";
}
export const cutFor = (alive) => (alive <= 3 ? 1 : alive <= 5 ? 2 : 3);
// Who loses a heart. No result always does. Then the worst, but never whoever did best, and a full tie is safe.
export function losers(alive, vals) {
  const none = alive.filter((id) => vals[id] == null), rest = alive.filter((id) => vals[id] != null), out = [...none], steps = [...new Set(rest.map((id) => vals[id]))].sort((a, b) => a - b);
  for (const v of steps.slice(0, -1)) { const g = rest.filter((id) => vals[id] === v); if (out.length && out.length + g.length > cutFor(alive.length)) break; out.push(...g); }
  return out;
}
export function best(ids, vals) { const l = ids.filter((id) => vals[id] != null), m = Math.max(...l.map((id) => vals[id])); return l.filter((id) => vals[id] === m); }
// Never the same challenge twice until all of them have been played, and never two of the same sort in a row.
export function next(bag, last, rnd = Math.random) { const b = bag.length ? [...bag] : shuffle(KINDS, rnd); let i = b.findIndex((k) => GROUP[k] !== GROUP[last]); if (i < 0) i = Math.max(0, b.findIndex((k) => k !== last)); const [k] = b.splice(i, 1); return [k, b]; }
