// Pure rules for Heist Crew: no screen, no network. A place has locks, a lock has steps, a step is one puzzle.
import { shuffle } from "./rules.js"; import { MORE } from "./heist-more.js";
export const GRACE = 1200, WARN = 2600, HOLD = 3500, DUCK = 8000;
export const WIRES = ["red", "blue", "green", "yellow", "purple", "orange"], SIGNS = ["⭐", "🌙", "❤️", "🍀", "🔔", "⚡"], DIALS = ["🦁", "🐸", "🐙", "🦉", "🐝", "🐢", "🦊", "🐼"];
// Four parts to every place: getting there, inside, the robbery and the way out. Each part: its drawing, then its two puzzles.
export const MAPS = [
  { id: "white", icon: "🏛️", pay: 1000, prize: "🔴", locks: [["🛣️", "drive", "quiz"], ["🎤", "mime", "suspect"], ["🔴", "diff", "code"], ["🏃", "clap", "carry"]] },
  { id: "korea", icon: "🚀", pay: 5000, prize: "🕶️", locks: [["🎖️", "count", "drive"], ["👏", "clap", "suspect"], ["🕶️", "lasers", "order"], ["🚀", "cipher", "sync"]] },
  { id: "maduro", icon: "🚁", pay: 10000, prize: "🧳", locks: [["⛽", "pipes", "maze"], ["📹", "count", "lasers"], ["🔑", "mime", "wires"], ["🚁", "scale", "drive"]] },
  { id: "castro", icon: "🌴", pay: 25000, prize: "🏆", locks: [["🏘️", "quiz", "pipes"], ["📻", "dials", "sync"], ["🏆", "common", "diff"], ["🚗", "carry", "drive"]] },
  { id: "capture", icon: "🪤", pay: 50000, prize: "💡", locks: [["🕯️", "cipher", "memory"], ["⚡", "pipes", "count"], ["🪑", "suspect", "clap"], ["🪤", "quiz", "sync"]] },
];
// Tight, but with room to talk. A mistake costs five seconds. When it runs out the police get one step closer, and the puzzle carries on where it was.
const TIME = { drive: 75, quiz: 95, mime: 85, suspect: 75, diff: 65, code: 80, clap: 75, carry: 70, count: 80, lasers: 95, order: 80, cipher: 85, sync: 65, pipes: 85, maze: 100, wires: 75, scale: 100, dials: 85, common: 85, memory: 80 };
export const POLICE = 3, SLIP = 5000, clockFor = (kind, hard = 0) => (TIME[kind] + hard * 3) * 1000;
export const OLD = ["order", "memory", "wires", "code", "dials", "scale", "common", "maze"], KINDS = [...OLD, ...Object.keys(MORE)], LIVE = ["clap", "carry", "drive", "sync"];
const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
// Hands things out one by one. If there are more people than things, some people get a copy.
const share = (things, ids) => { const out = Object.fromEntries(ids.map((id) => [id, []])); for (let i = 0; i < Math.max(things.length, ids.length); i++) out[ids[i % ids.length]].push(things[i % things.length]); return out; };

