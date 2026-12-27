import test from "node:test"; import assert from "node:assert/strict";
globalThis.document ??= { documentElement: {} }; globalThis.location ??= { hostname: "localhost", search: "", pathname: "/" };
const { setLang } = await import("../public/i18n.js"), { crearPartida } = await import("../public/debt-engine.js"), { CONFIG, CARTAS } = await import("../public/debt-config.js"), { ICONOS } = await import("../public/debt-icons.js"), { DEBT_EN, DEBT_ES } = await import("../public/debt-text.js");
// Plays a whole game with players who press random buttons, and looks at the books after every change.
async function play({ n, limit, pirates = true, lang = "es", stopAt = 0, from = null }) {
  setLang(lang); let save = null, M, asked = 0, changes = 0; const texts = new Set();
  const check = () => { changes++; for (const j of M.juego.estado.jugadores) { assert(Number.isFinite(j.dinero) && j.dinero >= 0, `cash ${j.dinero}`); assert(j.bolsa.oro >= 0); assert(j.deuda >= 0 && j.deuda <= CONFIG.deudaMaxima, `debt ${j.deuda}`); assert(j.casilla >= 0 && j.casilla < 40); }
    for (const s of M.Propiedades.sur) assert(s.nacionales >= 0 && s.nacionales <= 3 && s.exportaciones >= 0 && s.exportaciones <= s.nacionales && (s.dueño || !s.nacionales)); M.juego.estado.avisos.forEach((x) => texts.add(x)); };
  M = crearPartida({ esperar: async () => { if (stopAt && M.juego.estado.numeroTurno >= stopAt) throw "stop"; }, alGuardarDatos: (d) => (save = d), pantalla: { alCambiar: () => queueMicrotask(answer), animarDados: async () => {}, mostrarCarta: async (h, p) => { texts.add(h); texts.add(p); } } });
  function answer() { if (!M.juego) return; check(); for (const j of M.juego.esperandoA()) { if (++asked > 60000) return M.juego.terminar("too long"); texts.add(j.texto); j.acciones.forEach((a) => { texts.add(a.texto); assert(a.texto); }); const a = j.acciones[Math.floor(Math.random() * j.acciones.length)], q = j.numero; if (q) assert(q.max >= q.min && q.min >= 0); M.juego.responder(j, j.pregunta, a.id, q ? q.min + Math.random() * (q.max - q.min) : undefined); } }
  M.REGLAS.opciones.limite = limit; M.REGLAS.opciones.pirateria = pirates; if (from) M.Guardado.restaurar(M.juego, from); else for (let i = 0; i < n; i++) M.juego.agregarJugador("P" + i, "#ff5a4d", "id" + i);
  const err = console.error; let bad = null; console.error = (...a) => (bad = a); try { await M.juego.empezar(!!from); } catch (e) { if (e !== "stop") throw e; } finally { console.error = err; } assert.equal(bad, null, String(bad?.[1]?.stack ?? bad)); return { M, save, texts, asked };
}
test("board, cards and texts are complete in both languages", () => {
  assert.equal(CONFIG.casillas.length, 40); for (const c of CONFIG.casillas) assert(c.nombre && c.en && ICONOS[c.icono], c.nombre); for (const m of Object.values(CARTAS)) for (const c of m) assert(c.texto && c.en, c.texto); assert.deepEqual(Object.keys(DEBT_EN), Object.keys(DEBT_ES));
});
test("whole games with random players keep the books straight and always end", async () => {
  for (let i = 0; i < 40; i++) { const limit = [8, 15][i % 2], n = 2 + (i % 5), { M } = await play({ n, limit, pirates: i % 3 > 0, lang: i % 2 ? "en" : "es" }), e = M.juego.estado; assert.equal(e.fase, "fin"); const alive = e.jugadores.filter((j) => !j.fuera); if (alive.length) assert(e.ganadores.length, e.avisos[0]); assert((e.ronda ?? 1) <= limit + 1); }
});
test("no Spanish slips into an English game", async () => {
  const all = new Set(); for (let i = 0; i < 25; i++) (await play({ n: 4, limit: 15, lang: "en" })).texts.forEach((x) => all.add(x)); assert(all.size > 300);
  for (const x of all) assert(!/[áéíóúñ¿¡]|\b(el|la|los|las|de|por|para|una?|Pagar|Turno|tiene)\b/i.test(x), x);
});
test("a game saved at the start of a turn comes back the same", async () => {
  for (let i = 0; i < 15; i++) { const a = await play({ n: 4, limit: 15, stopAt: 12 + i }); if (a.M.juego.estado.fase === "fin") continue; const s = structuredClone(a.save), b = await play({ limit: 15, from: s, stopAt: s.numeroTurno + 1 }); const first = structuredClone(s); assert.equal(b.M.juego.estado.jugadores.length, 4); assert.deepEqual(b.M.juego.estado.jugadores.map((j) => j.id), first.jugadores.map((j) => j.id)); assert.equal((await play({ limit: 15, from: first })).M.juego.estado.fase, "fin"); }
});
