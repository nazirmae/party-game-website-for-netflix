// Hot Potato, the special round of Last One Standing. Played on the same towers: whoever holds it when it blows loses a heart.
import { t, getLang } from "./i18n.js"; import { $, esc, saved } from "./util.js"; import { spud } from "./art.js"; import { sfx } from "./sound.js";
import { WORDS } from "./potato-words.js"; import { shuffle } from "./rules.js"; import { judge, targets, pickTwist, fuse, voters, vetoed, FLIGHT, GRACE } from "./potato-rules.js";
export const potatoTurn = (round) => round % 4 === 3;
export function hotPotato(K, app, { say, bubble, levels, col, bite }) {
  const { G, P, nm } = K; let bombs = [], tried = {}, seq = Date.now() % 1e9, layer = null, chipBox = null;
  const crowd = () => G.players.map((p) => ({ id: p.id, bot: p.bot, lives: p.hp })), live = () => bombs.filter((b) => !b.gone), used = () => G.pot.used.map((u) => u.text);
  // Picked once per round and kept with the game, so a reload brings back the same question and only the potatoes still to blow.
  function deal() {
    const alive = G.players.filter((p) => p.hp > 0).length, twist = pickTwist((G.pot?.nth ?? 0) + 1, alive, G.pot?.twist), all = WORDS[getLang()], old = [].concat(saved.get("gpSpud") ?? []);
    const fits = all.filter((p) => twist !== "no_s" || p.a.filter((x) => !/s/i.test(x)).length > 3), fresh = fits.filter((p) => !old.includes(p.q)), pick = shuffle(fresh.length ? fresh : fits)[0];
    saved.set("gpSpud", fresh.length ? [...old, pick.q] : [pick.q]); G.pot = { nth: (G.pot?.nth ?? 0) + 1, twist, q: pick.q, a: pick.a, left: twist === "double" ? 2 : 1, used: [], deny: {}, last: null };
  }
  const rule = () => (G.pot.twist === "double" ? "double_b" : G.pot.twist);
  function state() {
    const L = G.pot.last, all = crowd(); return { prompt: G.pot.q, twist: rule(), deny: G.pot.deny, bombs: live().map((b) => ({ n: b.n, holder: b.holder, fly: b.air > 0, to: targets(b, live(), all) })), last: L && !L.dead ? { n: L.n, by: L.by, text: L.text, can: voters(L, all), votes: L.votes } : null };
  }
  const chips = () => (chipBox.innerHTML = G.pot.used.slice(-6).map((u) => `<span class="${u.bad ? "bad" : ""}">${esc(u.text)}</span>`).join("")), el = (b) => $(`[data-b="${b.id}"]`, layer);
  function place(b, ms = 0) {
    let e = el(b); if (!e) { layer.insertAdjacentHTML("beforeend", `<div class="spud" data-b="${b.id}"><div class="jig">${spud()}</div></div>`); e = el(b); }
    const [X, Y] = K.mid($(".who2", col(b.holder))), off = "translate(-50%,-38%)", end = `translate(${X}px,${Y}px) ${off}`, a = b.at ?? [app.clientWidth / 2, -80];
    if (ms) e.animate([{ transform: `translate(${a[0]}px,${a[1]}px) ${off} rotate(0)` }, { transform: `translate(${(a[0] + X) / 2}px,${Math.min(a[1], Y) - 90}px) ${off} rotate(200deg) scale(1.3)` }, { transform: end + " rotate(360deg)" }], { duration: ms, easing: "ease-in-out" });
    e.style.transform = end; b.at = [X, Y];
  }
  const resize = () => live().forEach((b) => place(b));
  function send(b, to) { Object.assign(b, { n: ++seq, holder: to, air: FLIGHT, crit: 0, think: 0 }); sfx("throw"); place(b, FLIGHT); }
  const shout = (id, text, cls = "") => { bubble(id, esc(text), cls); const e = $(".bub3", col(id)); setTimeout(() => e?.remove(), 2600); };
  function toss(b, text, to) {
    const by = b.holder, why = judge(text, used(), G.pot.twist), ok = targets(b, live(), crowd());
    if (why) { G.pot.deny[by] = { n: b.n, why, k: (G.pot.deny[by]?.k ?? 0) + 1 }; shout(by, text || "…", "bad2"); say(t({ dup: "hp_dup", letter: "hp_letter", short: "hp_short" }[why], { a: nm(by) })); sfx("nope"); return; }
    if (!ok.includes(to)) to = shuffle(ok)[0]; if (!to) return;
    G.pot.used.push({ text, by }); chips(); shout(by, text); b.from = by; send(b, to); G.pot.last = { b: b.id, n: b.n, by, to, text, votes: [] }; delete G.pot.deny[by]; say("");
  }
  function act(id, a) {
    if (a.kind === "throw") { const b = live().find((x) => x.holder === id && x.n === a.n), key = `${a.n}/${a.k}`; if (!b || b.air > 0 || tried[id] === key) return; tried[id] = key; toss(b, a.say, a.to); K.changed(); }
    const L = G.pot.last; if (a.kind !== "nope" || !L || L.dead || L.n !== a.n || L.votes.includes(id) || !voters(L, crowd()).includes(id)) return;
    L.votes.push(id); const b = live().find((x) => x.id === L.b);
    if (vetoed(L, crowd()) && b?.n === L.n && P(L.by).hp > 0) { L.dead = true; G.pot.used.findLast((u) => u.text === L.text).bad = true; chips(); sfx("nope"); say(t("hp_back", { a: nm(L.by) })); b.from = null; if (!live().some((x) => x !== b && x.holder === L.by)) send(b, L.by); }
    K.changed();
  }
  function bot(b, now) {
    if (!P(b.holder).bot || b.air > 0) return; b.think ||= now + 1800 + Math.random() * 3800; if (now < b.think) return; b.think = now + 1500 + Math.random() * 2500;
    const ok = G.pot.a.filter((w) => !judge(w, used(), G.pot.twist)); if (ok.length && Math.random() < 0.88) toss(b, shuffle(ok)[0], shuffle(targets(b, live(), crowd()))[0]); else if (G.pot.used.length && Math.random() < 0.5) toss(b, shuffle(G.pot.used)[0].text, ""); K.changed();
  }
  async function run(wait) {
    app.classList.add("lz-hot"); app.insertAdjacentHTML("beforeend", `<div class="fx lz-fx"></div><div class="used lz-used"></div>`); layer = $(".lz-fx", app); chipBox = $(".lz-used", app); chips(); tried = {}; addEventListener("resize", resize);
    try {
      const starts = shuffle(G.players.filter((p) => p.hp > 0).map((p) => p.id)); G.pot.last = null; G.pot.deny = {};
      bombs = starts.slice(0, Math.min(G.pot.left, starts.length - 1)).map((holder, id) => ({ id, n: ++seq, holder, from: null, air: 2600, left: fuse(G.pot.twist, G.pot.nth) }));
      bombs.forEach((b) => place(b, 1100)); if (bombs.length) say(t(bombs.length > 1 ? "hp_two" : "hp_has", { a: nm(bombs[0].holder) })); K.changed();
      let was = Date.now(), beat = 0; const t0 = was;
      while (live().length) {
        await wait(90); const now = Date.now(), dt = Math.min(400, now - was); was = now;
        // The ticking follows the clock everyone can feel, never the real fuse.
        const pace = Math.max(170, 760 - (now - t0) / 55); if (now - beat > pace) { beat = now; sfx("fuse"); app.style.setProperty("--pace", pace + "ms"); }
        for (const b of live()) {
          if (b.air > 0) { b.air -= dt; if (b.air <= 0) K.changed(); continue; }
          b.left -= dt; if (b.left > 0) { bot(b, now); continue; }
          if (!b.crit) { b.crit = now; el(b)?.classList.add("crit"); } // a beat for an answer already on its way
          if (P(b.holder).bot || now - b.crit > GRACE) { await boom(b, wait); was = Date.now(); }
        }
      }
    } finally { removeEventListener("resize", resize); layer.remove(); chipBox.remove(); app.classList.remove("lz-hot", "quake"); }
  }
  async function boom(b, wait) {
    const p = P(b.holder), e = col(p.id); b.gone = true; G.pot.left--; if (G.pot.last?.b === b.id) G.pot.last.dead = true; p.hp--; p.lost = true; if (!p.hp) p.out = G.round; if (!live().length) G.phase = "score"; K.changed();
    sfx("boom"); el(b)?.remove(); bubble(p.id, ""); const [X, Y] = K.mid($(".who2", e)); layer.insertAdjacentHTML("beforeend", `<i class="bang" style="left:${X}px;top:${Y}px">💥</i>`); e.classList.add("ouch"); app.classList.add("quake"); levels(); bite(!p.hp);
    say(t(p.hp ? "x_lose" : "x_fall", { a: K.names([p.id]) })); await wait(2500); app.classList.remove("quake"); e.classList.remove("ouch"); $(".bang", layer)?.remove(); bite(false);
  }
  return { deal, rule, state, act, run };
}
