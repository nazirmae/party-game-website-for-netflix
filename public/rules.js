// Pure game rules: no screen, no network.
export const RAIDS = 2, GUARDS = 2, GUARD_PAY = 10, GUARD_FINE = 40, RAID_SHARE = 0.3, RAID_MIN = 20;

export function shuffle(a, rnd = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Compare words the way people do: no accents, no articles, no punctuation.
export const fold = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^\s*(el|la|los|las|un|una|the|a|an)\s+/, "").replace(/[^a-z0-9]/g, "");
export const inLang = (pair, lang) => pair.split("|")[lang === "en" ? 1 : 0]; // words are written "español|english"
export function makeChests(players, twist, rnd = Math.random) {
  const n = Math.min(6, Math.max(3, players)), mul = twist === "double" ? 2 : 1;
  const low = shuffle([10, 20, 30, 40, 50, 60, 70], rnd).slice(0, n - 1);
  const values = shuffle([...low, shuffle([80, 90, 100], rnd)[0]], rnd);
  const chests = values.map((v) => ({ v: v * mul, fog: false, curse: false }));
  const order = shuffle(chests.keys(), rnd);
  if (twist === "fog") order.slice(0, Math.ceil(n / 2)).forEach((i) => (chests[i].fog = true));
  if (twist === "curse") chests[order[0]].curse = true;
  return chests;
}
// picks: { [playerId]: {kind:"chest"|"raid"|"guard", to} }
export function validPick(p, pick, players, chests) {
  if (!pick) return false;
  if (pick.kind === "chest") return /^\d$/.test(pick.to) && Number(pick.to) < chests.length;
  if (pick.kind === "raid") return p.raids > 0 && pick.to !== p.id && players.some((q) => q.id === pick.to);
  return pick.kind === "guard" && p.guards > 0;
}
export function resolve(players, chests, picks, twist) {
  const gold = Object.fromEntries(players.map((p) => [p.id, p.gold]));
  const used = players.filter((p) => validPick(p, picks[p.id], players, chests));
  const events = [];
  const change = (id, d) => { const was = gold[id]; gold[id] = Math.max(0, was + d); return gold[id] - was; };

  chests.map((c, i) => ({ ...c, i })).sort((a, b) => a.v - b.v).forEach((c) => {
    const who = used.filter((p) => picks[p.id].kind === "chest" && Number(picks[p.id].to) === c.i).map((p) => p.id);
    if (!who.length) return;
    if (c.curse) return events.push({ t: "curse", chest: c.i, who, deltas: who.map((id) => [id, change(id, -c.v)]) });
    if (who.length === 1) return events.push({ t: "take", chest: c.i, who, deltas: [[who[0], change(who[0], c.v)]] });
    if (twist === "truce") {
      const share = Math.floor(c.v / who.length);
      return events.push({ t: "split", chest: c.i, who, deltas: who.map((id) => [id, change(id, share)]) });
    }
    events.push({ t: "clash", chest: c.i, who, deltas: [] });
  });

  // Raids all look at the gold as it stood once the chests were opened.
  const before = { ...gold };
  for (const t of players) {
    const who = used.filter((p) => picks[p.id].kind === "raid" && picks[p.id].to === t.id).map((p) => p.id);
    const guarding = used.includes(t) && picks[t.id].kind === "guard";
    if (guarding && !who.length) events.push({ t: "guard", target: t.id, who: [], deltas: [[t.id, change(t.id, GUARD_PAY)]] });
    if (!who.length) continue;
    if (guarding) {
      const deltas = who.map((id) => [id, change(id, -GUARD_FINE)]);
      deltas.push([t.id, change(t.id, -deltas.reduce((s, d) => s + d[1], 0))]);
      events.push({ t: "blocked", target: t.id, who, deltas });
    } else if (who.length > 1) events.push({ t: "tangle", target: t.id, who, deltas: [] });
    else {
      const want = Math.min(before[t.id], Math.max(RAID_MIN, Math.round((before[t.id] * RAID_SHARE) / 5) * 5));
      const lost = change(t.id, -want);
      events.push({ t: "raid", target: t.id, who, deltas: [[t.id, lost], [who[0], change(who[0], -lost)]] });
    }
  }
  return { events, gold, asleep: players.filter((p) => !used.includes(p)).map((p) => p.id) };
}
export function botPick(p, players, chests, twist, round, rnd = Math.random) {
  const rich = players.filter((q) => q.id !== p.id).sort((a, b) => b.gold - a.gold)[0];
  const lead = rich && p.gold > rich.gold;
  if (round > 2 && p.guards && lead && rnd() < 0.3) return { kind: "guard", to: "" };
  if (round > 2 && p.raids && rich?.gold >= 70 && rnd() < 0.3) return { kind: "raid", to: rich.id };
  const w = chests.map((c) => Math.sqrt(c.fog ? 45 : c.v));
  let r = rnd() * w.reduce((a, b) => a + b);
  const i = w.findIndex((x) => (r -= x) <= 0);
  return { kind: "chest", to: String(Math.max(0, i)) };
}
