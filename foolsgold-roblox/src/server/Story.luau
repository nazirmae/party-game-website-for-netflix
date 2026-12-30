-- The story of chapter 1: visits, calls and choices. g is the player's shop (see Game).
local shared = game and game:GetService("ReplicatedStorage"):FindFirstChild("Shared")
local R = require(shared and shared.Rules or "../shared/Rules")
local money, clamp = R.money, math.clamp
local St = {}
St.ORDER = { "star", "dad", "pin", "insurance", "serial", "wall", "alba" }
St.CLUES = {
	star = { "The tiny star", "A ring from the Godmother had a tiny star and a number inside: A0417. Shops don't stamp that. Big companies do." },
	dad = { "What Dad said", "“They said I sold the Alba necklace. It was never sold. It was never even missing.”" },
	pin = { "Mr. Valcourt's pin", "The man from Aurum wears a gold pin. It is the same tiny star." },
	insurance = { "Who gets paid", "Don Emilio says every jewelry robbery in the city was insured, and every time Aurum got the money." },
	serial = { "The next number", "The second stolen piece says A0418. The first one was A0417. They come from the same drawer." },
	wall = { "Dad's wall", "In the back room Dad had a wall: Aurum, Alba, insurance, Teo, and one question. WHO PAYS?" },
	alba = { "The Alba necklace", "The necklace Dad is in prison for selling was in your hands. Somebody kept it all this time." },
}
function St.clue(g, id) if R.has(g.S.clues, id) then return end table.insert(g.S.clues, id) g:sfx("clue") g:toast(`New clue in your notebook: {St.CLUES[id][1]}`, "good") end

local V = {}
function V.salcedo1(g, n)
	g:say(n, "So you are Ramón's kid. Same face. Better hands, I hope.") g:say(n, "Your father owed me fifty thousand dollars. He is gone for the next nine years, so now you owe me.")
	local c = g:choose(n, "I am not a monster. We do it in parts.", { { "a", "How much, and when?" }, { "b", "That is his debt, not mine." }, { "c", "And if I can't pay?" } })
	g:say(n, if c == "a" then "Straight to business. I like that." elseif c == "b" then "The shop signed the paper. And you are standing in the shop." else "Then I pick something nice from your case, and the number gets bigger.")
	g:say(n, `{money(1200)} on day 5. I come in the afternoon. Nice counter, by the way. Solid wood.`) g.S.flags.salcedo = true
end
function V.vera1(g, n)
	local S = g.S g:say(n, "Good morning. Detective Vera. I put your father in prison, so I will understand if you don't offer me coffee.")
	local c = g:choose(n, "I bring this list to every jeweler. Stolen pieces, what they look like, what is written inside.", { { "a", "I will check every piece." }, { "b", "Did he really do it?" }, { "c", "You have a lot of nerve coming here." } })
	if c == "b" then g:say(n, "The necklace was gone, his fingerprints were on the box, and he would not talk. That is what I had. It is not the same as being sure.") end
	if c == "c" then g:say(n, "Yes. It is most of the job.") end if c == "a" then g:say(n, "Your father used to say that too.") S.heat = math.max(0, S.heat - 3) end
	g:say(n, "If somebody brings you one of these, call me. I pay a little, and I remember who helps. If I find one in your shop, I remember that too.") S.flags.vera = true g:toast("When you inspect a piece, the police list is now next to it.")
