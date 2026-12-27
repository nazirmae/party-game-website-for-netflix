// The rules of Norte y Sur: a board game about raw materials, factories and a debt that never ends.
// Everything lives inside one function, so a new night always starts with a clean board. No screen and no network here:
//   esperar(ms)       waits (and stops the game when the TV leaves)
//   pantalla          { alCambiar, animarDados, mostrarCarta }
//   alGuardarDatos    gets a plain copy of the game at the start of every turn
import { getLang } from "./i18n.js"; import { CONFIG, CARTAS } from "./debt-config.js";
export const L = (es, en) => (getLang() === "es" ? es : en);

// 1500 -> "$1,500"
export function formatoDinero(cantidad) {
  const signo = cantidad < 0 ? '-' : '';
  return signo + CONFIG.moneda + Math.abs(cantidad).toLocaleString('en-US');
}

// ['Ana', 'Juan', 'Lola'] -> "Ana, Juan y Lola"
export function lista(nombres) {
  return nombres.length < 2 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} ${L('y', 'and')} ${nombres[nombres.length - 1]}`;
}

export function crearPartida({ esperar, pantalla, alGuardarDatos }) {
// Base: jugadores, dinero, dados, movimiento, preguntas y turnos. Corre solo en la TV.
// Las reglas del juego están en reglas.js, propiedades.js, finanzas.js y pactos.js.
//
// Donde se pide un "jugador" se puede pasar el objeto o su nombre:
//   juego.pasarDinero('Ana', 'Juan', 200)

const juego = (() => {
  const MAX_DADOS = 6;

  const total = Math.min(80, Math.max(4, Math.floor(CONFIG.numeroDeCasillas) || 40));
  const casillas = CONFIG.casillas.map((c, numero) => ({ ...c, es: c.nombre, get nombre() { return L(this.es, this.en); }, numero }));

  const estado = {
    fase: 'sala',        // 'sala' -> 'jugando' -> 'fin'
    jugadores: [],       // en orden de turno
    turno: 0,            // posición en la lista de jugadores
    numeroTurno: 0,      // cuántos turnos se han jugado
    avisos: ['', ''],    // [actual, anterior]
  };

  // La pantalla de la TV reemplaza estas funciones (ver tv.js).
  const vista = pantalla;

  let contadorPreguntas = Date.now() % 1e9;   // a reload never reuses a number an old tap could match
  const pendientes = new Map();   // jugador -> función que entrega su respuesta

  const cambio = () => vista.alCambiar();

  // ---------- Jugadores ----------
  function buscar(jugador) {
    if (typeof jugador !== 'string') return jugador;
    const nombre = jugador.trim().toLowerCase();
    return estado.jugadores.find((j) => j.nombre.toLowerCase() === nombre);
  }

  function obtener(jugador) {
    const encontrado = buscar(jugador);
    if (!encontrado) throw new Error(`No existe el jugador "${jugador}"`);
    return encontrado;
  }

  function agregarJugador(nombre, color, id = nombre, bot = false) {
    const jugador = {
      id, bot,
      nombre,
      color,
      bolsa: { dinero: 0, oro: 0 },   // una pareja o un trío comparte la misma bolsa
      get dinero() { return this.bolsa.dinero; },
      set dinero(valor) { this.bolsa.dinero = valor; },
      dados: limitarDados(CONFIG.dadosIniciales),
      casilla: 0,
      conectado: true,
      fuera: false,      // quebró y ya no juega
      acciones: [],      // botones que ve ahora en su teléfono
      texto: '',         // pregunta que acompaña a los botones
      numero: null,      // { min, max, paso, valor } si se le pide una cantidad
      pregunta: 0,       // número de la pregunta a la que pertenecen esos botones
    };
    REGLAS.nuevoJugador(jugador);
    estado.jugadores.push(jugador);
    cambio();
    return jugador;
  }

  function quitarJugador(jugador) {
    const quitado = obtener(jugador);
    estado.jugadores = estado.jugadores.filter((j) => j !== quitado);
    cambio();
  }

  const activos = () => estado.jugadores.filter((j) => !j.fuera);

  const jugadorEnTurno = () =>
    estado.fase === 'jugando' ? estado.jugadores[estado.turno] : null;

  // ---------- Avisos ----------
  function aviso(texto) {
    if (estado.fase === 'fin') return;   // el mensaje final se queda en pantalla
    estado.avisos = [texto, estado.avisos[0]];
    cambio();
  }

  // ---------- Dinero ----------
  function revisarCantidad(cantidad) {
    if (!Number.isFinite(cantidad) || cantidad < 0) throw new Error(`Cantidad no válida: ${cantidad}`);
  }

  function darDinero(jugador, cantidad, motivo = '') {
    const j = obtener(jugador);
    revisarCantidad(cantidad);
    j.dinero += cantidad;
    aviso(L(`${j.nombre} recibió ${formatoDinero(cantidad)} ${motivo}`, `${j.nombre} got ${formatoDinero(cantidad)} ${motivo}`).trim());
    return true;
  }

  // Devuelve false, sin cobrar nada, si no le alcanza.
  function quitarDinero(jugador, cantidad, motivo = '') {
    const j = obtener(jugador);
    revisarCantidad(cantidad);
    if (j.dinero < cantidad) {
      aviso(L(`A ${j.nombre} no le alcanza para pagar ${formatoDinero(cantidad)}`, `${j.nombre} can't afford ${formatoDinero(cantidad)}`));
      return false;
    }
    j.dinero -= cantidad;
    aviso(L(`${j.nombre} pagó ${formatoDinero(cantidad)} ${motivo}`, `${j.nombre} paid ${formatoDinero(cantidad)} ${motivo}`).trim());
    return true;
  }

  // Devuelve false, sin mover nada, si a quien paga no le alcanza.
  function pasarDinero(de, para, cantidad, motivo = '') {
    const paga = obtener(de);
    const cobra = obtener(para);
    revisarCantidad(cantidad);
    if (paga === cobra) return false;
    if (paga.dinero < cantidad) {
      aviso(L(`A ${paga.nombre} no le alcanza para pagarle ${formatoDinero(cantidad)} a ${cobra.nombre}`, `${paga.nombre} can't pay ${cobra.nombre} ${formatoDinero(cantidad)}`));
      return false;
    }
    paga.dinero -= cantidad;
    cobra.dinero += cantidad;
    aviso(L(`${paga.nombre} le pagó ${formatoDinero(cantidad)} a ${cobra.nombre} ${motivo}`, `${paga.nombre} paid ${cobra.nombre} ${formatoDinero(cantidad)} ${motivo}`).trim());
    return true;
  }

  // ---------- Dados ----------
  function limitarDados(cantidad) {
    return Math.min(MAX_DADOS, Math.max(1, Math.floor(cantidad) || 1));
  }

  function ponerDados(jugador, cantidad) {
    obtener(jugador).dados = limitarDados(cantidad);
    cambio();
  }

  // Lanza dados con animación en la TV y devuelve los valores, por ejemplo [3, 5].
  async function lanzarDados(cantidad) {
    const valores = Array.from({ length: limitarDados(cantidad) }, () => 1 + Math.floor(Math.random() * 6));
    await vista.animarDados(valores);
    return valores;
  }

  // ---------- Movimiento ----------
  // Avanza casilla por casilla (retrocede si los pasos son negativos).
  async function mover(jugador, pasos) {
    const j = obtener(jugador);
    const direccion = Math.sign(pasos);
    for (let restantes = Math.abs(pasos); restantes > 0; restantes--) {
      j.casilla = (j.casilla + direccion + total) % total;
      cambio();
      await esperar(CONFIG.duracionPaso);
      if (restantes > 1) await REGLAS.alPasar(juego, j, casillas[j.casilla]);
      if (j.fuera || estado.fase !== 'jugando') break;
    }
    return casillas[j.casilla];
  }

  // Lleva la ficha directo a una casilla, sin pasar por las demás.
  function colocar(jugador, numero) {
    obtener(jugador).casilla = numero;
    cambio();
  }

  // ---------- Preguntas en el teléfono ----------
  // Muestra botones y espera la respuesta. Devuelve el id del botón tocado,
  // o null si en la TV se pulsó "Saltar".
  //   const r = await juego.preguntar(jugador, [{ id: 'comprar', texto: 'Comprar' }, ...], '¿Qué haces?')
  function preguntar(jugador, acciones, texto = '', numero = null) {
    const j = obtener(jugador);
    if (estado.fase === 'fin' || j.fuera) return Promise.resolve(null);
    if (pendientes.has(j)) throw new Error(`${j.nombre} ya tiene una pregunta sin responder`);
    return new Promise((entregar) => {
      pendientes.set(j, entregar);
      j.acciones = acciones;
      j.texto = texto;
      j.numero = numero;
      j.pregunta = ++contadorPreguntas;
      j.desde = Date.now();
      cambio();
    });
  }

  // Pide una cantidad. Devuelve el número, o null si no quiere.
  async function preguntarNumero(jugador, { texto, min, max, paso = 50, valor = min, boton = 'OK', cancelar = 'No' }) {
    if (max < min) return null;
    const respuesta = await preguntar(
      jugador,
      [{ id: 'ok', texto: boton }, { id: 'no', texto: cancelar }],
      texto,
      { min, max: min + Math.floor((max - min) / paso) * paso, paso, valor },
    );
    return typeof respuesta === 'number' ? respuesta : null;
  }

  function cerrarPregunta(j, respuesta) {
    const entregar = pendientes.get(j);
    pendientes.delete(j);
    j.acciones = [];
    j.texto = '';
    j.numero = null;
    cambio();
    entregar(respuesta);
  }

  // Llega un toque desde un teléfono. Solo vale si ese botón está visible ahora.
  function responder(jugador, pregunta, id, valor) {
    if (!pendientes.has(jugador) || jugador.pregunta !== pregunta) return;
    if (!jugador.acciones.some((a) => a.id === id)) return;
    if (!jugador.numero || id !== 'ok') return cerrarPregunta(jugador, id);
    // La cantidad se corrige aquí: nunca se confía en lo que manda el teléfono.
    const { min, max, paso } = jugador.numero;
    const pedido = Number.isFinite(valor) ? valor : min;
    const ajustado = min + Math.floor((pedido - min) / paso) * paso;
    cerrarPregunta(jugador, Math.min(max, Math.max(min, ajustado)));
  }

  // Deja de esperar a los jugadores que no han respondido.
  function saltar() {
    for (const j of [...pendientes.keys()]) cerrarPregunta(j, null);
  }

  const esperandoA = () => [...pendientes.keys()];

  // ---------- Turnos ----------
  const sigue = (j) => estado.fase === 'jugando' && !j.fuera;

  async function jugarTurno(j) {
    aviso(L(`Turno de ${j.nombre}`, `${j.nombre}'s turn`));
    if (await REGLAS.alEmpezarTurno(juego, j) === false) return;

    // Antes de tirar puede elegir otras opciones, todas las veces que quiera.
    while (sigue(j)) {
      const opciones = [L({ id: 'tirar', texto: 'Tirar dados' }, { id: 'tirar', texto: 'Roll the dice' }), ...REGLAS.opcionesTurno(juego, j)];
      const respuesta = await preguntar(j, opciones, L('¡Es tu turno!', "It's your turn!"));
      if (respuesta === null) return aviso(L(`Se saltó el turno de ${j.nombre}`, `${j.nombre}'s turn was skipped`));
      if (respuesta === 'tirar') break;
      await REGLAS.alElegir(juego, j, respuesta);
    }
    if (!sigue(j)) return;

    const valores = await lanzarDados(j.dados);
    const suma = valores.reduce((a, b) => a + b, 0);
    aviso(L(`${j.nombre} sacó ${suma}`, `${j.nombre} rolled ${suma}`));

    const casilla = await mover(j, suma);
    if (!sigue(j)) return;
    aviso(L(`${j.nombre} cayó en la casilla ${casilla.numero}: ${casilla.nombre}`, `${j.nombre} landed on ${casilla.nombre}`));
    await REGLAS.alCaer(juego, j, casilla);
    if (sigue(j)) await REGLAS.alTerminarTurno(juego, j);
  }

  // recuperada: true cuando se continúa una partida guardada.
  async function empezar(recuperada = false) {
    if (estado.fase !== 'sala') return;
    estado.fase = 'jugando';
    cambio();
    if (!recuperada) {
      estado.turno = 0;
      try {
        await REGLAS.alEmpezar(juego);
      } catch (error) {
        if (error === 'stop') throw error;
        console.error('Error en alEmpezar:', error);
      }
    }

    while (estado.fase === 'jugando') {
      try {
        REGLAS.alGuardar(juego);
        estado.numeroTurno++;
        await jugarTurno(jugadorEnTurno());
      } catch (error) {
        if (error === 'stop') throw error;
        // Un error en una regla no debe congelar la partida.
        console.error('Error durante el turno:', error);
        saltar();
        aviso(L('Hubo un error en una regla. Sigue el próximo jugador.', 'A rule went wrong. Next player!'));
      }
      await esperar(CONFIG.pausaFinDeTurno);
      if (estado.fase !== 'jugando') break;
      do {
        estado.turno = (estado.turno + 1) % estado.jugadores.length;
      } while (jugadorEnTurno().fuera);
      REGLAS.revisarLimite(juego);
      cambio();
    }
  }

  // Termina la partida: juego.terminar('¡Ganó Ana!')
  function terminar(mensaje, ganadores = []) {
    if (estado.fase === 'fin') return;
    estado.ganadores = ganadores;
    aviso(mensaje);
    estado.fase = 'fin';
    saltar();
    cambio();
    REGLAS.alTerminar(juego);
  }

  return {
    estado, casillas, vista,
    buscar, agregarJugador, quitarJugador, activos, jugadorEnTurno,
    aviso, darDinero, quitarDinero, pasarDinero,
    ponerDados, lanzarDados, mover, colocar,
    preguntar, preguntarNumero, responder, saltar, esperandoA,
    empezar, terminar,
  };
})();

