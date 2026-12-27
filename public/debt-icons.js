// Dibujos del tablero, hechos para este proyecto. Cada uno ocupa un cuadro de 48 x 48.
// En config.js se usan por su nombre:  icono: 'fabrica'
// También se puede poner un emoji:     icono: '🚀'

export const ICONOS = {
  // --- Materias primas ---
  azucar: '<path fill="#7dbb4f" d="M14 44V8h6v36zM26 44V4h6v40z"/><path fill="none" d="M14 20h6M14 32h6M26 16h6M26 28h6"/><path fill="#4f9440" d="M20 14c6-2 4-8 2-10-2 3-5 6-2 10zM32 14c8 0 10-6 10-10-6 0-10 4-10 10zM14 18C6 18 4 12 4 8c6 0 10 4 10 10z"/>',
  cafe: '<ellipse cx="18" cy="20" rx="10" ry="14" fill="#9a673c" transform="rotate(-25 18 20)"/><ellipse cx="32" cy="29" rx="9" ry="13" fill="#7a4a2a" transform="rotate(25 32 29)"/><path fill="none" d="M13 9c8 6 0 14 9 22M37 18c-9 5-1 13-10 22"/>',
  trigo: '<path fill="none" d="M24 45V16"/><path fill="#e8b33c" d="M24 14c-5-4-3-9 0-12 3 3 5 8 0 12zM24 24c-8 0-10-5-10-9 6 0 10 3 10 9zM24 24c8 0 10-5 10-9-6 0-10 3-10 9zM24 35c-8 0-10-5-10-9 6 0 10 3 10 9zM24 35c8 0 10-5 10-9-6 0-10 3-10 9z"/>',
  algodon: '<path fill="none" d="M24 45V32"/><path fill="#fff" d="M14 30a8 8 0 0 1-2-15 10 10 0 0 1 20-4 9 9 0 0 1 4 17c-4 5-16 6-22 2z"/><path fill="#7a5a34" d="M12 29c6 6 18 6 24 0-1 8-7 10-12 10s-11-2-12-10z"/>',
  madera: '<path fill="#a5693a" d="M12 14h26c8 0 8 20 0 20H12z"/><ellipse cx="12" cy="24" rx="7" ry="10" fill="#e6c08a"/><ellipse cx="12" cy="24" rx="3" ry="5" fill="none"/><path fill="none" d="M24 20h12M22 28h10"/>',
  ganado: '<path fill="#f4e3c4" d="M11 12C4 12 4 4 6 3c1 5 6 5 9 6zM37 12c7 0 7-8 5-9-1 5-6 5-9 6z"/><path fill="#a35c34" d="M13 14l-9 2 8 6zM35 14l9 2-8 6zM13 10h22l-2 18H15z"/><ellipse cx="24" cy="34" rx="12" ry="9" fill="#f3b6a5"/><path stroke-width="4" d="M19 20h.1M29 20h.1M20 34h.1M28 34h.1"/>',
  lana: '<path fill="#3c3530" d="M15 32h4v11h-4zM29 32h4v11h-4z"/><path fill="#fff" d="M12 34a8 8 0 0 1-3-14 9 9 0 0 1 14-8 9 9 0 0 1 14 5 8 8 0 0 1 1 16c-5 5-20 6-26 1z"/><path fill="#3c3530" d="M34 14c6-1 10 3 10 7s-4 6-8 5-5-10-2-12z"/>',
  cobre: '<path fill="#d98245" d="M4 38l4-12h12l4 12zM24 38l4-12h12l4 12zM14 24l4-12h12l4 12z"/>',
  hierro: '<path fill="#8b979f" d="M4 14h40v6c-8 0-12 4-12 9v3h6v8H10v-8h6v-3c0-6-4-7-12-9z"/>',
  mineral: '<path fill="#a5693a" d="M21 12h5v33h-5z"/><path fill="#aeb9c1" d="M3 20C10 6 37 6 45 20c-12-7-30-7-42 0z"/>',
  petroleo: '<path fill="#4a4a55" d="M10 8v32c0 5 28 5 28 0V8"/><ellipse cx="24" cy="8" rx="14" ry="4" fill="#6a6a78"/><path fill="#f2c14e" d="M24 17c7 8 7 15 0 15s-7-7 0-15z"/>',
  cacao: '<path fill="#c4622f" d="M24 4c14 8 14 32 0 40C10 36 10 12 24 4z"/><path fill="none" d="M24 4v40M24 4c-7 12-7 28 0 40M24 4c7 12 7 28 0 40"/>',
  fruta: '<circle cx="24" cy="28" r="15" fill="#ff9a3c"/><path fill="none" d="M24 13V7"/><path fill="#4f9440" d="M24 13c2-8 9-10 15-8-1 7-7 10-15 8z"/>',
  pescado: '<path fill="#5fa8c9" d="M4 24c8-14 22-14 30-3l10-8v22l-10-8C26 38 12 38 4 24z"/><path fill="none" d="M21 16c4 5 4 11 0 16"/><path stroke-width="4" d="M13 22h.1"/>',

  // --- Productos ---
  caramelo: '<path fill="#e5484d" d="M12 24 2 15v18zM36 24l10-9v18z"/><circle cx="24" cy="24" r="13" fill="#ff9fb0"/><path fill="none" d="M24 11c8 6 8 20 0 26M24 11c-8 6-8 20 0 26"/>',
  taza: '<path fill="none" d="M34 21h4a5 5 0 0 1 0 11h-4M15 13c-3-4 3-5 0-9M25 13c-3-4 3-5 0-9"/><path fill="#fff" d="M8 18h26v12a10 10 0 0 1-10 10h-6A10 10 0 0 1 8 30z"/><path fill="#7a4a2a" d="M8 18h26v6H8z"/>',
  pan: '<path fill="#e0a050" d="M6 22c0-14 36-14 36 0 0 4-3 5-4 5v13H10V27c-1 0-4-1-4-5z"/><path fill="none" d="M18 18l-3 6M26 17l-3 6M34 18l-3 6"/>',
  camisa: '<path fill="#4aa3df" d="M17 8 5 15l4 10 5-2v17h20V23l5 2 4-10-12-7c-2 6-12 6-14 0z"/>',
  silla: '<path fill="#b5763a" d="M13 5h22v20H13zM13 31h4v13h-4zM31 31h4v13h-4zM11 25h26v6H11z"/><path fill="none" d="M20 5v20M28 5v20"/>',
  zapato: '<path fill="#a35c34" d="M6 14h12c2 8 8 10 18 12 6 1 7 5 7 9H6z"/><path fill="#2b2118" d="M5 35h39v4H5z"/><path fill="none" d="M20 20l-4 4M25 24l-4 4"/>',
  abrigo: '<path fill="#c2527f" d="M18 6 7 13 4 34h7l2-10v18h22V24l2 10h7l-3-21-11-7-6 7z"/><path fill="none" d="M24 13v29"/><path stroke-width="3.500" d="M29 22h.1M29 30h.1"/>',
  enchufe: '<path fill="none" stroke-width="3" d="M19 16V6M29 16V6M24 35v4c0 5 8 5 12 3"/><path fill="#f2c14e" d="M14 16h20v9a10 10 0 0 1-20 0z"/>',
  auto: '<path fill="#d8433b" d="M4 28l4-3 5-10h18l7 10 6 3v8H4z"/><path fill="#cfe8f5" d="M15 18h7v7H12zM25 18h5l5 7H25z"/><circle cx="14" cy="36" r="5" fill="#555"/><circle cx="34" cy="36" r="5" fill="#555"/>',
  computadora: '<path fill="#6d7a86" d="M20 34h8v5h-8zM14 39h20v3H14zM5 9h38v25H5z"/><path fill="#8fd3c8" d="M9 13h30v17H9z"/>',
  botella: '<path fill="#7cc4e8" d="M19 10h10v5c6 3 7 8 7 12v16H12V27c0-4 1-9 7-12z"/><path fill="#d8433b" d="M18 4h12v6H18z"/><path fill="#fff" d="M12 27h24v8H12z"/>',
  chocolate: '<path fill="#7a4a2a" d="M10 5h28v24H10z"/><path fill="none" d="M24 5v24M10 16h28"/><path fill="#d8433b" d="M8 25l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3v19H8z"/>',
  jugo: '<path fill="#fff" d="M11 12h26l-3 31H14z"/><path fill="#ff9a3c" d="M12 21h24l-2 22H14z"/><path fill="none" stroke-width="3" d="M25 21 30 4h6"/>',
  lata: '<path fill="#b9c3ca" d="M10 10v28c0 6 28 6 28 0V10"/><path fill="#d8433b" d="M10 18c4 4 24 4 28 0v13c-4 4-24 4-28 0z"/><ellipse cx="24" cy="10" rx="14" ry="5" fill="#dfe6ea"/>',

  tabaco: '<path fill="#8a9a3c" d="M24 4c16 10 14 28 0 36C10 32 8 14 24 4z"/><path fill="none" d="M24 10v35M24 20l8-5M24 20l-8-5M24 29l8-5M24 29l-8-5"/>',
  cigarro: '<path fill="#fff" d="M4 28h28v8H4z"/><path fill="#e0a050" d="M4 28h10v8H4z"/><path fill="#d8433b" d="M32 28h5v8h-5z"/><path fill="none" d="M36 23c-4-5 6-7 1-14M42 25c-3-6 5-8 1-15"/>',
  bomba: '<path fill="none" stroke-width="3" d="M30 26h4v10c0 5 7 5 7 0V17l-6-6"/><path fill="#d8433b" d="M8 8c0-3 22-3 22 0v35H8z"/><path fill="#cfe8f5" d="M12 12h14v9H12z"/><path fill="#555" d="M5 41h28v4H5z"/>',

  // --- Casillas especiales y adornos ---
  mapa: '<circle cx="24" cy="24" r="20" fill="#8ec5d6"/><path fill="#4c9a4f" d="M16 8c8-2 12 2 10 7l7 5c4 4 1 9-3 12l-5 9c-4-3-2-9-4-13-5-3-4-8-2-11-5-2-6-6-3-9z"/>',
  corazon: '<path fill="#e5484d" d="M24 42C2 26 4 8 15 8c5 0 8 4 9 7 1-3 4-7 9-7 11 0 13 18-9 34z"/>',
  documento: '<path fill="#fff" d="M10 4h20l9 9v31H10z"/><path fill="none" d="M30 4v9h9M16 20h16M16 27h16M16 34h8"/><circle cx="32" cy="36" r="5" fill="#d8433b"/>',
  maleta: '<path fill="none" stroke-width="3" d="M17 15V8h14v7"/><path fill="#8a5a34" d="M4 15h40v26H4z"/><path fill="#f2c14e" d="M4 25h40v4H4zM21 23h6v8h-6z"/>',
  casco: '<path fill="none" stroke-width="3" d="M12 35c2 9 22 9 24 0"/><path fill="#7f9155" d="M6 29C6 4 42 4 42 29z"/><path fill="#5f6e40" d="M2 29h44v6H2z"/><path fill="#ffd93b" d="M24 12l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z"/>',
  barrera: '<path fill="#8b979f" d="M6 14h6v30H6zM36 14h6v30h-6z"/><path fill="#ffd93b" d="M2 16h44v11H2z"/><path fill="#2b2118" stroke="none" d="M8 16h6l-5 11H3zM21 16h6l-5 11h-6zM34 16h6l-5 11h-6z"/>',
  bandera: '<path fill="none" stroke-width="3" d="M9 4v41"/><path fill="#4c9a4f" d="M10 6c12-6 18 6 32 0v20c-14 6-20-6-32 0z"/><path fill="#fff" d="M10 13c12-6 18 6 32 0v6c-14 6-20-6-32 0z"/>',
  billete: '<path fill="#8cc68a" d="M3 12h42v24H3z"/><circle cx="24" cy="24" r="8" fill="#dff0d8"/><path fill="none" d="M27 20c-7-3-7 4-3 4s4 7-3 4M24 17v14"/>',
  carabela: '<path fill="none" d="M24 4v30"/><path fill="#fff" d="M12 8c10 4 18 2 24 0-2 8-2 12 0 18-8-3-16-3-24 0 2-6 2-12 0-18z"/><path fill="none" stroke="#d8433b" stroke-width="3" d="M24 11v12M18 17h12"/><path fill="#8a5a34" d="M4 30c8 4 30 4 40-2-2 8-6 14-10 14H14C9 42 6 36 4 30z"/>',
  alto: '<path fill="#d8433b" d="M16 3h16l13 13v16L32 45H16L3 32V16z"/><path fill="#fff" d="M10 20h28v8H10z"/>',
  salida: '<path fill="#4c9a4f" d="M4 17h22V6l18 18-18 18V31H4z"/>',
  regalo: '<path fill="#d8433b" d="M7 20h34v23H7zM4 12h40v8H4z"/><path fill="#ffd93b" d="M20 12h8v31h-8z"/><path fill="none" stroke-width="3" d="M24 12c-14 0-10-14 0 0 10-14 14 0 0 0"/>',
  estrella: '<path fill="#ffd93b" d="M24 3l6 14 15 1-11 10 4 15-14-8-14 8 4-15L3 18l15-1z"/>',
  sombrilla: '<path fill="none" stroke-width="3" d="M24 12v27"/><path fill="#e8c884" d="M4 39h40v5H4z"/><path fill="#d8433b" d="M4 24C6 4 42 4 44 24c-5-4-9-4-13 0-4-4-10-4-14 0-4-4-8-4-13 0z"/>',
  fabrica: '<path fill="#b9b0a0" d="M32 6h6l2 22H30z"/><path fill="#c8553d" d="M4 43V24l11 7v-7l11 7v-4h18v16z"/><path fill="#ffe9a8" d="M9 35h5v4H9zM20 35h5v4h-5zM32 33h7v5h-7z"/>',
  banco: '<path fill="#e9dfc6" d="M9 19h5v18H9zM21.500 19h5v18h-5zM34 19h5v18h-5zM6 37h36v6H6zM4 19 24 5l20 14z"/><circle cx="24" cy="14" r="2.500" fill="#f2c14e"/>',
  barco: '<path fill="#f2c14e" d="M10 18h10v10H10z"/><path fill="#4aa3df" d="M20 18h10v10H20z"/><path fill="#fff" d="M32 10h7v18h-7z"/><path fill="#d8433b" d="M3 28h42l-6 13H10z"/>',
  oro: '<path fill="#ffce3a" d="M4 38l4-12h12l4 12zM24 38l4-12h12l4 12zM14 24l4-12h12l4 12z"/>',
};
