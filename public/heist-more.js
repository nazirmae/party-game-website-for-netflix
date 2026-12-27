// Twelve more kinds of puzzle for Heist Crew. Each one: make it, a tap or a pick from a phone, time passing, what a phone sees, a hint.
import { shuffle } from "./rules.js";
const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1)), by = (ids, f) => Object.fromEntries(ids.map((id, i) => [id, f(id, i)]));
const share = (things, ids) => { const out = by(ids, () => []); for (let i = 0; i < Math.max(things.length, ids.length); i++) out[ids[i % ids.length]].push(things[i % things.length]); return out; };
export const PEOPLE = ["👵", "🧔", "👨‍🍳", "🤠"], RIDES = ["🚲", "🚌", "🛵", "🚕"], GIFTS = ["🍕", "🧀", "🎸", "🐔"], ACTS = ["🐒", "🏊", "🎸", "🚗", "🥊", "💃", "🎣", "🧟", "🐔", "🏋️", "😴", "🤳", "🧹", "🪥", "✈️", "👶", "🐍", "🤠", "⚽", "🎤", "🐘", "🥶"];
export const SIGNAL = ["▲", "●", "■", "✚", "★", "♥", "☾", "⬟", "◆", "♣", "☂", "♫"], ABC = "ABCDEFGHILMNOPRSTU", LOOKS = ["🧢", "🎩"], LANES = 4, UPTO = 4, SPAN = 3200;
// Pipe pieces: which sides are open. 1 up, 2 right, 4 down, 8 left.
export const spin = (m) => ((m << 1) & 15) | (m >> 3); const SHAPES = [5, 3, 7];
export function flow(s) { const wet = [], go = (c, side) => { if (wet.includes(c) || !(s.tiles[c] & side)) return; wet.push(c); const x = c % s.w, y = Math.floor(c / s.w); for (const [d, X, Y, back] of [[1, x, y - 1, 4], [2, x + 1, y, 8], [4, x, y + 1, 1], [8, x - 1, y, 2]]) if (s.tiles[c] & d && X >= 0 && Y >= 0 && X < s.w && Y < s.h) go(Y * s.w + X, back); }; go(s.from * s.w, 8); return { wet, out: wet.includes(s.to * s.w + s.w - 1) && !!(s.tiles[s.to * s.w + s.w - 1] & 2) }; }
export const lit = (s) => s.on.filter(Boolean).length;
// Everybody picks. Once all have, it's right or it isn't, and whoever missed picks again.
const poll = (s, ids, id, v, right, max) => { if (!ids.includes(id) || (v !== "" && !(/^\d{1,2}$/.test(v) && +v < max)) || s.val[id] === v || s.sure?.[id]) return null; s.val[id] = v; if (ids.some((x) => s.val[x] === "")) return "good"; if (ids.every((x) => +s.val[x] === right)) return "yes"; s.rev++; return "bad"; };

