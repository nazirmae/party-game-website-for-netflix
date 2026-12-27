// The case maker. An id like "g~zoo~4~k3x9" always builds the same case, so the big screen and every phone agree without sending it.
// A different seed means another culprit, other alibis, traces, motives and clues. Same shape as the cases in court-cases.js.
import { shuffle } from "./rules.js"; import { STORIES, CLAIMS, TRACES, PROOFS, FIBS, JOKES } from "./court-stories.js";
const es = (s) => s.split("|")[0], en = (s) => s.split("|")[1] ?? s.split("|")[0], both = (f) => `${f(es, 0)}|${f(en, 1)}`;
function dice(text) { let h = 1779033703; for (const c of text) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const list = (names, l) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(", ")} ${l ? "and" : /^h?i[^ae]/i.test(names.at(-1)) ? "e" : "y"} ${names.at(-1)}`);
const fill = (s, n, o) => both((k) => k(s).replaceAll("{n}", n).replaceAll("{o}", o ? k(o) : "")), glue = (...s) => both((k) => s.map(k).join(" "));
export const STORY_IDS = STORIES.map((s) => s[0]);
export const newId = (story, level, rnd = Math.random) => `g~${story}~${level}~${Math.floor(rnd() * 36 ** 5).toString(36)}`;
export function makeCase(id) {
  const [g, sid, l] = String(id).split("~"), story = STORIES.find((s) => s[0] === sid), lv = +l; if (g !== "g" || !story || !(lv >= 1 && lv <= 5)) return undefined;
  const r = dice(id), mix = (a) => shuffle(a, r), [, ic, ti, ch, o, cast] = story, trial = lv === 1 || (lv === 2 && r() < 0.35), n = trial ? 3 : [0, 0, 4, 5, 6, 6][lv];
  const who = mix(cast).slice(0, n), nm = (i) => who[i][0], claims = mix(CLAIMS), traces = mix(TRACES), jokes = mix(JOKES), all = who.map((_, i) => i);
  const motive = (i) => fill(who[i][3], nm(i)), yes = (i) => fill(claims[i][1], nm(i)), no = (i) => fill(claims[i][2], nm(i)), joke = (i, k) => fill(jokes[k], nm(i));
  const ex = (t) => [t[0], t[1], t[2], t[3]], base = { id, lv, ic, ti }, person = (i, lie, job) => [nm(i), job ?? who[i][1], who[i][2], claims[i][0], lie ? 1 : 0];
  if (trial) {
    const guilty = r() < 0.5, [a, b] = traces, thief = guilty ? 0 : 1, tag = (x, t) => [x, t];
    const match = (t, ids) => both((k) => k(t[4]).replace("{l}", list(ids.map(nm), k === en ? 1 : 0))), miss = (t, ids) => both((k) => k(t[5]).replace("{l}", list(ids.map(nm), k === en ? 1 : 0))), p = PROOFS[Math.floor(r() * PROOFS.length)], proof = [p[0], p[1], fill(p[2], nm(thief), o), p[3].map((x) => fill(x, nm(thief), o))];
    return { ...base, trial: true, ans: guilty ? 0 : 1, ch: glue(ch, `Acusan a ${nm(0)}.|${nm(0)} stands accused.`), people: [person(0, guilty, both((k) => (k === es ? "En juicio · " : "On trial · ") + k(who[0][1]))), person(1, thief === 1), person(2, false)],
      ex: [[...ex(a), ""], [...ex(b), ""], [...proof, guilty ? "g!" : "n!"]],
      cl: [mix([tag(match(a, mix([0, 1])), "g"), tag(motive(0), "g"), tag(motive(1), "n")]), mix([tag(guilty ? no(0) : yes(0), guilty ? "g!" : "n!"), tag(guilty ? match(b, [0]) : miss(b, [0]), guilty ? "g" : "n"), tag(motive(2), "n")]), mix([tag(guilty ? yes(1) : no(1), guilty ? "g" : "n"), tag(yes(2), ""), tag(joke(2, 0), "")])],
      lab: guilty ? both((k) => (k === es ? `Hay huellas de ${nm(0)} por todas partes.` : `${nm(0)}'s fingerprints are everywhere.`)) : both((k) => (k === es ? `Ninguna huella es de ${nm(0)}.` : `None of the fingerprints are ${nm(0)}'s.`)),
      why: guilty ? glue(motive(0), no(0), `Y no tenía ninguna otra explicación.|And there was no other explanation.`) : glue(yes(0), both((k) => (k === es ? `En realidad fue ${nm(1)}.` : `It was really ${nm(1)}.`)), motive(1), no(1)) };
  }
  // Whodunit: every innocent is cleared by exactly one planned clue; the culprit is cleared by none.
  const c = Math.floor(r() * n), out = mix(all.filter((i) => i !== c)), plan = { 2: [[1], [], [1], [1], []], 3: [[1], [1], [1], [1], []], 4: [[2], [1], [1], [1], []], 5: [[2], [], [1], [1], [1]] }[lv], take = plan.map(([k = 0]) => out.splice(0, k)), [t1, a1, t2, a2, t3] = take, [A, B, C] = traces;
  const gone = (ids, extra) => [...ids, ...extra.filter(() => r() < 0.4)], T = (t, off) => { const on = all.filter((i) => !off.includes(i)), flip = r() < 0.4; return [both((k) => k(t[flip ? 5 : 4]).replace("{l}", list(mix(flip ? off : on).map(nm), k === en ? 1 : 0))), off]; };
  const first = [...t1, ...a1], frame = [...t2, ...a2, ...t3][0], fibber = lv >= 3 ? [...t1, ...t2][Math.floor(r() * 2)] : -1, alibi = (i) => [yes(i), [i]], M = (i) => [motive(i), []];
  const spare = mix(all.filter((i) => i !== c && i !== frame)), r2 = [T(A, t1), a1.length ? alibi(a1[0]) : M(spare[0]), M(frame)], r3 = [T(B, gone(t2, first)), alibi(a2[0]), r() < 0.5 ? M(c) : M(spare[1])];
  const r4 = [t3.length ? T(C, gone(t3, first)) : [no(c), []], t3.length ? [no(c), []] : fibber >= 0 ? [fill(FIBS[Math.floor(r() * FIBS.length)], nm(fibber)), []] : [joke(spare[0], 1), []], fibber >= 0 && t3.length ? [fill(FIBS[Math.floor(r() * FIBS.length)], nm(fibber)), []] : [joke(spare.at(-1), 2), []]];
  const p = PROOFS[Math.floor(r() * PROOFS.length)], third = lv >= 4 ? [...ex(C), []] : [p[0], p[1], fill(p[2], nm(c), o), p[3].map((x) => fill(x, nm(c), o)), all.filter((i) => i !== c)], last = [...t3, ...a2][0];
  if (lv === 4) r4[2] = T(C, all.filter((i) => i !== c && i !== frame));
  return { ...base, ch, ans: c, frame, people: all.map((i) => person(i, i === c || i === fibber)), ex: [[...ex(A), []], [...ex(B), []], third], cl: [mix(r2), mix(r3), mix(r4)],
    lab: both((k) => (k === es ? `Las huellas no son de ${nm(last)}. Queda fuera de sospecha.` : `The fingerprints aren't ${nm(last)}'s. That's one suspect less.`)),
    why: glue(motive(c), no(c), both((k) => (k === es ? `Y las pistas no fallan: ${es(A[6])} y ${es(B[6])}. Solo ${nm(c)} cumplía con todo.` : `And the clues don't lie: ${en(A[6])} and ${en(B[6])}. Only ${nm(c)} matched everything.`))) };
}
