// The story of chapter 1: visits, calls and choices.
import * as R from "./rules.js";
import { say, choose, toast, panel, el, money, ui } from "./ui.js";
import { sfx } from "./sound.js";
export const CLUES = {
  star: ["The tiny star", "A ring from the Godmother had a tiny star and a number inside: A0417. Shops don't stamp that. Big companies do."],
  dad: ["What Dad said", "“They said I sold the Alba necklace. It was never sold. It was never even missing.”"],
  pin: ["Mr. Valcourt's pin", "The man from Aurum wears a gold pin. It is the same tiny star."],
  insurance: ["Who gets paid", "Don Emilio says every jewelry robbery in the city was insured, and every time Aurum got the money."],
  serial: ["The next number", "The second stolen piece says A0418. The first one was A0417. They come from the same drawer."],
  wall: ["Dad's wall", "In the back room Dad had a wall: Aurum, Alba, insurance, Teo, and one question. WHO PAYS?"],
  alba: ["The Alba necklace", "The necklace Dad is in prison for selling was in your hands. Somebody kept it all this time."],
};
export function clue(S, id) { if (S.clues.includes(id)) return; S.clues.push(id); sfx("clue"); toast(`New clue in your notebook: ${CLUES[id][0]}`, "good"); }
const paper = (title, lines, closeText = "Put it away") => panel(title, () => lines.map(l => el("p", { css: "font-size:17px" }, l)), { cls: "paper slim", closeText });
export const DADLETTER = ["Kid,", "If you are reading this, the shop is yours. I am sorry about the debt. I am more sorry that you have to hear what they say about me.", "I did not sell that necklace. I know every father in here says the same.", "Doña Lupe comes on Mondays. Be nice to her, she tells everybody everything. Buy metal from Chucho across the street. Check every piece with the loupe, even from friends.", "And don't try to open the back room yet.", "Dad"];
export const intro = () => paper("A letter from Dad", DADLETTER, "Start the day");