// Terrenos, industrias, cadenas y piratería.
// Cada casilla del Sur guarda: dueño, nacionales (0 a 3) y exportaciones (0 a 3).

const Propiedades = (() => {
  const MAXIMO = 3;
  const sur = juego.casillas.filter((c) => c.tipo === 'sur');
  sur.forEach(liberarDatos);

  function liberarDatos(s) {
    s.dueño = null;
    s.nacionales = 0;
    s.exportaciones = 0;
  }

  const liberar = (s) => liberarDatos(s);
  const traspasar = (s, j) => { s.dueño = j; };

  const surDe = (norte) => juego.casillas[norte.materia];
  const norteDe = (s) => juego.casillas.find((c) => c.tipo === 'norte' && c.materia === s.numero);

  // Todo lo que tiene j (o su pareja o trío).
  const de = (j) => sur.filter((s) => s.dueño?.bolsa === j.bolsa);
  const esDe = (s, j) => s.dueño?.bolsa === j.bolsa;
  const libres = () => sur.filter((s) => !s.dueño);

  const inversion = (s) => s.valor + s.nacionales * s.nacional + s.exportaciones * s.exportacion;
  const industrias = (s) => s.nacionales + s.exportaciones;
  const descripcion = (s) => L(`${s.nacionales} nac., ${s.exportaciones} exp.`, `${s.nacionales} home, ${s.exportaciones} export`);

  // ---------- Cadenas ----------
  // Devuelve las casillas de la cadena, o null si no hay. tipo: 'nacionales' o 'exportaciones'.
  function cadena(s, tipo) {
    if (!s.dueño) return null;
    const grupo = sur.filter((x) => x.grupo === s.grupo);
    const completa = grupo.length > 1 && grupo.every((x) => x.dueño?.bolsa === s.dueño.bolsa && x[tipo] > 0);
    return completa ? grupo : null;
  }

  // Lo que se cobra al caer: el valor de la casilla por cada industria, o toda la cadena.
  function renta(s, tipo) {
    const valor = (x) => (tipo === 'nacionales' ? x.valor : norteDe(x).valor);
    return (cadena(s, tipo) ?? [s]).reduce((suma, x) => suma + valor(x) * x[tipo], 0);
  }

  // ---------- Construir ----------
  const puede = (s, tipo) => (tipo === 'nacionales' ? s.nacionales < MAXIMO : s.exportaciones < s.nacionales);

  // factor: 1 precio normal, 0.5 mitad de precio, 0 gratis.
  function opcionesConstruir(j, factor = 1) {
    return de(j).flatMap((s) => ['nacionales', 'exportaciones'].filter((tipo) => puede(s, tipo)).map((tipo) => {
      const precio = Math.ceil((tipo === 'nacionales' ? s.nacional : s.exportacion) * factor);
      const nombre = tipo === 'nacionales' ? L(`${s.nombre}: nacional`, `${s.nombre}: home factory`) : L(`${norteDe(s).nombre}: exportación`, `${norteDe(s).nombre}: export factory`);
      return {
        id: `${tipo}-${s.numero}`,
        texto: `${nombre} ${s[tipo] + 1} — ${precio ? formatoDinero(precio) : L('gratis', 'free')}`,
        s, tipo, precio, nombre,
      };
    }));
  }

  function levantar(j, opcion) {
    opcion.s[opcion.tipo]++;
    juego.aviso(L(`${j.nombre} construyó ${opcion.nombre} ${opcion.s[opcion.tipo]}`, `${j.nombre} built ${opcion.nombre} ${opcion.s[opcion.tipo]}`));
    if (opcion.s[opcion.tipo] === 1 && cadena(opcion.s, opcion.tipo)) {
      juego.aviso(L(`¡${j.nombre} formó una cadena industrial en el ${opcion.tipo === 'nacionales' ? 'Sur' : 'Norte'}!`, `${j.nombre} made a chain in the ${opcion.tipo === 'nacionales' ? 'South' : 'North'}!`));
    }
  }

  // Construye las que quiera, una tras otra.
  async function construir(j, factor = 1) {
    while (!j.fuera) {
      const opciones = opcionesConstruir(j, factor).filter((o) => o.precio <= Finanzas.alcance(j));
      if (opciones.length === 0) return;
      const id = await juego.preguntar(j,
        [...opciones.map(({ id, texto }) => ({ id, texto })), { id: 'listo', texto: L('Listo', 'Done') }],
        L(`¿Qué construyes? Tienes ${formatoDinero(j.dinero)}.${factor === 0.5 ? ' ¡Todo a mitad de precio!' : ''}`, `What will you build? You have ${formatoDinero(j.dinero)}.${factor === 0.5 ? ' Everything is half price!' : ''}`));
      const opcion = opciones.find((o) => o.id === id);
      if (!opcion) return;
      if (await Finanzas.pagar(j, opcion.precio, { opcional: true, motivo: L(`por ${opcion.nombre}`, `for ${opcion.nombre}`) })) levantar(j, opcion);
    }
  }

  async function construirGratis(j) {
    const opciones = opcionesConstruir(j, 0);
    if (opciones.length === 0) {
      juego.aviso(L(`${j.nombre} no tiene dónde construir`, `${j.nombre} has nowhere to build`));
      return;
    }
    const id = await juego.preguntar(j, opciones.map(({ id, texto }) => ({ id, texto })), L('Elige tu industria gratis', 'Pick your free factory'));
    levantar(j, opciones.find((o) => o.id === id) ?? opciones[0]);
  }

  // Nacionalización: un terreno libre con su primera industria, o una industria gratis.
  async function nacionalizar(j) {
    const disponibles = libres();
    if (disponibles.length === 0) return construirGratis(j);
    const id = await juego.preguntar(j,
      disponibles.map((s) => ({ id: String(s.numero), texto: `${s.nombre} (${formatoDinero(s.valor)})` })),
      L('Nacionalización: elige un terreno libre, con su primera industria gratis', 'Nationalization: pick a free plot, first factory included'));
    const s = disponibles.find((x) => String(x.numero) === id) ?? disponibles[disponibles.length - 1];
    s.dueño = j;
    s.nacionales = 1;
    juego.aviso(L(`${j.nombre} nacionalizó ${s.nombre}`, `${j.nombre} nationalized ${s.nombre}`));
  }

  // Tarjeta: se pierde la industria más barata.
  function cerrarIndustria(j) {
    const candidatas = de(j).filter((s) => industrias(s) > 0).sort((a, b) => a.valor - b.valor);
    const s = candidatas[0];
    if (!s) return juego.aviso(L(`${j.nombre} no tiene industrias que cerrar`, `${j.nombre} has no factories to close`));
    if (s.exportaciones === s.nacionales) s.exportaciones--;
    else s.nacionales--;
    juego.aviso(L(`${j.nombre} perdió una industria de ${s.nombre}`, `${j.nombre} lost a ${s.nombre} factory`));
  }

  // ---------- Caer en el Sur ----------
  async function caerEnSur(j, s) {
    if (esDe(s, j)) return;
    if (!s.dueño) return terrenoLibre(j, s);

    const deuda = s.nacionales > 0 ? renta(s, 'nacionales') : 0;
    const pirateos = opcionesPirateria(j, s);
    if (pirateos.length > 0) {
      const id = await juego.preguntar(j,
        [{ id: 'pagar', texto: deuda ? L(`Pagar ${formatoDinero(deuda)}`, `Pay ${formatoDinero(deuda)}`) : L('No hacer nada', 'Do nothing') },
          ...pirateos.map(({ id, texto }) => ({ id, texto }))],
        L(`${s.nombre} es de ${s.dueño.nombre} (${descripcion(s)})`, `${s.nombre} belongs to ${s.dueño.nombre} (${descripcion(s)})`));
      const pirateo = pirateos.find((p) => p.id === id);
      if (pirateo && await piratear(j, pirateo)) return;
    }
    if (deuda) await Finanzas.pagar(j, deuda, { a: s.dueño, motivo: L(`por ${s.nombre}`, `for ${s.nombre}`) });
  }

  async function terrenoLibre(j, s) {
    const acciones = [{ id: 'cobrar', texto: L(`Cobrar ${formatoDinero(s.valor)} del FMI`, `Take ${formatoDinero(s.valor)} from the IMF`) }];
    if (Finanzas.alcance(j) >= s.valor) acciones.push({ id: 'comprar', texto: L(`Comprar el terreno por ${formatoDinero(s.valor)}`, `Buy the plot for ${formatoDinero(s.valor)}`) });
    const respuesta = await juego.preguntar(j, acciones, L(`${s.nombre}: ¿vendes la materia prima o compras el terreno?`, `${s.nombre}: sell the raw material or buy the plot?`));
    if (respuesta === 'comprar' && await Finanzas.pagar(j, s.valor, { opcional: true, motivo: L(`por el terreno de ${s.nombre}`, `for the ${s.nombre} plot`) })) {
      s.dueño = j;
      juego.aviso(L(`${j.nombre} compró el terreno de ${s.nombre}`, `${j.nombre} bought the ${s.nombre} plot`));
      return;
    }
    juego.darDinero(j, s.valor, L(`por vender ${s.nombre}`, `for selling ${s.nombre}`));
  }

  // ---------- Piratería ----------
  function opcionesPirateria(j, s) {
    if (!REGLAS.opciones.pirateria) return [];
    if (j.noPiratear.has(s.dueño.nombre)) return [];   // hay un pacto
    const enCadena = cadena(s, 'nacionales');
    const impuesto = enCadena ? CONFIG.impuestoPirateriaCadena : CONFIG.impuestoPirateria;
    const lotes = [{ id: 'una', nombre: s.nombre, casillas: [s] }];
    if (enCadena) lotes.push({ id: 'cadena', nombre: L('toda la cadena', 'the whole chain'), casillas: enCadena });
    return lotes.map((lote) => {
      const precio = lote.casillas.reduce((suma, x) => suma + inversion(x), 0);
      return { ...lote, impuesto, precio, victima: s.dueño, texto: L(`Piratear ${lote.nombre} por ${formatoDinero(impuesto + precio)}`, `Pirate ${lote.nombre} for ${formatoDinero(impuesto + precio)}`) };
    }).filter((p) => p.impuesto + p.precio <= Finanzas.alcance(j));
  }

  async function piratear(j, { casillas, nombre, impuesto, precio, victima }) {
    const pago = await Finanzas.pagar(j, impuesto + precio, {
      opcional: true,
      motivo: L(`por piratear ${nombre}`, `for pirating ${nombre}`),
      hacer() {
        j.dinero -= impuesto + precio;
        victima.dinero += precio;
      },
    });
    if (!pago) return false;
    casillas.forEach((s) => { s.dueño = j; });
    juego.aviso(L(`¡${j.nombre} pirateó ${nombre}! ${victima.nombre} recibe ${formatoDinero(precio)} y el FMI ${formatoDinero(impuesto)}`, `${j.nombre} pirated ${nombre}! ${victima.nombre} gets ${formatoDinero(precio)}, the IMF ${formatoDinero(impuesto)}`));
    return true;
  }

  // ---------- Caer en el Norte ----------
  async function caerEnNorte(j, norte) {
    const s = surDe(norte);
    const barrera = REGLAS.barrera.puesta;

    if (esDe(s, j)) {
      if (s.exportaciones > 0 && !barrera) {
        juego.darDinero(j, renta(s, 'exportaciones'), L(`por exportar ${norte.nombre}`, `for exporting ${norte.nombre}`));
        return;
      }
      if (s.nacionales > 0) {
        juego.aviso(barrera && s.exportaciones ? L('La barrera frena las exportaciones: no cobra ni paga', 'The barrier stops exports: nothing to pay or collect')
          : L(`${j.nombre} ya produce lo suyo: no compra ${norte.nombre} afuera`, `${j.nombre} already makes this at home: nothing to buy`));
        return;
      }
    } else if (s.exportaciones > 0 && !barrera) {
      await Finanzas.pagar(j, renta(s, 'exportaciones'), { a: s.dueño, oro: true, motivo: L(`por ${norte.nombre}`, `for ${norte.nombre}`) });
      return;
    }
    await Finanzas.pagar(j, norte.valor, { oro: true, motivo: L(`al FMI por ${norte.nombre}`, `to the IMF for ${norte.nombre}`) });
  }

  return {
    sur, de, esDe, libres, inversion, industrias, descripcion, norteDe, cadena, renta,
    liberar, traspasar, opcionesConstruir, construir, construirGratis, nacionalizar, cerrarIndustria,
    caerEnSur, caerEnNorte,
  };
})();

