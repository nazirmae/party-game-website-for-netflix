// One hundred more challenges for Last One Standing. Pure rules: what each one needs, so every phone gets exactly the same.
// g: group (never two alike in a row), lim: time limit, up: a bigger number is better, lb: how the big screen writes it, bot: what bots score.
import { shuffle } from "./rules.js";
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pick = (l, r) => l[Math.floor(r() * l.length)], some = (l, n, r) => shuffle(l, r).slice(0, n), times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const run = (n, size, r) => { const o = []; while (o.length < n) { const x = int(r, 0, size - 1); if (x !== o.at(-1)) o.push(x); } return o; }, two = (es, en) => ({ es, en });
// p: what is asked, c: how it is drawn, o: answers, i: the right one.
const ask = (p, right, wrong, r, c = "", more = {}) => { const o = shuffle([right, ...wrong], r); return { p, c, o, i: o.indexOf(right), ...more }; };
const near = (v, r, n = 3, lo = 0, gap = 4) => { const s = new Set(); while (s.size < n) { const x = v + int(r, -gap, gap); if (x !== v && x >= lo) s.add(x); } return [...s]; };
const both = (l) => ({ es: l.map((x) => x[0]), en: l.map((x) => x[1]) });

export const FLAGS = [["🇲🇽", "México", "Mexico"], ["🇺🇸", "Estados Unidos", "United States"], ["🇨🇺", "Cuba", "Cuba"], ["🇧🇷", "Brasil", "Brazil"], ["🇦🇷", "Argentina", "Argentina"], ["🇨🇴", "Colombia", "Colombia"], ["🇪🇸", "España", "Spain"], ["🇮🇹", "Italia", "Italy"], ["🇫🇷", "Francia", "France"], ["🇩🇪", "Alemania", "Germany"], ["🇯🇵", "Japón", "Japan"], ["🇨🇳", "China", "China"], ["🇨🇦", "Canadá", "Canada"], ["🇬🇧", "Reino Unido", "United Kingdom"], ["🇵🇪", "Perú", "Peru"], ["🇨🇱", "Chile", "Chile"], ["🇵🇷", "Puerto Rico", "Puerto Rico"], ["🇩🇴", "Rep. Dominicana", "Dominican Rep."], ["🇯🇲", "Jamaica", "Jamaica"], ["🇰🇷", "Corea del Sur", "South Korea"], ["🇮🇳", "India", "India"], ["🇵🇹", "Portugal", "Portugal"], ["🇬🇷", "Grecia", "Greece"], ["🇪🇬", "Egipto", "Egypt"]];
const BEASTS = ["🐜", "🐭", "🐰", "🐶", "🐷", "🐴", "🐘", "🐳"], SPEED = ["🐌", "🐢", "🚶", "🚲", "🚗", "🚄", "✈️", "🚀"];
const OPP = [["grande", "pequeño", "big", "small"], ["frío", "caliente", "cold", "hot"], ["alto", "bajo", "tall", "short"], ["rápido", "lento", "fast", "slow"], ["día", "noche", "day", "night"], ["feliz", "triste", "happy", "sad"], ["lleno", "vacío", "full", "empty"], ["duro", "blando", "hard", "soft"], ["limpio", "sucio", "clean", "dirty"], ["abrir", "cerrar", "open", "close"], ["subir", "bajar", "go up", "go down"], ["nuevo", "viejo", "new", "old"], ["mojado", "seco", "wet", "dry"], ["dulce", "amargo", "sweet", "bitter"]];
const SOUND = [["🐶", "¡Guau!", "Woof!"], ["🐱", "¡Miau!", "Meow!"], ["🐮", "¡Muuu!", "Moo!"], ["🐷", "¡Oinc!", "Oink!"], ["🐓", "¡Quiquiriquí!", "Cock-a-doodle-doo!"], ["🐑", "¡Beee!", "Baaa!"], ["🦆", "¡Cuac!", "Quack!"], ["🐸", "¡Croac!", "Ribbit!"], ["🐝", "¡Bzzz!", "Bzzz!"], ["🐍", "¡Ssss!", "Hisss!"], ["🦉", "¡Uuu, uuu!", "Hoo, hoo!"], ["🦁", "¡Grrroar!", "Roar!"]];
export const CATS = { fruit: ["🍎", "🍌", "🍇", "🍓", "🍉", "🍊", "🍍", "🍒"], ride: ["🚗", "🚌", "🚲", "🚂", "✈️", "🚁", "🚀", "🚜"], beast: ["🐶", "🐱", "🐭", "🐰", "🦊", "🐻", "🐼", "🐵"], wear: ["👕", "👖", "🧦", "👗", "🧢", "👟", "🧤", "👒"], ball: ["⚽", "🏀", "🎾", "🏐", "🏈", "⚾"], food: ["🍕", "🍔", "🌮", "🍟", "🌭", "🥪"], sound: ["🎸", "🎹", "🥁", "🎺", "🎻", "🎷"], house: ["🛏️", "🛋️", "🚽", "🚿", "🪑", "🚪"] };
const HOME = [["🥛", "🐮"], ["🥚", "🐔"], ["🍯", "🐝"], ["🧶", "🐑"], ["🍟", "🥔"], ["🍞", "🌾"], ["🍿", "🌽"], ["🪵", "🌳"], ["🥓", "🐷"], ["🥫", "🍅"]], TOOLS = [["👨‍🚒", "🧯"], ["👮", "🚓"], ["👩‍🍳", "🍳"], ["👨‍⚕️", "💉"], ["👩‍🎨", "🎨"], ["👨‍🚀", "🚀"], ["👩‍🏫", "📚"], ["👷", "🧱"], ["👩‍🌾", "🚜"], ["💇", "✂️"], ["👨‍🎤", "🎤"]];
export const DAYS = [["Lunes", "Monday"], ["Martes", "Tuesday"], ["Miércoles", "Wednesday"], ["Jueves", "Thursday"], ["Viernes", "Friday"], ["Sábado", "Saturday"], ["Domingo", "Sunday"]];
const MOOD = [["😀", "FELIZ", "HAPPY"], ["😢", "TRISTE", "SAD"], ["😡", "ENOJADO", "ANGRY"], ["😍", "ENAMORADO", "IN LOVE"], ["😴", "DORMIDO", "ASLEEP"], ["😱", "ASUSTADO", "SCARED"], ["🤒", "ENFERMO", "SICK"], ["🥶", "CON FRÍO", "FREEZING"], ["🥵", "CON CALOR", "TOO HOT"], ["🤔", "PENSANDO", "THINKING"], ["🤐", "CALLADO", "SILENT"], ["🤑", "RICO", "RICH"]];
export const VOC = [["🏠", "CASA", "HOUSE"], ["🌙", "LUNA", "MOON"], ["🐴", "CABALLO", "HORSE"], ["🧀", "QUESO", "CHEESE"], ["🍌", "BANANA", "BANANA"], ["🐰", "CONEJO", "RABBIT"], ["🐸", "RANA", "FROG"], ["⭐", "ESTRELLA", "STAR"], ["🐢", "TORTUGA", "TURTLE"], ["👑", "CORONA", "CROWN"], ["🔥", "FUEGO", "FIRE"], ["🍎", "MANZANA", "APPLE"], ["🐒", "MONO", "MONKEY"], ["🌳", "ÁRBOL", "TREE"], ["🪑", "SILLA", "CHAIR"], ["🐘", "ELEFANTE", "ELEPHANT"], ["🍞", "PAN", "BREAD"], ["🐟", "PEZ", "FISH"], ["🎸", "GUITARRA", "GUITAR"], ["🔑", "LLAVE", "KEY"], ["🦁", "LEÓN", "LION"], ["🥁", "TAMBOR", "DRUM"], ["🍇", "UVA", "GRAPE"], ["👁️", "OJO", "EYE"], ["🍦", "HELADO", "ICE CREAM"], ["🧦", "CALCETÍN", "SOCK"]];
const SPELL = { es: [["zapato", "sapato", "zapatto"], ["huevo", "uevo", "huebo"], ["jirafa", "girafa", "jirrafa"], ["cabeza", "cabesa", "caveza"], ["hielo", "ielo", "yelo"], ["vaca", "baca", "vakka"], ["queso", "keso", "quezo"], ["lápiz", "lápis", "lapíz"], ["abuela", "abuhela", "havuela"], ["cereza", "ceresa", "sereza"], ["zanahoria", "sanahoria", "zanaoria"], ["ventana", "bentana", "ventanna"], ["corazón", "corasón", "korazón"], ["hormiga", "ormiga", "hormija"]], en: [["friend", "freind", "frend"], ["because", "becuase", "becouse"], ["banana", "bananna", "bannana"], ["tomorrow", "tommorow", "tomorow"], ["school", "scool", "shcool"], ["beautiful", "beutiful", "beatiful"], ["island", "iland", "ilsand"], ["knife", "nife", "kinfe"], ["people", "peaple", "poeple"], ["really", "realy", "realley"], ["Wednesday", "Wensday", "Wednsday"], ["cousin", "cuosin", "cousine"], ["tongue", "tounge", "tongeu"], ["giraffe", "girafe", "jiraffe"]] };
const GROW = [["👶", "🧒", "👨", "👴"], ["🥚", "🐣", "🐥", "🐔"], ["🌱", "🌿", "🌳", "🪵"], ["🌅", "☀️", "🌇", "🌙"], ["🥇", "🥈", "🥉"], ["🌑", "🌓", "🌕"]];
const ZOO = [..."🐶🐱🐭🐰🦊🐻🐼🐸🐵🐔🦁🐮🐷🐙🦀🦋"], THINGS = Object.values(CATS).flat(), FLY = ["🦅", "🦋", "🐝", "🦇", "🦉", "🐦"], SEA = ["🐟", "🐙", "🦀", "🐳", "🦈", "🐬"], LAND = ["🐶", "🐘", "🦒", "🐷", "🐴", "🐢", "🦁", "🐰", "🐍"], GLAD = ["😀", "😄", "😊", "😁", "🙂"], GLUM = ["😢", "😡", "😭", "😠", "🙁", "😫"];
export const ROMAN = (n) => { let o = ""; for (const [v, s] of [[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= v) { o += s; n -= v; } return o; };
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const wins = (b, m) => LINES.some((l) => l.every((i) => b[i] === m));
function xo(r) { for (;;) { const b = Array(9).fill(""), s = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8], r), k = int(r, 2, 3); s.slice(0, k).forEach((i) => (b[i] = "❌")); s.slice(k, 2 * k).forEach((i) => (b[i] = "⭕")); if (wins(b, "❌") || wins(b, "⭕")) continue; const w = b.map((x, i) => i).filter((i) => !b[i] && wins(b.with(i, "❌"), "❌")); if (w.length === 1) return { p: b, c: "xo", o: [], i: w[0] }; } }
const quiz = (f, n = 6) => ({ g: "quiz", lim: 35000, bot: [6000, 15000], quiz: true, make: (h, r) => ({ qs: f(h, r, n + h) }) });
const each = (list, f) => (h, r, n) => some(list, n, r).map((x) => f(x, r, h));
// Boards where things are tapped in the right order, or where everything that fits must be tapped.
const order = (f, g = "eyes") => ({ g, lim: 35000, bot: [5000, 13000], order: true, make: (h, r) => ({ boards: f(h, r) }) }), cells = (l, r, x = {}) => ({ cells: shuffle(l.map((v, k) => ({ v, k })), r), ...x });
const all = (yes, no, g = "eyes") => ({ g, lim: 30000, bot: [4500, 12000], all: true, make: (h, r) => { const n = int(r, 6, 8), a = yes(r), b = no(r), l = shuffle([...times(n, (i) => ({ v: a[i % a.length], ok: 1 })), ...times(20 - n, (i) => ({ v: b[i % b.length], ok: 0 }))], r); return { cells: l }; } });
const pts = (g, lim, make, bot = [120, 280], of = 300) => ({ g, lim, make, bot, up: true, lb: (n) => `${n}/${of}` }), secs = (g, lim, make, bot = [5000, 13000]) => ({ g, lim, make, bot }), live = (make, bot = [4000, 19000]) => ({ g: "arcade", lim: 23000, make, bot, up: true, lb: (n) => (n >= 20000 ? "🏁" : (n / 1000).toFixed(1) + " s") }), sum = (g, lim, icon, make, bot = [3, 12]) => ({ g, lim, make, bot, up: true, lb: (n) => `${n} ${icon}` }), pct = (g, lim, make, bot = [500, 950]) => ({ g, lim, make, bot, up: true, lb: (n) => Math.round(n / 10) + "%" });
const recall = (make) => ({ g: "memory", lim: 30000, make, bot: [200000, 590000], up: true, lb: (n, s) => `${Math.floor(n / 100000)}/${s.seq.length}` }), off = (n) => (n >= 100000 ? "±" + Math.floor(n / 100000) : "🎯 " + (n / 1000).toFixed(1) + " s");

