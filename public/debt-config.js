// Everything you can tune in Norte y Sur: money, debt, the 40 squares and the cards.
export const CONFIG = {
  titulo: 'Norte y Sur',

  // --- Jugadores ---
  minJugadores: 2,        
  maxJugadores: 6,
  moneda: '$',
  dadosIniciales: 2,

  // --- Velocidad (en milisegundos) ---
  duracionDados: 1400,    // cuánto ruedan los dados
  duracionPaso: 300,      // cuánto tarda la ficha en cada casilla
  pausaFinDeTurno: 1800,  // espera antes de pasar al siguiente jugador
  pausaAviso: 1600,       // tiempo para leer un aviso importante
  duracionCarta: 5000,    // cuánto se ve una tarjeta en la TV

  // --- Dinero y deuda ---
  capitalPorPunto: 1000,        // capital inicial: esto por cada punto del dado
  oroInicial: 3,                // lingotes de reserva
  prestamo: 1000,               // préstamo mínimo; se pide en múltiplos de esto
  interes: 0.10,                // por vuelta
  primeraDevaluacion: 10000,    // desde aquí se juega con 3 dados
  segundaDevaluacion: 20000,    // desde aquí se juega con 4 dados
  deudaMaxima: 30000,           // aquí ya no hay más préstamos: empieza el embargo
  impuestoPirateria: 2000,
  impuestoPirateriaCadena: 4000,
  derechosBarrera: 2000,        // lo que cuesta levantar la barrera entre todos
  fugaPorPunto: 1000,
  ayudaUSA: 50,
  valorOro: 1000,               // lo que cuenta un lingote al sumar el patrimonio

  // --- Tablero ---
  numeroDeCasillas: 40,

  // nombre, color (#rrggbb), icono (de js/iconos.js, o un emoji) y tipo.
  // completa: true pinta toda la casilla.
  //
  // tipo 'sur' = materia prima:
  //   grupo:       las del mismo grupo forman cadena
  //   valor:       lo que paga el FMI, lo que cuesta el terreno y lo que se cobra por industria
  //   nacional:    precio de cada industria nacional
  //   exportacion: precio de cada industria de exportación
  // tipo 'norte' = producto: materia dice de qué casilla del Sur sale.
  casillas: [
    /*  0 */ { nombre: 'Latinoamérica', en: "Latin America", color: '#ffd34d', tipo: 'latinoamerica', icono: 'mapa', completa: true },

    // ---------- SUR ----------
    /*  1 */ { nombre: 'Azúcar', en: "Sugar",   color: '#e3b22e', tipo: 'sur', icono: 'azucar',   grupo: 'dulces',   valor: 100, nacional: 150,  exportacion: 300 },
    /*  2 */ { nombre: 'Cacao', en: "Cocoa",    color: '#e3b22e', tipo: 'sur', icono: 'cacao',    grupo: 'dulces',   valor: 150, nacional: 250,  exportacion: 450 },
    /*  3 */ { nombre: 'Trigo', en: "Wheat",    color: '#e3b22e', tipo: 'sur', icono: 'trigo',    grupo: 'dulces',   valor: 200, nacional: 350,  exportacion: 600 },
    /*  4 */ { nombre: 'Solidaridad', en: "Solidarity", color: '#e5677a', tipo: 'solidaridad', icono: 'corazon', completa: true },
    /*  5 */ { nombre: 'Algodón', en: "Cotton",  color: '#4c9a4f', tipo: 'sur', icono: 'algodon',  grupo: 'verde',    valor: 250, nacional: 400,  exportacion: 700 },
    /*  6 */ { nombre: 'Tabaco', en: "Tobacco",   color: '#4c9a4f', tipo: 'sur', icono: 'tabaco',   grupo: 'verde',    valor: 300, nacional: 500,  exportacion: 850 },
    /*  7 */ { nombre: 'Café', en: "Coffee",     color: '#4c9a4f', tipo: 'sur', icono: 'cafe',     grupo: 'verde',    valor: 350, nacional: 600,  exportacion: 1000 },
    /*  8 */ { nombre: 'Condiciones FMI', en: "IMF conditions", color: '#4a4a5c', tipo: 'condiciones', icono: 'documento', completa: true },
    /*  9 */ { nombre: 'Madera', en: "Wood",   color: '#dd7f2c', tipo: 'sur', icono: 'madera',   grupo: 'naranja',  valor: 400, nacional: 700,  exportacion: 1150 },
    /* 10 */ { nombre: 'Ayuda solidaria', en: "Friendly aid", color: '#8ec5d6', tipo: 'ayuda', icono: 'regalo', completa: true },
    /* 11 */ { nombre: 'Ganado', en: "Cattle",   color: '#dd7f2c', tipo: 'sur', icono: 'ganado',   grupo: 'naranja',  valor: 450, nacional: 750,  exportacion: 1300 },
    /* 12 */ { nombre: 'Fuga de capitales', en: "Capital flight", color: '#7c2a22', tipo: 'fuga', icono: 'maleta', completa: true },
    /* 13 */ { nombre: 'Cobre', en: "Copper",    color: '#3b78b8', tipo: 'sur', icono: 'cobre',    grupo: 'metales',  valor: 550, nacional: 950,  exportacion: 1600 },
    /* 14 */ { nombre: 'Hierro', en: "Iron",   color: '#3b78b8', tipo: 'sur', icono: 'hierro',   grupo: 'metales',  valor: 600, nacional: 1000, exportacion: 1700 },
    /* 15 */ { nombre: 'Estaño', en: "Tin",   color: '#3b78b8', tipo: 'sur', icono: 'mineral',  grupo: 'metales',  valor: 700, nacional: 1200, exportacion: 2000 },
    /* 16 */ { nombre: 'Solidaridad', en: "Solidarity", color: '#e5677a', tipo: 'solidaridad', icono: 'corazon', completa: true },
    /* 17 */ { nombre: 'Petróleo', en: "Oil", color: '#8a5aa8', tipo: 'sur', icono: 'petroleo', grupo: 'petroleo', valor: 900, nacional: 1500, exportacion: 2600 },
    /* 18 */ { nombre: 'Golpe de Estado', en: "Coup", color: '#5d6b3c', tipo: 'golpe', icono: 'casco', completa: true },
    /* 19 */ { nombre: 'Condiciones FMI', en: "IMF conditions", color: '#4a4a5c', tipo: 'condiciones', icono: 'documento', completa: true },

    /* 20 */ { nombre: 'Barrera proteccionista', en: "Trade barrier", color: '#ffd93b', tipo: 'barrera', icono: 'barrera', completa: true },

    // ---------- NORTE ----------
    /* 21 */ { nombre: 'Caramelos', en: "Candy",   color: '#e3b22e', tipo: 'norte', icono: 'caramelo',    materia: 1,  valor: 200 },
    /* 22 */ { nombre: 'Chocolate', en: "Chocolate",   color: '#e3b22e', tipo: 'norte', icono: 'chocolate',   materia: 2,  valor: 300 },
    /* 23 */ { nombre: 'Panadería', en: "Bakery",   color: '#e3b22e', tipo: 'norte', icono: 'pan',         materia: 3,  valor: 400 },
    /* 24 */ { nombre: 'Nacionalización', en: "Nationalize", color: '#4c9a4f', tipo: 'nacionalizacion', icono: 'bandera', completa: true },
    /* 25 */ { nombre: 'Ropa', en: "Clothes",        color: '#4c9a4f', tipo: 'norte', icono: 'camisa',      materia: 5,  valor: 500 },
    /* 26 */ { nombre: 'Cigarros', en: "Cigars",    color: '#4c9a4f', tipo: 'norte', icono: 'cigarro',     materia: 6,  valor: 600 },
    /* 27 */ { nombre: 'Cafetería', en: "Coffee shop",   color: '#4c9a4f', tipo: 'norte', icono: 'taza',        materia: 7,  valor: 700 },
    /* 28 */ { nombre: 'Condiciones FMI', en: "IMF conditions", color: '#4a4a5c', tipo: 'condiciones', icono: 'documento', completa: true },
    /* 29 */ { nombre: 'Muebles', en: "Furniture",     color: '#dd7f2c', tipo: 'norte', icono: 'silla',       materia: 9,  valor: 800 },
    /* 30 */ { nombre: 'Ayuda USA', en: "US Aid",   color: '#8ec5d6', tipo: 'ayudausa', icono: 'billete', completa: true },
    /* 31 */ { nombre: 'Calzado', en: "Shoes",     color: '#dd7f2c', tipo: 'norte', icono: 'zapato',      materia: 11, valor: 900 },
    /* 32 */ { nombre: '12 de octubre', en: "October 12", color: '#b08d57', tipo: 'octubre', icono: 'carabela', completa: true },
    /* 33 */ { nombre: 'Cables', en: "Cables",      color: '#3b78b8', tipo: 'norte', icono: 'enchufe',     materia: 13, valor: 1100 },
    /* 34 */ { nombre: 'Autos', en: "Cars",       color: '#3b78b8', tipo: 'norte', icono: 'auto',        materia: 14, valor: 1200 },
    /* 35 */ { nombre: 'Electrónica', en: "Electronics", color: '#3b78b8', tipo: 'norte', icono: 'computadora', materia: 15, valor: 1400 },
    /* 36 */ { nombre: 'Solidaridad', en: "Solidarity", color: '#e5677a', tipo: 'solidaridad', icono: 'corazon', completa: true },
    /* 37 */ { nombre: 'Gasolina', en: "Gasoline",    color: '#8a5aa8', tipo: 'norte', icono: 'bomba',       materia: 17, valor: 1800 },
    /* 38 */ { nombre: 'No pagar', en: "Don't pay",    color: '#ffffff', tipo: 'nopagar', icono: 'alto', completa: true },
    /* 39 */ { nombre: 'FMI', en: "IMF",         color: '#7c2a22', tipo: 'fmi', icono: 'banco', completa: true },
  ],
};