// Pagos, préstamos, intereses, devaluaciones, embargos y quiebra.

const Finanzas = (() => {
  const CASILLA_FMI = CONFIG.casillas.findIndex((c) => c.tipo === 'fmi');

  // Jugadores que comparten el dinero con j (incluido j).
  const miembros = (j) => juego.activos().filter((x) => x.bolsa === j.bolsa);
  const cupo = (j) => Math.max(0, CONFIG.deudaMaxima - j.deuda);
  const cupoGrupo = (j) => miembros(j).reduce((suma, m) => suma + cupo(m), 0);

  // Dinero que podría juntar con efectivo y préstamos.
  const alcance = (j) => j.dinero + cupoGrupo(j);

  function prestar(j, cantidad) {
    j.deuda += cantidad;
    j.dinero += cantidad;
    juego.aviso(L(`El FMI le prestó ${formatoDinero(cantidad)} a ${j.nombre}. Debe ${formatoDinero(j.deuda)}`, `The IMF lent ${j.nombre} ${formatoDinero(cantidad)}. Now owes ${formatoDinero(j.deuda)}`));
  }

  // ---------- Pagar ----------
  // Cobra una cantidad y ayuda a conseguirla: oro (si se permite), préstamos o embargo.
  //   a:        jugador que recibe el pago (sin él, cobra el FMI)
  //   oro:      se puede pagar con un lingote
  //   opcional: es una compra, así que puede arrepentirse
  //   hacer:    función que mueve el dinero, si no es un pago normal
  // Devuelve true si pagó.
  async function pagar(j, cantidad, { a = null, oro = false, opcional = false, motivo = '', hacer = null } = {}) {
    if (cantidad <= 0) return true;
    const mover = hacer ?? (() => (a ? juego.pasarDinero(j, a, cantidad, motivo) : juego.quitarDinero(j, cantidad, motivo)));

    while (!j.fuera && juego.estado.fase === 'jugando') {
      const alcanza = j.dinero >= cantidad;
      const conOro = oro && j.bolsa.oro > 0;
      if (alcanza && !conOro) { mover(); return true; }

      const acciones = [];
      if (alcanza) acciones.push({ id: 'pagar', texto: L(`Pagar ${formatoDinero(cantidad)}`, `Pay ${formatoDinero(cantidad)}`) });
      if (conOro) acciones.push({ id: 'oro', texto: L('Pagar con 1 lingote de oro', 'Pay with 1 gold bar') });
      if (!alcanza) {
        const falta = Math.ceil((cantidad - j.dinero) / CONFIG.prestamo) * CONFIG.prestamo;
        miembros(j).forEach((m, i) => {
          const pide = Math.min(falta, cupo(m));
          if (pide <= 0) return;
          acciones.push({
            id: `deuda${i}`,
            texto: m === j ? L(`Pedir ${formatoDinero(pide)} al FMI`, `Borrow ${formatoDinero(pide)} from the IMF`) : L(`Que ${m.nombre} pida ${formatoDinero(pide)}`, `${m.nombre} borrows ${formatoDinero(pide)}`),
          });
        });
      }

      if (acciones.length === 0) {
        if (opcional) {
          juego.aviso(L(`A ${j.nombre} no le alcanza`, `${j.nombre} can't afford it`));
          return false;
        }
        await embargar(j, cantidad, a);
        continue;
      }

      const primera = acciones[0].id;
      if (opcional) acciones.push(L({ id: 'no', texto: 'Mejor no' }, { id: 'no', texto: 'Better not' }));
      const respuesta = await juego.preguntar(j, acciones,
        L(`${opcional ? 'Cuesta' : 'Debes pagar'} ${formatoDinero(cantidad)}${a ? ` a ${a.nombre}` : ''} ${motivo}. Tienes ${formatoDinero(j.dinero)}.`, `${opcional ? 'It costs' : 'You must pay'} ${formatoDinero(cantidad)}${a ? ` to ${a.nombre}` : ''} ${motivo}. You have ${formatoDinero(j.dinero)}.`));
      const elegida = respuesta ?? (opcional ? 'no' : primera);

      if (elegida === 'no') return false;
      if (elegida === 'pagar') { mover(); return true; }
      if (elegida === 'oro') {
        j.bolsa.oro--;
        if (a) a.bolsa.oro++;
        juego.aviso(L(`${j.nombre} pagó ${a ? `a ${a.nombre} ` : ''}con un lingote de oro ${motivo}`, `${j.nombre} paid ${a ? `${a.nombre} ` : ''}with a gold bar ${motivo}`).trim());
        return true;
      }
      const quien = miembros(j)[Number(elegida.slice(5))];
      const falta = Math.ceil((cantidad - j.dinero) / CONFIG.prestamo) * CONFIG.prestamo;
      prestar(quien, Math.min(falta, cupo(quien)));
    }
    return false;
  }

  // ---------- Embargo ----------
  async function embargar(j, cantidad, acreedor) {
    const bienes = Propiedades.de(j);
    if (bienes.length === 0) return quebrar(j, acreedor);

    juego.aviso(L(`¡Embargo! A ${j.nombre} no le alcanza y ya no hay préstamos`, `Seized! ${j.nombre} can't pay and there are no more loans`));
    await esperar(CONFIG.pausaAviso);
    let bien = bienes[0];
    if (bienes.length > 1) {
      const r = await juego.preguntar(j,
        bienes.map((s) => ({ id: String(s.numero), texto: L(`${s.nombre} (base ${formatoDinero(Propiedades.inversion(s) / 2)})`, `${s.nombre} (from ${formatoDinero(Propiedades.inversion(s) / 2)})`) })),
        L(`Debes ${formatoDinero(cantidad)}. ¿Qué propiedad se subasta?`, `You owe ${formatoDinero(cantidad)}. Which plot goes to auction?`));
      bien = bienes.find((s) => String(s.numero) === r) ?? bien;
    }
    await subastar(bien, j);
  }

  async function subastar(bien, vendedor) {
    const base = Math.floor(Propiedades.inversion(bien) / 2);
    juego.aviso(L(`Se subasta ${bien.nombre} desde ${formatoDinero(base)}`, `${bien.nombre} is up for auction from ${formatoDinero(base)}`));

    // Cada pareja o trío participa una sola vez, porque su dinero es común.
    let postores = juego.activos().filter((p, i, todos) =>
      p.bolsa !== vendedor.bolsa && todos.findIndex((x) => x.bolsa === p.bolsa) === i);
    let mejor = null;
    let precio = 0;
    while (postores.some((p) => p !== mejor)) {
      for (const p of [...postores]) {
        if (p === mejor) continue;
        const minimo = mejor ? precio + 50 : base;
        const oferta = await juego.preguntarNumero(p, {
          texto: L(`Subasta de ${bien.nombre} (${Propiedades.descripcion(bien)}). `, `Auction: ${bien.nombre} (${Propiedades.descripcion(bien)}). `) +
            (mejor ? L(`${mejor.nombre} ofrece ${formatoDinero(precio)}.`, `${mejor.nombre} offers ${formatoDinero(precio)}.`) : L(`Base: ${formatoDinero(base)}.`, `Starts at ${formatoDinero(base)}.`)) +
            L(` Tienes ${formatoDinero(p.dinero)}.`, ` You have ${formatoDinero(p.dinero)}.`),
          min: minimo, max: p.dinero, paso: 50, boton: L('Ofrecer', 'Bid'), cancelar: L('No ofrecer más', 'Stop bidding'),
        });
        if (oferta === null) {
          postores = postores.filter((x) => x !== p);
        } else {
          mejor = p;
          precio = oferta;
          juego.aviso(L(`${p.nombre} ofrece ${formatoDinero(precio)} por ${bien.nombre}`, `${p.nombre} bids ${formatoDinero(precio)} for ${bien.nombre}`));
        }
      }
    }

    if (mejor) {
      juego.pasarDinero(mejor, vendedor, precio, L(`por ${bien.nombre}`, `for ${bien.nombre}`));
      Propiedades.traspasar(bien, mejor);
    } else {
      Propiedades.liberar(bien);
      juego.darDinero(vendedor, base, L(`del FMI por ${bien.nombre}. El terreno queda libre`, `from the IMF for ${bien.nombre}. The plot is free again`));
    }
    await esperar(CONFIG.pausaAviso);
  }

  // Sin propiedades ni crédito: entrega lo que le queda y sale. Un grupo quiebra entero.
  async function quebrar(j, acreedor) {
    const caidos = miembros(j);
    const resto = j.dinero;
    if (acreedor) acreedor.dinero += resto;
    j.bolsa.dinero = 0;
    j.bolsa.oro = 0;
    caidos.forEach((m) => { m.fuera = true; });
    const nombres = lista(caidos.map((m) => m.nombre));
    await juego.vista.mostrarCarta(L('Quiebra', 'Bankrupt'), L(`${nombres} ${caidos.length > 1 ? 'quedan' : 'queda'} fuera del juego.`, `${nombres} ${caidos.length > 1 ? 'are' : 'is'} out of the game.`));
    juego.aviso(L(`${nombres}: en quiebra`, `${nombres}: bankrupt`));
    if (juego.activos().length === 0) {
      juego.terminar(L('Todos quebraron. Ganó el FMI… ¡pancartas arriba y a jugar otra vez!', 'Everybody went bankrupt. The IMF wins… signs up, and play again!'));
    }
  }

  // ---------- Intereses y amortización ----------
  // Las fracciones menores de $50 se perdonan.
  const interesDe = (j) => Math.floor((j.deuda * CONFIG.interes) / 50) * 50;

  async function pagarIntereses(j) {
    const monto = interesDe(j);
    if (monto <= 0) return;
    if (await pagar(j, monto, { oro: true, motivo: L('de intereses', 'in interest') })) {
      j.interesesEnTurno = juego.estado.numeroTurno;
      await esperar(CONFIG.pausaAviso);
    }
  }

  // Al llegar o pasar por la casilla del FMI.
  async function pasarPorFMI(j) {
    if (j.noPagar) {
      j.noPagar = false;
      if (j.deuda > 0) juego.aviso(L(`${j.nombre} no paga intereses en esta vuelta`, `${j.nombre} pays no interest this lap`));
      return;
    }
    if (j.deuda === 0) return;
    await pagarIntereses(j);
    if (j.fuera) return;
    await amortizar(j);
    await ajustarMoneda(j);
  }

  async function amortizar(j) {
    const tope = Math.min(j.deuda, Math.floor(j.dinero / CONFIG.prestamo) * CONFIG.prestamo);
    if (tope < CONFIG.prestamo) return;
    const cantidad = await juego.preguntarNumero(j, {
      texto: L(`Debes ${formatoDinero(j.deuda)} y tienes ${formatoDinero(j.dinero)}. ¿Quieres pagar parte de la deuda?`, `You owe ${formatoDinero(j.deuda)} and have ${formatoDinero(j.dinero)}. Pay back part of the debt?`),
      min: CONFIG.prestamo, max: tope, paso: CONFIG.prestamo, boton: L('Pagar deuda', 'Pay it back'), cancelar: L('Ahora no', 'Not now'),
    });
    if (!cantidad) return;
    j.dinero -= cantidad;
    j.deuda -= cantidad;
    juego.aviso(L(`${j.nombre} pagó ${formatoDinero(cantidad)} de su deuda. Le queda ${formatoDinero(j.deuda)}`, `${j.nombre} paid back ${formatoDinero(cantidad)}. Still owes ${formatoDinero(j.deuda)}`));
  }

  // ---------- Devaluaciones ----------
  const nivelDe = (j) =>
    j.deuda >= CONFIG.segundaDevaluacion ? 2 : j.deuda >= CONFIG.primeraDevaluacion ? 1 : 0;

  async function ajustarMoneda(j) {
    while (!j.fuera && nivelDe(j) > j.nivel) {
      j.nivel = nivelDe(j);
      juego.ponerDados(j, CONFIG.dadosIniciales + j.nivel);
      await juego.vista.mostrarCarta(L('Devaluación', 'Devaluation'),
        L(`${j.nombre} debe ${formatoDinero(j.deuda)}. Va al FMI a renegociar y ahora tira ${j.dados} dados.`, `${j.nombre} owes ${formatoDinero(j.deuda)}. Off to the IMF, and from now on rolls ${j.dados} dice.`));
      if (j.interesesEnTurno === juego.estado.numeroTurno) continue;   // ya pagó en este turno
      juego.colocar(j, CASILLA_FMI);
      await pagarIntereses(j);
    }
    if (!j.fuera && nivelDe(j) < j.nivel) {
      j.nivel = nivelDe(j);
      juego.ponerDados(j, CONFIG.dadosIniciales + j.nivel);
      juego.aviso(L(`${j.nombre} fortalece su moneda y ahora tira ${j.dados} dados`, `${j.nombre}'s money gets stronger: now rolls ${j.dados} dice`));
      await esperar(CONFIG.pausaAviso);
    }
  }

  return {
    CASILLA_FMI, miembros, cupo, alcance, prestar, pagar,
    pagarIntereses, pasarPorFMI, ajustarMoneda,
  };
})();

