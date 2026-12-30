// A bot plays 12 days at three skill levels, to see if the money pacing is right.
import * as R from "../js/rules.js";
function run(q, days = 12, shady = true) {
  const S = R.newGame(), cash = [];
  for (; S.day <= days;) {
    if (S.day > 1 || true) R.planDay(S);
    let time = 600;
    for (const v of S.queue) {
      if (v.kind === "repair") { const j = R.repairJob(S, v.who); S.jobs.push(j); if (time > 60) { time -= 40; R.finishRepair(S, j, q + R.rnd(-.15, .1)); } }
      if (v.kind === "buy") { const it = R.choosePiece(S, v.who); if (it) { const l = R.buyerLimit(S, v.who, it); if (it.price <= l) R.sell(S, it, it.price); else { const p = Math.round(l * .93); R.sell(S, it, p); } } }
      if (v.kind === "sell") { const o = R.oldPiece(S, v.who); const pay = Math.round(o.floor * 1.15); if (!o.it.hot && (!o.it.fake || Math.random() > q) && S.cash > pay + 60) { const it = R.buyPiece(S, o.it, pay); if (it.fake) R.melt(S, it.id); else { it.where = "case"; it.price = R.nice(R.worth(S, it) * 1.05); } } }
      time -= 25;
      // craft with leftover time
      while (time > 80 && R.shown(S).length < R.slots(S)) {
        const all = []; for (const type in R.TYPES) for (const metal of ["silver", "gold"]) for (const gem in R.GEMS) all.push({ type, metal, gem });
        const c = all.map(d => ({ d, c: R.matCost(S, d), v: R.worth(S, { ...d, q }) })).filter(x => x.c < S.cash * .45 && x.v < R.budget(S, "marco")).sort((a, b) => (b.v - b.c) - (a.v - a.c)).slice(0, 4);
        if (!c.length) break; const { d, c: k } = R.pick(c); S.cash -= k; S.metal[d.metal] += R.TYPES[d.type].g; if (d.gem !== "none") S.gems[d.gem]++;
        const it = R.make(S, d, R.clamp(q + R.rnd(-.12, .1), 0, 1)); it.where = "case"; it.price = R.nice(R.worth(S, it) * 1.06); time -= 50; if (Math.random() < .35) break;
      }
    }
    for (const [u, day] of [["sign", 3], ["case2", 5], ["lamps", 7]]) if (S.day >= day && !S.upg[u] && S.cash > R.UPG[u].cost * 2.5) { S.cash -= R.UPG[u].cost; S.upg[u] = 1; }
    if (shady) { if (S.day === 4) S.dirty += 900; if (S.day === 9) S.dirty += 2200; }
    if (S.dirty) R.wash(S, Math.min(S.dirty, R.washRoom(S)));
    if (S.day === 5) S.cash -= 1200; if (S.day === 10) S.cash -= 4000;
    R.endDay(S); cash.push(S.cash); S.jobs = [];
  }
  return cash;
}
for (const [n, q, sh] of [["weak", .45, true], ["ok", .7, true], ["ok, honest", .7, false], ["great", .92, true]]) {
  const N = 300, all = Array.from({ length: N }, () => run(q, 12, sh)), med = d => all.map(a => a[d]).sort((a, b) => a - b)[N / 2];
  console.log(n.padEnd(11), all[0].map((_, d) => med(d)).join("  "), "| broke d5", all.filter(a => a[4] < 0).length / 3 + "%", "d10", all.filter(a => a[9] < 0).length / 3 + "%");
}
