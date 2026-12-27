// Dibuja el tablero circular (SVG) y coloca los peones.
// Los dibujos de las casillas están en iconos.js; los nombres y colores, en config.js.

import { CONFIG } from "./debt-config.js"; import { ICONOS } from "./debt-icons.js"; import { L } from "./debt-engine.js";
const colorDeTexto = (fondo) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(fondo.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 > 140 ? '#17211d' : '#ffffff'; };
export function crearTablero() {
  // Medidas: el dibujo es de 1000 x 1000. Radios de afuera hacia adentro.
  const CENTRO = 500;
  const EXTERIOR = 486;
  const FRANJA = 426;      // de aquí al borde va la franja de color con el dibujo
  const PIE = 302;         // de aquí hacia adentro va el número
  const INTERIOR = 276;
  const ESCENA = 192;      // círculo ilustrado del centro

  const TINTA = '#2b2118';
  const PAPEL = '#fbf1d6';
  const LETRA = '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif';
  const LETRA_TITULO = '"Alfa Slab One", Rockwell, Georgia, serif';

  const fichas = new Map();   // jugador -> elemento SVG
  const capaMarcas = nodo('g');   // dueños, industrias y barrera
  let marcasPintadas = '';
  const lienzo = document.createElement('canvas').getContext('2d');
  let svg, marco, totalCasillas, ultimoEnTurno;

  // ---------- Ayudas ----------
  function nodo(etiqueta, atributos = {}, texto = '') {
    const el = document.createElementNS('http://www.w3.org/2000/svg', etiqueta);
    for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
    if (texto !== '') el.textContent = texto;
    return el;
  }

  // Ancho del texto con tamaño 1, para ajustar la letra al espacio.
  function anchoTexto(texto, letra) {
    lienzo.font = `700 100px ${letra}`;
    return lienzo.measureText(texto).width / 100;
  }

  // La casilla 0 queda a la derecha y se avanza como las agujas del reloj:
  // primero la mitad de abajo (el Sur) y después la de arriba (el Norte).
  const angulo = (numero) => (numero / totalCasillas) * 360;
  const anchoEn = (radio) => (2 * Math.PI * radio) / totalCasillas;

  function punto(grados, radio) {
    const rad = (grados * Math.PI) / 180;
    return [CENTRO + radio * Math.cos(rad), CENTRO + radio * Math.sin(rad)];
  }

  function formaSector(grados, adentro = INTERIOR, afuera = EXTERIOR) {
    const mitad = 180 / totalCasillas;
    const [a, b] = [grados - mitad, grados + mitad];
    return `M ${punto(a, adentro)} L ${punto(a, afuera)}
            A ${afuera} ${afuera} 0 0 1 ${punto(b, afuera)}
            L ${punto(b, adentro)}
            A ${adentro} ${adentro} 0 0 0 ${punto(a, adentro)} Z`;
  }

  function dibujoIcono(nombre, x, y, tamano) {
    if (!ICONOS[nombre]) {   // un emoji u otro texto
      return nodo('text', { x, y, 'font-size': tamano * 0.85 }, nombre);
    }
    const g = nodo('g', {
      transform: `translate(${x} ${y}) scale(${tamano / 48}) translate(-24 -24)`,
      stroke: TINTA, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
    });
    g.innerHTML = ICONOS[nombre];
    return g;
  }

  // ---------- Casillas ----------
  // Los nombres largos se parten en dos líneas por el espacio más centrado.
  function partirNombre(nombre) {
    if (nombre.length <= 12 || !nombre.includes(' ')) return [nombre];
    const espacios = [...nombre].flatMap((letra, i) => (letra === ' ' ? [i] : []));
    const corte = espacios.reduce((mejor, i) =>
      Math.abs(i - nombre.length / 2) < Math.abs(mejor - nombre.length / 2) ? i : mejor);
    return [nombre.slice(0, corte), nombre.slice(corte + 1)];
  }

  function textoCasilla(casilla, grados, color) {
    const afuera = casilla.completa ? FRANJA : FRANJA - 20;   // deja lugar para las industrias
    const lineas = partirNombre(casilla.nombre);
    const largo = Math.max(...lineas.map((l) => anchoTexto(l, LETRA)));
    const tamano = Math.min(30, (afuera - PIE - 8) / largo, (anchoEn(PIE) * 0.86) / lineas.length);
    const [x, y] = punto(grados, (afuera + PIE) / 2);
    const alReves = grados > 90 && grados < 270;   // para que nunca se lea de cabeza
    const grupo = nodo('g', {
      transform: `translate(${x} ${y}) rotate(${alReves ? grados + 180 : grados})`,
      fill: color,
      'font-size': tamano,
    });
    lineas.forEach((linea, i) => {
      grupo.append(nodo('text', { y: (i - (lineas.length - 1) / 2) * tamano }, linea));
    });
    return grupo;
  }

  function dibujarCasilla(casilla) {
    const grados = angulo(casilla.numero);
    const fondo = casilla.completa ? casilla.color : PAPEL;
    const g = nodo('g');

    g.append(
      nodo('path', { d: formaSector(grados), fill: fondo }),
      nodo('path', { d: formaSector(grados, FRANJA), fill: casilla.color }),
      nodo('path', { d: formaSector(grados, INTERIOR, PIE), fill: casilla.color }),
      nodo('path', { d: formaSector(grados), class: 'borde' }),
      textoCasilla(casilla, grados, colorDeTexto(fondo)),
    );

    const [nx, ny] = punto(grados, (PIE + INTERIOR) / 2);
    g.append(nodo('text', {
      x: nx, y: ny,
      fill: colorDeTexto(casilla.color),
      'font-size': Math.min(21, anchoEn(INTERIOR) * 0.6),
    }, casilla.numero));

    if (casilla.icono) {
      const radio = Math.min(27, anchoEn(FRANJA + 30) * 0.42);
      const [x, y] = punto(grados, (EXTERIOR + FRANJA) / 2);
      g.append(
        nodo('circle', { cx: x, cy: y, r: radio, fill: PAPEL, stroke: TINTA, 'stroke-width': 2 }),
        dibujoIcono(casilla.icono, x, y, radio * 1.4),
      );
    }
    return g;
  }

  // ---------- Cartón, esquinas y escena del centro ----------
  function dibujarBase() {
    const g = nodo('g');
    g.innerHTML = `
      <defs>
        <pattern id="trama" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="3" cy="3" r="1.500" fill="${TINTA}" opacity=".12"/>
        </pattern>
        <radialGradient id="brillo" cx=".35" cy=".25" r=".9">
          <stop offset="0" stop-color="#fff" stop-opacity=".75"/>
          <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
          <stop offset="1" stop-color="#000" stop-opacity=".35"/>
        </radialGradient>
        <clipPath id="recorte"><circle cx="500" cy="500" r="${ESCENA}"/></clipPath>
      </defs>

      <rect x="-6" y="4" width="1012" height="1012" rx="30" fill="#000" opacity=".35"/>
      <rect x="-6" y="-6" width="1012" height="1012" rx="30" fill="#7c2a22"/>
      <rect x="2" y="2" width="996" height="996" rx="23" fill="#ead29a" stroke="#e8b33c" stroke-width="4"/>
      <rect x="2" y="2" width="996" height="996" rx="23" fill="url(#trama)"/>
      <circle cx="500" cy="500" r="${EXTERIOR + 5}" fill="${TINTA}"/>

      <circle cx="500" cy="500" r="${INTERIOR}" fill="#ecd9a8"/>
      <circle cx="500" cy="500" r="${INTERIOR}" fill="url(#trama)"/>

      <g clip-path="url(#recorte)">
        <rect x="300" y="300" width="400" height="200" fill="#8ec5d6"/>
        <path fill="#fff" opacity=".8" d="M352 388a13 13 0 0 1 24-8 16 16 0 0 1 30 8zM592 372a13 13 0 0 1 24-8 16 16 0 0 1 30 8z"/>
        <g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round">
          <path fill="#6f8fa3" d="M335 460v-46h30v46zM462 460v-86h30v86zM590 460v-62h34v62z"/>
          <path fill="#4d6b80" d="M372 460v-72h36v72zM500 460v-68l18-20 18 20v68zM630 460v-36h34v36z"/>
          <path fill="#c8553d" d="M412 460v-34l17 11v-11l17 11v23z"/>
          <path fill="#b9b0a0" d="M544 460v-58h12v58zM564 460v-48h12v48z"/>
        </g>
        <path stroke="#ffe9a8" stroke-width="5" stroke-dasharray="5 7" fill="none"
              d="M382 398v56M397 398v56M470 384v70M484 384v70M511 400v54M526 400v54M600 408v46M614 408v46"/>
        <path fill="#fff" opacity=".75" d="M550 398c-14-10 4-18-4-28 18 4 14 18 10 28zM570 408c-6-12 12-16 8-28 16 8 6 20-2 28z"/>

        <rect x="300" y="500" width="400" height="200" fill="#f0a63c"/>
        <circle cx="500" cy="572" r="42" fill="#ffd95a" stroke="${TINTA}" stroke-width="3"/>
        <g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round">
          <path fill="#8a5a78" d="M290 640l74-88 52 54 34-34 60 68z"/>
          <path fill="#a5693a" d="M480 640l70-60 34 28 46-54 80 86z"/>
          <path fill="#fff" d="M364 552l-20 24 14-3 8 8 8-9 12 2zM630 554l-18 21 12-2 8 8 8-8 12 3z"/>
          <path fill="#5c9a45" d="M290 634c80-26 140 14 210 0s140-24 210 4v80H290z"/>
        </g>
        <path stroke="#3f7a33" stroke-width="4" fill="none" d="M330 652c60-14 110 10 170 2s110-16 170 4M350 674c50-10 100 6 150 2s100-10 150 2"/>

        <rect x="290" y="458" width="420" height="84" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/>
        <path d="M290 466h420M290 534h420" stroke="#b8322a" stroke-width="4"/>
      </g>
      <circle cx="500" cy="500" r="${ESCENA}" fill="none" stroke="${TINTA}" stroke-width="9"/>
      <circle cx="500" cy="500" r="${ESCENA}" fill="none" stroke="#e8b33c" stroke-width="4"/>
      <g class="rotulo"><text x="500" y="344" font-size="34">${L('NORTE', 'NORTH')}</text><text x="500" y="661" font-size="34">${L('SUR', 'SOUTH')}</text></g>
    `;

    const titulo = L('Norte y Sur', 'North & South').toUpperCase();
    g.append(nodo('text', {
      x: 500, y: 501, fill: '#b8322a', class: 'titulo-tablero',
      'font-size': Math.min(46, 340 / anchoTexto(titulo, LETRA_TITULO)),
    }, titulo));

    // Medallones en las cuatro esquinas
    [['fabrica', 74, 74], ['banco', 926, 74], ['barco', 74, 926], ['oro', 926, 926]].forEach(([icono, x, y]) => {
      g.append(
        nodo('circle', { cx: x, cy: y, r: 57, fill: '#7c2a22', stroke: TINTA, 'stroke-width': 3 }),
        nodo('circle', { cx: x, cy: y, r: 49, fill: PAPEL, stroke: '#e8b33c', 'stroke-width': 4 }),
        dibujoIcono(icono, x, y, 66),
      );
    });
    return g;
  }

  // Se puede llamar otra vez para redibujar todo (por ejemplo, al cargar las letras).
  function dibujar(elemento, casillas) {
    svg = elemento;
    totalCasillas = casillas.length;
    ultimoEnTurno = null;
    fichas.clear();
    marco = nodo('path', { class: 'marco' });
    svg.setAttribute('viewBox', '-8 -8 1016 1026');
    marcasPintadas = '';
    svg.replaceChildren(dibujarBase(), ...casillas.map(dibujarCasilla), capaMarcas, marco);
  }

  // ---------- Dueños, industrias y barrera ----------
  // marcas: [{ numero, color, industrias }]. La barrera es el número de su casilla, o null.
  function marcar(marcas, barrera) {
    const firma = JSON.stringify([marcas, barrera]);
    if (firma === marcasPintadas) return;   // nada cambió
    marcasPintadas = firma;
    capaMarcas.replaceChildren();

    for (const { numero, color, industrias } of marcas) {
      const grados = angulo(numero);
      // El número de la casilla toma el color del dueño.
      const [x, y] = punto(grados, (PIE + INTERIOR) / 2);
      capaMarcas.append(
        nodo('path', { d: formaSector(grados, INTERIOR, PIE + 3), fill: color, class: 'borde-dueno' }),
        nodo('text', { x, y, fill: TINTA, 'font-size': Math.min(21, anchoEn(INTERIOR) * 0.6) }, numero),
      );
      // Una fabriquita por industria.
      const ancho = Math.min(20, (anchoEn(FRANJA - 8) - 6) / 3);
      for (let i = 0; i < industrias; i++) {
        const [ix, iy] = punto(grados, FRANJA - 8);
        const giro = grados + 90;
        capaMarcas.append(nodo('path', {
          d: 'M-9 8V-3l6 4v-4l6 4v-9h5V8z',
          fill: color, stroke: TINTA, 'stroke-width': 2, 'stroke-linejoin': 'round',
          transform: `translate(${ix} ${iy}) rotate(${giro}) translate(${(i - (industrias - 1) / 2) * ancho} 0) scale(${ancho / 21})`,
        }));
      }
    }

    if (barrera !== null) {
      const grados = angulo(barrera);
      const [x, y] = punto(grados, (INTERIOR + EXTERIOR) / 2);
      const largo = EXTERIOR - INTERIOR + 30;
      const g = nodo('g', { transform: `translate(${x} ${y}) rotate(${grados})` });
      g.append(nodo('rect', { x: -largo / 2, y: -13, width: largo, height: 26, rx: 5, fill: '#ffd93b', stroke: TINTA, 'stroke-width': 3 }));
      for (let i = -3; i <= 3; i++) g.append(nodo('path', { d: `M${i * 34 - 12} 12l12-24h12l-12 24z`, fill: TINTA }));
      capaMarcas.append(g);
    }
  }

  // ---------- Peones ----------
  function crearFicha(jugador) {
    const ficha = nodo('g', { class: 'ficha' });
    const peon = nodo('g', { class: 'peon' });
    const cuerpo = 'M-19 25c0-7 7-8 9-15 2-6 2-11 1-15a13 13 0 1 1 18 0c-1 4-1 9 1 15 2 7 9 8 9 15 0 5-38 5-38 0z';
    peon.append(
      nodo('path', { d: cuerpo, fill: jugador.color }),
      nodo('path', { d: cuerpo, fill: 'url(#brillo)', class: 'contorno' }),
      nodo('text', { y: -13, 'font-size': 20, fill: TINTA }, jugador.nombre[0].toUpperCase()),
    );
    ficha.append(nodo('ellipse', { cy: 27, rx: 23, ry: 7, fill: '#000', opacity: 0.35 }), peon);
    svg.append(ficha);
    fichas.set(jugador, ficha);
    return ficha;
  }

  // Los peones van por dentro del círculo para no tapar los nombres.
  // Si hay varios en la misma casilla, se acomodan en filas.
  function actualizar(jugadores, enTurno) {
    const grupos = new Map();
    for (const j of jugadores) {
      if (!grupos.has(j.casilla)) grupos.set(j.casilla, []);
      grupos.get(j.casilla).push(j);
    }
    for (const [numero, grupo] of grupos) {
      const grados = angulo(numero);
      const columnas = grupo.length <= 2 ? 1 : 2;
      const escala = grupo.length <= 2 ? 1 : grupo.length <= 4 ? 0.85 : 0.7;
      const separacion = 46 * escala;
      grupo.forEach((j, i) => {
        const fila = Math.floor(i / columnas);
        const enFila = Math.min(columnas, grupo.length - fila * columnas);
        const lado = ((i % columnas) - (enFila - 1) / 2) * separacion;
        const [x, y] = punto(grados, INTERIOR - 36 - fila * separacion);
        const [dx, dy] = punto(grados + 90, lado).map((v) => v - CENTRO);
        const ficha = fichas.get(j) || crearFicha(j);
        ficha.style.transform = `translate(${x + dx}px, ${y + dy}px) scale(${escala})`;
        ficha.classList.toggle('en-turno', j === enTurno);
      });
    }
    // El peón en turno se dibuja encima de los demás.
    if (enTurno && enTurno !== ultimoEnTurno) svg.append(fichas.get(enTurno));
    ultimoEnTurno = enTurno;
    // Marca la casilla del jugador en turno.
    marco.setAttribute('d', enTurno ? formaSector(angulo(enTurno.casilla)) : '');
  }

  return { dibujar, marcar, actualizar };
}

