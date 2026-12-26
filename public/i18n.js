const T = {
en: {
  tag: "One big screen. Phones as controllers. No friends left by the end.", host: "Start on this screen", join: "Join with a phone",
  code: "Room code", name: "Your pirate name", go: "Climb aboard", back: "Back", lang: "Español",
  scan: "Scan to join", or: "or go to", need: "You need at least 2 pirates", ready: "Start the voyage", rounds: "Islands", addbot: "Add a bot",
  waiting: "Waiting for pirates…", kick: "Tap a pirate to remove them",
  how1: "Everyone secretly picks a chest.", how2: "Alone on it? The gold is yours.", how3: "Two pirates on one chest? Nobody gets it.",
  how4: "Or raid a friend. Unless they're on guard.",
  island: "Island {a} of {b}", last: "Last island",
  calm: "Calm waters", calm_d: "No tricks. Pick a chest, alone.", fog: "Fog", fog_d: "Some chests hide what they're worth.",
  curse: "Cursed chest", curse_d: "One chest takes gold instead of giving it.", truce: "Truce", truce_d: "Land on the same chest and you split it.",
  double: "Double gold", double_d: "Every chest is worth twice as much.",
  pickcap: "Pick on your phone. Tell everyone. Lie if you like.", reveal: "Anchors up!",
  take: "{a} takes {n}!", clash: "{a} crash! Nobody gets it.", split: "{a} split it: {n} each.", cursed: "It's cursed! {a} loses {n}.",
  cursed_many: "It's cursed! {a} lose {n} each.",
  raid: "{a} raids {b} for {n}!", raid0: "{a} raids {b}, who has nothing!", blocked: "{b} was on guard! {a} pays {n}.", tangle: "{a} both raid {b} and get in each other's way.",
  tangle_many: "{a} all raid {b} and get in each other's way.",
  guard: "{b} stood guard for nothing. +{n}.", asleep: "{a} fell asleep.", nobody: "Nobody showed up. The gulls take it all.", and: "and",
  standings: "Gold so far", winner: "{a} is the greediest pirate", tie: "{a} tie for greediest pirate", again: "Sail again", newcrew: "Back to the lobby",
  ph_wait: "You're aboard, {a}", ph_wait2: "Watch the big screen.", ph_cap: "You're the captain. Start when everyone's in.", ph_late: "They're mid-voyage. You'll join the next one.",
  ph_get: "Get ready", ph_choose: "Pick a chest", ph_raid: "Raid", ph_guard: "Guard", left: "{n} left", none: "none left",
  ph_whom: "Raid who?", raid_d: "Steal 30%", guard_d: "Raiders pay you 40", lock: "Lock it in", chestn: "Chest {n}", locked: "Locked in", locked_d: "Keep a straight face.",
  ph_look: "Eyes on the big screen", you: "You", place: "Place {n}", gold: "gold",
  no_room: "No room with that code. Check the big screen.", full: "That ship is full. 8 pirates max.", no_name: "Type a name first.", net: "Can't reach the ship. Trying again…",
  gone: "You left this room. Join again?", lost: "The big screen went quiet. Is it still open?", resume: "Continue room {a}", end: "End game", sound: "Sound", music: "Music", full_s: "Full screen",
},
es: {
  tag: "Una pantalla grande. Los celulares son los controles. Al final no quedan amigos.", host: "Empezar en esta pantalla", join: "Unirme con el celular",
  code: "Código de sala", name: "Tu nombre pirata", go: "Subir a bordo", back: "Volver", lang: "English",
  scan: "Escanea para entrar", or: "o entra a", need: "Se necesitan al menos 2 piratas", ready: "Zarpar", rounds: "Islas", addbot: "Agregar bot",
  waiting: "Esperando piratas…", kick: "Toca a un pirata para sacarlo",
  how1: "Cada quien elige un cofre en secreto.", how2: "¿Llegaste solo? El oro es tuyo.", how3: "¿Dos piratas en un cofre? Nadie gana.",
  how4: "O asalta a un amigo. Si no está en guardia.",
  island: "Isla {a} de {b}", last: "Última isla",
  calm: "Mar en calma", calm_d: "Sin trucos. Elige un cofre y llega solo.", fog: "Niebla", fog_d: "Algunos cofres esconden su valor.",
  curse: "Cofre maldito", curse_d: "Un cofre quita oro en vez de darlo.", truce: "Tregua", truce_d: "Si coinciden en un cofre, se lo reparten.",
  double: "Oro doble", double_d: "Cada cofre vale el doble.",
  pickcap: "Elige en tu celular. Cuéntalo. Miente si quieres.", reveal: "¡Leven anclas!",
  take: "¡{a} se lleva {n}!", clash: "¡{a} chocan! Nadie gana.", split: "{a} se reparten: {n} cada uno.", cursed: "¡Está maldito! {a} pierde {n}.",
  cursed_many: "¡Está maldito! {a} pierden {n} cada uno.",
  raid: "¡{a} asalta a {b} y roba {n}!", raid0: "{a} asalta a {b}, ¡que no tiene nada!", blocked: "¡{b} estaba en guardia! {a} paga {n}.", tangle: "{a} asaltan a {b} a la vez y se estorban.",
  tangle_many: "{a} asaltan a {b} a la vez y se estorban.",
  guard: "{b} hizo guardia para nada. +{n}.", asleep: "Se durmió: {a}.", nobody: "No llegó nadie. Las gaviotas se llevan todo.", and: "y",
  standings: "Oro hasta ahora", winner: "{a} es el pirata más codicioso", tie: "Empate de codiciosos: {a}", again: "Zarpar otra vez", newcrew: "Volver a la sala",
  ph_wait: "Ya estás a bordo, {a}", ph_wait2: "Mira la pantalla grande.", ph_cap: "Eres el capitán. Empieza cuando estén todos.", ph_late: "Ya zarparon. Entras en la próxima.",
  ph_get: "Prepárate", ph_choose: "Elige un cofre", ph_raid: "Asaltar", ph_guard: "Guardia", left: "quedan {n}", none: "no quedan",
  ph_whom: "¿A quién asaltas?", raid_d: "Roba el 30%", guard_d: "Quien te asalte paga 40", lock: "Confirmar", chestn: "Cofre {n}", locked: "Confirmado", locked_d: "Pon cara de póker.",
  ph_look: "Mira la pantalla grande", you: "Tú", place: "Lugar {n}", gold: "de oro",
  no_room: "No hay sala con ese código. Revisa la pantalla grande.", full: "El barco está lleno. Máximo 8 piratas.", no_name: "Escribe un nombre primero.", net: "No llego al barco. Reintentando…",
  gone: "Saliste de esta sala. ¿Entras otra vez?", lost: "La pantalla grande no responde. ¿Sigue abierta?", resume: "Continuar sala {a}", end: "Terminar", sound: "Sonido", music: "Música", full_s: "Pantalla completa",
}};
let lang = "en";
try { lang = localStorage.gpLang || (navigator.language.startsWith("es") ? "es" : "en"); } catch {}
document.documentElement.lang = lang;
export const getLang = () => lang;
export function setLang(l) { lang = T[l] ? l : "en"; document.documentElement.lang = lang; try { localStorage.gpLang = lang; } catch {} }
export const t = (k, v = {}) => (T[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
export const list = (names) => names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + ` ${t("and")} ` + names.at(-1);