export const SET = {
  /* quick questions */
  flag: quiz(each(FLAGS, (x, r) => { const o = [x, ...some(FLAGS.filter((y) => y !== x), 3, r)], s = shuffle(o, r); return { p: x[0], c: "big", o: both(s.map((y) => [y[1], y[2]])), i: s.indexOf(x) }; }), 5),
  bigger: quiz((h, r, n) => times(n, () => { const l = some(BEASTS, 3 + Math.min(h, 1), r), top = BEASTS[Math.max(...l.map((x) => BEASTS.indexOf(x)))]; return ask("🔍", top, l.filter((x) => x !== top), r, "none", { eq: 1 }); })),
  faster: quiz((h, r, n) => times(n, () => { const l = some(SPEED, 3 + Math.min(h, 1), r), top = SPEED[Math.max(...l.map((x) => SPEED.indexOf(x)))]; return ask("🔍", top, l.filter((x) => x !== top), r, "none"); })),
  opposite: quiz(each(OPP, (x, r) => { const w = some(OPP.filter((y) => y !== x), 3, r), s = shuffle([x, ...w], r), f = r() < 0.5 ? 0 : 1; return { p: two(x[f].toUpperCase(), x[2 + f].toUpperCase()), c: "word", o: both(s.map((y) => [y[1 - f], y[3 - f]])), i: s.indexOf(x) }; })),
  sound: quiz(each(SOUND, (x, r) => ask(two(x[1], x[2]), x[0], some(SOUND.filter((y) => y !== x && y[1] !== x[1]), 3, r).map((y) => y[0]), r, "word"))),
  belong: quiz((h, r, n) => times(n, () => { const [a, b] = some(Object.keys(CATS), 2, r); return ask("", pick(CATS[b], r), some(CATS[a], h ? 5 : 3, r), r, "none", { k: h ? 3 : 2 }); })),
  pattern: quiz((h, r, n) => times(n, () => { const [a, b, c] = some(["🔴", "🔵", "🟢", "🟡", "🟣"], 3, r), s = pick([[a, b], [a, b, c], [a, a, b], [a, b, b], ...(h ? [[a, b, a, c], [a, a, b, b]] : [])], r), m = int(r, 5, 7), l = times(m + 1, (i) => s[i % s.length]); return ask(l.slice(0, m).join("") + "❔", l[m], [a, b, c].filter((x) => x !== l[m]), r, "row", { k: 3 }); })),
  clock: quiz((h, r, n) => times(n, () => { const H = int(r, 1, 12), M = pick(h ? [0, 15, 30, 45, 10, 20, 40, 50] : [0, 15, 30, 45], r), f = (a, b) => `${a}:${String(b).padStart(2, "0")}`, w = new Set(); while (w.size < 3) { const x = f(int(r, 1, 12), pick([0, 15, 30, 45], r)); if (x !== f(H, M)) w.add(x); } return ask([H, M], f(H, M), [...w], r, "clock"); }), 4),
  dice: quiz((h, r, n) => times(n, () => { const d = times(h ? 3 : 2, () => int(r, 1, 6)), v = d.reduce((a, b) => a + b); return ask(d, v, near(v, r, 3, 2), r, "dice"); })),
  coins: quiz((h, r, n) => times(n, () => { const d = times(3 + Math.min(h, 1), () => pick([1, 2, 5, 10], r)), v = d.reduce((a, b) => a + b); return ask(d, "$" + v, near(v, r, 3, 1, 5).map((x) => "$" + x), r, "coins"); }), 5),
  half: quiz((h, r, n) => times(n, () => { const a = int(r, 3, 15 + h * 8), d = r() < 0.5, v = d ? a * 2 : a; return ask(d ? two(`El doble de ${a}`, `Double ${a}`) : two(`La mitad de ${a * 2}`, `Half of ${a * 2}`), v, near(v, r, 3, 1, 5), r, "word"); })),
  bigsum: quiz((h, r, n) => times(n, () => { for (;;) { const s = () => { const a = int(r, 3, 9 + h * 6), b = int(r, 2, 9 + h * 3); return [`${a} + ${b}`, a + b]; }, a = s(), b = s(); if (a[1] !== b[1]) { const [x, y] = a[1] > b[1] ? [a, b] : [b, a]; return ask("", x[0], [y[0]], r, "none", { k: 1 }); } } })),
  truth: quiz((h, r, n) => times(n + 2, () => { const a = int(r, 3, 9 + h * 5), b = int(r, 2, 9), ok = r() < 0.5, v = a + b + (ok ? 0 : pick([-2, -1, 1, 2], r)); return { p: `${a} + ${b} = ${v}`, c: "sum", o: ["✅", "❌"], i: ok ? 0 : 1 }; })),
  hole: quiz((h, r, n) => times(n, () => { const x = int(r, 2, 9 + h * 3), b = int(r, 2, 9 + h * 4); return ask(`${b} + ❓ = ${b + x}`, x, near(x, r, 3, 1), r, "sum"); })),
  letters: quiz((h, r, n) => some(VOC.filter((x) => x[1].length > 4 && x[2].length > 3), n, r).map((x) => { const f = (w) => { const L = w.replace(" ", ""), c = pick([...L], r), v = [...L].filter((y) => y === c).length; return { p: w, c: "word", sub: c, o: [1, 2, 3, 4], i: v - 1, k: 4 }; }; return two(f(x[1]), f(x[2])); }), 5),
  begins: quiz((h, r, n) => times(n, () => { const f = (j) => { const x = pick(VOC, r), c = x[j][0]; return ask(c, x[0], some(VOC.filter((y) => y[j][0] !== c), 3, r).map((y) => y[0]), r, "big"); }; return two(f(1), f(2)); })),
  reverse: quiz((h, r, n) => some(VOC.filter((x) => x[1].length < 8), n, r).map((x) => { const f = (j) => ask([...x[j]].reverse().join(""), x[0], some(VOC.filter((y) => y !== x), 3, r).map((y) => y[0]), r, "word"); return two(f(1), f(2)); }), 5),
  shadow: quiz(each(THINGS, (x, r) => ask(x, x, some(THINGS.filter((y) => y !== x), 3, r), r, "shadow"))),
  zoom: quiz(each(THINGS, (x, r) => ask(x, x, some(THINGS.filter((y) => y !== x), 3, r), r, "zoom", { at: [int(r, 30, 70), int(r, 30, 70)] }))),
  blur: quiz(each(THINGS, (x, r) => ask(x, x, some(THINGS.filter((y) => y !== x), 3, r), r, "blur"))),
  mixcol: quiz((h, r, n) => run(n, 3, r).map((k) => { const M = [["🔴", "🟡", "🟠"], ["🔵", "🟡", "🟢"], ["🔴", "🔵", "🟣"]], [a, b, c] = M[k], s = r() < 0.5; return r() < 0.6 ? ask(s ? `${a} + ${b}` : `${b} + ${a}`, c, some(["🟠", "🟢", "🟣", "🟤", "⚫"].filter((x) => x !== c), 3, r), r, "big") : ask(`${a} + ❓ = ${c}`, b, ["🔴", "🔵", "🟡", "⚪", "⚫"].filter((x) => x !== b && x !== a).slice(0, 3), r, "sum"); })),
  heavy: quiz((h, r, n) => times(n, () => { const l = some(["📦", "🎁", "🧳", "🎒", "🛒", "🧺"], 3 + Math.min(1, h), r), up = r() < 0.5, s = (a, b) => (r() < 0.5 ? two(`${a} pesa más que ${b}`, `${a} is heavier than ${b}`) : two(`${b} pesa menos que ${a}`, `${b} is lighter than ${a}`)), t = shuffle(l.slice(1).map((b, i) => s(l[i], b)), r), v = up ? l[0] : l.at(-1); return ask(two(t.map((x) => x.es).join("\n") + (up ? "\n¿Cuál pesa MÁS?" : "\n¿Cuál pesa MENOS?"), t.map((x) => x.en).join("\n") + (up ? "\nWhich is HEAVIEST?" : "\nWhich is LIGHTEST?")), v, l.filter((x) => x !== v), r, "text", { k: l.length }); }), 4),
  origin: quiz(each(HOME, (x, r) => ask(x[0], x[1], some(HOME.filter((y) => y !== x), 3, r).map((y) => y[1]), r, "big"))),
  tool: quiz(each(TOOLS, (x, r) => ask(x[0], x[1], some(TOOLS.filter((y) => y !== x), 3, r).map((y) => y[1]), r, "big"))),
  after: quiz((h, r, n) => times(n, () => { const d = int(r, 0, 6), k = pick(h ? [1, -1, 2, -2] : [1, -1], r), v = (d + k + 7) % 7, w = some([0, 1, 2, 3, 4, 5, 6].filter((x) => x !== v && x !== d), 3, r), s = shuffle([v, ...w], r), D = DAYS[d]; return { p: { 1: two(`${D[0]} ➜ ❓`, `${D[1]} ➜ ❓`), "-1": two(`❓ ➜ ${D[0]}`, `❓ ➜ ${D[1]}`), 2: two(`${D[0]} ➜ ➜ ❓`, `${D[1]} ➜ ➜ ❓`), "-2": two(`❓ ➜ ➜ ${D[0]}`, `❓ ➜ ➜ ${D[1]}`) }[k], c: "word", o: both(s.map((x) => DAYS[x])), i: s.indexOf(v) }; })),
  howgrid: quiz((h, r, n) => times(n, () => { const [a, b, c] = some(ZOO, 3, r), v = int(r, 4, 8), g = shuffle([...times(v, () => a), ...times(20 - v, () => pick([b, c], r))], r); return ask(g, v, near(v, r, 3, 2, 3), r, "grid", { sub: a, k: 4 }); }), 3),
  most: quiz((h, r, n) => times(n, () => { const l = some(ZOO, 3 + Math.min(h, 1), r), v = l.length === 3 ? [8, 6, 5] : [7, 5, 4, 4]; return ask(shuffle(l.flatMap((x, i) => times(v[i], () => x)), r), l[0], l.slice(1), r, "grid", { k: l.length }); }), 4),
  once: quiz((h, r, n) => times(n, () => { const l = some(ZOO, 7, r), one = l[0]; return ask(shuffle([one, ...l.slice(1).flatMap((x) => [x, x]), l[1], l[2]], r), one, l.slice(1, 4), r, "grid", { k: 4 }); }), 3),
  spellok: quiz((h, r, n) => times(n, (i) => i).map((i, _, a) => { const f = (L) => { const [ok, ...w] = SPELL[L][(i * 5 + a.seed) % 14]; return ask("", ok, w, r, "none", { k: 1 }); }; a.seed ??= int(r, 0, 13); return two(f("es"), f("en")); }), 5),
  sides: quiz((h, r, n) => run(n, 6, r).map((x) => ask(x + 3, x + 3, near(x + 3, r, 3, 3, 3), r, "sides", { k: 4 }))),
  card: quiz((h, r, n) => times(n, () => { const v = some([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 4, r), f = (x, i) => (["J", "Q", "K"][x - 11] ?? x) + "♠♥♣♦"[i], m = Math.max(...v), l = v.map(f), k = v.indexOf(m); return ask("", l[k], l.filter((_, i) => i !== k), r, "none", { cards: 1 }); })),
  mood: quiz(each(MOOD, (x, r, h) => ask(two(x[1], x[2]), x[0], some(MOOD.filter((y) => y !== x), h ? 5 : 3, r).map((y) => y[0]), r, "word", { k: h ? 3 : 2 })), 7),
  roman: quiz((h, r, n) => times(n, () => { const v = int(r, 2, 16 + h * 12); return ask(ROMAN(v), v, near(v, r, 3, 1), r, "word"); })),
  xo: quiz((h, r, n) => times(n, () => xo(r)), 4),
  /* tap them in order */
  down: order((h, r) => { const s = new Set(); while (s.size < 9 + h * 3) s.add(int(r, 2, 60)); return [cells([...s].sort((a, b) => b - a), r)]; }),
  abc: order((h, r) => { const a = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], k = int(r, 0, 26 - 9 - h * 3); return [cells(a.slice(k, k + 9 + h * 3), r)]; }),
  sizes: order((h, r) => times(2, () => cells(times(6, (i) => 22 + i * (12 - h)), r, { as: "dot" }))),
  beasts: order((h, r) => times(2, () => cells(BEASTS.filter((x, i, a) => i !== 0 || r() < 0.5).slice(0, 6), r))),
  week: order((h, r) => { const k = int(r, 0, 6); return [cells(times(7, (i) => two(...DAYS[(k + i) % 7])), r, { as: "text", first: two(...DAYS[k]) })]; }),
  shade: order((h, r) => times(2, () => { const c = int(r, 0, 35) * 10; return cells(times(6, (i) => `hsl(${c} 75% ${88 - i * (13 - h)}%)`), r, { as: "hue" }); })),
  grow: order((h, r) => some(GROW, 3 + h, r).map((l) => cells(l, r, { as: "two" }))),
  /* tap everything that fits */
  fruits: all((r) => shuffle(CATS.fruit, r), (r) => shuffle([...CATS.ride, ...CATS.ball, ...CATS.beast], r)), smiles: all((r) => shuffle(GLAD, r), (r) => shuffle(GLUM, r)), flyers: all((r) => shuffle(FLY, r), (r) => shuffle(LAND, r)), sea: all((r) => shuffle(SEA, r), (r) => shuffle([...LAND, "🦅", "🦋"], r)),
  evens: all((r) => some(times(25, (i) => 2 + i * 2), 8, r), (r) => some(times(25, (i) => 1 + i * 2), 14, r), "brain"), threes: all((r) => some(times(12, (i) => 3 + i * 3), 8, r), (r) => some(times(37, (i) => i + 1).filter((x) => x % 3), 14, r), "brain"), vowels: all((r) => shuffle([..."AEIOU"], r), (r) => some([..."BCDFGHJKLMNPRSTVZ"], 14, r), "brain"),
  /* timing */
  hold: { ...secs("time", 16000, (h, r) => ({ goal: int(r, 3, 6 + h) * 1000 }), [80, 1300]), lb: (n) => "±" + (n / 1000).toFixed(2) + " s" },
  pour: { ...pct("time", 14000, (h, r) => ({ goal: int(r, 55, 93), rate: 24 + h * 7 + int(r, 0, 6) })), boom: true },
  dial: pts("time", 20000, (h, r) => ({ goals: times(3, () => int(r, 4, 32) * 10), speed: [170, 215, 260].map((v) => v + h * 45) })),
  lift: pts("time", 20000, (h, r) => ({ goals: run(3, 8, r).map((x) => x + 1), speed: [0.55, 0.7, 0.85].map((v) => +(v + h * 0.14).toFixed(2)) })),
  hoop: pts("time", 26000, (h, r) => ({ goals: times(5, () => int(r, 30, 85)), speed: times(5, (i) => +(0.75 + i * 0.1 + h * 0.15).toFixed(2)) }), [150, 420], 500),
  tunnel: pts("time", 24000, (h, r) => ({ goals: times(3, () => int(r, 60, 88)), speed: some([34, 42, 50, 58, 66], 3, r) })),
  beat: { ...secs("time", 24000, (h, r) => ({ gap: int(r, 48, 85) * 10 }), [15, 130]), lb: (n) => "±" + n + " ms" },
  exact: { ...secs("hand", 20000, (h, r) => ({ e: int(r, 17, 27 + h * 5) }), [3000, 290000]), lb: off },
  toast: { ...pct("time", 14000, (h, r) => ({ rate: +(0.12 + r() * 0.05 + h * 0.02).toFixed(3), kick: +(r() * 6).toFixed(2) })), boom: true },
  cowboy: secs("time", 15000, (h, r) => ({ seq: [...run(int(r, 2, 4 + Math.min(h, 1)), 4, r), 9], waits: times(6, () => int(r, 750, 1700)) }), [280, 700]),
  lights: secs("hand", 20000, (h, r) => ({ seq: run(14 + h * 2, 12, r) }), [5500, 10000]),
  twins: secs("time", 26000, (h, r) => { const l = some(ZOO, 6, r), s = []; let k = int(r, 2, 4); for (let i = 0; i < 36; i++) { const a = pick(l, r); if (k-- === 0) { s.push([a, a]); k = int(r, 2, 4); } else s.push([a, pick(l.filter((x) => x !== a), r)]); } return { seq: s, pace: 800 - h * 90 }; }, [1200, 3000]),
  /* arcade */
  bird: live((h, r) => ({ gaps: times(16, () => +(0.3 + r() * 0.4).toFixed(2)), open: 0.19 - h * 0.012 })),
  lanes: live((h, r) => { let free = 1; return { rows: times(34, () => { free = Math.max(0, Math.min(2, free + int(r, -1, 1))); return [0, 1, 2].map((i) => (i !== free && r() < 0.78 ? 1 : 0)); }), gap: 760 - h * 70 }; }),
  meteor: live((h, r) => { let t = 500; return { rocks: times(52, (i) => [int(r, 6, 94), (t += Math.max(210, 470 - i * 6 - h * 30) + int(r, 0, 90))]) }; }),
  cave: live((h, r) => { let c = 0.5; return { path: times(40, (i) => +(c = i < 5 ? 0.5 : Math.max(0.27, Math.min(0.73, c + (r() - 0.5) * 0.34))).toFixed(2)), open: 0.25 - h * 0.02 }; }),
  balance: live((h, r) => ({ lean: r() < 0.5 ? 0.07 : -0.07, pull: 2.6 + h * 0.5, wind: [1, 2, 3].map(() => +(r() * 6).toFixed(2)) })),
  juggle: sum("arcade", 26000, "⚽", (h, r) => ({ g: 1.05 + h * 0.15, vx: +((r() - 0.5) * 0.3).toFixed(2) }), [4, 22]),
  pong: sum("arcade", 30000, "🏓", (h, r) => ({ vx: +((r() < 0.5 ? 1 : -1) * (0.3 + r() * 0.25)).toFixed(2), vy: 0.62 + h * 0.08 }), [3, 20]),
  frog: sum("arcade", 22000, "🐸", (h, r) => ({ lanes: times(60, (i) => (i % 4 === 0 ? [0, 0] : [+((r() < 0.5 ? -1 : 1) * (0.28 + r() * 0.22 + h * 0.05)).toFixed(2), +r().toFixed(2)])) }), [8, 24]),
  stairs: secs("hand", 25000, (h, r) => ({ seq: times(28 + h * 4, () => int(r, 0, 1)) }), [6000, 12000]),
  piano: secs("hand", 25000, (h, r) => ({ seq: run(24 + h * 4, 4, r) }), [7000, 13000]),
  ninja: sum("hand", 22000, "🍉", (h, r) => { let t = 200; return { fruit: times(20, (i) => [int(r, 18, 82), int(r, -14, 14), (t += int(r, 380, 720)), i > 1 && r() < 0.25 ? 1 : 0, int(r, 0, 5)]) }; }, [4, 14]),
  laser: sum("arcade", 19000, "👾", (h, r) => ({ sp: +(0.8 + r() * 0.2).toFixed(2), foes: times(4, (i) => [+(0.45 + r() * 0.5 + h * 0.1).toFixed(2), +(r() * 2).toFixed(2), 0.1 + i * 0.14]) }), [4, 14]),
  snake: sum("arcade", 25000, "🍎", (h, r) => ({ food: run(40, 100, r).filter((x) => x !== 55), pace: 200 - h * 20 }), [2, 9]),
  sprint: secs("hand", 25000, (h) => ({ goal: 40 + h * 6 }), [5500, 10000]),
  /* draw and drag */
  maze: secs("hand", 30000, (h, r) => { const p = [], ys = times(5 + Math.min(1, h), (i, a) => i), n = ys.length; let left = r() < 0.5, x = left ? 0.14 : 0.86; for (const i of ys) { const y = +(0.92 - (0.84 * i) / (n - 1)).toFixed(3); p.push([x, y]); left = !left; x = +(left ? 0.12 + r() * 0.16 : 0.72 + r() * 0.16).toFixed(3); p.push([x, y]); } return { path: p }; }, [5000, 16000]),
  circle: pct("hand", 20000, () => ({}), [600, 960]), line: pct("hand", 24000, (h, r) => ({ qs: times(3, () => [int(r, 8, 25), int(r, 12, 88), int(r, 75, 92), int(r, 12, 88)]) }), [700, 980]),
  linkup: secs("eyes", 30000, (h, r) => ({ spots: some(times(15, (i) => i), 9 + h, r).map((c) => [16 + (c % 3) * 34 + int(r, -7, 7), 11 + Math.floor(c / 3) * 19.5 + int(r, -3, 3)]) }), [6000, 14000]),
  bins: secs("brain", 25000, (h, r) => { const [a, b] = some(Object.keys(CATS), 2, r); return { a: CATS[a][0], b: CATS[b][0], items: times(12 + h * 2, () => { const s = int(r, 0, 1); return [pick(CATS[s ? b : a].slice(1), r), s]; }) }; }, [7000, 13000]),
  halve: pts("time", 24000, (h, r) => ({ qs: times(4, (i) => { const w = int(r, 40, 84); return [int(r, 4, 96 - w), w, i > 1 ? 3 : 2]; }) }), [250, 390], 400),
  spin: secs("hand", 25000, () => ({ goal: 12 }), [6000, 13000]), pull: secs("hand", 25000, () => ({ goal: 11 }), [6000, 13000]),
  dig: secs("hand", 30000, (h, r) => ({ gems: some(times(20, (i) => i), 3, r) }), [7000, 17000]),
  size: pts("eyes", 30000, (h, r) => ({ qs: times(3, () => int(r, 20, 95)) }), [180, 285]), hue: pts("eyes", 32000, (h, r) => ({ qs: times(3, () => int(r, 1, 35) * 10) }), [200, 290]),
  mirror: secs("hand", 30000, (h, r) => ({ goals: times(5 + h, (i) => [int(r, 12, 88), i % 2 ? int(r, 10, 38) : int(r, 62, 90)]) }), [7000, 16000]),
  /* memory */
  cells: secs("memory", 35000, (h, r) => ({ qs: times(3, (i) => some(times(16, (k) => k), 4 + i + Math.min(h, 1), r)), see: 1700 - h * 200 }), [9000, 16000]),
  digits: secs("memory", 40000, (h, r) => ({ qs: times(2, (i) => times(5 + i + Math.min(h, 1), () => int(r, 0, 9)).join("")), see: 2300 }), [9000, 18000]),
  flash: recall((h, r) => { const l = some(ZOO, 6, r); return { seq: l.slice(0, 5 + Math.min(1, h)), opts: shuffle(l, r) }; }), backsimon: recall((h, r) => ({ seq: run(4 + h, 4, r) })), dance: recall((h, r) => ({ seq: run(5 + h, 4, r) })),
  whereis: secs("memory", 35000, (h, r) => { const l = some(ZOO, 9, r); return { cells: l, qs: some(l, 3, r), see: 3600 - h * 300 }; }, [7000, 13000]),
  changed: secs("memory", 40000, (h, r) => ({ see: 2800 - h * 200, qs: times(3, (i) => { const l = some(ZOO, 7 + i, r); return { l: l.slice(0, 6 + i), at: int(r, 0, 5 + i), to: l.at(-1) }; }) }), [12000, 20000]),
  blinks: { ...secs("memory", 24000, (h, r) => { const v = int(r, 6, 11 + h * 2), lo = Math.max(1, v - int(r, 0, 5)); return { waits: times(v, () => int(r, 170, 520)), opts: times(6, (i) => lo + i) }; }, [3000, 290000]), lb: off },
  /* fiddle and solve */
  rotate: secs("brain", 30000, (h, r) => ({ turns: times(9 + h * 3, () => int(r, 1, 3)) }), [5000, 11000]), dialnum: secs("hand", 35000, (h, r) => ({ qs: times(2, () => times(7 + h, () => int(r, 0, 9)).join("")) }), [7000, 14000]),
  wires: secs("hand", 30000, (h, r) => { const a = some(["#ff4b3e", "#2f8bff", "#23c06a", "#ffc52e", "#b06bff", "#ffffff"], 5 + Math.min(h, 1), r); return { a, b: shuffle(a, r) }; }, [6000, 12000]),
  lock: secs("brain", 30000, (h, r) => ({ from: times(4, () => int(r, 0, 9)), code: times(4, () => int(r, 0, 9)) }), [6000, 13000]),
  makesum: secs("brain", 40000, (h, r) => ({ qs: times(3, () => { const l = times(6, () => int(r, 1, 9 + h * 3)), k = some([0, 1, 2, 3, 4, 5], 2 + Math.min(h, 1), r); return { l, sum: k.reduce((s, i) => s + l[i], 0) }; }) }), [7000, 17000]),
  pay: secs("brain", 35000, (h, r) => ({ qs: times(3, () => int(r, 13, 48 + h * 20)) }), [8000, 17000]),
};