const V = {
  async salcedo1({ S }, n) {
    await say(n, "So you are Ramón's kid. Same face. Better hands, I hope."); await say(n, "Your father owed me fifty thousand dollars. He is busy for the next nine years, so now you owe me.");
    const c = await choose(n, "I am not a monster. We do it in parts.", [["a", "How much, and when?"], ["b", "That is his debt, not mine."], ["c", "And if I can't pay?"]]);
    await say(n, c === "a" ? "Straight to business. I like that." : c === "b" ? "The shop signed the paper. And you are standing in the shop." : "Then I pick something nice from your case, and the number gets bigger."); await say(n, `${money(1200)} on day 5. I come in the afternoon. Nice counter, by the way. Solid wood.`); S.flags.salcedo = true;
  },
  async vera1({ S }, n) {
    await say(n, "Good morning. Detective Vera. I put your father in prison, so I will understand if you don't offer me coffee.");
    const c = await choose(n, "I bring this list to every jeweler. Stolen pieces, what they look like, what is written inside.", [["a", "I will check every piece."], ["b", "Did he really do it?"], ["c", "You have a lot of nerve coming here."]]);
    if (c === "b") await say(n, "The necklace was gone, his fingerprints were on the box, and he would not talk. That is what I had. It is not the same as being sure."); if (c === "c") await say(n, "Yes. It is most of the job."); if (c === "a") { await say(n, "Your father used to say that too."); S.heat = Math.max(0, S.heat - 3); }
    await say(n, "If somebody brings you one of these, call me. I pay a little, and I remember who helps. If I find one in your shop, I remember that too."); S.flags.vera = true; toast("When you inspect a piece, the police list is now next to it.");
  },
  async salcedoPay(G, n) {
    const { S } = G, need = S.flags.nextDue || 1200; await say(n, need === 1200 ? "Day 5. I love a punctual visit." : "Me again. You look tired. Good, it means business."); const all = S.cash + S.dirty / 1.2;
    const c = await choose(n, `${money(need)}, please.`, [["cash", `Pay ${money(need)} from the register`, "go", S.cash < need], ["mix", `Pay with dirty cash too (he takes 20% extra on it)`, "", S.cash >= need || all < need], ["no", "I don't have it."]]);
    if (c === "no") { const it = R.shown(S).sort((a, b) => R.worth(S, b) - R.worth(S, a))[0]; S.debt += 800; S.rep = Math.max(0, S.rep - 5); if (it) { S.items = S.items.filter(i => i !== it); G.W.setCases(S); await say(n, `Then I take the ${R.label(it)}. And the debt grows by ${money(800)}. Nothing personal.`); } else await say(n, `Then the debt grows by ${money(800)}. And I tell people you don't pay.`); toast(`Debt is now ${money(S.debt)}`, "bad"); }
    else { if (c === "cash") S.cash -= need; else { const rest = need - Math.max(0, S.cash); S.cash = Math.min(0, S.cash); S.dirty = Math.max(0, S.dirty - Math.ceil(rest * 1.2)); } S.debt -= need; S.today.debt += need; sfx("cash"); await say(n, `${money(S.debt)} to go. You are doing better than your father did.`); }
    S.flags.nextDue = 4000; S.flags.dueDay = S.day + 5; if (S.debt > 0) await say(n, `${money(4000)} on day ${S.day + 5}. Sleep well.`);
  },
  async valcourt({ S }, n) {
    await say(n, "What a charming little place. You can almost smell the 1980s."); await say(n, "Édouard Valcourt, from Aurum. You have seen our store across the street. Everyone has.");
    const o = [["a", "What do you want?"], ["b", "The shop is not for sale."]]; if (S.clues.includes("star")) o.push(["c", "Nice pin. Is that a star?", "go"]); const c = await choose(n, `We buy small jewelers. ${money(15000)} today, and Mr. Salcedo stops visiting. You would be free.`, o);
    if (c === "c") { await say(n, "This? Our workshop mark. We put it inside every piece that leaves our vault. You need a very good lens to see it."); clue(S, "pin"); await say(n, "You have sharp eyes. Your father had sharp eyes."); S.flags.eyes = true; } if (c === "a") await say(n, "To help. Family shops are so sad when they die slowly."); if (c === "b") await say(n, "Everything here has a price tag on it. I assumed you did too.");
    await say(n, "Three shops closed this year on this street. Think about it. The next offer will be smaller.");
  },
  async emilio({ S }, n) {
    await say(n, "I wanted to say goodbye. Sixty-five years, and tomorrow I close. My father opened that door."); const c = await choose(n, "", [["a", "What happened?"], ["b", "Was it Aurum?"], ["c", "I am sorry, Don Emilio."]]);
    if (c === "c") await say(n, "Your dad said the same to old Mr. Peña. Now look at us."); await say(n, "I was robbed twice. After that no one would insure me. But listen to this: when the big pieces are stolen, they are always Aurum's pieces. And Aurum always gets paid."); clue(S, "insurance");
    await say(n, "A woman used to call me at night with work. I said no. Two weeks later, the first robbery. Take this, my polishing wheel. It is older than you."); if (!S.upg.wheel) { S.upg.wheel = 1; toast("You got a polishing wheel. Polishing is faster now.", "good"); } else { S.cash += 150; toast("You already have one, so he gives you $150 for your old one.", "good"); } S.flags.emilio = true;
  },
  async nico({ S }, n) {
    await say(n, "Hi. I'm Nico. Don Emilio's grandson. He says you are still open, so you must be either smart or crazy."); const c = await choose(n, `I can run the counter or do repairs. ${money(R.WAGE)} a day. I don't ask questions about the back room.`, [["yes", "You're hired.", "go"], ["who", "Who told you about the back room?"], ["no", "I can't pay anyone right now."]]);
    let y = c === "yes"; if (c === "who") { await say(n, "There's a steel door with a keypad behind you. I have eyes."); y = await choose(n, "So? Do I start?", [["yes", "You're hired.", "go"], ["no", "Not now."]]) === "yes"; }
    if (y) { S.crew = { name: "Nico", job: "counter" }; await say(n, "Great. Tell me what to do in the books on your desk: counter, repairs, or a day off."); } else { S.flags.nicoLater = true; await say(n, "Okay. My number is on the desk if you change your mind."); }
  },
  async vera2({ S }, n) {
    await say(n, "Three rings disappeared last week. Somebody melted them. Do you know what melted gold smells like? Nothing. That is the problem."); const c = await choose(n, "I will be back tomorrow morning with a paper that lets me open your safe.", [["a", "Come whenever you want."], ["b", "Why do you tell me first?"], ["c", "Are you accusing me?"]]);
    await say(n, c === "b" ? "Because I looked at your father's case again last night. And I did not sleep." : c === "a" ? "Good. Then you have nothing to do tonight." : "Not yet."); S.flags.warned = true; toast("Vera searches the shop tomorrow. Be sure there is nothing stolen in your bag or your safe.", "bad");
  },
  async vera3(G, n) {
    const { S } = G; await say(n, "Good morning. Here is my paper. Bag on the counter, safe open, please."); const f = S.items.filter(i => i.hot && i.where !== "back");
    if (f.length) { S.items = S.items.filter(i => !f.includes(i)); const fine = Math.min(900, Math.max(250, Math.round(S.cash * .25))); S.cash -= fine; S.heat = R.clamp(S.heat + 25, 0, 100); S.rep = Math.max(0, S.rep - 8); sfx("alert"); await say(n, `${f.length === 1 ? "One stolen piece" : f.length + " stolen pieces"}. I hoped I was wrong.`); await say(n, `You say you bought it without knowing. The fine is ${money(fine)}. Next time, a judge decides.`); toast(`Fine: ${money(fine)}. The police watch you more now.`, "bad"); }
    else if (S.heat > 45) { S.cash -= 300; S.heat -= 10; await say(n, `Nothing stolen. But your books say you sold more than anyone saw you sell. ${money(300)} for bad paperwork.`); toast("Too many fake sales look strange. Fine: $300", "bad"); }
    else { S.heat = Math.max(0, S.heat - 15); S.rep = R.clamp(S.rep + 4, 0, 100); await say(n, "Clean. Honestly, I am glad."); if (S.clues.length >= 3) { await say(n, "One thing, off the record. The Alba necklace. Aurum got two million from the insurance, nine days after the arrest. Nine days. I waited longer for my new chair."); clue(S, "insurance"); } }
    S.flags.searched = true;
  },
  async teoDrop({ S }, n) {
    await say(n, "You don't know me. I'm Teo. I carry things for a woman who calls people at night."); await say(n, "You did right staying away from her. I can't get away anymore. Take this. Your father would know what it is."); await choose(n, "Look at it with a lens. Then decide who you want to be.", [["a", "Wait. Who is she?"], ["b", "Why me?"]]); await say(n, "Look at the third stone."); giveAlba(S);
  },
};
export const visit = (id, G, name) => V[id](G, name);
export function giveAlba(S) { S.items.push({ id: S.nextId++, type: "necklace", metal: "gold", gem: "emerald", q: .95, hot: true, job: "alba", where: "bag", engraving: "Alba 1911", star: "A0001", oddStone: 2 }); S.flags.alba = "have"; }