end
function V.salcedoPay(g, n)
	local S = g.S local need = math.min(S.flags.nextDue or 1200, S.debt)
	g:say(n, if need == 1200 then "Day 5. I love a punctual visit." else "Me again. You look tired. Good, it means business.") local all = S.cash + S.dirty / 1.2
	local c = g:choose(n, `{money(need)}, please.`, { { "cash", `Pay {money(need)} from the register`, "go", S.cash < need }, { "mix", "Pay with dirty cash too (he takes 20% extra on it)", nil, S.cash >= need or all < need }, { "no", "I don't have it." } })
	if c == "no" then
		local l = R.shown(S) table.sort(l, function(a, b) return R.worth(S, a) > R.worth(S, b) end) local it = l[1] S.debt += 800 S.rep = math.max(0, S.rep - 5)
		if it then R.drop(S, it) g:say(n, `Then I take the {R.label(it)}. And the debt grows by {money(800)}. Nothing personal.`) else g:say(n, `Then the debt grows by {money(800)}. And I tell people you don't pay.`) end
		g:toast(`Debt is now {money(S.debt)}`, "bad")
	else
		if c == "cash" then S.cash -= need else local rest = need - math.max(0, S.cash) S.cash = math.min(0, S.cash) S.dirty = math.max(0, S.dirty - math.ceil(rest * 1.2)) end
		S.debt -= need S.today.debt += need g:sfx("cash") g:say(n, if S.debt > 0 then `{money(S.debt)} to go. You are doing better than your father did.` else "That is all of it. I will miss our little visits.")
	end
	S.flags.nextDue = 4000 S.flags.dueDay = S.day + 5 if S.debt > 0 then g:say(n, `{money(math.min(4000, S.debt))} on day {S.day + 5}. Sleep well.`) end
end
function V.valcourt(g, n)
	local S = g.S g:say(n, "What a charming little place. You can almost smell the 1980s.") g:say(n, "Édouard Valcourt, from Aurum. You have seen our store on this street. Everyone has.")
	local o = { { "a", "What do you want?" }, { "b", "The shop is not for sale." } } if R.has(S.clues, "star") then table.insert(o, 1, { "c", "Nice pin. Is that a star?", "go" }) end
	local c = g:choose(n, `We buy small jewelers. {money(15000)} today, and Mr. Salcedo stops visiting. You would be free.`, o)
	if c == "c" then g:say(n, "This? Our workshop mark. We put it inside every piece that leaves our vault. You need a very good lens to see it.") St.clue(g, "pin") g:say(n, "You have sharp eyes. Your father had sharp eyes.") S.flags.eyes = true end
	if c == "a" then g:say(n, "To help. Family shops are so sad when they die slowly.") end if c == "b" then g:say(n, "Everything here has a price tag on it. I assumed you did too.") end
	g:say(n, "Three shops closed this year on this street. Think about it. The next offer will be smaller.")
end
function V.emilio(g, n)
	local S = g.S g:say(n, "I wanted to say goodbye. Sixty-five years, and tomorrow I close. My father opened that door.")
	local c = g:choose(n, "It is a strange feeling, to sell the chairs.", { { "a", "What happened?" }, { "b", "Was it Aurum?" }, { "c", "I am sorry, Don Emilio." } })
	if c == "c" then g:say(n, "Your dad said the same to old Mr. Peña. Now look at us.") end
	g:say(n, "I was robbed twice. After that no one would insure me. But listen to this: when the big pieces are stolen, they are always Aurum's pieces. And Aurum always gets paid.") St.clue(g, "insurance")
	g:say(n, "A woman used to call me at night with work. I said no. Two weeks later, the first robbery. Take this, my polishing wheel. It is older than you.")
	if not S.upg.wheel then S.upg.wheel = 1 g:toast("You got a polishing wheel. Polishing is faster now.", "good") else S.cash += 150 g:toast("You already have one, so he gives you $150 for your old one.", "good") end S.flags.emilio = true
end
function V.nico(g, n)
	local S = g.S g:say(n, "Hi. I'm Nico. Don Emilio's grandson. He says you are still open, so you must be either smart or crazy.")
	local c = g:choose(n, `I can run the counter or do repairs. {money(R.WAGE)} a day. I don't ask questions about the back room.`, { { "yes", "You're hired.", "go" }, { "who", "Who told you about the back room?" }, { "no", "I can't pay anyone right now." } })
	local y = c == "yes" if c == "who" then g:say(n, "There's a steel door with a keypad behind you. I have eyes.") y = g:choose(n, "So? Do I start?", { { "yes", "You're hired.", "go" }, { "no", "Not now." } }) == "yes" end
	if y then S.crew = { job = "counter" } g:say(n, "Great. Tell me what to do in the books on your desk: counter, repairs, or a day off.") else S.flags.nicoLater = true g:say(n, "Okay. My number is on the desk if you change your mind.") end
