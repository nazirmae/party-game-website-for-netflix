// Twenty more challenges for the phone. Each gets the same toolbox and calls finish(score) once.
import { t, getLang } from "./i18n.js"; import { $, $$, sleep } from "./util.js"; import { sfx } from "./sound.js"; import { shuffle } from "./rules.js"; import { pack, HANDS, MAXJUMP } from "./last-rules.js";
export function helpers({ box, live, now, ms, finish, slip }) {
  const loop = (f) => { let was = now(); const go = () => { if (!live()) return; const n = now(), d = Math.min(60, n - was); was = n; if (f(d) !== false) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  const field = (h = "", cls = "") => { box.innerHTML = `<div class="lm-top"></div><div class="lm-f ${cls}">${h}</div>`; return $(".lm-f", box); }, top = (h) => ($(".lm-top", box).innerHTML = h);
  const at = (f, e) => { const r = f.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, done = () => finish(ms() + slip());
  return { loop, field, top, at, done };
}
export function more(tools) {
  const { box, q, live, now, ms, finish, wrong, good, dots, down, buzz, slip, late } = tools, { loop, field, top, at, done } = helpers(tools);
  // A row of questions, one after another. A wrong answer costs a second.
  const quiz = (list, draw, right) => { let i = 0; const go = () => { box.innerHTML = `${dots(i, list.length)}${draw(list[i])}`; $$("[data-a]", box).forEach((b) => down(b, () => { if (!live()) return; if (!right(list[i], +b.dataset.a)) return wrong(b); good(); if (++i === list.length) done(); else go(); })); }; go(); };
  const opts = (o, cls = "") => `<div class="lm-o ${cls}">${o.map((x, k) => `<button data-a="${k}">${x}</button>`).join("")}</div>`;
  return {
    async mole() {
      let n = 0; const f = field(`<div class="lm-h">${"<button><i></i></button>".repeat(9)}</div>`), bs = $$("button", f), score = () => top(`<b class="lm-n">🐹 ${n}</b>`); score(); late(() => finish(n, n > 0));
      for (const [c, bomb] of q.pops) { if (!live()) return; const b = bs[c], i = $("i", b); let hit = false; i.textContent = bomb ? "💣" : "🐹"; b.classList.add("up3"); down(b, () => { if (!live() || hit) return; hit = true; i.textContent = bomb ? "💥" : "⭐"; if (bomb) { n = Math.max(0, n - 2); sfx("nope"); buzz(150); } else { n++; good(); } score(); }); await sleep(q.up); b.classList.remove("up3"); b.onpointerdown = null; await sleep(170); }
      finish(n, n > 0);
    },
    pairs() {
      let first = null, busy = false, left = q.cards.length / 2; box.innerHTML = `<div class="lm-o cards3" style="--n:${q.cards.length > 8 ? 3 : 2}">${q.cards.map((c) => `<button data-v="${c}">❔</button>`).join("")}</div>`;
      $$("button", box).forEach((b) => down(b, async () => { if (!live() || busy || b.classList.contains("open3")) return; b.textContent = b.dataset.v; b.classList.add("open3"); good(); if (!first) { first = b; return; } const a = first; first = null; if (a.dataset.v === b.dataset.v) { a.classList.add("got3"); b.classList.add("got3"); if (!--left) done(); return; } busy = true; await sleep(650); for (const x of [a, b]) { x.textContent = "❔"; x.classList.remove("open3"); } busy = false; }));
    },
    math() { quiz(q.qs, (x) => `<div class="lm-big">${x.q}</div>${opts(x.o, "two3")}`, (x, a) => a === x.i); },
    rps() { quiz(q.qs, ([h, win]) => `<div class="lm-tag ${win ? "win3" : "lose3"}">${t(win ? "x_beatit" : "x_loseto")}</div><div class="lm-pic" data-h="${h}">${HANDS[h]}</div>${opts(HANDS, "three3")}`, ([h, win], a) => a === (h + (win ? 1 : 2)) % 3); },
    more() { quiz(q.qs, (x) => `<div class="lm-piles">${x.map((n, k) => { const s = shuffle(Array.from({ length: 35 }, (_, i) => i)).slice(0, n); return `<button data-a="${k}">${Array.from({ length: 35 }, (_, i) => `<i class="${s.includes(i) ? "on" : ""}"></i>`).join("")}</button>`; }).join("")}</div>`, (x, a) => x[a] > x[1 - a]); },
    both() { quiz(q.qs, ([a, b]) => { const same = a.find((x) => b.includes(x)); return `<div class="lm-cards">${[a, b].map((c) => `<div>${c.map((x) => `<button data-a="${x === same ? 1 : 0}">${x}</button>`).join("")}</div>`).join("")}</div>`; }, (_, a) => a === 1); },
    async missing() {
      let i = 0; const go = async () => { const r = q.qs[i]; box.innerHTML = `${dots(i, q.qs.length)}<div class="ls-say">👀 ${t("x_watch")}</div><div class="lm-see">${r.all.map((x) => `<i>${x}</i>`).join("")}</div>`; await sleep(q.see); if (!live()) return;
        box.innerHTML = `${dots(i, q.qs.length)}<div class="ls-say">${t("x_gone")}</div><div class="lm-see">${shuffle(r.all.filter((x) => x !== r.gone)).map((x) => `<i>${x}</i>`).join("")}</div>${opts(r.o, "four3")}`; $$("[data-a]", box).forEach((b) => down(b, () => { if (!live()) return; if (r.o[+b.dataset.a] !== r.gone) return wrong(b); good(); if (++i === q.qs.length) done(); else go(); })); }; go();
    },
    spell() {
      let i = 0; const go = () => { const w = q.words[i][getLang()] ?? q.words[i].en; let k = 0; box.innerHTML = `${dots(i, q.words.length)}<div class="lm-pic">${q.words[i].e}</div><div class="lm-w">${[...w.w].map(() => "<i></i>").join("")}</div><div class="lm-l">${[...w.mix].map((c) => `<button data-l="${c}">${c}</button>`).join("")}</div>`;
        $$("[data-l]", box).forEach((b) => down(b, () => { if (!live() || b.classList.contains("gone2")) return; if (b.dataset.l !== w.w[k]) return wrong(b); good(); b.classList.add("gone2"); $$(".lm-w i", box)[k].textContent = w.w[k]; if (++k < w.w.length) return; if (++i === q.words.length) done(); else go(); })); }; go();
    },
    async cups() {
      let right = 0, spent = 0; const f = field(`<div class="lm-cup"><s>🟡</s></div>`.concat(`<button class="lm-cup"><span><svg viewBox="0 0 80 90"><path d="M20 6h40l14 78H6z" fill="#ff5a4d" stroke="#14213a" stroke-width="5" stroke-linejoin="round"/><path d="M15 32h50l4 22H11z" fill="#fff6e0" stroke="#14213a" stroke-width="4"/></svg></span></button>`.repeat(3)), "cups3"), ball = $("s", f).parentElement, cs = $$("button", f), put = (e, k) => (e.style.left = `${2 + k * 33}%`); late(() => finish(pack(right, spent), right > 0));
      for (const [i, r] of q.rounds.entries()) {
        const pos = [0, 1, 2]; cs.forEach((c, k) => { c.className = "lm-cup"; put(c, k); c.onpointerdown = null; }); put(ball, r.ball); top(`${dots(i, q.rounds.length)}<div class="ls-say">👀 ${t("x_watch")}</div>`); cs[r.ball].classList.add("lift3"); await sleep(1000); if (!live()) return; cs[r.ball].classList.remove("lift3"); await sleep(350); ball.style.opacity = 0;
        for (const [a, b] of r.swaps) { if (!live()) return; [pos[a], pos[b]] = [pos[b], pos[a]]; f.style.setProperty("--t", q.pace + "ms"); put(cs[a], pos[a]); put(cs[b], pos[b]); await sleep(q.pace + 60); } if (!live()) return;
        put(ball, pos[r.ball]); top(`${dots(i, q.rounds.length)}<div class="ls-say">👆 ${t("x_where")}</div>`); const s = now(), k = await new Promise((ok) => { cs.forEach((c, j) => down(c, () => ok(j))); }); if (!live()) return; spent += now() - s; cs.forEach((c) => (c.onpointerdown = null)); ball.style.opacity = 1; cs[r.ball].classList.add("lift3"); if (k === r.ball) { right++; good(); } else { cs[k].classList.add("no2"); sfx("nope"); buzz(150); } await sleep(850);
      } finish(pack(right, spent), right > 0);
    },
    jump() {
      const f = field(`<div class="lm-run">🦖</div>${q.gaps.map(() => `<div class="lm-cac">🌵</div>`).join("")}<div class="lm-sand"></div>`, "desert3"), me = $(".lm-run", f), cs = $$(".lm-cac", f); let y = 0, v = 0, time = 0, d = 0, x = 0; const xs = q.gaps.map((g) => (x += g)); down(box, () => { if (y <= 0 && live()) { v = 2.75; sfx("tap"); } }); late(() => finish(time));
      loop((dt) => { time += dt; d += (dt / 1000) * (0.52 + time / 40000); if (v || y > 0) { y += (v * dt) / 1000; v -= (8.8 * dt) / 1000; if (y <= 0) y = v = 0; } me.style.bottom = `${15 + y * 62}%`; top(`<b class="lm-n">${(time / 1000).toFixed(1)} s</b>`);
        for (const [i, c] of cs.entries()) { const p = xs[i] - d; c.style.left = `${p * 100}%`; c.style.visibility = p < 1.1 && p > -0.2 ? "visible" : "hidden"; if (p > 0.09 && p < 0.21 && y < 0.17) { me.textContent = "💥"; sfx("crash"); finish(time); return false; } } if (time >= MAXJUMP) { finish(MAXJUMP); return false; } });
    },
    stack() {
      const f = field("", "sky3"); let n = 0, w = 0.56, x = 0.22, left = 0, phase = 0, e; const H = 34, block = (l, wd, k) => { f.insertAdjacentHTML("beforeend", `<div class="lm-bl" style="left:${l * 100}%;width:${wd * 100}%;bottom:${k * H}px;background:hsl(${(k * 32 + 20) % 360} 85% 62%)"></div>`); return f.lastElementChild; }, shift = () => { const up = Math.max(0, n - 6); f.style.setProperty("--y", `${up * H}px`); };
      block(x, w, 0); const total = () => n * 1000 + Math.round(w * 999), next = () => { e = block(0, w, n + 1); phase = n % 2 ? 1 : 0; shift(); top(`<b class="lm-n">🧱 ${n}</b>`); }; next(); late(() => finish(total(), n > 0));
      loop((dt) => { phase += (dt / 1000) * (0.72 + n * 0.05); const p = phase % 2; left = (p < 1 ? p : 2 - p) * (1 - w); e.style.left = left * 100 + "%"; });
      down(box, () => { if (!live()) return; const l = Math.max(left, x), r = Math.min(left + w, x + w); if (r - l < 0.02) { e.classList.add("drop3"); sfx("crash"); return finish(n * 1000, n > 0); } if (Math.abs(left - x) < 0.018) { sfx("coin"); e.style.left = x * 100 + "%"; } else { x = l; w = r - l; e.style.left = x * 100 + "%"; e.style.width = w * 100 + "%"; sfx("tap"); } buzz(20); n++; if (n >= 20) return finish(total()); next(); });
    },
    swipe() {
      let i = 0, s = null; const f = field(`<div class="lm-arr">➜</div>`, "swipe3"), a = $(".lm-arr", f), go = () => { const [d, rev] = q.qs[i]; top(dots(i, q.qs.length)); a.className = "lm-arr " + (rev ? "rev3" : ""); a.dataset.d = d; a.style.rotate = `${[-90, 0, 90, 180][d]}deg`; a.style.translate = "0"; }; go();
      down(f, (e) => { s = [e.clientX, e.clientY]; try { f.setPointerCapture(e.pointerId); } catch {} }); f.onpointermove = (e) => { if (!s || !live()) return; const x = e.clientX - s[0], y = e.clientY - s[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 38) return; s = null; const [d, rev] = q.qs[i], got = Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0; if (got !== (rev ? (d + 2) % 4 : d)) return wrong(f); good(); if (++i === q.qs.length) done(); else go(); }; f.onpointerup = f.onpointercancel = () => (s = null);
    },
    aim() {
      let i = 0, sum = 0, ph = 0, hold = 0; const f = field(`<div class="lm-bar3"><u></u></div><b class="lm-pts"></b>`, "aim3"), m = $("u", f), pts = $(".lm-pts", f); top(dots(0, 3)); late(() => finish(sum, sum > 0)); let p = 0;
      loop((dt) => { if (hold > 0) { hold -= dt; if (hold <= 0) { if (i === 3) { finish(sum, true); return false; } pts.textContent = ""; } return; } ph += (dt / 1000) * q.speed[Math.min(i, 2)]; p = (1 - Math.cos(ph * Math.PI)) / 2; m.style.left = p * 100 + "%"; });
      down(box, () => { if (!live() || hold > 0 || i > 2 || ms() < 250) return; const n = Math.max(0, Math.round(100 - Math.abs(p - 0.5) * 220)); sum += n; i++; hold = 700; pts.textContent = (n > 94 ? "🎯 " : "") + "+" + n; top(dots(i, 3)); sfx(n > 80 ? "coin" : "tap"); buzz(25); });
    },
    bubble() {
      const f = field(q.pops.map(([x, y, bad], i) => `<button class="lm-bub ${bad ? "bad4" : ""}" style="left:${x}%;top:${y}%;--d:${-(i % 7) * 0.4}s">${bad ? "🐡" : "🫧"}</button>`).join(""), "sea3"); let left = q.pops.filter((p) => !p[2]).length; const say = () => top(`<b class="lm-n">🫧 ${left}</b>`); say();
      $$("button", f).forEach((b, i) => down(b, () => { if (!live() || b.classList.contains("gone4")) return; if (q.pops[i][2]) return wrong(b); good(); b.classList.add("gone4"); left--; say(); if (!left) done(); }));
    },
    follow() {
      const f = field(`<div class="lm-star">⭐</div>`, "space3"), s = $(".lm-star", f), D = 10000; let p = null, on = 0, time = 0; const set = (e) => (p = at(f, e)); down(f, (e) => { try { f.setPointerCapture(e.pointerId); } catch {} set(e); }); f.onpointermove = (e) => { if (p) set(e); }; f.onpointerup = f.onpointercancel = () => (p = null); late(() => finish(Math.round((on / D) * 1000), on > 0));
      loop((dt) => { time += dt; const k = (time / 1000) * (1 + time / 26000), x = 0.5 + 0.36 * Math.sin(k * q.a + q.c), y = 0.5 + 0.36 * Math.sin(k * q.b), r = f.getBoundingClientRect(), hit = p && Math.hypot((p[0] - x) * r.width, (p[1] - y) * r.height) < 52; s.style.left = x * 100 + "%"; s.style.top = y * 100 + "%"; s.classList.toggle("hit3", !!hit); if (hit) on += dt; top(`<b class="lm-n">${Math.round((on / D) * 100)}%</b><div class="lm-tm"><i style="width:${100 - (time / D) * 100}%"></i></div>`); if (time >= D) { finish(Math.min(1000, Math.round((on / D) * 1000)), on > 0); return false; } });
    },
    wash() {
      const f = field(`<span>${q.e}</span><canvas></canvas>`, "wash3"), c = $("canvas", f), r = f.getBoundingClientRect(), W = (c.width = Math.round(r.width)), H = (c.height = Math.round(r.height)), g = c.getContext("2d"), NX = 12, NY = 14, clean = new Set(), R = 34; g.fillStyle = "#7a5230"; g.fillRect(0, 0, W, H); g.fillStyle = "#654224"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(Math.random() * W, Math.random() * H, 6 + Math.random() * 16, 0, 7); g.fill(); } g.globalCompositeOperation = "destination-out"; g.lineWidth = R * 2; g.lineCap = "round";
      let last = null; const rub = (e) => { if (!live()) return; const [x, y] = at(f, e).map((v, i) => v * [W, H][i]), [a, b] = last ?? [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 12)); g.beginPath(); g.moveTo(a, b); g.lineTo(x + 0.1, y); g.stroke(); for (let k = 0; k <= n; k++) { const X = a + ((x - a) * k) / n, Y = b + ((y - b) * k) / n; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) if (Math.hypot(((i + 0.5) / NX) * W - X, ((j + 0.5) / NY) * H - Y) < R) clean.add(i * NY + j); } last = [x, y]; const pc = Math.min(100, Math.round((clean.size / (NX * NY) / 0.96) * 100)); top(`<b class="lm-n">🧽 ${pc}%</b>`); if (pc >= 100) { g.clearRect(0, 0, W, H); done(); } };
      top(`<b class="lm-n">🧽 0%</b>`); down(f, (e) => { try { f.setPointerCapture(e.pointerId); } catch {} last = null; rub(e); }); f.onpointermove = (e) => { if (last) rub(e); }; f.onpointerup = f.onpointercancel = () => (last = null);
    },
    brake() {
      const f = field(`<div class="lm-road"></div><div class="lm-car"><span>🚗</span></div>`, "cliff3"), c = $(".lm-car", f); let p = 0, v = q.v, stop = false; const place = () => (c.style.left = `${p * 78}%`);
      const end = () => finish(Math.floor(Math.min(1, p) * 1000), p <= 1), hit = () => { if (!live() || stop || ms() < 300) return; stop = true; sfx("lock"); buzz(30); c.classList.add("brk3"); }; box.insertAdjacentHTML("beforeend", `<button class="ls-hold red4">${t("x_brakeb")}</button>`); down(box, hit);
      loop((dt) => { const s = dt / 1000; if (stop) { v -= 1.1 * s; if (v <= 0) { end(); return false; } } else v += q.acc * s; p += v * s; place(); if (p > 1) { c.classList.add("fall3"); sfx("crash"); finish(0, false); return false; } });
    },
    eye() {
      let i = 0, sum = 0, busy = false; const f = field(`<div class="lm-line"><u></u><s></s></div><small>0</small><small>100</small>`, "eye3"), l = $(".lm-line", f), u = $("u", l), a = $("s", l), go = () => { top(`${dots(i, 3)}<div class="lm-big">${q.goals[i]}</div>`); u.style.opacity = a.style.opacity = 0; busy = false; }; go(); late(() => finish(0, false));
      down(f, async (e) => { if (!live() || busy || ms() < 200) return; busy = true; const v = Math.round(Math.max(0, Math.min(1, at(l, e)[0])) * 100), g = q.goals[i], d = Math.abs(v - g); u.style.left = v + "%"; a.style.left = g + "%"; u.style.opacity = a.style.opacity = 1; sum += d; sfx(d < 4 ? "coin" : "tap"); buzz(25); top(`${dots(i + 1, 3)}<div class="lm-big">${v} ${d ? "±" + d : "🎯"}</div>`); i++; await sleep(950); if (!live()) return; if (i === 3) finish(300 - sum); else go(); });
    },
    catch() {
      const f = field(`${q.drops.map(([, , bad]) => `<i class="lm-dr">${bad ? "💣" : "🍌"}</i>`).join("")}<div class="lm-bsk">🧺</div>`, "sky3"), b = $(".lm-bsk", f), ds = $$(".lm-dr", f), gone = new Set(); let x = 0.5, n = 0, time = 0; const say = () => top(`<b class="lm-n">🍌 ${n}</b>`), mv = (e) => { x = Math.max(0.09, Math.min(0.91, at(f, e)[0])); b.style.left = x * 100 + "%"; }; say(); down(f, (e) => { try { f.setPointerCapture(e.pointerId); } catch {} mv(e); }); f.onpointermove = mv; late(() => finish(n, n > 0));
      loop((dt) => { time += dt; for (const [i, [dx, t0, bad]] of q.drops.entries()) { const y = (time - t0) / q.fall; ds[i].style.visibility = y > 0 && y < 1 && !gone.has(i) ? "visible" : "hidden"; ds[i].style.left = dx + "%"; ds[i].style.top = y * 100 + "%"; if (!gone.has(i) && y > 0.8 && y < 0.95 && Math.abs(dx / 100 - x) < 0.14) { gone.add(i); if (bad) { n = Math.max(0, n - 2); sfx("nope"); buzz(150); } else { n++; good(); } say(); } } if (time > q.drops.at(-1)[1] + q.fall + 200) { finish(n, n > 0); return false; } });
    },
    parade() { box.innerHTML = `<div class="ls-say">📺 ${t("x_tv")}</div><div class="lm-big">${q.e}</div>${opts(q.opts, "three3 pics3")}`; $$("[data-a]", box).forEach((b) => down(b, () => { if (!live()) return; b.classList.add("lit"); finish(pack(+b.dataset.a, ms())); })); },
  };
}