export const MORE = {
  // Who is it? Everybody knows one thing about the person.
  suspect: {
    make(s, { ids, hard, rnd }) {
      const n = 8 + 2 * Math.min(2, Math.floor(hard / 2) + 0), key = (p) => p.join(""), one = () => [int(rnd, 0, 1), int(rnd, 0, 1), int(rnd, 0, 2), int(rnd, 0, 2)], who = one(), all = [who];
      // For every clue there is somebody who fits all the others: no clue can be skipped.
      who.forEach((v, i) => { const p = [...who]; p[i] = i < 2 ? 1 - v : (v + int(rnd, 1, 2)) % 3; all.push(p); });
      while (all.length < n) { const p = one(); if (!all.some((q) => key(q) === key(p))) all.push(p); }
      s.people = shuffle(all, rnd); s.goal = s.people.indexOf(who); s.out = []; s.clues = share(shuffle(who.map((v, i) => "gmht"[i] + v), rnd), ids); s.val = by(ids, () => "");
    },
    set(s, id, v) { const ids = Object.keys(s.val), r = poll(s, ids, id, v, s.goal, s.people.length); if (r === "yes") return (s.done = true), "done"; if (r === "bad") { const picks = Object.values(s.val); if (new Set(picks).size === 1) s.out.push(+picks[0]); s.val = by(ids, () => ""); } return r; },
    view: (s, id) => ({ facts: s.clues[id], n: s.people.length, val: s.val[id], out: s.out }),
    help(s, rnd) { s.out.push(...shuffle(s.people.map((_, i) => i).filter((i) => i !== s.goal && !s.out.includes(i)), rnd).slice(0, Math.ceil(s.people.length / 2))); s.rev++; },
  },
  // A guard asks. The answer takes two clues, and they are on different phones.
  quiz: {
    make(s, { ids, hard, rnd }) {
      const ride = shuffle([0, 1, 2, 3], rnd), gift = shuffle([0, 1, 2, 3], rnd), n = hard > 2 ? 3 : 2; s.ask = shuffle([0, 1, 2, 3], rnd).slice(0, n); s.ans = s.ask.map((p) => gift[ride[p]]); s.from = s.ask.map((p) => ride[p]); s.out = [];
      const a = shuffle(ride.map((r, p) => ({ p, r })), rnd), b = shuffle(gift.map((g, r) => ({ r, g })), rnd); s.clues = by(ids, () => []);
      // The second half of every answer goes to somebody else.
      a.forEach((c, i) => s.clues[ids[i % ids.length]].push(c)); for (const c of b) { const has = ids.filter((id) => !s.clues[id].some((x) => x.p !== undefined && x.r === c.r)).sort((x, y) => s.clues[x].length - s.clues[y].length); s.clues[has[0]].push(c); }
      for (const id of ids) if (!s.clues[id].length) s.clues[id].push(a[int(rnd, 0, 3)]); s.val = by(ids, () => "");
    },
    set(s, id, v) { const ids = Object.keys(s.val), r = poll(s, ids, id, v, s.ans[s.at], 4); if (r === "yes") { s.at++; s.rev++; s.out = []; s.val = by(ids, () => ""); s.done = s.at >= s.ask.length; return s.done ? "done" : "good"; } if (r === "bad") s.val = by(ids, () => ""); return r; },
    view: (s, id) => ({ links: s.clues[id], who: s.ask[Math.min(s.at, s.ask.length - 1)], opts: 4, val: s.val[id], out: s.out }),
    help(s, rnd) { s.out = shuffle([0, 1, 2, 3].filter((i) => i !== s.ans[s.at]), rnd).slice(0, 2); s.rev++; },
  },
  // One acts it out without a word, the others guess.
  mime: {
    make(s, { ids, nth, hard, rnd }) { const bag = shuffle(ACTS, rnd), n = hard > 2 ? 3 : 2; s.rounds = Array.from({ length: n }, (_, i) => { const goal = bag.pop(); return { by: ids[(nth + i) % ids.length], goal, opts: shuffle([goal, ...shuffle(ACTS.filter((x) => x !== goal), rnd).slice(0, 8)], rnd) }; }); s.ids = ids; s.out = []; s.sure = {}; s.val = by(ids, () => ""); },
    set(s, id, v) {
      const now = s.rounds[s.at], ids = s.ids.filter((x) => x !== now.by), right = now.opts.indexOf(now.goal), r = poll(s, ids, id, v, right, 9);
      if (r === "yes") { s.at++; s.rev++; s.out = []; s.sure = {}; s.val = by(s.ids, () => ""); s.done = s.at >= s.rounds.length; return s.done ? "done" : "good"; }
      if (r === "bad") for (const x of ids) { if (+s.val[x] === right) s.sure[x] = 1; else s.val[x] = ""; } return r;
    },
    view(s, id) { const now = s.rounds[Math.min(s.at, s.rounds.length - 1)]; return now.by === id ? { act: now.goal } : { guess: now.opts, val: s.val[id], out: s.out, sure: !!s.sure[id] }; },
    help(s, rnd) { const now = s.rounds[s.at]; s.out = shuffle(now.opts.map((_, i) => i).filter((i) => now.opts[i] !== now.goal), rnd).slice(0, 5); s.rev++; },
  },
  // The big screen has a fake. The phones have pieces of the real one.
  diff: {
    make(s, { ids, hard, icons, rnd }) {
      s.w = 4 + (hard > 1 ? 1 : 0); s.h = 3; const n = s.w * s.h, bag = shuffle(icons, rnd), real = Array.from({ length: n }, (_, i) => bag[i]), cells = shuffle(real.map((_, i) => i), rnd), P = ids.length;
      s.real = real; s.mine = by(ids, (_, i) => cells.filter((_, j) => j % P === i).sort((a, b) => a - b)); const k = Math.min(n, Math.max(3 + Math.floor(hard / 2), Math.min(P, 6))), owners = shuffle(ids, rnd); s.bad = []; for (let i = 0; i < k; i++) { const own = owners[i % P], free = s.mine[own].filter((c) => !s.bad.includes(c)); if (free.length) s.bad.push(free[int(rnd, 0, free.length - 1)]); }
      s.fake = real.map((x, i) => (s.bad.includes(i) ? bag[n + s.bad.indexOf(i)] : x)); s.hit = [];
    },
    tap(s, id, ch) { const c = s.mine[id]?.[parseInt(ch, 36)]; if (c === undefined || s.hit.includes(c)) return null; if (!s.bad.includes(c)) return "bad"; s.hit.push(c); s.done = s.hit.length === s.bad.length; return s.done ? "done" : "good"; },
    view: (s, id) => ({ real: s.mine[id].map((c) => ({ c, k: s.real[c], ok: s.hit.includes(c) })) }),
    help(s) { s.tip = s.bad.filter((c) => !s.hit.includes(c)).slice(0, 2); },
  },
  // Move only when it's safe. Everybody's taps fill the bar.
  clap: {
    make(s, { ids, hard }) { s.need = ids.length * (26 + hard * 3); s.n = 0; s.go = false; s.left = 4500; s.since = 0; s.mine = by(ids, () => 0); s.oops = []; },
    tap(s, id) { if (s.mine[id] === undefined) return null; if (s.go) { if (s.mine[id] >= 13) return null; s.mine[id]++; s.n++; if (s.n >= s.need) s.done = true; return s.done ? "done" : null; } if (s.since < 1600 || s.oops.includes(id) || s.first === undefined) return null; s.oops.push(id); s.n = Math.max(0, s.n - Math.ceil(s.need * 0.08)); return "bad"; },
    tick(s, dt, rnd) { s.left -= dt; s.since += dt; if (s.left > 0) return null; s.first = 1; s.go = !s.go; s.since = 0; s.left = s.go ? int(rnd, 4200, 6000) : int(rnd, 3400, 4600); s.oops = []; for (const id in s.mine) s.mine[id] = 0; return "turn"; },
    view: () => ({ clap: 1 }), help(s) { s.need = Math.max(s.n + 1, Math.ceil(s.need * 0.7)); },
  },
  // A tray that never stays still: half the crew pushes left, the other half right.
  carry: {
    make(s, { ids, nth, hard }) { s.side = by(ids, (_, i) => ((i + nth) % 2 ? 1 : -1)); s.tilt = 0; s.wind = 0; s.push = 0.12 + hard * 0.012; s.turn = 3500; s.go = 0; },
    tap(s, id) { const d = s.side[id]; if (!d) return null; s.tilt += (d * 0.32) / (1 + Object.values(s.side).filter((x) => x === d).length); return null; },
    tick(s, dt, rnd) { s.turn -= dt; if (s.turn <= 0) { s.wind = (s.wind > 0 ? -1 : s.wind < 0 ? 1 : rnd() < 0.5 ? 1 : -1) * (rnd() < 0.75 ? 1 : -1); s.turn = int(rnd, 2600, 4800); } s.tilt += ((s.wind * s.push + s.tilt * 0.1) * dt) / 1000; if (Math.abs(s.tilt) >= 1) { s.tilt = 0; s.wind = 0; s.turn = 3000; s.go = Math.max(0, s.go - 0.2); return "bad"; } if (Math.abs(s.tilt) < 0.62) s.go += dt / 24000; if (s.go >= 1) { s.done = true; return "done"; } return null; },
    view: (s, id) => ({ side: s.side[id] }), help(s) { s.push *= 0.55; },
  },
  // How many are there? Every phone is a different camera.
  count: {
    make(s, { ids, nth, hard, rnd, set = ["💂", "🐕", "📦"] }) { s.boss = ids[nth % ids.length]; s.set = set; const most = Math.min(5, 3 + Math.ceil(hard / 2)); s.cams = by(ids, () => { const things = set.flatMap((k) => Array(int(rnd, k === set[0] ? 1 : 0, most - (ids.length > 5 ? 1 : 0))).fill(k)).slice(0, 12); return shuffle([...things, ...Array(12 - things.length).fill("")], rnd); }); s.ask = shuffle(set, rnd).slice(0, 2); s.tries = null; },
    total: (s, k) => Object.values(s.cams).flat().filter((x) => x === k).length,
    type(s, id, text) { if (id !== s.boss || !/^\d{1,2}$/.test(text)) return null; s.tries = +text; if (s.tries !== MORE.count.total(s, s.ask[s.at])) return "bad"; s.at++; s.rev++; s.tries = null; s.tip = null; s.done = s.at >= s.ask.length; return s.done ? "done" : "good"; },
    view: (s, id) => ({ cam: s.cams[id], pad: id === s.boss ? 2 : 0, short: 1 }),
    help(s, rnd) { const n = MORE.count.total(s, s.ask[s.at]), a = Math.max(0, n - int(rnd, 0, 2)); s.tip = [a, a + 2]; },
  },
  // Every switch flips more than one light. Get them all off.
  lasers: {
    make(s, { ids, hard, rnd }) {
      const L = 4 + Math.floor(hard / 2), each = ids.length < 4 ? 2 : 1, n = ids.length * each; s.n = L; let masks, pick;
      do { const bag = new Set(); while (bag.size < Math.min(n, 9)) bag.add(shuffle(Array.from({ length: L }, (_, i) => i), rnd).slice(0, int(rnd, 2, 3)).sort().join("")); masks = [...bag]; pick = masks.map(() => rnd() < 0.5); s.on = Array(L).fill(false); masks.forEach((m, i) => { if (pick[i]) for (const c of m) s.on[+c] = !s.on[+c]; }); } while (pick.filter(Boolean).length < 2 || lit(s) < 2 || Array.from({ length: L }, (_, i) => String(i)).some((c) => !masks.some((m) => m.includes(c))));
      s.masks = masks; s.sol = pick; s.mine = by(ids, (_, i) => Array.from({ length: each }, (_, j) => i * each + j).filter((x) => x < masks.length));
    },
    press(s, i) { for (const c of s.masks[i]) s.on[+c] = !s.on[+c]; s.sol[i] = !s.sol[i]; s.done = !lit(s); return s.done ? "done" : "good"; },
    tap(s, id, ch) { const i = s.mine[id]?.[+ch]; return i === undefined ? null : MORE.lasers.press(s, i); },
    view: (s, id) => ({ flips: s.mine[id].map((i) => [...s.masks[i]].map((c) => +c + 1)) }),
    help(s) { s.tip = s.sol.map((x, i) => (x ? i : -1)).filter((i) => i >= 0).slice(0, 1); if (s.tip.length) MORE.lasers.press(s, s.tip[0]); },
  },
  // Turn the pieces until it runs from one side to the other.
  pipes: {
    make(s, { ids, hard, rnd }) {
      const P = ids.length; s.w = hard > 1 || P > 5 ? 5 : 4; s.h = 3; let path;
      for (;;) { let x = 0, y = int(rnd, 0, s.h - 1), last = 0; path = [y * s.w]; while (x < s.w - 1) { const o = [0, 0]; if (last !== -1 && y < s.h - 1) o.push(1); if (last !== 1 && y > 0) o.push(-1); const d = o[int(rnd, 0, o.length - 1)]; if (d) { y += d; last = d; } else { x++; last = 0; } path.push(y * s.w + x); } if (path.length >= Math.min(P, s.w + 3) && path.length > s.w) break; }
      s.from = Math.floor(path[0] / s.w); s.to = Math.floor(path.at(-1) / s.w); const dir = (a, b) => (b === a + 1 ? 2 : b === a - 1 ? 8 : b > a ? 4 : 1), back = { 1: 4, 2: 8, 4: 1, 8: 2 }; s.right = Array(s.w * s.h).fill(0); path.forEach((c, i) => { s.right[c] = (i ? back[dir(path[i - 1], c)] : 8) | (i < path.length - 1 ? dir(c, path[i + 1]) : 2); });
      s.path = path; const others = shuffle(Array.from({ length: s.w * s.h }, (_, i) => i).filter((c) => !path.includes(c)), rnd);
      do { s.tiles = s.right.map((m) => { let v = m || SHAPES[int(rnd, 0, 2)]; for (let k = int(rnd, 0, 3); k--; ) v = spin(v); return v; }); } while (flow(s).out || flow(s).wet.length > 2);
      const deal = [...shuffle(path, rnd), ...others].slice(0, Math.max(path.length, P)); s.mine = by(ids, (_, i) => deal.filter((_, j) => j % P === i).sort((a, b) => a - b));
    },
    tap(s, id, ch) { const c = s.mine[id]?.[+ch]; if (c === undefined) return null; s.tiles[c] = spin(s.tiles[c]); s.done = flow(s).out; return s.done ? "done" : "good"; },
    view: (s, id) => ({ pipes: s.mine[id].map((c) => ({ c: c + 1, m: s.tiles[c] })) }),
    help(s) { for (const c of s.path.slice(0, Math.ceil(s.path.length / 2))) s.tiles[c] = s.right[c]; s.done = flow(s).out; s.rev++; },
  },
  // Signs on the big screen, what they mean on the phones, the letters on one phone.
  cipher: {
    make(s, { ids, nth, rnd, words = ["RACCOON", "TREASURE"] }) { const word = words[int(rnd, 0, words.length - 1)], letters = [...new Set(word)], boss = ids[nth % ids.length], rest = ids.filter((x) => x !== boss), signs = shuffle(SIGNAL, rnd); s.boss = boss; s.seq = [...word]; s.sign = Object.fromEntries(letters.map((l, i) => [l, signs[i]])); s.keys = shuffle([...letters, ...shuffle([...ABC].filter((l) => !letters.includes(l)), rnd).slice(0, 9 - letters.length > 1 ? 9 - letters.length : 2)], rnd); s.clues = share(shuffle(letters.map((l) => ({ l, g: s.sign[l] })), rnd), rest); },
    tap(s, id, ch) { const k = id === s.boss && s.keys[parseInt(ch, 36)]; if (!k) return null; if (k !== s.seq[s.at]) return "bad"; s.at++; s.done = s.at >= s.seq.length; return s.done ? "done" : "good"; },
    view: (s, id) => (id === s.boss ? { abc: s.keys, word: s.seq.slice(0, s.at).join("") } : { signs: s.clues[id] }), help(s) { s.at = Math.max(s.at, Math.min(s.seq.length - 1, Math.ceil(s.seq.length / 2))); },
  },
  // Whoever has this picture taps it, all at the same time.
  sync: {
    make(s, { ids, hard, icons, rnd }) { const n = 4 + Math.ceil(hard / 2); s.seq = []; s.sets = []; for (let i = 0; i < n; i++) { const bag = shuffle(icons, rnd), goal = bag.pop(), k = ids.length === 2 ? 2 : int(rnd, 2, ids.length), who = shuffle(ids, rnd).slice(0, k); s.seq.push(goal); s.sets.push(by(ids, (id) => { const three = shuffle(bag, rnd).slice(0, 3); return who.includes(id) ? shuffle([goal, ...three.slice(1)], rnd) : three; })); } s.hit = []; s.open = 0; s.lock = 1200; s.span = SPAN; },
    need: (s) => Object.values(s.sets[Math.min(s.at, s.seq.length - 1)]).filter((x) => x.includes(s.seq[s.at])).length,
    tap(s, id, ch) { const k = s.sets[s.at]?.[id]?.[+ch]; if (!k || s.lock > 0 || s.hit.includes(id)) return null; if (k !== s.seq[s.at]) { s.hit = []; s.open = 0; s.lock = 1000; return "bad"; } if (!s.hit.length) s.open = s.span; s.hit.push(id); if (s.hit.length < MORE.sync.need(s)) return "good"; s.at++; s.rev++; s.hit = []; s.open = 0; s.lock = 1300; s.done = s.at >= s.seq.length; return s.done ? "done" : "good"; },
    tick(s, dt) { if (s.lock > 0) s.lock -= dt; if (!s.open) return null; s.open = Math.max(0, s.open - dt); if (s.open) return null; s.hit = []; s.lock = 1000; return "bad"; },
    view: (s, id) => ({ three: s.sets[Math.min(s.at, s.seq.length - 1)][id] }), help(s) { s.span = 7000; },
  },
  // The driver can't see ahead. The lookouts can.
  drive: {
    make(s, { ids, nth, hard, rnd }) {
      const P = ids.length, n = 9 + hard, turn = ids.map((_, i) => ids[(i + nth) % P]), jobs = P < 4 ? ["ud"] : ["u", "d"], see = turn.slice(jobs.length); let l = int(rnd, 1, 2); s.lane = l; s.safe = [l]; s.rows = [[]];
      for (let i = 1; i <= n; i++) { l = Math.max(0, Math.min(LANES - 1, l + int(rnd, -1, 1))); s.safe.push(l); s.rows.push(Array.from({ length: LANES }, (_, x) => x).filter((x) => x !== l && rnd() < 0.68)); if (!s.rows[i].length) s.rows[i].push((l + 1) % LANES); }
      s.pos = 0; s.n = n; s.pace = 3500 - hard * 130; s.wait = 7000; s.moves = Object.fromEntries(jobs.map((j, i) => [turn[i], j])); s.see = Object.fromEntries(see.map((id, i) => [id, see.length < 3 ? [0, 1, 2, 3] : i % 2 ? [2, 3] : [0, 1]])); s.hurt = 0;
    },
    tap(s, id, ch) { if (!s.moves[id]?.includes(ch)) return null; const to = s.lane + (ch === "d" ? 1 : -1); if (to < 0 || to >= LANES) return null; s.lane = to; return "turn"; },
    tick(s, dt) { s.wait -= dt; if (s.wait > 0) return null; s.pos++; s.wait = s.pace; if (s.rows[s.pos].includes(s.lane)) { s.hurt++; s.crash = [s.pos, s.lane]; s.pos = Math.max(0, s.pos - 3); s.lane = s.safe[s.pos]; s.wait = 5000; return "bad"; } if (s.pos >= s.n) { s.done = true; return "done"; } return "turn"; },
    view: (s, id) => (s.moves[id] ? { moves: s.moves[id] } : { road: s.rows.slice(s.pos + 1, s.pos + 1 + UPTO), see: s.see[id], lane: s.lane }), help(s) { s.pace += 900; },
  },
};