// ids: who is playing. nth: how many puzzles came before, so the special jobs go around. hard: 0 (the first place) to 4.
export function make(kind, ids, nth, hard, icons, rnd = Math.random, extra = {}) {
  const P = ids.length, boss = ids[nth % P], rest = ids.filter((id) => id !== boss), s = { kind, at: 0, rev: 0, help: 0, done: false };
  if (MORE[kind]) { MORE[kind].make(s, { ids, nth, hard, icons: icons.filter((k) => !WIRES.includes(k)), rnd, ...extra }); return s; }
  if (kind === "order" || kind === "memory") {
    const n = kind === "order" ? Math.max(P, 3 + Math.ceil(hard / 2)) : Math.max(Math.min(P, 6), 3 + Math.floor(hard / 2)), bag = shuffle(icons.filter((k) => !WIRES.includes(k)), rnd), who = shuffle(ids, rnd), size = Math.max(3, Math.ceil(n / P)), keys = Object.fromEntries(ids.map((id) => [id, []])), clues = Object.fromEntries(ids.map((id) => [id, []]));
    s.seq = bag.splice(0, n); s.seq.forEach((k, i) => { keys[who[i % P]].push(k); clues[who[(i + 1) % P]].push({ p: i + 1, k }); });
    for (const id of ids) keys[id] = shuffle([...keys[id], ...bag.splice(0, size - keys[id].length)], rnd);
    s.keys = keys; if (kind === "order") s.clues = Object.fromEntries(ids.map((id) => [id, shuffle(clues[id], rnd)]));
  } else if (kind === "wires") {
    const n = Math.min(6, 4 + Math.floor(hard / 2)); s.seq = shuffle(WIRES, rnd).slice(0, n); s.wires = shuffle(s.seq, rnd); s.boss = boss;
    s.clues = share(shuffle(s.seq.slice(1).map((b, i) => ({ a: s.seq[i], b })), rnd), rest);
  } else if (kind === "code") {
    const n = hard < 2 ? 3 : 4; s.boss = boss; s.code = Array.from({ length: n }, () => int(rnd, 1, 9)); s.tries = null;
    s.clues = share(shuffle(s.code.map((d, i) => (i && s.code[i - 1] !== d && rnd() < 0.3 + hard * 0.12 ? { p: i + 1, q: i, diff: d - s.code[i - 1] } : { p: i + 1, d })), rnd), rest);
  } else if (kind === "dials") {
    const each = P < 4 ? 2 : 1, names = shuffle(DIALS, rnd).slice(0, P * each); s.mine = Object.fromEntries(ids.map((id, i) => [id, names.slice(i * each, i * each + each)]));
    s.goal = Object.fromEntries(names.map((l) => [l, int(rnd, 0, SIGNS.length - 1)])); s.val = Object.fromEntries(ids.map((id) => [id, s.mine[id].map((l) => (s.goal[l] + int(rnd, 1, SIGNS.length - 1)) % SIGNS.length).join("")]));
    s.clues = Object.fromEntries(ids.map((id, i) => [id, s.mine[ids[(i + 1) % P]].map((l) => ({ l, s: s.goal[l] }))]));
  } else if (kind === "scale") {
    const bag = shuffle(icons.filter((k) => !WIRES.includes(k)), rnd); s.items = Object.fromEntries(ids.map((id) => [id, bag.splice(0, 3).map((k) => ({ k, w: int(rnd, 1, 5 + hard) }))]));
    const pick = ids.map((id) => { const m = int(rnd, 1, 6); return [id, m]; }); s.goal = pick.reduce((t, [id, m]) => t + s.items[id].reduce((x, it, i) => x + (m >> i & 1 ? it.w : 0), 0), 0); s.used = pick.reduce((t, [, m]) => t + (m & 1) + (m >> 1 & 1) + (m >> 2 & 1), 0); s.val = Object.fromEntries(ids.map((id) => [id, "000"]));
  } else if (kind === "common") {
    const m = Math.min(8, 5 + Math.ceil(hard / 2)), bag = shuffle(icons.filter((k) => !WIRES.includes(k)), rnd), M = Math.max(m + 3, 2 * (m - 1)); s.goal = bag[0]; const pool = bag.slice(1, M + 1);
    // Every wrong picture is missing from at least one phone.
    s.cells = Object.fromEntries(ids.map((id, i) => [id, shuffle([s.goal, ...shuffle(pool.filter((_, j) => j % P !== i), rnd).slice(0, m - 1)], rnd)])); s.val = Object.fromEntries(ids.map((id) => [id, ""]));
  } else if (kind === "maze") {
    const w = 5 + (hard > 1 ? 1 : 0) + (hard > 3 ? 1 : 0), h = 4 + (hard > 2 ? 1 : 0), path = new Set([0]); let x = 0, y = 0;
    while (x < w - 1 || y < h - 1) { if (y === h - 1 || (x < w - 1 && rnd() < 0.5)) x++; else y++; path.add(y * w + x); }
    // Mirrored half of the time, so the way out isn't always down and to the right.
    const flip = rnd() < 0.5, turn = (c) => (flip ? Math.floor(c / w) * w + (w - 1 - (c % w)) : c), free = shuffle(Array.from({ length: w * h }, (_, i) => i).filter((c) => !path.has(c)), rnd), traps = free.slice(0, Math.round(free.length * 0.75)).map(turn);
    const who = [boss, ...rest], jobs = P < 3 ? ["udlr"] : P < 5 ? ["ud", "lr"] : ["u", "d", "l", "r"], maps = who.slice(jobs.length);
    Object.assign(s, { w, h, start: turn(0), pos: turn(0), goal: turn(w * h - 1), traps, seen: [], moves: Object.fromEntries(jobs.map((j, i) => [who[i], j])), maps: Object.fromEntries(maps.map((id, i) => [id, traps.filter((_, j) => j % maps.length === i)])) });
  }
  return s;
}
// One tap from one phone. Tells what happened: good, bad, again, done or null.
export function tap(s, id, ch) {
  if (s.done) return null; if (MORE[s.kind]) return MORE[s.kind].tap?.(s, id, ch) ?? null; const step = (ok) => { if (!ok) return "bad"; s.at++; if (s.at >= s.seq.length) s.done = true; return s.done ? "done" : "good"; };
  if (s.kind === "memory" && ch === "r") return "again";
  if (s.kind === "order" || s.kind === "memory") { const k = s.keys[id]?.[+ch]; return !k || s.seq.indexOf(k) >= 0 && s.seq.indexOf(k) < s.at ? null : step(k === s.seq[s.at]); }
  if (s.kind === "wires") { const k = id === s.boss && s.wires[+ch]; return !k || s.seq.indexOf(k) < s.at ? null : step(k === s.seq[s.at]); }
  if (s.kind === "maze") {
    if (!s.moves[id]?.includes(ch)) return null; const x = s.pos % s.w + (ch === "r") - (ch === "l"), y = Math.floor(s.pos / s.w) + (ch === "d") - (ch === "u"); if (x < 0 || y < 0 || x >= s.w || y >= s.h) return null;
    const to = y * s.w + x; if (s.traps.includes(to)) { if (!s.seen.includes(to)) s.seen.push(to); s.pos = s.start; return "bad"; } s.pos = to; s.done = to === s.goal; return s.done ? "done" : "good";
  }
  return null;
}
// Time goes by in the ones that move on their own.
export const tick = (s, dt, rnd = Math.random) => (s.done ? null : MORE[s.kind]?.tick?.(s, dt, rnd) ?? null);
export function tryCode(s, id, text) { if (s.kind === "count" && !s.done) return MORE.count.type(s, id, text); if (s.done || s.kind !== "code" || id !== s.boss || !/^\d+$/.test(text) || text.length !== s.code.length) return null; s.tries = text; s.done = text === s.code.join(""); return s.done ? "done" : "bad"; }
// Dials, weights and picks: the phone sends how it stands now.
export function set(s, id, v) {
  if (MORE[s.kind]) return s.done ? null : MORE[s.kind].set?.(s, id, v) ?? null;
  if (s.done || s.val?.[id] === undefined || s.val[id] === v) return null; const all = () => Object.keys(s.val);
  if (s.kind === "dials") { if (v.length !== s.mine[id].length || !/^[0-5]+$/.test(v)) return null; s.val[id] = v; s.done = rightDials(s) === Object.keys(s.goal).length; return s.done ? "done" : "good"; }
  if (s.kind === "scale") { if (!/^[01]{3}$/.test(v)) return null; s.val[id] = v; s.done = total(s) === s.goal; return s.done ? "done" : "good"; }
  if (s.kind === "common") { if (v !== "" && !s.cells[id][+v]) return null; s.val[id] = v; if (all().some((x) => s.val[x] === "")) return "good"; s.done = all().every((x) => s.cells[x][+s.val[x]] === s.goal); return s.done ? "done" : "bad"; }
  return null;
}
export const total = (s) => Object.entries(s.val).reduce((t, [id, v]) => t + s.items[id].reduce((x, it, i) => x + (v[i] === "1" ? it.w : 0), 0), 0);
export const rightDials = (s) => Object.entries(s.mine).reduce((t, [id, l]) => t + l.filter((n, i) => +s.val[id][i] === s.goal[n]).length, 0);
export const isTap = (kind) => !["dials", "scale", "common", "suspect", "quiz", "mime"].includes(kind);
// First ask shows something useful on the big screen, the second one opens it.
export function help(s, rnd = Math.random) { s.help++; if (s.help > 1) s.done = true; else MORE[s.kind]?.help(s, rnd); return s.done; }
// Only what this phone needs to draw.
export function view(s, id) {
  if (MORE[s.kind]) return { ...MORE[s.kind].view(s, id), rev: s.rev };
  const ok = (k) => { const i = s.seq.indexOf(k); return i >= 0 && i < s.at; };
  if (s.kind === "order" || s.kind === "memory") return { clues: (s.clues?.[id] ?? []).map((c) => ({ ...c, ok: c.p <= s.at })), keys: s.keys[id].map((k) => ({ k, ok: ok(k) })) };
  if (s.kind === "wires") return { clues: (s.clues[id] ?? []).map((c) => ({ ...c, ok: ok(c.b) })), wires: id === s.boss ? s.wires.map((k) => ({ k, ok: ok(k) })) : null };
  if (s.kind === "code") return { clues: s.clues[id] ?? [], pad: id === s.boss ? s.code.length : 0 };
  if (s.kind === "dials") return { clues: s.clues[id], mine: s.mine[id], val: s.val[id] };
  if (s.kind === "scale") return { items: s.items[id], val: s.val[id] };
  if (s.kind === "common") return { cells: s.cells[id], val: s.val[id] };
  return { w: s.w, h: s.h, pos: s.pos, goal: s.goal, traps: s.maps[id] ?? null, part: Object.keys(s.maps).length > 1, moves: s.moves[id] ?? "" };
}
// "12:0312": twelve taps so far, and the latest of them. Values are sent as they are.
export function fresh(say, got) { const m = /^(\d{1,5}):([\w]*)$/.exec(String(say)); if (!m || +m[1] <= got) return null; return { count: +m[1], taps: m[2].slice(-Math.min(m[2].length, +m[1] - got)) }; }
export const stars = (oops, steps) => (oops <= steps ? 3 : oops <= steps * 2 ? 2 : 1);