// Called when a day begins: puts story visitors in the queue and plans the phone.
export function planStory(S) {
  const f = S.flags, q = (id, who, t) => { if (!S.queue.some(v => v.id === id)) S.queue.push({ id, who, kind: "story", story: id, t }); }, d = S.day; S.phone = null;
  if (d === 1) { const n = S.nextId; S.nextId += 5; S.queue = [{ id: n, who: "lupe", kind: "repair", t: 484, first: 1 }, { id: n + 1, who: "tito", kind: "buy", t: 585 }, { id: n + 2, who: "wes", kind: "sell", t: 700, set: { kind: "real", it: { type: "ring", metal: "silver", gem: "garnet", q: .5, engraving: "12.05" } } }, { id: n + 3, who: "marco", kind: "buy", t: 800 }, { id: n + 4, who: "amara", kind: "repair", t: 890 }]; q("salcedo1", "salcedo", 985); }
  if (d >= 2 && !f.vera) q("vera1", "vera", 545); if (d === 2) S.queue.push({ id: S.nextId++, who: "wes", kind: "sell", t: 690, set: { kind: "plated", it: { type: "bracelet", metal: "gold", gem: "none", q: .6 } } });
  if (d >= (f.dueDay || 5) && S.debt > 0) q("salcedoPay", "salcedo", 1000); if (d === 6) q("valcourt", "valcourt", 640); if (d === 7) q("emilio", "emilio", 600); if (d === 8) q("nico", "nico", 520); if (d === 9) q("vera2", "vera", 700); if (d === 10) q("vera3", "vera", 540);
  if (d === 5) S.queue.push({ id: S.nextId++, who: "marco", kind: "propose", t: 610 });
  if (d >= 3 && !f.j1 && (f.no1 || 0) < 2 && d < 10) S.phone = { id: "god1", t: 1140 }; if (d >= 4 && !f.dadCall) S.phone = { id: "dad1", t: 760, next: S.phone }; if (d >= 7 && f.j1 === "done" && !f.j2 && d < 11) S.phone = { id: "god2", t: 1140 };
  if (d >= 11 && !f.alba) { if (f.j1 === "done" || f.j2) S.phone = { id: "god3", t: 1130 }; else q("teoDrop", "teo", 1040); } S.queue.sort((a, b) => a.t - b.t);
}
const C = {
  async god1({ S }) {
    const n = S.flags.no1 ? "The woman on the phone" : "Unknown caller"; if (S.flags.no1) await say(n, "It is me again. Mr. Salcedo tells me he is thinking of coming earlier. He listens to me, you know."); else { await say(n, "Good evening. You have your father's hands. I saw the ring in your window."); await say(n, "Some people call me the Godmother. Your father did small jobs for me. Quiet jobs."); }
    const c = await choose(n, `Three gold rings. You melt them, you leave the gold in locker 7 at the bus stop. ${money(900)}, no questions.`, [["yes", "Where do I pick them up?", "go"], ["ask", "Why do you want them melted?"], ["no", "I don't do that. Good night."]]); let y = c === "yes"; if (c === "ask") { await say(n, "That was a question."); y = await choose(n, "So?", [["yes", "Fine. Where are they?", "go"], ["no", "No."]]) === "yes"; }
    if (y) { S.flags.j1 = "go"; await say(n, "In the alley next to your shop, after 7:30 tonight. Teo waits there. At night there is a policeman on the street. Do not let him look at you for long."); } else { S.flags.no1 = (S.flags.no1 || 0) + 1; await say(n, S.flags.no1 > 1 ? "Honest, then. How expensive for you." : "Think about it. I will call again."); }
  },
  async dad1({ S }) {
    await say("Dad", "Kid? I only have three minutes. Is the shop open? Is Lupe still talking?"); const c = await choose("Dad", "How are you?", [["a", "I'm okay. Did you sell that necklace?"], ["b", "Who is Mr. Salcedo?"], ["c", "I miss you."]]);
    if (c === "b") await say("Dad", "A man who buys other people's problems. Pay him, and never sit down with him."); if (c === "c") await say("Dad", "Me too. Every day. Listen, listen, I have to say this fast."); await say("Dad", "They said I sold the Alba necklace. It was never sold. It was never even missing. Do you understand me?"); clue(S, "dad"); await say("Dad", "If a woman calls you at night, do not..."); await say("Dad", "They are taking the phone. The back room! Your mother's ring opens it. Your mother's ri..."); S.flags.dadCall = true; toast("The ring in the frame by your desk. Maybe look at it with the loupe.");
  },
  async god2({ S }) {
    const n = "The Godmother"; await say(n, "Clean work with the rings. Now something nicer."); const c = await choose(n, `A bracelet. Melt it and make me two plain gold rings, three stars or better. Locker 7, before the end of day 10. ${money(2200)}.`, [["yes", "I'll do it.", "go"], ["more", "Make it $2,600."], ["no", "I'm done with this."]]);
    if (c === "no") { S.flags.j2 = "no"; await say(n, "Nobody is done, dear. But fine. Rest."); return; } S.flags.pay2 = 2200; if (c === "more") { if (S.trust >= 0) { S.flags.pay2 = 2600; await say(n, "Ha. Your father never asked for more. Fine."); } else await say(n, `You kept some of my gold last time. ${money(2200)}, and I forget it.`); } S.flags.j2 = "go"; await say(n, "Teo is in the alley, same as before.");
  },
  async god3({ S }) { const n = "The Godmother"; await say(n, "One last piece. The most important one."); await say(n, "A necklace. You take the stones out, you melt the gold, and nobody ever sees it again. Five thousand dollars."); await choose(n, "Do not look at it too much. Just do it tonight.", [["a", "What is it?"], ["b", "Okay."]]); await say(n, "It is the end of a long story. Teo is waiting."); S.flags.alba = "go"; },
};
export async function call(id, G) { ui.talker = null; await C[id](G); }