end
function V.vera2(g, n)
	g:say(n, "Three rings disappeared last week. Somebody melted them. Do you know what melted gold smells like? Nothing. That is the problem.")
	local c = g:choose(n, "I will be back tomorrow morning with a paper that lets me open your safe.", { { "a", "Come whenever you want." }, { "b", "Why do you tell me first?" }, { "c", "Are you accusing me?" } })
	g:say(n, if c == "b" then "Because I looked at your father's case again last night. And I did not sleep." elseif c == "a" then "Good. Then you have nothing to do tonight." else "Not yet.") g.S.flags.warned = true
	g:toast("Vera searches the shop tomorrow. Be sure there is nothing stolen in your bag or your safe.", "bad")
end
function V.vera3(g, n)
	local S = g.S g:say(n, "Good morning. Here is my paper. Bag on the counter, safe open, please.") local f = R.filter(S.items, function(i) return i.hot and i.where ~= "back" end)
	if #f > 0 then
		S.items = R.filter(S.items, function(i) return not table.find(f, i) end) if S.flags.j2 == "have" then S.flags.j2 = "no" end
		local fine = math.min(900, math.max(250, math.floor(S.cash * .25))) S.cash -= fine S.heat = clamp(S.heat + 25, 0, 100) S.rep = math.max(0, S.rep - 8) g:sfx("alert")
		g:say(n, `{if #f == 1 then "One stolen piece" else #f .. " stolen pieces"}. I hoped I was wrong.`) g:say(n, `You say you bought it without knowing. The fine is {money(fine)}. Next time, a judge decides.`) g:toast(`Fine: {money(fine)}. The police watch you more now.`, "bad")
	elseif S.heat > 45 then S.cash -= 300 S.heat -= 10 g:say(n, `Nothing stolen. But your books say you sold more than anyone saw you sell. {money(300)} for bad paperwork.`) g:toast("Too many fake sales look strange. Fine: $300", "bad")
	else
		S.heat = math.max(0, S.heat - 15) S.rep = clamp(S.rep + 4, 0, 100) g:say(n, "Clean. Honestly, I am glad.")
		if #S.clues >= 3 then g:say(n, "One thing, off the record. The Alba necklace. Aurum got two million from the insurance, nine days after the arrest. Nine days. I waited longer for my new chair.") St.clue(g, "insurance") end
	end
	S.flags.searched = true
end
function V.teoDrop(g, n)
	g:say(n, "You don't know me. I'm Teo. I carry things for a woman who calls people at night.") g:say(n, "You did right staying away from her. I can't get away anymore. Take this. Your father would know what it is.")
	g:choose(n, "Look at it with a lens. Then decide who you want to be.", { { "a", "Wait. Who is she?" }, { "b", "Why me?" } }) g:say(n, "Look at the third stone.") St.giveAlba(g.S)
end
function St.visit(id, g, name) V[id](g, name) end
local function give(S, t) t.id = S.nextId S.nextId += 1 t.hot = true t.where = "bag" table.insert(S.items, t) end
function St.giveAlba(S) give(S, { type = "necklace", metal = "gold", gem = "emerald", q = .95, job = "alba", engraving = "Alba 1911", star = "A0001", oddStone = 3 }) S.flags.alba = "have" end

