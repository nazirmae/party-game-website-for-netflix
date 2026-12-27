// The Heist Crew controller: what to tell the others on top, your own part of the puzzle below. No clock.
import { t, getLang } from "./i18n.js"; import { $, $$, esc } from "./util.js"; import { sfx } from "./sound.js"; import { pic } from "./heist-art.js"; import { WORDS } from "./heist-words.js"; import { SIGNS } from "./heist-rules.js"; import { PEOPLE, RIDES, GIFTS, LANES, UPTO } from "./heist-more.js"; import { pipe } from "./heist-toons.js";
export function heistPhone(app, seat, act) {
  let S, sid = 0, shown = "", count = 0, tail = "", val = "", typed = "", wait = null, seen = 0, busy = false, dirty = false, evn = 0, body = "";
  const word = (k) => WORDS[getLang()][k], buzz = (x) => navigator.vibrate?.(x), dot = (n) => `<b class="nr">${n}</b>`;
  // Always sends everything so far, so a lost message is made up for by the next one.
  async function push(say) { body = say; dirty = true; if (busy) return; busy = true; while (dirty) { dirty = false; await act("do", String(sid), { say: body, n: Date.now() }); } busy = false; }
  const press = (ch) => { count++; tail = (tail + ch).slice(-20); push(`${count}:${tail}`); };
  const clueHtml = (c) => S.kind === "order" ? `<div class="cl ${c.ok ? "ok" : ""}">${dot(c.p)}${pic(c.k)}<span>${esc(word(c.k))}</span></div>`
    : S.kind === "wires" ? `<div class="cl two ${c.ok ? "ok" : ""}"><small>${t("h_first")}</small><span>${pic(c.a)}${esc(word(c.a))}</span><i>➜</i><small>${t("h_then")}</small><span>${pic(c.b)}${esc(word(c.b))}</span></div>`
    : c.fact ? `<div class="cl hz-fact">${t("hf_" + c.fact)}</div>`
    : c.p !== undefined && c.r !== undefined ? `<div class="cl hz-link"><u>${PEOPLE[c.p]}</u><i>➜</i><u>${RIDES[c.r]}</u></div>` : c.g !== undefined && c.r !== undefined ? `<div class="cl hz-link"><u>${RIDES[c.r]}</u><i>➜</i><u>${GIFTS[c.g]}</u></div>`
    : c.l && c.g ? `<div class="cl hz-link"><u>${c.g}</u><i>=</i><b>${c.l}</b></div>`
    : S.kind === "dials" ? `<div class="cl"><u>${c.l}</u><i>➜</i><u>${SIGNS[c.s]}</u></div>`
    : `<div class="cl">${dot(c.p)}<i>=</i>${c.d ? `<span class="fruit">${"🍌".repeat(c.d)}</span>` : `<span>${t(c.diff > 0 ? "h_more" : "h_fewer", { a: dot(c.q), n: Math.abs(c.diff) })}</span>`}</div>`;
  function ding(ok, el, text) { const m = $(".hy-say", app); if (m) { m.className = "hy-say " + (ok ? "good" : "bad"); m.textContent = text; } if (el) { el.classList.remove("sent3", "no3"); void el.offsetWidth; el.classList.add(ok ? "ok" : "no3"); } buzz(ok ? 40 : [70, 50, 70]); sfx(ok ? "coin" : "tap"); }
  const cover = (h, p) => { app.insertAdjacentHTML("beforeend", `<button class="cover3 ${h.c}"><span>${h.e}</span><b>${p}</b></button>`); return $(".cover3", app); };
  const clues = (v) => v.clues ?? v.facts?.map((fact) => ({ fact })) ?? v.links ?? v.signs ?? [];
  const picks = (n, face, out = [], cls = "") => `<div class="hk hz-picks ${cls}">${Array.from({ length: n }, (_, i) => `<button data-p="${i}" ${out.includes(i) ? "disabled" : ""}>${face(i)}</button>`).join("")}</div>`;
  const quick = (ch, h, cls = "") => `<button data-x="${ch}" class="${cls}">${h}</button>`;
  function road(v) { return Array.from({ length: LANES }, (_, l) => `<i>${l + 1}</i>` + Array.from({ length: UPTO + 1 }, (_, c) => { const row = v.road[c - 1], see = v.see.includes(l), hit = row?.includes(l); return `<div class="${!see && c ? "fog" : hit ? "trap" : ""}">${c === 0 ? (l === v.lane ? "🚗" : "") : !see ? "?" : row ? (hit ? "🚧" : "") : "🏁"}</div>`; }).join("")).join(""); }
  function extra(v) {
    if (v.facts) return picks(v.n, (i) => i + 1, v.out, "hz-nums"); if (v.links) return `<p class="hz-ask3">${t("h_brings", { a: `<u>${PEOPLE[v.who]}</u>` })}</p>` + picks(4, (i) => GIFTS[i], v.out, "hz-four");
    if (v.act) return `<div class="hz-act">${v.act}</div>`; if (v.guess) return v.sure ? `<div class="hz-act">✔</div>` : picks(9, (i) => v.guess[i], v.out);
    if (v.real) return `<div class="hk hz-real">${v.real.map((c, i) => `<button data-i="${i}">${pic(c.k)}<b>${c.c + 1}</b></button>`).join("")}</div>`;
    if (v.clap) return quick("x", S.map === "korea" ? "👏" : "👣", "hz-big"); if (v.side) return quick("x", v.side < 0 ? "⬅️" : "➡️", "hz-big");
    if (v.flips) return `<div class="hz-flips">${v.flips.map((f, i) => quick(i, `<span>🎚️</span>${f.map((n) => `<b>${n}</b>`).join("")}`)).join("")}</div>`;
    if (v.pipes) return `<div class="hz-turn n${v.pipes.length}">${v.pipes.map((c, i) => `<button data-x="${i}" data-m0="${c.m}" class="hz-t">${pipe(c.m, "#4aa8ff")}<b>${c.c}</b></button>`).join("")}</div>`;
    if (v.abc) return `<div class="hz-word"></div><div class="hz-abc">${v.abc.map((l, i) => quick(i.toString(36), l)).join("")}</div>`; if (v.three) return `<div class="hz-three">${v.three.map((k, i) => quick(i, `${pic(k)}<b>${esc(word(k))}</b>`)).join("")}</div>`;
    if (v.road) return `<div class="hz-map"></div>`;
    if (v.cam) return `<div class="hz-cam">${v.cam.map((x) => `<span>${x}</span>`).join("")}</div>` + (v.pad ? `<div class="shown3">${"<i></i>".repeat(v.pad)}</div><div class="pad3 hz-ten">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button data-d="${n}">${n}</button>`).join("")}<button data-del>⌫</button><button data-ok class="wide" disabled>${t("h_try")}</button></div>` : ""); return "";
  }
  function screen(bar, me, cap) {
    const v = me.view; val = v.val ?? ""; let own = "", how = "h_y_" + S.kind;
    own = extra(v); if (own) how = v.act ? "h_y_act" : v.sure ? "h_y_sure" : v.road ? (v.see.length < LANES ? "h_y_road2" : "h_y_road") : v.cam && v.pad ? "h_y_countpad" : how;
    else if (v.keys) own = `<div class="hk n${v.keys.length}">${v.keys.map((c, i) => `<button data-i="${i}">${pic(c.k)}<b>${esc(word(c.k))}</b></button>`).join("")}</div>${S.kind === "memory" ? `<button class="btn again3">👀 ${t("h_replay")}</button>` : ""}`;
    else if (v.wires) own = `<div class="hw">${v.wires.map((c, i) => `<button data-i="${i}">${pic(c.k)}<b>${esc(word(c.k))}</b><i>✂️</i></button>`).join("")}</div>`;
    else if (v.pad) own = `<div class="shown3">${"<i></i>".repeat(v.pad)}</div><div class="pad3">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-d="${n}">${n}</button>`).join("")}<button data-del>⌫</button><button data-ok class="wide" disabled>${t("h_try")}</button></div>`;
    else if (v.mine) own = `<div class="hd">${v.mine.map((l, i) => `<div><u>${l}</u><button data-t="${i}-" aria-label="←">◀</button><output></output><button data-t="${i}+" aria-label="→">▶</button></div>`).join("")}</div>`;
    else if (v.items) own = `<div class="hk n3 weigh">${v.items.map((c, i) => `<button data-w="${i}">${pic(c.k)}<b>${c.w}</b><em></em></button>`).join("")}</div>`;
    else if (v.cells) own = `<div class="hk cells">${v.cells.map((k, i) => `<button data-c="${i}">${pic(k)}<b>${esc(word(k))}</b></button>`).join("")}</div>`;
    else if (S.kind === "drive") own = `<div class="pad4 hz-ud">${[["u", "⬆️"], ["d", "⬇️"]].filter(([d]) => v.moves.includes(d)).map(([d, e]) => `<button data-m="${d}">${e}</button>`).join("")}</div>`;
    else if (S.kind === "maze") { if (v.moves) own = `<div class="pad4">${[["u", "⬆️"], ["l", "⬅️"], ["r", "➡️"], ["d", "⬇️"]].filter(([d]) => v.moves.includes(d)).map(([d, e]) => `<button data-m="${d}" class="m${d}">${e}</button>`).join("")}</div>`; else { own = `<div class="maze" style="--w:${v.w}">${"<div></div>".repeat(v.w * v.h)}</div>`; how = v.part ? "h_y_map2" : "h_y_map"; } }
    if (!own) how = "h_y_tell";
    app.innerHTML = `${bar}<div class="hy"><div class="hy-h"><b>${S.lockIcon} ${esc(S.lockName)}</b><span>${Array.from({ length: S.chain }, (_, i) => `<i class="${i + 1 < S.step ? "ok" : i + 1 === S.step ? "cur3" : ""}">${i + 1 < S.step ? "✔" : i + 1}</i>`).join("")}</span></div>
      ${clues(v).length ? `<div class="tell ${v.links || v.signs ? "hz-two" : ""}"><h3>📣 ${t("h_tell")}</h3><div class="cls"></div></div>` : ""}<p class="hy-say">${t(how)}</p>${own}${cap ? `<button class="link hint3">${t(S.help ? "h_skip" : "h_hint")}</button>` : ""}</div>`;
    $$("[data-i]", app).forEach((b) => (b.onclick = () => { if (S.open || b.classList.contains("ok") || b.classList.contains("sent3")) return; $$(".sent3", app).forEach((x) => x.classList.remove("sent3")); b.classList.add("sent3"); wait = b; sfx("tap"); buzz(25); press(b.dataset.i); setTimeout(() => b.classList.remove("sent3"), 4000); }));
    const again = $(".again3", app); if (again) again.onclick = () => { press("r"); again.classList.add("sent3"); setTimeout(() => again.classList.remove("sent3"), 900); $(".hy-say", app).textContent = t("h_watch"); };
    if (v.pad) { const paint = () => { $$(".shown3 i", app).forEach((e, i) => { e.textContent = typed[i] ?? ""; e.className = typed[i] ? "on" : ""; }); $("[data-ok]", app).disabled = v.short ? !typed : typed.length !== v.pad; }; typed = ""; paint(); $$("[data-d]", app).forEach((b) => (b.onclick = () => { if (typed.length < v.pad) typed += b.dataset.d; sfx("tap"); buzz(15); paint(); })); $("[data-del]", app).onclick = () => { typed = typed.slice(0, -1); paint(); }; $("[data-ok]", app).onclick = (e) => { count++; wait = e.currentTarget; wait.classList.add("sent3"); push(`${count}:${typed}`); typed = ""; setTimeout(paint, 500); }; }
    $$("[data-x]", app).forEach((b) => (b.onpointerdown = (e) => { e.preventDefault(); if (S.open || (v.three && b.classList.contains("sent3"))) return; wait = null; b.classList.remove("hit4"); void b.offsetWidth; b.classList.add("hit4"); buzz(15); if (!v.clap && !v.side) sfx("tap"); if (v.three) { $$(".sent3", app).forEach((x) => x.classList.remove("sent3")); b.classList.add("sent3"); setTimeout(() => b.classList.remove("sent3"), 3000); } if (v.pipes) { const n = (+b.dataset.k || 0) + 1; b.dataset.k = n; $("svg", b).style.rotate = n * 90 + "deg"; } press(b.dataset.x); }));
    const mark = () => $$("[data-p]", app).forEach((b) => { const on = val === b.dataset.p; b.classList.toggle("pick3", on); b.setAttribute("aria-pressed", on); }); mark();
    $$("[data-p]", app).forEach((b) => (b.onclick = () => { if (S.open) return; val = val === b.dataset.p ? "" : b.dataset.p; mark(); sfx("lock"); buzz(25); push(val); }));
    const dials = () => $$(".hd output", app).forEach((o, i) => (o.textContent = SIGNS[+val[i]])); dials();
    $$("[data-t]", app).forEach((b) => (b.onclick = () => { const i = +b.dataset.t[0], a = [...val]; a[i] = (+a[i] + (b.dataset.t[1] === "+" ? 1 : SIGNS.length - 1)) % SIGNS.length; val = a.join(""); dials(); sfx("tap"); buzz(15); push(val); }));
    const weigh = () => $$("[data-w]", app).forEach((b, i) => { const on = val[i] === "1"; b.classList.toggle("pick3", on); b.setAttribute("aria-pressed", on); $("em", b).textContent = on ? `✔ ${t("h_on")}` : t("h_off"); }); weigh();
    $$("[data-w]", app).forEach((b, i) => (b.onclick = () => { const a = [...val]; a[i] = a[i] === "1" ? "0" : "1"; val = a.join(""); weigh(); sfx(a[i] === "1" ? "lock" : "tap"); buzz(25); push(val); }));
    const cells = () => $$("[data-c]", app).forEach((b) => { const on = val === b.dataset.c; b.classList.toggle("pick3", on); b.setAttribute("aria-pressed", on); }); cells();
    $$("[data-c]", app).forEach((b) => (b.onclick = () => { val = val === b.dataset.c ? "" : b.dataset.c; cells(); sfx("lock"); buzz(25); const m = $(".hy-say", app); m.className = "hy-say good"; m.textContent = val === "" ? t("h_y_common") : t("h_picked", { a: word(S.players.find((p) => p.id === seat.id).view?.cells[+val] ?? "") }); push(val); }));
    $$("[data-m]", app).forEach((b) => (b.onclick = () => { wait = b; b.classList.remove("hit4"); void b.offsetWidth; b.classList.add("hit4"); sfx("tap"); buzz(20); press(b.dataset.m); }));
    const h = $(".hint3", app); if (h) h.onclick = () => { h.disabled = true; act("help", String(sid), { say: body, n: Date.now() }); setTimeout(() => (h.disabled = false), 1500); };
  }
  return function draw(state, bar, big, fresh) {
    S = state; const me = S.players.find((p) => p.id === seat.id), cap = S.captain === seat.id;
    if (S.phase === "play" && S.ev) {
      if (evn !== S.ev.n || !$(".cover3", app)) { evn = S.ev.n; shown = ""; app.innerHTML = bar; const f = S.ev.kind === "freeze", c = cover({ c: f ? "red3" : "", e: f ? "🤫" : "🔦" }, t(f ? "h_fz2" : "h_duckb")), at = Date.now(); buzz(120); c.onclick = () => { if (!f) { c.classList.add("ok"); $("b", c).textContent = t("h_hidden"); act("sneak", String(evn), { k: 1 }); } else if (Date.now() - at > 1500) { c.classList.add("bad"); act("sneak", String(evn), { k: 2 }); } }; } return;
    }
    if (S.phase !== "play" || !me.view) {
      const key = [S.phase, S.sid, S.lang, cap, S.lockName, S.step, S.stars].join(); if (key === shown && !fresh) return; shown = key;
      if (S.phase === "podium") return big(S.won ? "★".repeat(S.stars) : "🚓", t(S.won ? "h_win" : "h_busted"), cap ? `<button class="btn gold big">${S.won ? t("h_nextmap", { a: esc(S.nextName) }) : t("h_retry")}</button>` : "");
      return big(S.phase === "intro" ? S.lockIcon : "🦝", S.phase === "intro" ? `${esc(S.lockName)}<br>${t("h_calm")}` : t("ph_look"));
    }
    const key = [S.sid, S.lang, S.help > 0, cap, me.view.rev].join(); if (key !== shown || !$(".hy", app)) { shown = key; if (sid !== S.sid) { sid = S.sid; count = me.got; tail = ""; seen = me.fb?.n ?? 0; wait = null; body = ""; } const keep = typed; screen(bar, me, cap); if (me.view.pad && keep) typed = ""; }
    const v = me.view, cls = $(".cls", app), html = clues(v).map(clueHtml).join(""); if (cls && cls.dataset.h !== html) { cls.dataset.h = html; cls.innerHTML = html; }
    (v.keys ?? v.wires ?? v.real ?? []).forEach((c, i) => { const b = $(`[data-i="${i}"]`, app); if (c.ok && !b.classList.contains("ok")) { b.classList.remove("sent3"); b.classList.add("ok"); } });
    const set2 = (q, h) => { const e = $(q, app); if (e && e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }; if (v.road) set2(".hz-map", road(v)); if (v.abc) set2(".hz-word", esc(v.word) + "<i>_</i>");
    if (v.traps) $$(".maze div", app).forEach((e, i) => { const x = i === v.pos ? "🦝" : i === v.goal ? "🏁" : v.traps.includes(i) ? "🚨" : ""; if (e.textContent !== x) e.textContent = x; e.className = v.traps.includes(i) ? "trap" : ""; });
    if (me.fb && me.fb.n > seen) { seen = me.fb.n; if (!v.mine && !v.items && !v.cells) ding(me.fb.ok, me.fb.ok && S.kind === "maze" ? null : wait, t(me.fb.ok ? "h_good" : `h_${S.kind}_no`)); else if (!me.fb.ok) ding(false, null, t(`h_${S.kind}_no`)); if (S.kind === "maze") wait?.classList.remove("no3"); }
    if (S.open && !$(".yes3", app)) { $(".hy", app).insertAdjacentHTML("beforeend", `<div class="yes3"><span>🔓</span><b>${t("h_solved")}</b></div>`); buzz([60, 40, 120]); sfx("coin"); }
  };
}