// Pactos: parejas y tríos, ventas, regalos y acuerdos de no piratear.
// Se abren cuando alguien cae en la casilla Latinoamérica.

const Pactos = (() => {
  const MAX_GRUPO = 3;
  const aliados = (a, b) => a.bolsa === b.bolsa;

  async function abrir(iniciador) {
    const todos = juego.activos();
    if (todos.length < 2) return;
    juego.aviso(L('¡Pactos abiertos! Todos pueden negociar', 'Deals are open! Everybody can negotiate'));
    const respuestas = await Promise.all(todos.map((p) => juego.preguntar(p,
      [L({ id: 'si', texto: 'Quiero hacer un pacto' }, { id: 'si', texto: 'I want a deal' }), L({ id: 'no', texto: 'Nada por ahora' }, { id: 'no', texto: 'Nothing for now' })],
      L('Pactos abiertos: hablen y negocien', 'Deals are open: talk and negotiate'))));
    const interesados = todos.filter((_, i) => respuestas[i] === 'si');
    interesados.sort((a, b) => (b === iniciador) - (a === iniciador));   // primero quien cayó
    for (const p of interesados) await negociar(p);
  }

  async function negociar(p) {
    while (!p.fuera && juego.estado.fase === 'jugando') {
      const otros = juego.activos().filter((q) => !aliados(p, q));
      if (otros.length === 0) return;
      const acciones = [];
      if (candidatosGrupo(p).length) acciones.push({ id: 'grupo', texto: L('Formar pareja o trío', 'Team up (2 or 3)') });
      if (Propiedades.de(p).length) acciones.push({ id: 'vender', texto: L('Vender una propiedad', 'Sell a plot') });
      if (p.dinero >= 50) acciones.push({ id: 'regalar', texto: L('Regalar dinero', 'Give money away') });
      if (candidatosPaz(p).length) acciones.push({ id: 'paz', texto: L('Acordar no piratearse', 'Agree not to pirate') });
      if (acciones.length === 0) return;
      acciones.push({ id: 'listo', texto: L('Listo', 'Done') });

      const r = await juego.preguntar(p, acciones, L('¿Qué pacto propones?', 'What deal do you propose?'));
      if (r === 'grupo') await formarGrupo(p);
      else if (r === 'vender') await vender(p, otros);
      else if (r === 'regalar') await regalar(p, otros);
      else if (r === 'paz') await acordarPaz(p);
      else return;
    }
  }

  async function elegir(p, candidatos, texto) {
    const r = await juego.preguntar(p,
      [...candidatos.map((q, i) => ({ id: String(i), texto: q.nombre })), { id: 'no', texto: L('Volver', 'Back') }], texto);
    return candidatos[r] ?? null;
  }

  async function acepta(q, texto) {
    const r = await juego.preguntar(q, [L({ id: 'si', texto: 'Aceptar' }, { id: 'si', texto: 'Accept' }), L({ id: 'no', texto: 'No, gracias' }, { id: 'no', texto: 'No, thanks' })], texto);
    return r === 'si';
  }

  // ---------- Parejas y tríos ----------
  const candidatosGrupo = (p) => juego.activos().filter((q) =>
    !aliados(p, q) && Finanzas.miembros(p).length + Finanzas.miembros(q).length <= MAX_GRUPO);

  async function formarGrupo(p) {
    const q = await elegir(p, candidatosGrupo(p), L('¿Con quién te unes? Compartirán dinero, oro y propiedades', 'Who do you team up with? You will share money, gold and plots'));
    if (!q) return;
    const mios = Finanzas.miembros(p);
    const suyos = Finanzas.miembros(q);
    for (const m of [...suyos, ...mios.filter((x) => x !== p)]) {
      if (!await acepta(m, L(`${p.nombre} propone un grupo: ${[...mios, ...suyos].map((x) => x.nombre).join(', ')}. Se comparten dinero, oro y propiedades; cada quien sigue con su deuda.`, `${p.nombre} proposes a team: ${[...mios, ...suyos].map((x) => x.nombre).join(', ')}. You share money, gold and plots; each one keeps their own debt.`))) {
        juego.aviso(L(`${m.nombre} no aceptó unirse`, `${m.nombre} said no`));
        return;
      }
    }
    // Antes de unirse, los nuevos pagan los intereses de su deuda.
    const nuevos = [...(mios.length === 1 ? mios : []), ...(suyos.length === 1 ? suyos : [])];
    for (const m of nuevos) {
      if (m.interesesEnTurno !== juego.estado.numeroTurno) await Finanzas.pagarIntereses(m);
      if (m.fuera) return;
    }
    const bolsa = p.bolsa;
    const otra = q.bolsa;
    bolsa.dinero += otra.dinero;
    bolsa.oro += otra.oro;
    suyos.forEach((m) => { m.bolsa = bolsa; });
    nuevos.forEach((m) => juego.colocar(m, 0));
    const grupo = Finanzas.miembros(p);
    await juego.vista.mostrarCarta(grupo.length === 2 ? L('¡Nueva pareja!', 'New team of two!') : L('¡Nuevo trío!', 'New team of three!'),
      L(`${grupo.map((m) => m.nombre).join(', ')} unen su dinero, su oro y sus propiedades contra el FMI.`, `${grupo.map((m) => m.nombre).join(', ')} join their money, gold and plots against the IMF.`));
  }

  // ---------- Ventas y regalos ----------
  async function vender(p, otros) {
    const bienes = Propiedades.de(p);
    const r = await juego.preguntar(p,
      [...bienes.map((s) => ({ id: String(s.numero), texto: `${s.nombre} (${Propiedades.descripcion(s)})` })), { id: 'no', texto: L('Volver', 'Back') }],
      L('¿Qué propiedad vendes?', 'Which plot do you sell?'));
    const s = bienes.find((x) => String(x.numero) === r);
    if (!s) return;
    const q = await elegir(p, otros, L(`¿A quién le vendes ${s.nombre}?`, `Who do you sell ${s.nombre} to?`));
    if (!q) return;
    const precio = await juego.preguntarNumero(p, {
      texto: L(`Precio de ${s.nombre}. ${q.nombre} tiene ${formatoDinero(q.dinero)}.`, `Price for ${s.nombre}. ${q.nombre} has ${formatoDinero(q.dinero)}.`),
      min: 0, max: Math.max(0, q.dinero), paso: 50, valor: Math.min(q.dinero, Propiedades.inversion(s)), boton: L('Proponer precio', 'Offer this price'), cancelar: L('Volver', 'Back'),
    });
    if (precio === null) return;
    if (!await acepta(q, L(`${p.nombre} te vende ${s.nombre} (${Propiedades.descripcion(s)}) por ${formatoDinero(precio)}`, `${p.nombre} offers you ${s.nombre} (${Propiedades.descripcion(s)}) for ${formatoDinero(precio)}`))) {
      juego.aviso(L(`${q.nombre} no aceptó la oferta de ${p.nombre}`, `${q.nombre} turned down ${p.nombre}'s offer`));
      return;
    }
    if (precio > 0 && !juego.pasarDinero(q, p, precio, L(`por ${s.nombre}`, `for ${s.nombre}`))) return;
    Propiedades.traspasar(s, q);
    juego.aviso(L(`${s.nombre} ahora es de ${q.nombre}`, `${s.nombre} now belongs to ${q.nombre}`));
  }

  async function regalar(p, otros) {
    const q = await elegir(p, otros, L('¿A quién le regalas dinero?', 'Who gets your money?'));
    if (!q) return;
    const cantidad = await juego.preguntarNumero(p, {
      texto: L(`¿Cuánto le regalas a ${q.nombre}? Tienes ${formatoDinero(p.dinero)}.`, `How much for ${q.nombre}? You have ${formatoDinero(p.dinero)}.`),
      min: 50, max: p.dinero, paso: 50, boton: L('Regalar', 'Give'), cancelar: L('Volver', 'Back'),
    });
    if (cantidad) juego.pasarDinero(p, q, cantidad, L('de regalo', 'as a gift'));
  }

  // ---------- No piratear ----------
  const candidatosPaz = (p) => (REGLAS.opciones.pirateria
    ? juego.activos().filter((q) => !aliados(p, q) && !p.noPiratear.has(q.nombre)) : []);

  async function acordarPaz(p) {
    const q = await elegir(p, candidatosPaz(p), L('¿Con quién acuerdas no piratearse?', 'Who do you make peace with?'));
    if (!q) return;
    if (!await acepta(q, L(`${p.nombre} propone que no se pirateen entre ustedes`, `${p.nombre} proposes not to pirate each other`))) {
      juego.aviso(L(`${q.nombre} no aceptó el acuerdo`, `${q.nombre} said no to the deal`));
      return;
    }
    // El acuerdo vale para todos los del grupo de cada uno.
    for (const a of Finanzas.miembros(p)) {
      for (const b of Finanzas.miembros(q)) {
        a.noPiratear.add(b.nombre);
        b.noPiratear.add(a.nombre);
      }
    }
    juego.aviso(L(`${p.nombre} y ${q.nombre} acordaron no piratearse`, `${p.nombre} and ${q.nombre} agreed not to pirate each other`));
  }

  return { abrir };
})();