-- Called when a day begins: puts story visitors in the queue and plans the phone.
function St.planStory(S)
	local f, d = S.flags, S.day S.phone = nil
	local function add(who, kind, t, set, first) table.insert(S.queue, { id = S.nextId, who = who, kind = kind, t = t, set = set, first = first }) S.nextId += 1 end
	local function q(id, who, t) if not R.find(S.queue, function(v) return v.story == id end) then table.insert(S.queue, { id = S.nextId, who = who, kind = "story", story = id, t = t }) S.nextId += 1 end end
	if d == 1 then
		S.queue = {} add("lupe", "repair", 484, nil, true) add("tito", "buy", 585) add("wes", "sell", 700, { kind = "real", it = { type = "ring", metal = "silver", gem = "garnet", q = .5, engraving = "12.05" } }) add("marco", "buy", 800) add("amara", "repair", 890) q("salcedo1", "salcedo", 985)
	end
	if d >= 2 and not f.vera then q("vera1", "vera", 545) end if d == 2 then add("wes", "sell", 690, { kind = "plated", it = { type = "bracelet", metal = "gold", gem = "none", q = .6 } }) end
	if d >= (f.dueDay or 5) and S.debt > 0 then q("salcedoPay", "salcedo", 1000) end
	if d == 6 then q("valcourt", "valcourt", 640) end if d == 7 then q("emilio", "emilio", 600) end if d == 8 then q("nico", "nico", 520) end if d == 9 then q("vera2", "vera", 700) end if d == 10 then q("vera3", "vera", 540) end
	if d == 5 then add("marco", "propose", 610) end
	if d >= 3 and not f.j1 and (f.no1 or 0) < 2 and d < 10 then S.phone = { id = "god1", t = 1140 } end
	if d >= 4 and not f.dadCall then S.phone = { id = "dad1", t = 760, next = S.phone } end
	if d >= 7 and f.j1 == "done" and not f.j2 and d < 11 then S.phone = { id = "god2", t = 1140, next = nil } if not f.dadCall then S.phone = { id = "dad1", t = 760, next = S.phone } end end
	if d >= 11 and not f.alba then if f.j1 == "done" or f.j2 then S.phone = { id = "god3", t = 1130 } else q("teoDrop", "teo", 1040) end end
	table.sort(S.queue, function(a, b) return a.t < b.t end)
end
local C = {}
function C.god1(g)
	local S = g.S local n = if S.flags.no1 then "The woman on the phone" else "Unknown caller"
	if S.flags.no1 then g:say(n, "It is me again. Mr. Salcedo tells me he is thinking of coming earlier. He listens to me, you know.") else g:say(n, "Good evening. You have your father's hands. I saw the ring in your window.") g:say(n, "Some people call me the Godmother. Your father did small jobs for me. Quiet jobs.") end
	local c = g:choose(n, `Three gold rings. You melt them, you leave the gold in locker 7 at the bus stop. {money(900)}, no questions.`, { { "yes", "Where do I pick them up?", "go" }, { "ask", "Why do you want them melted?" }, { "no", "I don't do that. Good night." } })
	local y = c == "yes" if c == "ask" then g:say(n, "That was a question.") y = g:choose(n, "So?", { { "yes", "Fine. Where are they?", "go" }, { "no", "No." } }) == "yes" end
	if y then S.flags.j1 = "go" g:say(n, "In the alley next to your shop, after 7:30 tonight. Teo waits there. At night there is a policeman on the street. Do not let him look at you for long.")
	else S.flags.no1 = (S.flags.no1 or 0) + 1 g:say(n, if S.flags.no1 > 1 then "Honest, then. How expensive for you." else "Think about it. I will call again.") end
end
function C.dad1(g)
	local S = g.S g:say("Dad", "Kid? I only have three minutes. Is the shop open? Is Lupe still talking?") local c = g:choose("Dad", "How are you?", { { "a", "I'm okay. Did you sell that necklace?" }, { "b", "Who is Mr. Salcedo?" }, { "c", "I miss you." } })
	if c == "b" then g:say("Dad", "A man who buys other people's problems. Pay him, and never sit down with him.") end if c == "c" then g:say("Dad", "Me too. Every day. Listen, listen, I have to say this fast.") end
	g:say("Dad", "They said I sold the Alba necklace. It was never sold. It was never even missing. Do you understand me?") St.clue(g, "dad") g:say("Dad", "If a woman calls you at night, do not...") g:say("Dad", "They are taking the phone. The back room! Your mother's ring opens it. Your mother's ri...")
	S.flags.dadCall = true g:toast("The ring in the frame by your desk. Maybe look at it with the loupe.")
