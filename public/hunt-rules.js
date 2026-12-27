// Carnage, the hide and seek: one hunter nobody can see, a house full of rooms, and keys to find before six.
// Pure rules: no screen, no network, all chance comes in as rnd.
import { shuffle } from "./rules.js";
export const HOURS = 12, STEP = 1, LIVES = 2, HUNTERS = ["granny", "clown", "ghost", "dog"], POWER = { granny: 3, clown: 3, ghost: 3, dog: 3 };
//            attic · bedroom bathroom playroom · library hall kitchen · cellar boiler lab
export const ROOMS = ["attic", "bed", "bath", "toys", "lib", "hall", "kit", "cellar", "boiler", "lab"], DOOR = "hall";
const LINKS = "attic-bed attic-toys bed-bath bath-toys bed-lib toys-kit bath-hall lib-hall hall-kit lib-cellar kit-lab cellar-boiler boiler-lab hall-boiler".split(" ").map((x) => x.split("-"));
export const DOORS = Object.fromEntries(ROOMS.map((r) => [r, LINKS.filter((l) => l.includes(r)).map((l) => l.find((x) => x !== r))]));
export function dist(a, b) { let d = 0, on = [a]; const seen = new Set(on); while (!on.includes(b)) { on = on.flatMap((r) => DOORS[r]).filter((r) => !seen.has(r) && seen.add(r)); d++; } return d; }
export const reach = (room, n) => ROOMS.filter((r) => dist(room, r) <= n);
export const keysFor = (preys) => Math.min(5, Math.max(2, Math.ceil(preys / 2) + 1));
export function newNight(ids, hunter, type, rnd = Math.random) {
  const preys = ids.filter((id) => id !== hunter), need = keysFor(preys.length), spots = shuffle(ROOMS.filter((r) => r !== DOOR), rnd), items = Object.fromEntries(ROOMS.map((r) => [r, null]));
  spots.forEach((r, i) => (items[r] = i < need ? "key" : i < need + 3 ? "torch" : "sock"));
  const home = shuffle(["lib", "hall", "kit", "bath"], rnd);
  return { hunter, type, at: rnd() < 0.5 ? "attic" : "boiler", left: POWER[type], need, keys: 0, hour: 0, items, found: {}, balloons: [], preys: Object.fromEntries(preys.map((id, i) => [id, { at: home[i % home.length], hid: false, torch: 0, lives: LIVES, stuck: false, state: "in", keys: 0 }])) };
}
export const inside = (N) => Object.keys(N.preys).filter((id) => N.preys[id].state === "in"), ghosts = (N) => Object.keys(N.preys).filter((id) => N.preys[id].state === "caught"), open = (N) => N.keys >= N.need;
/* What each one may do right now. Moves are written "go:room"; the rest are single words. */
export function moves(N, id) {
  if (id === N.hunter) return reach(N.at, STEP).map((r) => "go:" + r);
  const p = N.preys[id]; if (!p) return []; if (p.state === "caught") return ROOMS.map((r) => "go:" + r); if (p.state !== "in") return [];
  return [...(p.stuck ? [] : DOORS[p.at].map((r) => "go:" + r)), ...(open(N) && p.at === DOOR ? ["leave"] : []), ...(N.found[p.at] || p.at === DOOR ? [] : ["search"]), ...(p.hid ? [] : ["hide"]), "stay"];
}
// Specials ride along with a move: ghost "go:anywhere+pow", granny "go:room+pow:next room", clown and dog "go:room+pow".
export function legal(N, id, a) { const [m, x] = String(a).split("+"); if (id === N.hunter && x && !(N.left > 0 && (N.type === "ghost" ? m.startsWith("go:") && ROOMS.includes(m.slice(3)) && x === "pow" : N.type === "granny" ? x.startsWith("pow:") && DOORS[m.slice(3)]?.includes(x.slice(4)) : x === "pow"))) return false; if (id === N.hunter && N.type === "ghost" && x) return true; return moves(N, id).includes(m) && (!x || id === N.hunter); }
/* One turn. Everybody moves at once; then the hunter looks around. Staying in the same room means searching it properly: hiding doesn't help. */
// The first time is only a fright: the prey runs off to a room far from the hunter.
export function turn(N, picks, rnd = Math.random) {
  const ev = [], act = (id) => (legal(N, id, picks[id]) ? String(picks[id]) : null), H = N.hunter, [hm, hx] = (act(H) ?? "go:" + N.at).split("+"), was = N.at, to = hm.slice(3), stays = to === was, live = inside(N);
  // The clown leaves a balloon in the room he walks out of; it catches whoever walks in.
  if (hx && N.type === "clown") { N.balloons.push(was); N.left--; }
  const walk = []; for (const id of live) { const p = N.preys[id], a = act(id) ?? "stay"; p.do = a; p.hid = a === "hide"; p.stuck = false; if (a.startsWith("go:")) { p.from = p.at; p.at = a.slice(3); walk.push({ id, from: p.from, to: p.at }); } }
  if (walk.length) ev.push({ t: "walk", walk });
  for (const w of walk) if (N.balloons.includes(w.to)) { N.preys[w.id].stuck = true; ev.push({ t: "pop", id: w.id, at: w.to }); N.balloons.splice(N.balloons.indexOf(w.to), 1); }
  N.at = to; if (hx && N.type === "ghost") { N.left--; ev.push({ t: "wail" }); }
  const smell = hx && N.type === "dog"; if (smell) { N.left--; ev.push({ t: "bark", at: to }); }
  const spooks = ghosts(N).map((id) => (act(id) ?? "").slice(3)).filter(Boolean);
  // Two people who cross the same doorway meet: whoever runs into the hunter is seen too.
  const grab = (id, how) => { const p = N.preys[id]; if (p.state !== "in") return; if (p.torch) { p.torch--; ev.push({ t: "flash", id, at: p.at, how }); return; } if (--p.lives > 0) { const far = shuffle(ROOMS.filter((r) => dist(r, to) > 1 && r !== p.at), rnd)[0], at = p.at; p.at = far; p.do = "stay"; ev.push({ t: "fright", id, at, to: far, how }); return; } p.state = "caught"; ev.push({ t: "caught", id, at: p.at, how }); };
  for (const id of live) { const p = N.preys[id]; if (p.do === "leave") continue; if (p.at === to ? !p.hid || stays || smell : p.do.startsWith("go:") && p.at === was && p.from === to && dist(was, to) === 1) grab(id, p.hid ? "found" : "seen"); }
  if (hx && N.type === "granny") { const x = hx.slice(4); N.left--; ev.push({ t: "throw", from: to, at: x }); for (const id of live) if (N.preys[id].at === x && !N.preys[id].hid && N.preys[id].do !== "leave") grab(id, "throw"); }
  for (const id of live) { const p = N.preys[id]; if (p.state !== "in") continue; if (p.do === "leave") { p.state = "out"; ev.push({ t: "out", id }); } }
  for (const r of ROOMS) { const who = live.filter((id) => N.preys[id].state === "in" && N.preys[id].at === r && N.preys[id].do === "search"); if (!who.length || N.found[r]) continue; const it = N.items[r]; N.found[r] = it; who.forEach((id) => { if (it === "key") N.preys[id].keys++; }); if (it === "key") N.keys++; if (it === "torch") N.preys[who[0]].torch++; ev.push({ t: "find", at: r, who, it, last: it === "key" && N.keys === N.need }); }
  const seen = spooks.includes(to) || ev.some((e) => ["flash", "fright", "caught"].includes(e.t) && e.how !== "throw") || smell; if (seen) ev.push({ t: "spot", at: to, by: spooks.includes(to) ? "ghost" : "loud" });
  N.hour++; N.shown = seen ? to : null; return ev;
}
export const ended = (N) => N.hour >= HOURS || !inside(N).length;
// Escaping pays most; keys pay everybody who picked one up; the hunter is paid by the head, and more for a clean sweep.
export function points(N) { const p = {}, all = Object.keys(N.preys), got = ghosts(N).length; for (const id of all) { const x = N.preys[id]; p[id] = (x.state === "out" ? 4 : x.state === "in" ? 2 : 0) + x.keys; } p[N.hunter] = Math.round((got / all.length) * 6) + (got === all.length ? 2 : 0); return p; }
export const heart = (N, id) => { const p = N.preys[id]; return !p || p.state !== "in" ? 0 : Math.max(0, 3 - dist(p.at, N.at)); };
/* Bots. Preys only use what they could know: their own heartbeat and what the TV shows. */
export function botPrey(N, id, rnd = Math.random) {
  const can = moves(N, id), p = N.preys[id], one = (a) => a[Math.floor(rnd() * a.length)]; if (!can.length) return ""; if (p.state === "caught") return "go:" + one(ROOMS); if (can.includes("leave")) return "leave";
  const h = heart(N, id), go = can.filter((c) => c.startsWith("go:")), toward = (goal) => go.filter((c) => dist(c.slice(3), goal) < dist(p.at, goal));
  if (h >= 2 && rnd() < 0.6) return can.includes("hide") && rnd() < 0.5 ? "hide" : go.length ? one(go) : "stay";
  if (open(N)) return toward(DOOR).length ? one(toward(DOOR)) : one(can); if (can.includes("search") && rnd() < 0.9) return "search";
  const goals = ROOMS.filter((r) => !N.found[r] && r !== DOOR).sort((a, b) => dist(p.at, a) - dist(p.at, b)); if (goals.length && go.length) { const g = one(goals.slice(0, 2)), w = toward(g); if (w.length) return one(w); } return one(can);
}
export function botHunter(N, rnd = Math.random) {
  const one = (a) => a[Math.floor(rnd() * a.length)], near = reach(N.at, STEP), score = (r) => inside(N).reduce((s, id) => { const p = N.preys[id]; return s + (p.at === r ? 1.4 : DOORS[p.at].includes(r) ? 0.6 : 0) + (open(N) && r === DOOR ? 0.5 : 0); }, 0) + rnd() * 1.6, best = near.sort((a, b) => score(b) - score(a))[0];
  if (N.left && rnd() < 0.3) { if (N.type === "ghost") return `go:${N.preys[one(inside(N))].at}+pow`; if (N.type === "granny") { const x = DOORS[best].filter((r) => inside(N).some((id) => N.preys[id].at === r)); if (x.length) return `go:${best}+pow:${one(x)}`; } else return `go:${best}+pow`; } return "go:" + best;
}
