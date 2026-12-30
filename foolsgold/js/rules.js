// The money rules. No drawing in here, so tests can run it without a browser.
export const TYPES = {
  ring:     { name: "ring",     g: 4,  base: 45 },
  earrings: { name: "earrings", g: 3,  base: 55 },
  pendant:  { name: "pendant",  g: 5,  base: 62 },
  bracelet: { name: "bracelet", g: 9,  base: 85 },
  necklace: { name: "necklace", g: 14, base: 130 },
};
export const GEMS = {
  none:     { name: "no stone", cost: 0,   val: 0 },
  garnet:   { name: "garnet",   cost: 22,  val: 55,  color: "#b3123a" },
  topaz:    { name: "topaz",    cost: 45,  val: 105, color: "#f0a030" },
  emerald:  { name: "emerald",  cost: 140, val: 285, color: "#12a36b" },
  sapphire: { name: "sapphire", cost: 190, val: 380, color: "#2a55d8" },
  diamond:  { name: "diamond",  cost: 420, val: 790, color: "#e8f6ff" },
};
export const SILVER = 4;
export const UPG = {
  case2: { name: "Second display case", cost: 350, about: "6 more places to show pieces" },
  sign:  { name: "Neon shop sign", cost: 300, about: "More people walk in every day" },
  torch: { name: "Better torch", cost: 220, about: "Melting is easier to control" },
  vise:  { name: "Steady-hand clamp", cost: 260, about: "Setting stones is easier" },
  wheel: { name: "Polishing wheel", cost: 240, about: "Polishing is twice as fast" },
  lens:  { name: "Big loupe", cost: 180, about: "A larger lens to inspect pieces" },
  lamps: { name: "Display lamps", cost: 600, about: "Customers pay about 8% more" },
};
export const RENT = 45, WAGE = 60, OPEN = 480, CLOSE = 1080, MIDNIGHT = 1440;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const irnd = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const money = n => (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
export const nice = n => n > 400 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5;

export function newGame() {
  return {
    v: 1, day: 1, min: OPEN, cash: 320, dirty: 0, debt: 50000, rep: 12, heat: 0, trust: 0,
    metal: { silver: 45, gold: 5 }, gems: { garnet: 2, topaz: 0, emerald: 0, sapphire: 0, diamond: 0 },
    items: [], jobs: [], gold: 70, goldHist: [66, 68, 71, 69, 70], news: null, bulletin: [],
    upg: {}, clues: [], flags: {}, ppl: {}, made: {}, best: {}, queue: [], open: false, phone: null, crew: null,
    today: blankDay(), ledger: [], nextId: 1, missed: 0,
  };
}
export const blankDay = () => ({ sales: 0, repairs: 0, bought: 0, materials: 0, tools: 0, wages: 0, rent: 0, debt: 0, other: 0, washed: 0, dirtyIn: 0, served: 0 });
export const metalPrice = (S, m) => m === "gold" ? S.gold : SILVER;
export const matCost = (S, d) => TYPES[d.type].g * metalPrice(S, d.metal) + GEMS[d.gem].cost;
export function worth(S, it) {
  const t = TYPES[it.type], gold = it.metal === "gold";
  if (it.fake === "plated") return Math.round(t.base * .3);
  const gem = it.fake === "glass" ? 4 : GEMS[it.gem].val;
  return Math.round((t.g * metalPrice(S, it.metal) * 1.12 + t.base * (gold ? 2.2 : 1) + gem) * (.55 + .75 * it.q));
}
export const label = it => `${it.metal} ${TYPES[it.type].name}${it.gem !== "none" ? ` with ${it.gem === "earrings" ? "" : /^[aeiou]/.test(it.gem) ? "an " : "a "}${it.gem}` : ""}`;
export const a = it => (it.type === "earrings" ? "a pair of " : "a ") + label(it);
export const stars = q => q >= .92 ? 5 : q >= .78 ? 4 : q >= .6 ? 3 : q >= .4 ? 2 : 1;
export const slots = S => S.upg.case2 ? 12 : 6;
export const shown = S => S.items.filter(i => i.where === "case");

export function canMake(S, d) {
  if (S.metal[d.metal] < TYPES[d.type].g) return `You need ${TYPES[d.type].g} g of ${d.metal}`;
  if (d.gem !== "none" && !S.gems[d.gem]) return `You have no ${d.gem}`;
  return "";
}
export function make(S, d, q) {
  S.metal[d.metal] = +(S.metal[d.metal] - TYPES[d.type].g).toFixed(1);
  if (d.gem !== "none") S.gems[d.gem]--;
  const it = { id: S.nextId++, type: d.type, metal: d.metal, gem: d.gem, q, where: "bag", mine: true };
  S.made[d.type] = (S.made[d.type] || 0) + 1;
  S.best[d.type] = Math.max(S.best[d.type] || 0, q);
  S.items.push(it);
  return it;
}
export function melt(S, id) {
  const it = S.items.find(i => i.id === id), g = it.fake === "plated" ? 0 : TYPES[it.type].g * .92;
  S.items = S.items.filter(i => i !== it);
  if (g) S.metal[it.metal] = +(S.metal[it.metal] + g).toFixed(1);
  const gem = it.gem !== "none" && it.fake !== "glass" ? it.gem : null;
  if (gem) S.gems[gem]++;
  return { g: +g.toFixed(1), metal: it.metal, gem };
}

// People. tells: what a sharp player can read in how they talk.
export const PEOPLE = {
  lupe:  { name: "Doña Lupe", rich: .9, likes: { metal: "silver", type: "earrings" }, style: "warm", look: { skin: "#b97a55", hair: "#d9d4d0", top: "#7a2f6b", low: "#3c2a44", bun: 1, skirt: 1, h: .92 } },
  marco: { name: "Marco", rich: 1.05, likes: { metal: "gold", type: "ring" }, style: "nervous", look: { skin: "#c98d64", hair: "#2a1a12", top: "#2f6fa8", low: "#27303d", h: 1.02 } },
  ines:  { name: "Professor Ines", rich: 1.1, likes: { gem: "sapphire", type: "pendant" }, style: "expert", look: { skin: "#8a5a3c", hair: "#1c1512", top: "#d8c9a8", low: "#5b4632", glasses: 1, h: .98 } },
  tito:  { name: "Tito", rich: .75, likes: { metal: "silver", type: "bracelet" }, style: "broke", look: { skin: "#a86c46", hair: "#120d0a", top: "#e4552d", low: "#2c3b57", cap: "#e4552d", h: .88 } },
  han:   { name: "Mrs. Han", rich: 1.25, likes: { gem: "emerald", type: "necklace" }, style: "calm", look: { skin: "#e6bd95", hair: "#17131a", top: "#1f5c55", low: "#1b2b2b", skirt: 1, h: .93 } },
  kilo:  { name: "DJ Kilo", rich: 1.2, likes: { metal: "gold", type: "necklace" }, style: "showoff", look: { skin: "#5c3a28", hair: "#0e0b0a", top: "#1b1b22", low: "#1b1b22", cap: "#f2f2f2", chain: 1, h: 1.06 } },
  amara: { name: "Amara", rich: .95, likes: { type: "earrings", gem: "topaz" }, style: "rushed", look: { skin: "#4a2e20", hair: "#0d0a09", top: "#56b3b0", low: "#56b3b0", bun: 1, h: 1 } },
  wes:   { name: "Old Wes", rich: .8, likes: { metal: "silver", type: "ring" }, style: "liar", look: { skin: "#d7a582", hair: "#b9b2a8", top: "#6d6a4a", low: "#4a3d2f", beard: 1, hat: "#4a3d2f", h: .99 } },
  bruna: { name: "Bruna", rich: 1.35, likes: { metal: "gold", gem: "diamond" }, style: "shark", look: { skin: "#efc7a6", hair: "#8c2f1c", top: "#111016", low: "#111016", long: 1, h: 1.04 } },
  felix: { name: "Felix", rich: .9, likes: { metal: "gold", type: "bracelet" }, style: "shady", look: { skin: "#caa07c", hair: "#3b2a1d", top: "#4a4f58", low: "#22252b", hood: 1, h: 1.01 } },
};
export const TELL = {
  warm: "They smile and take their time.", nervous: "They keep checking the clock.", expert: "They look at the piece like someone who knows.",
  broke: "They count their bills twice.", calm: "Their face shows nothing.", showoff: "They want people to notice it.",
  rushed: "They have one hand on the door.", liar: "They talk a bit too much.", shark: "They already smile like they won.", shady: "They look at the window, not at you.",
};
const ROOM = { warm: .2, nervous: .32, expert: .1, broke: .12, calm: .22, showoff: .34, rushed: .3, liar: .4, shark: .14, shady: .42 };
const PATIENCE = { warm: 5, nervous: 4, expert: 3, broke: 4, calm: 4, showoff: 4, rushed: 3, liar: 5, shark: 5, shady: 3 };
const mood = (S, p) => S.ppl[p]?.mood ?? 50;
export function feel(S, p, d) { const x = S.ppl[p] ??= { mood: 50, visits: 0 }; x.mood = clamp(x.mood + d, 0, 100); }

// Haggling. side "sell": you sell to them. "buy": you buy from them.
export function startHaggle(side, limit, now, style) {
  return { side, limit, now, first: now, left: PATIENCE[style] ?? 4, max: PATIENCE[style] ?? 4, style, over: null };
}
export function offer(h, o) {
  const s = h.side === "sell" ? 1 : -1, gap = (o - h.now) * s, past = (o - h.limit) * s, span = Math.abs(h.limit - h.now);
  if (gap <= 0) { h.over = "deal"; h.price = o; return "deal"; }
  if (past <= 0 && gap <= span * .45 + 1) { h.over = "deal"; h.price = o; return "deal"; }
  if (past <= 0) { h.left--; h.now = nice(h.now + s * span * .4); if (h.left <= 0) { h.over = "deal"; h.price = h.now; return "final"; } return "closer"; }
  const r = past / h.limit; h.left -= 1 + (r > .3 ? 1 : 0) + (r > .8 ? 1 : 0);
  if (h.left <= 0) { h.over = "gone"; return "gone"; }
  h.now = nice(h.now + s * span * .22);
  return r > .3 ? "insult" : "toofar";
}
export const buyerLimit = (S, p, it) => {
  const P = PEOPLE[p], l = P.likes; let m = .98 + (P.rich - 1) * .35 + (mood(S, p) - 50) / 400 + S.rep / 700 + (S.upg.lamps ? .08 : 0);
  if (l.type === it.type) m += .09; if (l.metal === it.metal) m += .05; if (l.gem === it.gem) m += .1;
  return worth(S, it) * m;
};
export const budget = (S, p) => (140 + S.day * 62 + S.rep * 13) * PEOPLE[p].rich;
export function choosePiece(S, p) {
  const l = PEOPLE[p].likes, b = budget(S, p); let best = null, top = -1;
  for (const it of shown(S)) {
    if (it.price > b * 1.25) continue;
    let a = Math.random() * .9 + it.q; if (l.type === it.type) a += .7; if (l.metal === it.metal) a += .5; if (l.gem === it.gem) a += .8;
    a -= clamp(it.price / buyerLimit(S, p, it) - 1, 0, 2) * 2.4;
    if (a > top) top = a, best = it;
  }
  return top > .35 ? best : null;
}
export function wish(S, p) {
  const l = PEOPLE[p].likes, b = budget(S, p);
  for (let i = 0; i < 40; i++) {
    const d = { type: Math.random() < .5 && l.type || pick(Object.keys(TYPES)), metal: Math.random() < .5 && l.metal || pick(["silver", "silver", "gold"]), gem: Math.random() < .45 && l.gem || pick(["none", "none", "garnet", "topaz", "emerald"]) };
    const v = worth(S, { ...d, q: .7 }); if (v < b * 1.15) return { ...d, pay: nice(v * 1.28), minQ: S.day < 4 ? .4 : .6 };
  }
  return { type: "ring", metal: "silver", gem: "none", pay: 85, minQ: .4 };
}
// Walk-ins who sell you old jewelry. Some lie, some are carrying stolen goods.
export function oldPiece(S, p, force) {
  const liar = PEOPLE[p].style === "liar", shady = PEOPLE[p].style === "shady";
  let kind = force?.kind ?? (Math.random() < (liar ? .6 : .24) ? pick(["plated", "glass"]) : "real");
  const b = 90 + S.day * 45; let it;
  for (let i = 0; i < 60; i++) {
    it = { type: pick(Object.keys(TYPES)), metal: pick(["gold", "gold", "silver"]), gem: pick(["none", "none", "garnet", "topaz", "emerald", "sapphire"]), q: rnd(.35, .7) };
    if (kind === "plated") it.metal = "gold";
    if (kind === "glass" && it.gem === "none") it.gem = pick(["garnet", "emerald", "sapphire"]);
    if (worth(S, it) < b * 2.2) break;
  }
  if (kind === "glass" && it.gem === "none") it.gem = "garnet";
  Object.assign(it, force?.it);
  if (!force && kind === "real" && S.bulletin.length && Math.random() < (shady ? .75 : .1)) {
    const x = S.bulletin.find(x => !x.used); if (x) { x.used = true; Object.assign(it, { type: x.type, metal: x.metal, gem: x.gem, engraving: x.mark, hot: true }); }
  }
  if (!it.engraving && Math.random() < .4) it.engraving = pick(["Always", "M + J", "For Ana", "12.05", "My heart", "Class of 88", "L.V."]);
  if (kind !== "real") it.fake = kind;
  const seem = worth(S, { ...it, fake: null }), real = worth(S, it);
  // A liar will still take a low price: they know what it really is.
  const floor = it.hot ? seem * .3 : it.fake ? Math.max(real * .9, seem * .22) : seem * rnd(.48, .64);
  return { it, ask: nice(seem * (it.hot ? .6 : rnd(.82, 1.02))), floor };
}
export const REPAIRS = [
  { id: "polish", name: "Clean and polish", pay: [45, 85], games: ["polish"], min: 25 },
  { id: "resize", name: "Resize", pay: [60, 110], games: ["melt", "hammer"], min: 35, only: "ring" },
  { id: "stone", name: "Fix a loose stone", pay: [70, 130], games: ["set", "polish"], min: 35 },
  { id: "chain", name: "Fix a broken chain", pay: [65, 115], games: ["melt", "polish"], min: 35, only: "necklace" },
];
export function repairJob(S, p) {
  const r = pick(REPAIRS), type = r.only || pick(Object.keys(TYPES));
  return { kind: "repair", who: p, rep: r.id, type, metal: pick(["gold", "silver"]), gem: r.id === "stone" ? pick(["garnet", "topaz", "sapphire"]) : "none", pay: nice(rnd(...r.pay) * (1 + S.day * .03)), due: S.day + irnd(1, 2) };
}
export function finishRepair(S, job, q) {
  const pay = nice(job.pay * (q > .85 ? 1.2 : q > .45 ? 1 : .6));
  S.jobs = S.jobs.filter(j => j !== job); S.cash += pay; S.today.repairs += pay; S.today.served++;
  S.rep = clamp(S.rep + (q > .85 ? 2 : q > .45 ? 1 : -1), 0, 100); feel(S, job.who, q > .45 ? 8 : -8);
  return pay;
}
export function finishOrder(S, job, it) {
  const ok = it.q >= job.minQ, pay = nice(job.pay * (it.q > .9 ? 1.12 : ok ? 1 : .7));
  S.items = S.items.filter(i => i !== it); S.jobs = S.jobs.filter(j => j !== job);
  S.cash += pay; S.today.sales += pay; S.today.served++;
  S.rep = clamp(S.rep + (ok ? 3 : -1), 0, 100); feel(S, job.who, ok ? 12 : -10);
  return pay;
}
export const fits = (j, it) => j.kind === "order" && !it.hot && !it.fake && j.type === it.type && j.metal === it.metal && j.gem === it.gem;
export function sell(S, it, price) {
  S.items = S.items.filter(i => i !== it); S.cash += price; S.today.sales += price; S.today.served++; S.rep = clamp(S.rep + 1, 0, 100);
}
export function buyPiece(S, it, price) {
  S.cash -= price; S.today.bought += price; S.today.served++;
  const n = { id: S.nextId++, where: "bag", ...it }; S.items.push(n); return n;
}

const NEWS = [
  ["Mine strike sends gold up", 7], ["Banks buy gold like crazy", 9], ["Investors run to gold after market scare", 11], ["Wedding season: rings everywhere", 4],
  ["Big new gold mine opens", -8], ["Strong dollar pushes gold down", -7], ["Gold bubble pops a little", -10], ["Quiet day for gold", 0], ["Rain all week, slow streets", -1], ["Experts say gold may rise", 2], ["Experts say gold may fall", -2],
];
const MARKS = ["To my Rose", "R.M. 1974", "Eternal", "S. & T.", "Vega", "No. 9", "Forever L", "Capt. Ruiz", "Nana", "J.K.", "Lucky 7", "Paris 61"];
export function planDay(S) {
  if (S.day > 1) {
    const [t, d] = S.tip || pick(NEWS); S.tip = pick(NEWS);
    S.gold = clamp(Math.round(S.gold + d + rnd(-2, 2) + (75 - S.gold) * .12), 48, 118);
    S.news = { t, d }; S.goldHist.push(S.gold); if (S.goldHist.length > 10) S.goldHist.shift();
    if (S.day % 2 === 0 || !S.bulletin.length) S.bulletin = [0, 1].map(() => ({ type: pick(["ring", "bracelet", "necklace", "pendant"]), metal: "gold", gem: pick(["none", "garnet", "sapphire", "emerald"]), mark: pick(MARKS) }));
  }
  const n = clamp(Math.round(4.2 + S.rep / 16 + (S.upg.sign ? 1.6 : 0) + rnd(-.6, .9)), 4, 11);
  const names = Object.keys(PEOPLE).sort(() => Math.random() - .5), q = [];
  for (let i = 0; i < n; i++) {
    const p = names[i % names.length], st = PEOPLE[p].style; let kind = pick(["buy", "buy", "buy", "sell", "repair", "repair"]);
    if (st === "liar" || st === "shady") kind = Math.random() < .75 ? "sell" : "buy"; if (kind === "sell" && st === "broke") kind = "buy";
    q.push({ id: S.nextId++, who: p, kind, t: Math.round(OPEN + 25 + (i + rnd(.1, .8)) * (560 / n)) });
  }
  S.queue = [...S.queue.filter(v => v.story), ...q].map(v => v.story ? { ...v, t: OPEN + 15 } : v);
  S.open = false; S.min = OPEN; S.today = blankDay();
  return S.queue;
}
// Dirty cash goes into the books as sales that never happened. Too much looks strange.
export const washRoom = S => Math.max(0, Math.round((120 + (S.today.sales + S.today.repairs) * .7 + S.rep * 5) / 10) * 10 - S.today.washed);
export function wash(S, n) {
  n = Math.min(n, S.dirty); const room = washRoom(S), over = Math.max(0, n - room);
  S.dirty -= n; S.cash += n; S.today.washed += n;
  const h = over ? Math.ceil(over / Math.max(200, room + S.today.washed) * 22) : 0; S.heat = clamp(S.heat + h, 0, 100); return h;
}
export function endDay(S) {
  const wage = S.crew && S.crew.job !== "off" ? WAGE : 0;
  S.today.rent = RENT; S.today.wages = wage; S.cash -= RENT + wage;
  const late = S.jobs.filter(j => j.due <= S.day && j.kind !== "night"); for (const j of late) { feel(S, j.who, -20); S.rep = clamp(S.rep - 3, 0, 100); }
  S.jobs = S.jobs.filter(j => !late.includes(j));
  S.heat = clamp(S.heat - 4, 0, 100);
  const t = S.today, d = { day: S.day, ...t, late: late.length, cash: S.cash };
  d.net = t.sales + t.repairs + t.washed + t.other - t.bought - t.materials - t.tools - t.rent - t.wages; S.ledger.push(d);
  S.day++; return d;
}