export async function teo(G) {
  const { S } = G, f = S.flags, n = "Teo";
  if (f.j1 === "go") { await say(n, "You're the kid. You look just like him."); await say(n, "Three rings. If the cop sees you with them, I don't know you."); for (const e of ["To my Rose", "Vega", "S. & T."]) S.items.push({ id: S.nextId++, type: "ring", metal: "gold", gem: "none", q: .7, hot: true, job: "j1", where: "bag", engraving: e, star: e === "Vega" ? "A0417" : undefined }); f.j1 = "have"; f.j1day = S.day; return; }
  if (f.j2 === "go") { await say(n, "One bracelet. She really likes you. That is not always good."); S.items.push({ id: S.nextId++, type: "bracelet", metal: "gold", gem: "sapphire", q: .8, hot: true, job: "j2", where: "bag", engraving: "No. 9", star: "A0418" }); f.j2 = "have"; f.j2day = S.day; return; }
  if (f.alba === "go") { await say(n, "This is it. I didn't sleep last night because of this box."); await choose(n, "I was there when your father was arrested, you know. I carried that box too.", [["a", "What do you mean, too?"], ["b", "You knew him?"]]); await say(n, "Look at the third stone. With your best lens. Then do what you want. I never said anything."); giveAlba(S); return; }
  await say(n, "Nothing for you tonight. Go home.");
}
export async function locker(G) {
  const { S } = G, f = S.flags;
  if (f.j1 === "melted") { const c = await choose("", `Locker 7 is open. You have ${f.bar} g of melted gold.`, [["all", "Leave all of it", "go"], ["keep", "Keep 3 g for yourself"], ["no", "Not now"]]); if (c === "no") return; const late = S.day > f.j1day + 1, pay = late ? 700 : 900; S.dirty += pay; S.today.dirtyIn += pay; if (c === "keep") { S.metal.gold += 3; S.trust--; } else S.trust++; f.j1 = "done"; S.heat += 4; sfx("cash"); toast(`${money(pay)} in dirty cash was inside.${late ? " Less, because you were late." : ""}`, "good"); toast("Clean it in the books on your desk."); return; }
  if (f.j2 === "have" || f.j2 === "melted") { const r = S.items.filter(i => i.mine && i.type === "ring" && i.metal === "gold" && i.gem === "none").sort((a, b) => b.q - a.q).slice(0, 2); if (r.length < 2) return void await say("", `Two plain gold rings, three stars or better. You have ${r.length}.`); if (S.items.some(i => i.job === "j2")) return void await say("", "The bracelet is still in one piece. Melt it first."); if (await choose("", `Leave these two rings? ${r.map(i => R.stars(i.q) + " stars").join(" and ")}.`, [["y", "Leave them", "go"], ["n", "Not now"]]) === "n") return; const bad = r.some(i => i.q < .6), pay = Math.round(f.pay2 * (bad ? .7 : 1) * (S.day > 10 ? .8 : 1)); S.items = S.items.filter(i => !r.includes(i)); G.W.setCases(S); S.dirty += pay; S.today.dirtyIn += pay; S.trust += bad ? -1 : 1; S.heat += 5; f.j2 = "done"; sfx("cash"); toast(`${money(pay)} in dirty cash.${bad ? " She did not like the quality." : ""}`, "good"); return; }
  await say("", f.j1 ? "Locker 7. Empty." : "Old bus stop lockers. Number 7 is a different color.");
}
// The big moment at the workbench.
export async function albaScene(G) {
  const { S } = G, f = S.flags; clue(S, "alba"); ui.talker = null;
  await say("You", "“Alba 1911.” This is the necklace. The one Dad is in prison for."); await say("You", "And the third emerald is glass. There are bubbles in it. Dad always said he fixed that necklace once, and that he changed one stone."); await say("You", "So it is the real one. It never left. Someone put it in a box and sent him to prison for it.");
  const n = S.clues.length, o = [["aurum", "Aurum did it. The Godmother works for them.", n >= 4 ? "go" : "", n < 3], ["salcedo", "Mr. Salcedo did it, to own the shop."], ["vera", "Detective Vera did it, to close her case."], ["dunno", "I don't know yet."]]; f.guess = await choose("You", n < 3 ? "Who did this? (You don't have enough clues to be sure about everyone.)" : "Who did this?", o);
  if (f.guess === "aurum") await say("You", S.clues.includes("pin") ? "The star is their own vault mark. They steal from themselves, take the insurance, and send the pieces to people like me to disappear." : "Every robbery, they get paid. And the stolen pieces come here to disappear."); else if (f.guess !== "dunno") await say("You", "Maybe. But something about that star doesn't fit.");
  const c = await choose("You", "What do I do with it?", [["keep", "Hide it. This is proof.", "go"], ["photo", f.back ? "Take photos with Dad's camera, then melt it for her" : "Take photos first (you need Dad's camera, in the back room)", "", !f.back], ["melt", `Melt it. ${money(5000)} is ${money(5000)}.`]]); f.albaEnd = c; const it = S.items.find(i => i.job === "alba");
  if (c === "keep") { it.where = "back"; await say("You", f.back ? "Behind Dad's wall. Nobody finds it there." : "Under the floor by the furnace. Nobody finds it there."); } else { S.items = S.items.filter(i => i !== it); S.metal.gold += 12; S.gems.emerald += 4; S.dirty += 5000; S.today.dirtyIn += 5000; sfx("cash"); await say("You", c === "photo" ? "Six photos, front, back, the date, the star, the glass stone. Then the fire." : "It took four minutes. A hundred years, gone in four minutes."); toast(`Teo was outside. ${money(5000)} in dirty cash.`, "good"); }
  f.alba = "done"; f.albaDay = S.day; G.save();
}
export async function ending(G) {
  const { S } = G, f = S.flags; f.ended = true;
  const txt = { keep: ["The phone rings at six in the morning.", "“My necklace, dear. Teo says you took it, and I have no gold.” She is quiet for a moment. “You looked at it. You are your father's child after all.”", "You hang up. For the first time, she needs something from you."], photo: ["You put the photos in Dad's old camera case and lock the steel door.", "The Godmother is happy. She sends flowers, with a small gold card. On the card there is a tiny star.", "She thinks it is over. You have six photos that say it is not."], melt: ["The Godmother is happy. She sends flowers, with a small gold card. On the card there is a tiny star.", "You have more money than ever. You also know what you melted.", "In the visiting room, Dad asks if you ever opened the back room. You look at the table."] }[f.albaEnd];
  const t = S.ledger.reduce((a, d) => ({ s: a.s + d.sales + d.repairs, w: a.w + d.washed, c: a.c + d.served }), { s: 0, w: 0, c: 0 });
  await panel("End of chapter 1", () => [...txt.map(x => el("p", { css: "font-size:18px" }, x)), el("div", { cls: "box" }, ...[["Honest money", money(t.s)], ["Money you cleaned", money(t.w)], ["People served", t.c], ["Debt left", money(S.debt)], ["Clues found", `${S.clues.length} of ${Object.keys(CLUES).length}`], ["Your theory", { aurum: "Aurum", salcedo: "Mr. Salcedo", vera: "Detective Vera", dunno: "Not sure yet" }[f.guess]]].map(([a, b]) => el("div", { cls: "line" }, a, el("span", { cls: "num" }, b)))), el("p", {}, "The shop stays open. You can keep playing, pay the debt and grow the business. Your choices are saved for chapter 2.")], { cls: "paper slim", closeText: "Keep playing" }); G.save();
}