end
function C.god2(g)
	local S, n = g.S, "The Godmother" g:say(n, "Clean work with the rings. Now something nicer.")
	local c = g:choose(n, `A bracelet. Melt it and make me two plain gold rings, three stars or better. Locker 7, before the end of day 10. {money(2200)}.`, { { "yes", "I'll do it.", "go" }, { "more", "Make it $2,600." }, { "no", "I'm done with this." } })
	if c == "no" then S.flags.j2 = "no" g:say(n, "Nobody is done, dear. But fine. Rest.") return end S.flags.pay2 = 2200
	if c == "more" then if S.trust >= 0 then S.flags.pay2 = 2600 g:say(n, "Ha. Your father never asked for more. Fine.") else g:say(n, `You kept some of my gold last time. {money(2200)}, and I forget it.`) end end
	S.flags.j2 = "go" g:say(n, "Teo is in the alley, same as before.")
end
function C.god3(g)
	local n = "The Godmother" g:say(n, "One last piece. The most important one.") g:say(n, "A necklace. You take the stones out, you melt the gold, and nobody ever sees it again. Five thousand dollars.")
	g:choose(n, "Do not look at it too much. Just do it tonight.", { { "a", "What is it?" }, { "b", "Okay." } }) g:say(n, "It is the end of a long story. Teo is waiting.") g.S.flags.alba = "go"
end
function St.call(id, g) C[id](g) end

function St.teo(g)
	local S, n = g.S, "Teo" local f = S.flags
	if f.j1 == "go" then
		g:say(n, "You're the kid. You look just like him.") g:say(n, "Three rings. If the cop sees you with them, I don't know you.")
		for _, e in { "To my Rose", "Vega", "S. & T." } do give(S, { type = "ring", metal = "gold", gem = "none", q = .7, job = "j1", engraving = e, star = if e == "Vega" then "A0417" else nil }) end f.j1 = "have" f.j1day = S.day return
	end
	if f.j2 == "go" then g:say(n, "One bracelet. She really likes you. That is not always good.") give(S, { type = "bracelet", metal = "gold", gem = "sapphire", q = .8, job = "j2", engraving = "No. 9", star = "A0418" }) f.j2 = "have" f.j2day = S.day return end
	if f.alba == "go" then
		g:say(n, "This is it. I didn't sleep last night because of this box.") g:choose(n, "I was there when your father was arrested, you know. I carried that box too.", { { "a", "What do you mean, too?" }, { "b", "You knew him?" } })
		g:say(n, "Look at the third stone. With your best lens. Then do what you want. I never said anything.") St.giveAlba(S)
	end
end
function St.locker(g)
	local S = g.S local f = S.flags
	if f.j1 == "melted" then
		local c = g:choose("", `Locker 7 is open. You have {f.bar} g of melted gold.`, { { "all", "Leave all of it", "go" }, { "keep", "Keep 3 g for yourself" }, { "no", "Not now" } }) if c == "no" then return end
		local late = S.day > f.j1day + 1 local pay = if late then 700 else 900 S.dirty += pay S.today.dirtyIn += pay
		if c == "keep" then S.metal.gold = R.round1(S.metal.gold + 3) S.trust -= 1 else S.trust += 1 end f.j1 = "done" S.heat += 4 g:sfx("cash")
		g:toast(`{money(pay)} in dirty cash was inside.{if late then " Less, because you were late." else ""}`, "good") g:toast("Clean it in the books on your desk.") return
	end
	if f.j2 == "have" or f.j2 == "melted" then
		local r = R.filter(S.items, function(i) return i.mine and i.type == "ring" and i.metal == "gold" and i.gem == "none" end) table.sort(r, function(a, b) return a.q > b.q end)
		if R.find(S.items, function(i) return i.job == "j2" end) then return g:say("", "The bracelet is still in one piece. Melt it first.") end
		if #r < 2 then return g:say("", `Two plain gold rings, three stars or better. You have {#r}.`) end
		if g:choose("", `Leave these two rings? {R.stars(r[1].q)} stars and {R.stars(r[2].q)} stars.`, { { "y", "Leave them", "go" }, { "n", "Not now" } }) == "n" then return end
		local bad = r[2].q < .6 local pay = math.floor(f.pay2 * (if bad then .7 else 1) * (if S.day > 10 then .8 else 1)) R.drop(S, r[1]) R.drop(S, r[2]) S.dirty += pay S.today.dirtyIn += pay S.trust += if bad then -1 else 1 S.heat += 5 f.j2 = "done" g:sfx("cash")
		g:toast(`{money(pay)} in dirty cash.{if bad then " She did not like the quality." else ""}`, "good") return
	end
	g:say("", if f.j1 then "Locker 7. Empty." else "Old bus stop lockers. Number 7 is a different color.")
