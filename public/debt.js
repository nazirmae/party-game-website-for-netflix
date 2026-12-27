// Norte y Sur on the big screen: the round board, the dice, the cards and everybody's money. The rules live in debt-engine.js.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS, sleep } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js";
import { crearPartida, formatoDinero as cash } from "./debt-engine.js"; import { CONFIG } from "./debt-config.js"; import { crearTablero } from "./debt-board.js";
const { sfx } = snd, HURRY = 90000, FACE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

export function runDebt(app, room) {
  const K = createKit(app, room, {
    app: "debt", min: 2, max: 6, how: ["dh1", "dh2", "dh3", "dh4"], option: { key: "limit", label: "d_len", values: [8, 15, 0], show: (n) => (n ? t("d_rounds", { n }) : t("d_full")) },
    fresh: { limit: 8, pirates: true, save: null }, player: { pts: 0, place: 1 }, frame, state, act, begin,
  });
  const { G, P } = K; let M = null, B = null, seen = {}, spin = 0; const ui = {}, J = (id) => M?.juego.estado.jugadores.find((j) => j.id === id);
  const lobby = K.lobby; K.lobby = () => { lobby(); $(".opts", app)?.insertAdjacentHTML("beforeend", `<button data-pir aria-pressed="${G.pirates}">🏴‍☠️ ${t("d_pirates")}</button>`); const b = $("[data-pir]", app); if (b) b.onclick = () => { G.pirates = !G.pirates; K.lobby(); K.changed(); }; };
  function state() {
    const live = G.phase === "play" && M;
    return { max: 6, note: live ? M.juego.estado.avisos[0] : "", now: live ? M.juego.jugadorEnTurno()?.id ?? "" : "", players: G.players.map((p) => { const j = live && J(p.id), base = { id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, place: p.place };
      return j ? { ...base, cash: j.dinero, at: M.juego.casillas[j.casilla].nombre, out: j.fuera, sum: M.REGLAS.resumenTelefono(j), ask: j.acciones.length ? { k: j.pregunta, q: j.texto, num: j.numero, acts: j.acciones.map((a) => ({ id: a.id === "tirar" ? "roll" : "", x: a.texto })) } : null } : base; }) };
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { pts: 0, place: 1 })); Object.assign(G, { round: 1, phase: "play", save: null }); show(); }
  function act(id, a) { const j = J(id); if (a.kind !== "deal" || G.phase !== "play" || !j || j.pregunta !== a.k || !j.acciones[a.n]) return; sfx(j.acciones[a.n].id === "tirar" ? "lock" : "tap"); M.juego.responder(j, a.k, j.acciones[a.n].id, Number(a.say)); }

  /* drawing */
  function frame() {
    app.className = "stage dbt"; app.innerHTML = `<div class="db-mat"><svg class="db-board" role="img" aria-label="${t("debt")}"></svg><div class="db-mid"><div class="db-dice"></div><div class="db-sum"></div></div></div><div class="top"><div class="isl"></div></div><div class="db-news" aria-live="polite"><small></small><p></p></div><div class="db-side"><ul></ul><button class="btn db-skip" hidden></button></div><div class="db-card" role="alert" hidden><h2></h2><p></p></div><div class="fx"></div><div class="overlay" hidden></div>`;
    Object.assign(ui, { isl: $(".isl", app), dice: $(".db-dice", app), sum: $(".db-sum", app), news: $(".db-news p", app), old: $(".db-news small", app), list: $(".db-side ul", app), skip: $(".db-skip", app), card: $(".db-card", app), fx: $(".fx", app) }); K.tools(); seen = {};
    ui.skip.onclick = () => M?.juego.saltar(); B = crearTablero(); const cells = CONFIG.casillas.map((c, numero) => ({ ...c, numero, nombre: t("lang") === "Español" ? c.en : c.nombre })), draw = () => B.dibujar($(".db-board", app), cells); draw();
    const mine = B; Promise.all(['700 20px "Barlow Condensed"', '20px "Alfa Slab One"'].map((f) => document.fonts.load(f))).then(() => { if (B === mine && !K.over) { draw(); if (M && G.phase === "play") paint(); } }).catch(() => {});
  }
  function pop(id, n) { const li = $$("li", ui.list).find((x) => x.dataset.id === id); li?.insertAdjacentHTML("beforeend", `<b class="db-pop ${n < 0 ? "ko" : ""}">${n > 0 ? "+" : ""}${cash(n)}</b>`); }
  function paint() {
    if (!M || G.phase !== "play") return; const { juego, REGLAS, Propiedades } = M, e = juego.estado, on = juego.jugadorEnTurno(); if (e.numeroTurno !== spin) { spin = e.numeroTurno; ui.dice.innerHTML = ui.sum.textContent = ""; }
    B.actualizar(juego.activos(), on); B.marcar(Propiedades.sur.filter((s) => s.dueño).flatMap((s) => [{ numero: s.numero, color: s.dueño.color, industrias: s.nacionales }, ...(s.exportaciones ? [{ numero: Propiedades.norteDe(s).numero, color: s.dueño.color, industrias: s.exportaciones }] : [])]), REGLAS.barrera.puesta ? juego.casillas.findIndex((c) => c.tipo === "barrera") : null);
    ui.isl.textContent = G.limit ? t("b_round", { a: Math.min(G.limit, REGLAS.ronda(juego)), b: G.limit }) : t("d_round", { n: REGLAS.ronda(juego) }); if (ui.news.textContent !== e.avisos[0]) { ui.news.textContent = e.avisos[0]; ui.news.classList.remove("db-new"); void ui.news.offsetWidth; ui.news.classList.add("db-new"); } ui.old.textContent = e.avisos[1];
    const wait = juego.esperandoA(), sig = JSON.stringify(e.jugadores.map((j) => [j.dinero, j.deuda, j.bolsa.oro, j.dados, j.fuera, j === on, wait.includes(j), M.Finanzas.miembros(j).length, Propiedades.de(j).length]));
    if (sig !== ui.sig || !ui.list.children.length) {
      ui.sig = sig; ui.list.className = "n" + e.jugadores.length;
      ui.list.innerHTML = e.jugadores.map((j) => { const p = P(j.id), pals = M.Finanzas.miembros(j).filter((m) => m !== j); return `<li data-id="${esc(j.id)}" class="${j === on ? "on" : ""} ${j.fuera ? "out" : ""} ${wait.includes(j) ? "db-ask" : ""}" style="--c:${j.color}"><i>${esc(p?.av ?? "")}</i><div><span>${esc(j.nombre)}</span><b>${j.fuera ? t("d_out") : cash(j.dinero)}</b></div><div class="db-debt" title="${t("d_debt")}"><s style="width:${Math.min(100, (j.deuda / CONFIG.deudaMaxima) * 100)}%"></s><em>${j.deuda ? `${t("d_debt")} ${cash(j.deuda)}` : t("d_free")}</em></div><small>🪙 ${j.bolsa.oro} · 🎲 ${j.dados} · 🏭 ${Propiedades.de(j).reduce((n, s) => n + Propiedades.industrias(s), 0)} · 📍 ${Propiedades.de(j).length}${pals.length ? ` · 🤝 ${esc(pals.map((m) => m.nombre).join(", "))}` : ""}</small></li>`; }).join("");
      for (const j of e.jugadores) { const d = j.dinero - (seen[j.id] ?? j.dinero); if (d) { pop(j.id, d); sfx(d > 0 ? "coin" : "block"); } seen[j.id] = j.dinero; }
    }
    ui.skip.hidden = !wait.length; if (wait.length) ui.skip.textContent = t("d_skip", { a: wait.map((j) => j.nombre).join(", ") }); K.changed();
  }
  const dice = (v, roll) => { ui.dice.className = `db-dice d${v.length} ${roll ? "roll" : ""}`; ui.dice.innerHTML = v.map((n) => `<div>${Array.from({ length: 9 }, (_, i) => `<i class="${FACE[n].includes(i) ? "on" : ""}"></i>`).join("")}</div>`).join(""); };

  /* what a bot would do: roll, buy cheap, build when rich, pay, never haggle */
  function bot(j) {
    const ids = j.acciones.map((a) => a.id), has = (x) => ids.includes(x), rich = j.dinero > 2500; if (j.numero) return has("ok") && /ubast|uction/.test(j.texto) && j.numero.min < j.dinero * 0.25 ? "ok" : "no";
    if (has("tirar")) return has("construir") && rich && Math.random() < 0.75 ? "construir" : "tirar"; if (has("comprar")) return j.dinero > 900 ? "comprar" : "cobrar"; const build = ids.filter((x) => /^(nac|exp)/.test(x)); if (build.length) return rich || !has("listo") ? build[Math.floor(Math.random() * build.length)] : "listo";
    for (const x of ["pagar", "deuda0", "fin", "si", "listo", "oro"]) if (has(x)) return x === "si" && has("no") && Math.random() < 0.6 ? "no" : x; return ids[0];
  }

  const show = () => K.play(async (wait) => {
    spin = 0; seen = {}; frame(); snd.playMusic("debt");
    const quick = CONFIG.duracionPaso; M = crearPartida({ esperar: (ms) => wait(ms === quick ? 260 : ms), alGuardarDatos: (d) => { G.save = d; K.changed(); }, pantalla: {
      alCambiar: paint,
      async animarDados(v) { sfx("fuse"); const end = Date.now() + 1100; ui.sum.textContent = ""; while (Date.now() < end) { dice(v.map(() => 1 + Math.floor(Math.random() * 6)), true); await wait(110); } dice(v); ui.sum.textContent = v.reduce((a, b) => a + b, 0); sfx("lock"); await wait(700); },
      async mostrarCarta(h, p) { $("h2", ui.card).textContent = h; $("p", ui.card).textContent = p; ui.card.hidden = false; sfx("horn"); await wait(CONFIG.duracionCarta); ui.card.hidden = true; },
    } }); const { juego, REGLAS, Guardado } = M, again = G.save; REGLAS.opciones.pirateria = G.pirates; REGLAS.opciones.limite = G.limit;
    if (again) Guardado.restaurar(juego, again); else { const used = new Set(); for (const p of G.players) { let n = p.name; for (let i = 2; used.has(n.toLowerCase()); i++) n = `${p.name.slice(0, 10)} ${i}`; used.add(n.toLowerCase()); juego.agregarJugador(n, COLORS[p.col], p.id, !!p.bot); } }
    K.changed(); const me = K.run;
    (async () => { while (me === K.run && !K.over && juego.estado.fase !== "fin") { for (const j of juego.esperandoA()) { const age = Date.now() - j.desde; if (j.bot && age > 900) juego.responder(j, j.pregunta, bot(j), j.numero?.min); else if (age > HURRY) { juego.saltar(); break; } } await sleep(300); } })();
    await juego.empezar(!!again); await wait(3600); podium();
  });
  function podium() {
    const e = M?.juego.estado; if (e) { const won = e.ganadores ?? []; G.players.forEach((p) => { const j = J(p.id); p.pts = j ? M.REGLAS.patrimonio(j) : 0; p.won = won.includes(j); }); G.end = e.avisos[0]; const rank = (p) => (p.won ? 1e9 : 0) + p.pts - (J(p.id)?.fuera ? 1e8 : 0), r = Object.fromEntries(G.players.map((p) => [p.id, rank(p)])); G.players.forEach((p) => (p.place = 1 + G.players.filter((q) => r[q.id] > r[p.id]).length + (won.length ? 0 : 1))); }
    const r = [...G.players].sort((a, b) => a.place - b.place), top = r.filter((p) => p.won); M = null; G.save = null; G.phase = "podium"; K.crown(top.map((p) => p.id)); frame(); K.changed(); snd.playMusic(false); sfx(top.length ? "win" : "nope");
    K.show(`<h2>${esc(G.end ?? "")}</h2><p class="twins">${t("d_worth")}</p><div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}"><div class="face">${esc(p.av)}</div><div><em>${p.place}</em><b>${esc(p.name)}</b><span>${cash(p.pts)}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${p.place}. ${esc(p.av)} ${esc(p.name)} (${cash(p.pts)})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    if (top.length) for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % 8]}"></i>`);
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