// ============================================================
//  REGLAS: qué pasa en cada momento y en cada casilla.
//  La base (juego.js) llama a estas funciones durante la partida.
//    propiedades.js  terrenos, industrias, cadenas, piratería
//    finanzas.js     pagos, préstamos, intereses, embargo, quiebra
//    pactos.js       parejas, tríos y tratos
//    cartas.js       tarjetas
// ============================================================

const REGLAS = {
  opciones: { pirateria: true, limite: 0 },   // se elige en la TV antes de empezar
  barrera: { puesta: false, reunido: 0 },   // barrera proteccionista
  mazos: { solidaridad: [], condiciones: [] },

  // ---------- Momentos de la partida ----------
  nuevoJugador(j) {
    j.deuda = 0;
    j.nivel = 0;                // devaluaciones: 0, 1 o 2
    j.noPagar = false;          // no paga intereses la próxima vez
    j.pierdeTurnos = 0;
    j.interesesEnTurno = -1;    // último turno en que pagó intereses
    j.noPiratear = new Set();   // nombres con los que pactó
  },

  async alEmpezar(juego) {
    for (const mazo of Object.keys(CARTAS)) this.mazos[mazo] = mezclar(CARTAS[mazo].map((_, i) => i));
    for (const j of juego.activos()) {
      j.bolsa.oro = CONFIG.oroInicial;
      juego.aviso(L(`${j.nombre} tira un dado por su capital inicial`, `${j.nombre} rolls for starting money`));
      await juego.preguntar(j, [{ id: 'tirar', texto: L('Tirar dado', 'Roll one die') }],
        L(`Recibes ${formatoDinero(CONFIG.capitalPorPunto)} por cada punto`, `You get ${formatoDinero(CONFIG.capitalPorPunto)} for each dot`));
      const [punto] = await juego.lanzarDados(1);
      juego.darDinero(j, punto * CONFIG.capitalPorPunto, L('para empezar', 'to start'));
      await esperar(CONFIG.pausaAviso);
    }
  },

  // Si devuelve false, el jugador no juega este turno.
  async alEmpezarTurno(juego, j) {
    if (j.pierdeTurnos > 0) {
      j.pierdeTurnos--;
      juego.aviso(L(`${j.nombre} pierde este turno`, `${j.nombre} misses this turn`));
      return false;
    }
    await Finanzas.ajustarMoneda(j);
    return true;
  },

  // Botones que se suman a "Tirar dados".
  opcionesTurno(juego, j) {
    const opciones = [];
    if (Propiedades.opcionesConstruir(j).some((o) => o.precio <= Finanzas.alcance(j))) {
      opciones.push({ id: 'construir', texto: L('Construir industrias', 'Build factories') });
    }
    if (Finanzas.cupo(j) >= CONFIG.prestamo) opciones.push({ id: 'prestamo', texto: L('Pedir préstamo al FMI', 'Borrow from the IMF') });
    if (this.barrera.puesta && j.dinero >= 50) {
      opciones.push({ id: 'barrera', texto: L(`Pagar para quitar la barrera (faltan ${formatoDinero(CONFIG.derechosBarrera - this.barrera.reunido)})`, `Pay to lift the barrier (${formatoDinero(CONFIG.derechosBarrera - this.barrera.reunido)} to go)`) });
    }
    return opciones;
  },

  async alElegir(juego, j, id) {
    if (id === 'construir') {
      await Propiedades.construir(j);
      await this.revisarVictoria(juego, j);
    }
    if (id === 'prestamo') {
      const cantidad = await juego.preguntarNumero(j, {
        texto: L(`Debes ${formatoDinero(j.deuda)}. Interés: ${CONFIG.interes * 100}% por vuelta. Desde ${formatoDinero(CONFIG.primeraDevaluacion)} hay devaluación.`, `You owe ${formatoDinero(j.deuda)}. Interest: ${CONFIG.interes * 100}% per lap. Devaluation starts at ${formatoDinero(CONFIG.primeraDevaluacion)}.`),
        min: CONFIG.prestamo, max: Finanzas.cupo(j), paso: CONFIG.prestamo, boton: L('Pedir', 'Borrow'), cancelar: L('Mejor no', 'Better not'),
      });
      if (cantidad) Finanzas.prestar(j, cantidad);
    }
    if (id === 'barrera') await this.aportarBarrera(juego, j);
    await Finanzas.ajustarMoneda(j);
  },

  async alPasar(juego, j, casilla) {
    if (casilla.tipo === 'fmi') await Finanzas.pasarPorFMI(j);
  },

  async alCaer(juego, j, casilla) {
    await esperar(CONFIG.pausaAviso);
    await this.casillas[casilla.tipo]?.(juego, j, casilla);
  },

  async alTerminarTurno(juego, j) {
    for (const m of Finanzas.miembros(j)) await Finanzas.ajustarMoneda(m);
    await this.revisarVictoria(juego, j);
  },

  alGuardar(juego) { Guardado.guardar(juego); },
  alTerminar() {},

  // Partida con límite: tras tantas rondas gana quien tenga más (dinero + inversiones + oro - deuda).
  patrimonio(j) {
    const socios = Finanzas.miembros(j).length || 1;
    const comun = j.dinero + j.bolsa.oro * CONFIG.valorOro + Propiedades.de(j).reduce((suma, s) => suma + Propiedades.inversion(s), 0);
    return j.fuera ? 0 : Math.round(comun / socios) - j.deuda;
  },
  ronda: (juego) => juego.estado.ronda ?? 1,
  revisarLimite(juego) {
    if (juego.estado.turno === juego.estado.jugadores.findIndex((j) => !j.fuera)) juego.estado.ronda = REGLAS.ronda(juego) + 1;
    const vivos = juego.activos();
    if (!REGLAS.opciones.limite || (REGLAS.ronda(juego) <= REGLAS.opciones.limite && vivos.length > 1)) return;
    const mejor = Math.max(...vivos.map(REGLAS.patrimonio)), ganan = vivos.filter((j) => REGLAS.patrimonio(j) === mejor);
    juego.terminar(L(`¡Se acabó la partida! Gana ${lista(ganan.map((j) => j.nombre))}`, `That's the game! ${lista(ganan.map((j) => j.nombre))} wins`), ganan);
  },

  // ---------- Casillas ----------
  casillas: {
    sur: (juego, j, casilla) => Propiedades.caerEnSur(j, casilla),
    norte: (juego, j, casilla) => Propiedades.caerEnNorte(j, casilla),
    latinoamerica: (juego, j) => Pactos.abrir(j),
    fmi: (juego, j) => Finanzas.pasarPorFMI(j),
    solidaridad: (juego, j) => REGLAS.sacarCarta(juego, j, 'solidaridad'),
    nacionalizacion: (juego, j) => Propiedades.nacionalizar(j),

    condiciones(juego, j) {
      if (j.deuda > 0) return REGLAS.sacarCarta(juego, j, 'condiciones');
      juego.aviso(L(`${j.nombre} no debe nada: el FMI no puede ponerle condiciones`, `${j.nombre} owes nothing: the IMF can't set any conditions`));
    },

    async ayuda(juego, j) {
      if (Propiedades.opcionesConstruir(j).length === 0) {
        juego.aviso(L(`${j.nombre} todavía no tiene dónde construir`, `${j.nombre} has nowhere to build yet`));
        return;
      }
      juego.aviso(L(`${j.nombre} puede construir a mitad de precio`, `${j.nombre} can build at half price`));
      await Propiedades.construir(j, 0.5);
    },

    async fuga(juego, j) {
      await juego.preguntar(j, [{ id: 'tirar', texto: L('Tirar dado', 'Roll one die') }], L(`Fuga de capitales: pierdes ${formatoDinero(CONFIG.fugaPorPunto)} por punto`, `Capital flight: you lose ${formatoDinero(CONFIG.fugaPorPunto)} per dot`));
      const [punto] = await juego.lanzarDados(1);
      await Finanzas.pagar(j, punto * CONFIG.fugaPorPunto, { motivo: L('por la fuga de capitales', 'in capital flight') });
    },

    async golpe(juego, j) {
      if (j.dinero === 0) return juego.aviso(L(`Golpe de Estado, pero ${j.nombre} no tiene efectivo`, `A coup, but ${j.nombre} has no cash`));
      juego.quitarDinero(j, j.dinero, L('por el golpe de Estado. ¡Todo su efectivo!', 'in the coup. All the cash is gone!'));
    },

    async barrera(juego) {
      const { barrera } = REGLAS;
      barrera.puesta = !barrera.puesta;
      barrera.reunido = 0;
      await juego.vista.mostrarCarta(L('Barrera proteccionista', 'Trade barrier'), barrera.puesta
        ? L(`El Norte cierra sus puertas: las industrias de exportación no cobran hasta que paguen ${formatoDinero(CONFIG.derechosBarrera)} entre todos, o alguien caiga otra vez aquí.`, `The North shuts its doors: export factories earn nothing until everybody together pays ${formatoDinero(CONFIG.derechosBarrera)}, or somebody lands here again.`)
        : L('Se levanta la barrera. Las exportaciones vuelven a cobrar.', 'The barrier is lifted. Exports earn money again.'));
      juego.aviso(barrera.puesta ? L('Barrera puesta en el Norte', 'Barrier up in the North') : L('Barrera levantada', 'Barrier lifted'));
    },

    async ayudausa(juego, j) {
      juego.darDinero(j, CONFIG.ayudaUSA, L('de generosa Ayuda USA', 'in generous US Aid'));
    },

    async octubre(juego) {
      for (const j of juego.activos()) if (j.bolsa.oro > 0) j.bolsa.oro--;
      await juego.vista.mostrarCarta(L('12 de octubre de 1492', 'October 12, 1492'), L('Llegan las carabelas: cada jugador entrega un lingote de oro.', 'The ships arrive: every player hands over a gold bar.'));
      juego.aviso(L('Cada jugador entregó un lingote de oro', 'Every player handed over a gold bar'));
    },

    async nopagar(juego, j) {
      j.noPagar = true;
      juego.aviso(L(`${j.nombre} no pagará intereses en esta vuelta`, `${j.nombre} won't pay interest this lap`));
    },
  },

  // ---------- Barrera ----------
  async aportarBarrera(juego, j) {
    const { barrera } = this;
    const falta = CONFIG.derechosBarrera - barrera.reunido;
    const cantidad = await juego.preguntarNumero(j, {
      texto: L(`Faltan ${formatoDinero(falta)} para levantar la barrera. ¿Cuánto pones?`, `${formatoDinero(falta)} to go to lift the barrier. How much do you put in?`),
      min: 50, max: Math.min(falta, j.dinero), paso: 50, valor: Math.min(falta, Math.floor(j.dinero / 50) * 50), boton: L('Pagar', 'Pay'), cancelar: L('Mejor no', 'Better not'),
    });
    if (!cantidad) return;
    juego.quitarDinero(j, cantidad, L('para levantar la barrera', 'to lift the barrier'));
    barrera.reunido += cantidad;
    if (barrera.reunido >= CONFIG.derechosBarrera) {
      barrera.puesta = false;
      barrera.reunido = 0;
      juego.aviso(L('¡Barrera levantada! Las exportaciones vuelven a cobrar', 'Barrier lifted! Exports earn money again'));
    }
  },

  // ---------- Tarjetas ----------
  async sacarCarta(juego, j, mazo) {
    const indice = this.mazos[mazo].shift();
    this.mazos[mazo].push(indice);   // vuelve abajo del mazo
    const carta = CARTAS[mazo][indice];
    await juego.vista.mostrarCarta(mazo === 'solidaridad' ? L('Solidaridad', 'Solidarity') : L('Condiciones del FMI', 'IMF conditions'), L(carta.texto, carta.en));

    if (carta.dinero) juego.darDinero(j, carta.dinero, L('por solidaridad', 'in solidarity'));
    if (carta.oro) {
      j.bolsa.oro += carta.oro;
      juego.aviso(L(`${j.nombre} recibió ${carta.oro} lingote de oro`, `${j.nombre} got ${carta.oro} gold bar`));
    }
    if (carta.industria) await Propiedades.construirGratis(j);
    if (carta.perdona) {
      const quita = Math.min(carta.perdona, j.deuda);
      j.deuda -= quita;
      juego.aviso(L(`A ${j.nombre} le perdonaron ${formatoDinero(quita)}`, `${j.nombre} had ${formatoDinero(quita)} of debt forgiven`));
    }
    if (carta.noPagar) {
      j.noPagar = true;
      juego.aviso(L(`${j.nombre} no pagará intereses la próxima vez`, `${j.nombre} won't pay interest next time`));
    }
    if (carta.cierra) Propiedades.cerrarIndustria(j);
    if (carta.deuda) {
      j.deuda = Math.min(CONFIG.deudaMaxima, j.deuda + carta.deuda);
      juego.aviso(L(`La deuda de ${j.nombre} sube a ${formatoDinero(j.deuda)}`, `${j.nombre}'s debt goes up to ${formatoDinero(j.deuda)}`));
    }
    if (carta.pierdeTurno) {
      j.pierdeTurnos += carta.pierdeTurno;
      juego.aviso(L(`${j.nombre} perderá su próximo turno`, `${j.nombre} will miss the next turn`));
    }
    if (carta.intereses) {
      juego.colocar(j, Finanzas.CASILLA_FMI);
      if (j.interesesEnTurno !== juego.estado.numeroTurno) await Finanzas.pagarIntereses(j);
    }

    const terrenos = Propiedades.de(j);
    const paga = (carta.paga ?? 0)
      + (carta.porTerreno ?? 0) * terrenos.length
      + (carta.porIndustria ?? 0) * terrenos.reduce((suma, s) => suma + Propiedades.industrias(s), 0);
    await Finanzas.pagar(j, paga, { motivo: L('por las condiciones del FMI', 'for the IMF conditions') });
  },

  // ---------- Final ----------
  async revisarVictoria(juego, j) {
    if (j.fuera || juego.estado.fase !== 'jugando') return;
    const mias = Propiedades.de(j);
    const total = Propiedades.sur.length;
    const conAlMenos = (n) => mias.filter((s) => s.nacionales >= n && s.exportaciones >= n).length;
    const grupo = lista(Finanzas.miembros(j).map((m) => m.nombre));
    const plural = Finanzas.miembros(j).length > 1;

    if (conAlMenos(3) === total) {
      juego.terminar(L(`¡K.O. al FMI! ${grupo}: ${plural ? 'Grandes Campeones' : 'Gran Campeón'}`, `The IMF is knocked out by ${grupo}!`), Finanzas.miembros(j));
      return;
    }
    const triunfo = conAlMenos(1) === total;
    const empate = conAlMenos(2) >= Math.floor(total / 2) + 1;
    if (!triunfo && !empate) return;

    const r = await juego.preguntar(j,
      [{ id: 'fin', texto: triunfo ? L('Terminar con Triunfo Empresario', 'Finish with a Business Triumph') : L('Retirarse con honores (empate)', 'Leave with honors (a draw)') },
        { id: 'seguir', texto: L('Seguir jugando por más', 'Keep playing for more') }],
      triunfo ? L('¡Lograste el Triunfo Empresario!', 'You reached the Business Triumph!') : L('¡Igualaste las fuerzas del FMI!', 'You are as strong as the IMF!'));
    if (r !== 'fin') return;
    juego.terminar(triunfo
      ? L(`¡Triunfo Empresario de ${grupo}! El FMI no ${plural ? 'los' : 'lo'} pudo estrujar`, `Business Triumph for ${grupo}! The IMF couldn't squeeze them`)
      : L(`${grupo} ${plural ? 'empatan' : 'empata'} con el FMI y se ${plural ? 'retiran' : 'retira'} con honores`, `${grupo} drew with the IMF and left with honors`), Finanzas.miembros(j));
  },

  // ---------- Lo que se muestra ----------
  // Línea corta para la barra de la TV.
  resumenTV(j) {
    const partes = [
      L(`Oro ${j.bolsa.oro}`, `Gold ${j.bolsa.oro}`),
      L(`Deuda ${formatoDinero(j.deuda)}`, `Debt ${formatoDinero(j.deuda)}`),
      L(`${j.dados} dados`, `${j.dados} dice`),
    ];
    const socios = Finanzas.miembros(j).filter((m) => m !== j);
    if (socios.length) partes.push(L(`Con ${lista(socios.map((m) => m.nombre))}`, `With ${lista(socios.map((m) => m.nombre))}`));
    return partes.join(' · ');
  },

  // Datos para el teléfono de cada jugador.
  resumenTelefono(j) {
    const socios = Finanzas.miembros(j).filter((m) => m !== j).map((m) => m.nombre);
    return {
      datos: [
        [L('Deuda', 'Debt'), formatoDinero(j.deuda)],
        [L('Oro', 'Gold'), String(j.bolsa.oro)],
        [L('Dados', 'Dice'), String(j.dados)],
      ],
      socios,
      propiedades: Propiedades.de(j).map((s) => ({
        color: s.color,
        nombre: s.nombre,
        nacionales: s.nacionales,
        exportaciones: s.exportaciones,
        cadena: !!Propiedades.cadena(s, 'nacionales'),
      })),
    };
  },
};