// Tarjetas del juego. Cambia los textos o agrega las que quieras.
//
// Efectos posibles:
//   dinero: 500        recibe dinero del FMI
//   paga: 500          paga al FMI (no se puede con oro)
//   porTerreno: 100    paga esto por cada terreno
//   porIndustria: 100  paga esto por cada industria
//   oro: 1             recibe lingotes
//   industria: true    construye gratis una industria
//   cierra: true       pierde una industria
//   deuda: 1000        su deuda sube sin recibir dinero
//   perdona: 1000      su deuda baja
//   pierdeTurno: 1     turnos que no juega
//   intereses: true    va a la casilla FMI y paga intereses
//   noPagar: true      no paga intereses en su próxima pasada por el FMI

export const CARTAS = {
  solidaridad: [   // 21 tarjetas
    { texto: 'Los pueblos vecinos hacen una colecta. Recibes $500.', en: `Neighboring nations raise money for you. You get $500.`, dinero: 500 },
    { texto: 'Una cooperativa campesina comparte su cosecha. Recibes $300.', en: `A farmers' co-op shares its harvest. You get $300.`, dinero: 300 },
    { texto: 'Un festival de música recauda fondos. Recibes $400.', en: `A music festival raises funds. You get $400.`, dinero: 400 },
    { texto: 'Los trabajadores de otro país te envían ayuda. Recibes $600.', en: `Workers from another country send help. You get $600.`, dinero: 600 },
    { texto: 'Venta de comida en la plaza del barrio. Recibes $200.', en: `Food sale in the town square. You get $200.`, dinero: 200 },
    { texto: 'Médicos voluntarios atienden gratis a tu gente. Ahorras $700.', en: `Volunteer doctors treat your people for free. You save $700.`, dinero: 700 },
    { texto: 'Maestros voluntarios enseñan a leer en el campo. Ahorras $500.', en: `Volunteer teachers teach reading in the countryside. You save $500.`, dinero: 500 },
    { texto: 'Un país amigo compra tu cosecha a precio justo. Recibes $1,000.', en: `A friendly country buys your harvest at a fair price. You get $1,000.`, dinero: 1000 },
    { texto: 'Las familias que emigraron mandan dinero a casa. Recibes $800.', en: `Families who moved abroad send money home. You get $800.`, dinero: 800 },
    { texto: 'Una universidad comparte su tecnología. Recibes $600.', en: `A university shares its technology. You get $600.`, dinero: 600 },
    { texto: 'Trueque entre países vecinos. Recibes $400.', en: `Neighbors trade goods with each other. You get $400.`, dinero: 400 },
    { texto: 'Marcha mundial contra la deuda. Recibes $300.', en: `Worldwide march against the debt. You get $300.`, dinero: 300 },
    { texto: 'Nace un banco de los pueblos. Recibes $1,500.', en: `A people's bank is born. You get $1,500.`, dinero: 1500 },
    { texto: 'Los artesanos venden directo, sin intermediarios. Recibes $350.', en: `Artisans sell directly, with no middlemen. You get $350.`, dinero: 350 },
    { texto: 'Aparece un barco hundido con tesoro. Recibes 1 lingote de oro.', en: `A sunken treasure ship turns up. You get 1 gold bar.`, oro: 1 },
    { texto: 'Un museo devuelve piezas robadas. Recibes 1 lingote de oro.', en: `A museum gives back stolen pieces. You get 1 gold bar.`, oro: 1 },
    { texto: 'Todo el pueblo levanta una fábrica en un domingo. Construyes una industria gratis.', en: `The whole town builds a factory in one Sunday. You build one for free.`, industria: true },
    { texto: 'Ingenieros de un país hermano donan maquinaria. Construyes una industria gratis.', en: `Engineers from a friendly country donate machines. You build a factory for free.`, industria: true },
    { texto: 'La presión popular logra que te perdonen $1,000 de deuda. Si no debes nada, lo festejas igual.', en: `Public pressure gets $1,000 of your debt forgiven. If you owe nothing, celebrate anyway.`, perdona: 1000 },
    { texto: 'Una auditoría demuestra que parte de tu deuda es ilegítima. Te quitan $2,000.', en: `An audit shows part of your debt was never fair. $2,000 less to pay.`, perdona: 2000 },
    { texto: 'Huelga general contra el pago. No pagas intereses la próxima vez que pases por el FMI.', en: `General strike against paying. No interest the next time you pass the IMF.`, noPagar: true },
  ],

  condiciones: [   // 17 tarjetas: solo para quien tiene deuda
    { texto: 'El FMI exige recortar la salud. La gente protesta y pagas $400.', en: `The IMF demands health cuts. People protest and you pay $400.`, paga: 400 },
    { texto: 'Recorte en educación: cierran escuelas. Pagas $300.', en: `Education cuts: schools close. You pay $300.`, paga: 300 },
    { texto: 'Hay que recibir a los inspectores del FMI en un hotel de lujo. Pagas $500.', en: `IMF inspectors need a luxury hotel. You pay $500.`, paga: 500 },
    { texto: 'Contratas a los asesores que el FMI recomienda. Pagas $800.', en: `You hire the advisors the IMF recommends. You pay $800.`, paga: 800 },
    { texto: 'Suben las tarifas de luz y agua. Pagas $600.', en: `Power and water bills go up. You pay $600.`, paga: 600 },
    { texto: 'Compras armas que nadie pidió. Pagas $1,000.', en: `You buy weapons nobody asked for. You pay $1,000.`, paga: 1000 },
    { texto: 'Se congelan los salarios y baja el consumo. Pagas $350.', en: `Wages are frozen and people buy less. You pay $350.`, paga: 350 },
    { texto: 'Impuesto a la tierra: pagas $100 por cada terreno.', en: `Land tax: you pay $100 for each plot.`, porTerreno: 100 },
    { texto: 'Nuevas normas para las fábricas: pagas $100 por cada industria.', en: `New factory rules: you pay $100 for each factory.`, porIndustria: 100 },
    { texto: 'Libre importación: tus industrias no aguantan. Pagas $150 por cada una.', en: `Free imports: your factories can't keep up. You pay $150 for each one.`, porIndustria: 150 },
    { texto: 'Cierre por "ineficiencia". Pierdes una industria.', en: `Closed for being "inefficient". You lose a factory.`, cierra: true },
    { texto: 'Privatización a precio de regalo. Pierdes una industria.', en: `Sold off for almost nothing. You lose a factory.`, cierra: true },
    { texto: 'Suben las tasas en el Norte. Tu deuda crece $1,000.', en: `Interest rates go up in the North. Your debt grows by $1,000.`, deuda: 1000 },
    { texto: 'Comisiones y letra pequeña. Tu deuda crece $1,000.', en: `Fees and small print. Your debt grows by $1,000.`, deuda: 1000 },
    { texto: 'Te citan de urgencia: vas a la casilla del FMI y pagas intereses.', en: `Urgent meeting: you go to the IMF square and pay interest.`, intereses: true },
    { texto: 'Negociaciones interminables. Pierdes un turno.', en: `Endless negotiations. You miss a turn.`, pierdeTurno: 1 },
    { texto: 'Paro nacional contra el ajuste. Pierdes un turno.', en: `National strike against the cuts. You miss a turn.`, pierdeTurno: 1 },
  ],
};