end
-- The big moment at the workbench.
function St.albaScene(g)
	local S = g.S local f = S.flags St.clue(g, "alba")
	g:say("You", "“Alba 1911.” This is the necklace. The one Dad is in prison for.") g:say("You", "And the third emerald is glass. There are bubbles in it. Dad always said he fixed that necklace once, and that he changed one stone.") g:say("You", "So it is the real one. It never left. Someone put it in a box and sent him to prison for it.")
	local n = #S.clues f.guess = g:choose("You", if n < 3 then "Who did this? (You don't have enough clues to be sure about everyone.)" else "Who did this?", { { "aurum", "Aurum did it. The Godmother works for them.", if n >= 4 then "go" else nil, n < 3 }, { "salcedo", "Mr. Salcedo did it, to own the shop." }, { "vera", "Detective Vera did it, to close her case." }, { "dunno", "I don't know yet." } })
	if f.guess == "aurum" then g:say("You", if R.has(S.clues, "pin") then "The star is their own vault mark. They steal from themselves, take the insurance, and send the pieces to people like me to disappear." else "Every robbery, they get paid. And the stolen pieces come here to disappear.") elseif f.guess ~= "dunno" then g:say("You", "Maybe. But something about that star doesn't fit.") end
	local c = g:choose("You", "What do I do with it?", { { "photo", if f.back then "Take photos with Dad's camera, then melt it for her" else "Take photos first (you need Dad's camera, in the back room)", nil, not f.back }, { "melt", `Melt it. {money(5000)} is {money(5000)}.` }, { "keep", "Hide it. This is proof.", "go" } })
	f.albaEnd = c local it = R.find(S.items, function(i) return i.job == "alba" end)
	if c == "keep" then it.where = "back" g:say("You", if f.back then "Behind Dad's wall. Nobody finds it there." else "Under the floor by the furnace. Nobody finds it there.")
	else
		R.drop(S, it) S.metal.gold = R.round1(S.metal.gold + 12) S.gems.emerald += 4 S.dirty += 5000 S.today.dirtyIn += 5000 g:sfx("cash")
		g:say("You", if c == "photo" then "Six photos, front, back, the date, the star, the glass stone. Then the fire." else "It took four minutes. A hundred years, gone in four minutes.") g:toast(`Teo was outside. {money(5000)} in dirty cash.`, "good")
	end
	f.alba = "done" f.albaDay = S.day g.env.save()
end
function St.ending(g)
	local S = g.S local f = S.flags f.ended = true
	local star = "The Godmother is happy. She sends flowers, with a small gold card. On the card there is a tiny star."
	local txt = ({
		keep = { "The phone rings at six in the morning.", "“My necklace, dear. Teo says you took it, and I have no gold.” She is quiet for a moment. “You looked at it. You are your father's child after all.”", "You hang up. For the first time, she needs something from you." },
		photo = { "You put the photos in Dad's old camera case and lock the steel door.", star, "She thinks it is over. You have six photos that say it is not." },
		melt = { star, "You have more money than ever. You also know what you melted.", "In the visiting room, Dad asks if you ever opened the back room. You look at the table." },
	})[f.albaEnd]
	local a = S.all or { honest = 0, washed = 0, served = 0 }
	g.env.ask("ending", { text = txt, rows = { { "Honest money", money(a.honest) }, { "Money you cleaned", money(a.washed) }, { "People served", tostring(a.served) }, { "Debt left", money(S.debt) }, { "Clues found", `{#S.clues} of {#St.ORDER}` }, { "Your theory", ({ aurum = "Aurum", salcedo = "Mr. Salcedo", vera = "Detective Vera", dunno = "Not sure yet" })[f.guess] } } })
end
return St