function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[k]] = [lista[k], lista[i]];
  }
  return lista;
}

const Guardado = (() => {
  const CAMPOS = ['id', 'bot', 'nombre', 'color', 'dados', 'casilla', 'fuera', 'deuda', 'nivel', 'noPagar', 'pierdeTurnos', 'interesesEnTurno'];

  function guardar(juego) {
    const { jugadores, turno, numeroTurno } = juego.estado;
    const bolsas = [...new Set(jugadores.map((j) => j.bolsa))];
    const datos = {
      turno,
      numeroTurno,
      ronda: REGLAS.ronda(juego),
      bolsas,
      jugadores: jugadores.map((j) => ({
        ...Object.fromEntries(CAMPOS.map((c) => [c, j[c]])),
        bolsa: bolsas.indexOf(j.bolsa),
        noPiratear: [...j.noPiratear],
      })),
      propiedades: Propiedades.sur.map((s) => [s.numero, jugadores.indexOf(s.dueño), s.nacionales, s.exportaciones]),
      opciones: REGLAS.opciones,
      barrera: REGLAS.barrera,
      mazos: REGLAS.mazos,
    };
    alGuardarDatos(JSON.parse(JSON.stringify(datos)));
  }

  function restaurar(juego, datos) {
    juego.estado.jugadores = [];
    for (const guardado of datos.jugadores) {
      const j = juego.agregarJugador(guardado.nombre, guardado.color, guardado.id, guardado.bot);
      for (const campo of CAMPOS) j[campo] = guardado[campo];
      j.bolsa = datos.bolsas[guardado.bolsa];
      j.noPiratear = new Set(guardado.noPiratear);
    }
    for (const [numero, dueño, nacionales, exportaciones] of datos.propiedades) {
      Object.assign(juego.casillas[numero], { dueño: juego.estado.jugadores[dueño] ?? null, nacionales, exportaciones });
    }
    juego.estado.turno = datos.turno;
    juego.estado.numeroTurno = datos.numeroTurno;
    juego.estado.ronda = datos.ronda;
    Object.assign(REGLAS.opciones, datos.opciones);
    Object.assign(REGLAS.barrera, datos.barrera);
    Object.assign(REGLAS.mazos, datos.mazos);
  }

  return { guardar, restaurar };
})();

return { juego, Propiedades, Finanzas, REGLAS, Guardado };
}
