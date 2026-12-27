// 100 Latinos Said: the rules without any drawing, so they can be tested.
import { shuffle } from "./rules.js"; import { BANK } from "./said-bank.js";
export const STRIKES = 3, GOALS = [150, 300, 450], JACKPOT = 200, SOLO_JACKPOT = 100, QUICK = 5, LAST_ROUND = 9;
export const CARDS = ["heart", "devil", "star", "moon", "sun"], SUN = 30;
export const byId = (id) => BANK[id];
export const mult = (round) => (round < 3 ? 1 : round === 3 ? 2 : 3);

/* Did they say it? People type fast, with typos, with or without accents, in either language. */
const STOP = new Set("el la los las un una unos unas de del al a en y o que se te me mi tu su con por para lo le es son mucho mucha muy algo the an of to in on and or your my their his her its it is be with for some at you i they them".split(" "));
export const words = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
// Words everybody uses for the same thing, in both languages, so one is enough in the question bank.
const SAME = Object.fromEntries("celular cel telefono tel movil cell cellphone phone smartphone mobile;coche carro auto automovil car;tele tv television televisor;dinero plata lana feria money cash varo pisto billete;trabajo chamba job work jale;cerveza chela birra beer cheve;comida food;comer como come comiendo comerse eat eating ate;dormir duermo duerme durmiendo dormirse dormido dormida sleep sleeping asleep slept;llorar lloro llora llorando cry crying cried cries;nino nina chamaco chavo kid child children;mama mami madre mom mommy mother;papa papi padre dad daddy father;bano restroom bathroom toilet wc;ropa clothes clothing;hablar hablo platicar talk talking;tomar tomo beber drink drinking;mentir mentira lie lying lies;bailar bailo dance dancing;correr run running;pelear pelea pelearse fight fighting;musica music;foto fotografia photo picture pic selfie;espejo mirror;novio boyfriend;novia girlfriend;refri refrigerador nevera heladera fridge refrigerator;caminar walk walking".split(";").flatMap((g) => g.split(" ").map((w) => [w, g.split(" ")[0]])));
const stem = (w) => SAME[w] ?? SAME[w.replace(/s$/, "")] ?? root(w);
const small = (w) => w.replace(/^(.{2,})cit[oa]s?$/, "$1").replace(/^(.{3,})it([oa])s?$/, "$1$2"); // cafecito, perrito
const root = (w) => (small(w) !== w ? stem(small(w)) : /ing$/.test(w) && w.length > 6 ? w.slice(0, -3).replace(/(.)\1$/, "$1") : plural(w));
const plural = (w) => (w.length > 4 ? w.replace(/(ces)$/, "z").replace(/([^aeiou])es$/, "$1").replace(/s$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
export function apart(a, b) { // how many letters differ; two swapped neighbours count as one mistake
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
// 3: the same word. 2: the same root (dormir, dormido). 1: a typo.
function alike(said, want) {
  const a = stem(said), b = stem(want); if (a === b) return 3;
  const n = Math.min(a.length, b.length); if (n >= 5 && (a.startsWith(b) || b.startsWith(a))) return 2;
  if (n >= 6 && Math.abs(a.length - b.length) < 4 && a.slice(0, n - 1) === b.slice(0, n - 1)) return 2;
  const close = (x, y) => { const m = Math.min(x.length, y.length); return m >= 5 && (x[0] === y[0] || m >= 6) && apart(x, y) <= (m >= 8 ? 2 : 1); };
  return close(a, b) || close(said, want) ? 1 : 0;
}
function fits(said, alias) {
  const all = words(alias), want = all.filter((w) => !STOP.has(w)), have = want.length ? said : said.filter((w) => STOP.has(w)), need = want.length ? want : all;
  if (!need.length || (!want.length && said.some((w) => !STOP.has(w)))) return null;
  let sure = 3, at = 99; for (const w of need) { let best = 0, i = -1; have.forEach((h, j) => { const q = alike(h, w); if (q > best) { best = q; i = j; } }); if (!best) return null; sure = Math.min(sure, best); at = Math.min(at, i); }
  return { sure, n: need.length, at };
}
// Which answer on the board is this? The number of the answer, or -1. Something still hidden beats something already open.
export function find(q, text, open = []) {
  const said = words(text); if (!said.length) return -1; const flat = said.join(" "), hits = [];
  q.a.forEach((a, i) => { let top = null; for (const k of a.k) { if (words(k).join(" ") === flat) { top = { sure: 9, n: 9, at: 0 }; break; } const f = fits(said, k); if (f && (!top || better(f, top) < 0)) top = f; } if (top) hits.push({ i, ...top }); });
  hits.sort((x, y) => better(x, y) || open.includes(x.i) - open.includes(y.i) || x.i - y.i); return hits[0]?.i ?? -1;
}
const better = (x, y) => (y.sure > 1) - (x.sure > 1) || y.n - x.n || y.sure - x.sure || x.at - y.at;

/* the night */
export function split(ids, rnd = Math.random) { const s = shuffle(ids, rnd), t = {}, flip = rnd() < 0.5 ? 0 : 1; s.forEach((id, i) => (t[id] = (i + flip) % 2)); return t; }
// Questions nobody in this house has seen lately come first.
export function pick(n, seen, rnd = Math.random) { const ids = BANK.map((q) => q.id), fresh = shuffle(ids.filter((i) => !seen.includes(i)), rnd); return [...fresh, ...seen.filter((i) => ids.includes(i))].slice(0, n); }
// The face-off: the more popular answer wins; the same answer twice goes to the quicker thumb.
export function duel(q, tries) { const r = tries.map((x) => ({ ...x, i: x.say ? find(q, x.say) : -1 })), ok = r.filter((x) => x.i >= 0).sort((a, b) => a.i - b.i || a.ms - b.ms); return { r, win: ok[0]?.id ?? null }; }
export const strikesFor = (team, card) => STRIKES + (card?.k === "heart" && card.team === team ? 1 : 0) - (card?.k === "devil" && card.team !== team ? 1 : 0);
export const triesFor = (team, card) => (card?.k === "moon" && card.team === team ? 2 : 1);
export const worth = (q, open, round) => open.reduce((s, i) => s + q.a[i].p, 0) * mult(round);
// "It should count": more than half of everybody, and somebody from the other team.
export const granted = (yes, teams, team) => { const all = Object.keys(teams), y = yes.filter((id) => id in teams); return y.length > all.length / 2 && (y.some((id) => teams[id] !== team) || all.every((id) => teams[id] === team)); };
export function champions(ids, pts, rnd = Math.random) { return shuffle(ids, rnd).sort((a, b) => (pts[b] ?? 0) - (pts[a] ?? 0)).slice(0, 2); }
// The last game: five questions each. The same answer twice only counts once.
export function jackpot(qs, sheets) {
  const rows = qs.map((id, n) => { const used = []; return sheets.map((s) => { const say = s[n] ?? "", i = say ? find(byId(id), say) : -1, twice = i >= 0 && used.includes(i); if (i >= 0) used.push(i); return { say, i, twice, p: i < 0 || twice ? 0 : byId(id).a[i].p }; }); });
  return { rows, total: rows.flat().reduce((s, x) => s + x.p, 0), goal: sheets.length > 1 ? JACKPOT : SOLO_JACKPOT };
}
