-- The money rules. Nothing about Roblox in here, so tests can run it alone.
local R = {}

R.TYPES = {
	ring = { name = "ring", g = 4, base = 45, n = 1 },
	earrings = { name = "earrings", g = 3, base = 55, n = 2 },
	pendant = { name = "pendant", g = 5, base = 62, n = 3 },
	bracelet = { name = "bracelet", g = 9, base = 85, n = 4 },
	necklace = { name = "necklace", g = 14, base = 130, n = 5 },
}
R.TYPE_LIST = { "ring", "earrings", "pendant", "bracelet", "necklace" }
-- lvl: the shop level that unlocks buying it
R.GEMS = {
	none = { name = "no stone", cost = 0, val = 0, lvl = 1, color = "ffffff" },
	garnet = { name = "garnet", cost = 22, val = 55, lvl = 1, color = "b3123a" },
	topaz = { name = "topaz", cost = 45, val = 105, lvl = 1, color = "f0a030" },
	emerald = { name = "emerald", cost = 140, val = 285, lvl = 2, color = "12a36b" },
	sapphire = { name = "sapphire", cost = 190, val = 380, lvl = 3, color = "2a55d8" },
	diamond = { name = "diamond", cost = 420, val = 790, lvl = 4, color = "e8f6ff" },
}
R.GEM_LIST = { "none", "garnet", "topaz", "emerald", "sapphire", "diamond" }
R.SILVER = 4
-- pay: how much more customers accept. people: more customers a day.
R.UPG = {
	sign = { name = "Neon shop sign", cost = 300, lvl = 1, about = "More people walk in every day", people = 1.6 },
	lens = { name = "Big loupe", cost = 180, lvl = 1, about = "Shows exactly what is wrong with a fake" },
	torch = { name = "Better torch", cost = 220, lvl = 1, about = "Melting is easier to control" },
	wheel = { name = "Polishing wheel", cost = 240, lvl = 1, about = "Polishing is twice as fast" },
	vise = { name = "Steady-hand clamp", cost = 260, lvl = 1, about = "Setting stones is easier" },
	case2 = { name = "Second display case", cost = 350, lvl = 1, about = "6 more places to show pieces" },
	plants = { name = "Plants and a rug", cost = 400, lvl = 2, about = "A nicer shop: customers pay 3% more", pay = .03 },
	lamps = { name = "Display lamps", cost = 600, lvl = 2, about = "Customers pay 8% more", pay = .08 },
	paint = { name = "Green velvet walls", cost = 1200, lvl = 3, about = "Customers pay 4% more", pay = .04 },
	case3 = { name = "Glass island", cost = 1800, lvl = 3, about = "6 more places, in the middle of the shop" },
	floor = { name = "Marble floor", cost = 3500, lvl = 4, about = "Customers pay 6% more", pay = .06 },
	chandelier = { name = "Crystal chandelier", cost = 7500, lvl = 5, about = "Customers pay 8% more", pay = .08 },
	statue = { name = "Golden lion", cost = 20000, lvl = 6, about = "People cross the city to see it: 2 more customers a day", people = 2 },
}
R.UPG_LIST = { "sign", "lens", "torch", "wheel", "vise", "case2", "plants", "lamps", "paint", "case3", "floor", "chandelier", "statue" }
R.LEVELS = { 0, 400, 1300, 3200, 8000, 18000, 45000, 110000, 250000, 600000 }
R.TITLES = { "Dusty little shop", "Open for business", "Known on the street", "Talk of the block", "Serious jeweler", "Downtown name", "City favorite", "Gold standard", "Legend", "The one and only" }
R.RENT, R.WAGE, R.OPEN, R.CLOSE, R.MIDNIGHT = 45, 60, 480, 1080, 1440

function R.seed(n) math.randomseed(n) end
function R.rnd(a, b) return a + math.random() * (b - a) end
function R.irnd(a, b) return math.random(a, b) end
function R.pick(l) return l[math.random(#l)] end
function R.chance(p) return math.random() < p end
R.clamp = math.clamp
function R.money(n)
	local s = tostring(math.floor(math.abs(n) + .5))
	local out = s:reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", "")
	return (n <= -.5 and "-$" or "$") .. out
end
function R.nice(n) return if n > 400 then math.floor(n / 10 + .5) * 10 else math.floor(n / 5 + .5) * 5 end
function R.round1(n) return math.floor(n * 10 + .5) / 10 end
function R.filter(l, f) local o = {} for _, v in l do if f(v) then table.insert(o, v) end end return o end
function R.find(l, f) for i, v in l do if f(v) then return v, i end end return nil end
function R.has(l, x) return table.find(l, x) ~= nil end
local rnd, irnd, pick, clamp, nice, chance = R.rnd, R.irnd, R.pick, math.clamp, R.nice, R.chance

function R.blankDay() return { sales = 0, repairs = 0, bought = 0, materials = 0, tools = 0, wages = 0, rent = 0, debt = 0, other = 0, washed = 0, dirtyIn = 0, served = 0 } end
function R.newGame()
	return {
		v = 1, day = 1, min = R.OPEN, cash = 320, dirty = 0, debt = 50000, rep = 12, heat = 0, trust = 0, earned = 0,
		metal = { silver = 45, gold = 5 }, gems = { garnet = 2, topaz = 0, emerald = 0, sapphire = 0, diamond = 0 },
		items = {}, jobs = {}, gold = 70, goldHist = { 66, 68, 71, 69, 70 }, bulletin = {}, upg = {}, clues = {}, flags = {}, ppl = {}, made = {}, best = {},
		queue = {}, open = false, today = R.blankDay(), ledger = {}, nextId = 1, missed = 0,
	}
end

function R.level(S) local l = 1 for i, n in R.LEVELS do if S.earned >= n then l = i end end return l end
function R.levelPart(S) -- 0..1 on the way to the next level
	local l = R.level(S) local a, b = R.LEVELS[l], R.LEVELS[l + 1]
	return if b then clamp((S.earned - a) / (b - a), 0, 1) else 1, b
end
function R.earn(S, n, k) S.cash += n S.today[k] += n S.earned += math.max(0, n) end

function R.metalPrice(S, m) return if m == "gold" then S.gold else R.SILVER end
function R.matCost(S, d) return R.TYPES[d.type].g * R.metalPrice(S, d.metal) + R.GEMS[d.gem].cost end
function R.worth(S, it)
	local t, gold = R.TYPES[it.type], it.metal == "gold"
	if it.fake == "plated" then return math.floor(t.base * .3 + .5) end
	local gem = if it.fake == "glass" then 4 else R.GEMS[it.gem].val
	return math.floor((t.g * R.metalPrice(S, it.metal) * 1.12 + t.base * (if gold then 2.2 else 1) + gem) * (.55 + .75 * it.q) + .5)
end
local function an(w) return (if w:match("^[aeiou]") then "an " else "a ") .. w end
function R.label(it) return `{it.metal} {R.TYPES[it.type].name}` .. (if it.gem ~= "none" then ` with {an(it.gem)}` else "") end
function R.a(it) return (if it.type == "earrings" then "a pair of " else "a ") .. R.label(it) end
function R.A(it) return (R.a(it):gsub("^a", "A")) end
function R.stars(q) return if q >= .92 then 5 elseif q >= .78 then 4 elseif q >= .6 then 3 elseif q >= .4 then 2 else 1 end
function R.starRow(q) return string.rep("★", R.stars(q)) .. string.rep("☆", 5 - R.stars(q)) end
function R.slots(S) return 6 + (if S.upg.case2 then 6 else 0) + (if S.upg.case3 then 6 else 0) end
function R.shown(S) return R.filter(S.items, function(i) return i.where == "case" end) end
function R.bag(S) return R.filter(S.items, function(i) return i.where == "bag" end) end

function R.canMake(S, d)
	if S.metal[d.metal] < R.TYPES[d.type].g then return `You need {R.TYPES[d.type].g} g of {d.metal}` end
	if d.gem ~= "none" and S.gems[d.gem] < 1 then return `You have no {d.gem}` end
	return nil
end
function R.make(S, d, q)
	S.metal[d.metal] = R.round1(S.metal[d.metal] - R.TYPES[d.type].g)
	if d.gem ~= "none" then S.gems[d.gem] -= 1 end
	local it = { id = S.nextId, type = d.type, metal = d.metal, gem = d.gem, q = q, where = "bag", mine = true }
	S.nextId += 1 S.made[d.type] = (S.made[d.type] or 0) + 1 S.best[d.type] = math.max(S.best[d.type] or 0, q)
	table.insert(S.items, it) return it
end
function R.drop(S, it) S.items = R.filter(S.items, function(i) return i.id ~= it.id end) end
function R.melt(S, it)
	local g = if it.fake == "plated" then 0 else R.round1(R.TYPES[it.type].g * .92)
	R.drop(S, it) S.metal[it.metal] = R.round1(S.metal[it.metal] + g)
	local gem = if it.gem ~= "none" and it.fake ~= "glass" then it.gem else nil
	if gem then S.gems[gem] += 1 end
	return { g = g, metal = it.metal, gem = gem }
end

-- People. How they talk tells a sharp player how far they can be pushed.
R.PEOPLE = {
	lupe = { name = "Doña Lupe", rich = .9, likes = { metal = "silver", type = "earrings" }, style = "warm" },
	marco = { name = "Marco", rich = 1.05, likes = { metal = "gold", type = "ring" }, style = "nervous" },
	ines = { name = "Professor Ines", rich = 1.1, likes = { gem = "sapphire", type = "pendant" }, style = "expert" },
	tito = { name = "Tito", rich = .75, likes = { metal = "silver", type = "bracelet" }, style = "broke" },
	han = { name = "Mrs. Han", rich = 1.25, likes = { gem = "emerald", type = "necklace" }, style = "calm" },
	kilo = { name = "DJ Kilo", rich = 1.2, likes = { metal = "gold", type = "necklace" }, style = "showoff" },
	amara = { name = "Amara", rich = .95, likes = { type = "earrings", gem = "topaz" }, style = "rushed" },
	wes = { name = "Old Wes", rich = .8, likes = { metal = "silver", type = "ring" }, style = "liar" },
	bruna = { name = "Bruna", rich = 1.35, likes = { metal = "gold", gem = "diamond" }, style = "shark" },
	felix = { name = "Felix", rich = .9, likes = { metal = "gold", type = "bracelet" }, style = "shady" },
}
R.NAMES = { "lupe", "marco", "ines", "tito", "han", "kilo", "amara", "wes", "bruna", "felix" }
R.CAST = { salcedo = "Mr. Salcedo", vera = "Detective Vera", valcourt = "Mr. Valcourt", emilio = "Don Emilio", nico = "Nico", teo = "Teo", cop = "Officer Pardo" }
function R.nameOf(w) return if R.PEOPLE[w] then R.PEOPLE[w].name else R.CAST[w] or w end
R.TELL = {
	warm = "They smile and take their time.", nervous = "They keep checking the clock.", expert = "They look at the piece like someone who knows.",
	broke = "They count their bills twice.", calm = "Their face shows nothing.", showoff = "They want people to notice it.",
	rushed = "They have one hand on the door.", liar = "They talk a bit too much.", shark = "They already smile like they won.", shady = "They look at the window, not at you.",
}
local PATIENCE = { warm = 5, nervous = 4, expert = 3, broke = 4, calm = 4, showoff = 4, rushed = 3, liar = 5, shark = 5, shady = 3 }
function R.person(S, p) local x = S.ppl[p] if not x then x = { mood = 50, visits = 0 } S.ppl[p] = x end return x end
function R.feel(S, p, d) if not R.PEOPLE[p] then return end local x = R.person(S, p) x.mood = clamp(x.mood + d, 0, 100) end

-- Haggling. side "sell": you sell to them. "buy": you buy from them.
function R.startHaggle(side, limit, now, style)
	local p = PATIENCE[style] or 4
	return { side = side, limit = limit, now = now, left = p, max = p, style = style }
end
function R.offer(h, o)
	local s = if h.side == "sell" then 1 else -1
	local gap, past, span = (o - h.now) * s, (o - h.limit) * s, math.abs(h.limit - h.now)
	if gap <= 0 or (past <= 0 and gap <= span * .45 + 1) then h.price = o return "deal" end
	if past <= 0 then
		h.left -= 1 h.now = nice(h.now + s * span * .4)
		if h.left <= 0 then h.price = h.now return "final" end
		return "closer"
	end
	local r = past / h.limit
	h.left -= 1 + (if r > .3 then 1 else 0) + (if r > .8 then 1 else 0)
	if h.left <= 0 then return "gone" end
	h.now = nice(h.now + s * span * .22)
	return if r > .3 then "insult" else "toofar"
end
function R.shopPay(S) local m = 0 for k in S.upg do m += R.UPG[k] and R.UPG[k].pay or 0 end return m end
function R.buyerLimit(S, p, it)
	local P = R.PEOPLE[p] local l = P.likes
	local m = .98 + (P.rich - 1) * .35 + ((S.ppl[p] and S.ppl[p].mood or 50) - 50) / 400 + S.rep / 700 + R.shopPay(S)
	if l.type == it.type then m += .09 end if l.metal == it.metal then m += .05 end if l.gem == it.gem then m += .1 end
	return R.worth(S, it) * m
end
function R.budget(S, p) return (140 + math.min(S.day, 60) * 62 + S.rep * 13 + (R.level(S) - 1) * 90) * R.PEOPLE[p].rich end
function R.choosePiece(S, p)
	local l, b, best, top = R.PEOPLE[p].likes, R.budget(S, p), nil, -1
	for _, it in R.shown(S) do
		if it.price > b * 1.25 then continue end
		local a = rnd(0, .9) + it.q
		if l.type == it.type then a += .7 end if l.metal == it.metal then a += .5 end if l.gem == it.gem then a += .8 end
		a -= clamp(it.price / R.buyerLimit(S, p, it) - 1, 0, 2) * 2.4
		if a > top then top = a best = it end
	end
	return if top > .35 then best else nil
end
function R.wish(S, p)
	local l, b, lv = R.PEOPLE[p].likes, R.budget(S, p), R.level(S)
	for _ = 1, 40 do
		local d = { type = chance(.5) and l.type or pick(R.TYPE_LIST), metal = chance(.5) and l.metal or pick({ "silver", "silver", "gold" }), gem = chance(.45) and l.gem or pick({ "none", "none", "garnet", "topaz", "emerald" }) }
		if R.GEMS[d.gem].lvl > lv then d.gem = "none" end
		local v = R.worth(S, { type = d.type, metal = d.metal, gem = d.gem, q = .7 })
		if v < b * 1.15 then d.pay = nice(v * 1.28) d.minQ = if S.day < 4 then .4 else .6 return d end
	end
	return { type = "ring", metal = "silver", gem = "none", pay = 85, minQ = .4 }
end
-- Walk-ins who sell you old jewelry. Some lie, some carry stolen goods.
function R.oldPiece(S, p, force)
	local style = R.PEOPLE[p].style
	local kind = if force then force.kind elseif chance(if style == "liar" then .6 else .24) then pick({ "plated", "glass" }) else "real"
	local b, it = 90 + math.min(S.day, 60) * 45, nil
	for _ = 1, 60 do
		it = { type = pick(R.TYPE_LIST), metal = pick({ "gold", "gold", "silver" }), gem = pick({ "none", "none", "garnet", "topaz", "emerald", "sapphire" }), q = rnd(.35, .7) }
		if kind == "plated" then it.metal = "gold" end
		if kind == "glass" and it.gem == "none" then it.gem = pick({ "garnet", "emerald", "sapphire" }) end
		if R.worth(S, it) < b * 2.2 then break end
	end
	if force and force.it then for k, v in force.it do it[k] = v end end
	if not force and kind == "real" and #S.bulletin > 0 and chance(if style == "shady" then .75 else .1) then
		local x = R.find(S.bulletin, function(x) return not x.used end)
		if x then x.used = true it.type, it.metal, it.gem, it.engraving, it.hot = x.type, x.metal, x.gem, x.mark, true end
	end
	if not it.engraving and chance(.4) then it.engraving = pick({ "Always", "M + J", "For Ana", "12.05", "My heart", "Class of 88", "L.V." }) end
	local seem = R.worth(S, it)
	if kind ~= "real" then it.fake = kind end
	local floor = if it.hot then seem * .3 elseif it.fake then math.max(R.worth(S, it) * .9, seem * .22) else seem * rnd(.48, .64)
	return { it = it, ask = nice(seem * (if it.hot then .6 else rnd(.82, 1.02))), floor = floor, seem = seem }
end
-- What each tool shows about a piece
function R.signs(S, it)
	local t, l = R.TYPES[it.type], {}
	table.insert(l, if it.fake == "plated" then "The stamp says 18K GP. That means gold plated." else `The stamp says {if it.metal == "gold" then "750, real gold" else "925, real silver"}.`)
	if it.fake == "plated" then table.insert(l, if S.upg.lens then "FAKE: the gold is worn off at the edge, with copper under it." else "The edge has a strange brown spot.") end
	if it.gem ~= "none" then table.insert(l, if it.fake == "glass" then (if S.upg.lens then "FAKE: the stone has round air bubbles. It is glass." else "There are tiny round bubbles in the stone.") elseif it.oddStone then "Two stones are clean. The third has round bubbles inside. It is glass." else "The stone is clean inside, with sharp edges.") end
	if it.engraving then table.insert(l, `Inside it says “{it.engraving}”.`) end
	if it.star then table.insert(l, `There is a tiny star here, and a number: {it.star}.`) end
	return { loupe = l, magnet = if it.fake == "plated" then "It sticks to the magnet! Real gold and silver never do." else "The magnet does nothing. That is a good sign.", scale = `It weighs {string.format("%.1f", if it.fake == "plated" then t.g * .58 else t.g * 1.02)} g. A real one should be close to {t.g} g.` }
end

R.REPAIRS = {
	{ id = "polish", name = "Clean and polish", pay = { 45, 85 }, games = { "polish" }, min = 25 },
	{ id = "resize", name = "Resize", pay = { 60, 110 }, games = { "melt", "hammer" }, min = 35, only = "ring" },
	{ id = "stone", name = "Fix a loose stone", pay = { 70, 130 }, games = { "set", "polish" }, min = 35 },
	{ id = "chain", name = "Fix a broken chain", pay = { 65, 115 }, games = { "melt", "polish" }, min = 35, only = "necklace" },
}
function R.repairOf(j) return R.find(R.REPAIRS, function(r) return r.id == j.rep end) end
function R.repairJob(S, p)
	local r = pick(R.REPAIRS)
	return { kind = "repair", who = p, rep = r.id, type = r.only or pick(R.TYPE_LIST), metal = pick({ "gold", "silver" }), gem = if r.id == "stone" then pick({ "garnet", "topaz", "sapphire" }) else "none", pay = nice(rnd(r.pay[1], r.pay[2]) * (1 + math.min(S.day, 60) * .03)), due = S.day + irnd(1, 2) }
end
function R.addJob(S, j) j.id = S.nextId S.nextId += 1 table.insert(S.jobs, j) return j end
local function endJob(S, j) S.jobs = R.filter(S.jobs, function(x) return x ~= j end) end
function R.finishRepair(S, j, q)
	local pay = nice(j.pay * (if q > .85 then 1.2 elseif q > .45 then 1 else .6))
	endJob(S, j) R.earn(S, pay, "repairs") S.today.served += 1
	S.rep = clamp(S.rep + (if q > .85 then 2 elseif q > .45 then 1 else -1), 0, 100) R.feel(S, j.who, if q > .45 then 8 else -8)
	return pay
end
function R.finishOrder(S, j, it)
	local ok = it.q >= j.minQ local pay = nice(j.pay * (if it.q > .9 then 1.12 elseif ok then 1 else .7))
	R.drop(S, it) endJob(S, j) R.earn(S, pay, "sales") S.today.served += 1
	S.rep = clamp(S.rep + (if ok then 3 else -1), 0, 100) R.feel(S, j.who, if ok then 12 else -10)
	return pay
end
function R.fits(j, it) return j.kind == "order" and not it.hot and not it.fake and j.type == it.type and j.metal == it.metal and j.gem == it.gem end
function R.ready(S, j) local l = R.filter(S.items, function(i) return R.fits(j, i) end) table.sort(l, function(a, b) return a.q > b.q end) return l[1] end
function R.sell(S, it, price) R.drop(S, it) R.earn(S, price, "sales") S.today.served += 1 S.rep = clamp(S.rep + 1, 0, 100) end
function R.buyPiece(S, it, price)
	S.cash -= price S.today.bought += price S.today.served += 1
	it.id = S.nextId it.where = "bag" S.nextId += 1 table.insert(S.items, it) return it
end

local NEWS = {
	{ "Mine strike sends gold up", 7 }, { "Banks buy gold like crazy", 9 }, { "Investors run to gold after market scare", 11 }, { "Wedding season: rings everywhere", 4 },
	{ "Big new gold mine opens", -8 }, { "Strong dollar pushes gold down", -7 }, { "Gold bubble pops a little", -10 }, { "Quiet day for gold", 0 }, { "Rain all week, slow streets", -1 }, { "Experts say gold may rise", 2 }, { "Experts say gold may fall", -2 },
}
local MARKS = { "To my Rose", "R.M. 1974", "Eternal", "S. & T.", "Vega", "No. 9", "Forever L", "Capt. Ruiz", "Nana", "J.K.", "Lucky 7", "Paris 61" }
function R.planDay(S)
	if S.day > 1 then
		local n = S.tip or pick(NEWS) S.tip = pick(NEWS)
		S.gold = clamp(math.floor(S.gold + n[2] + rnd(-2, 2) + (75 - S.gold) * .12 + .5), 48, 118)
		S.news = n[1] table.insert(S.goldHist, S.gold) if #S.goldHist > 10 then table.remove(S.goldHist, 1) end
		if S.day % 2 == 0 or #S.bulletin == 0 then
			S.bulletin = {}
			for i = 1, 2 do S.bulletin[i] = { type = pick({ "ring", "bracelet", "necklace", "pendant" }), metal = "gold", gem = pick({ "none", "garnet", "sapphire", "emerald" }), mark = pick(MARKS) } end
		end
	end
	local more = 0 for k in S.upg do more += R.UPG[k] and R.UPG[k].people or 0 end
	local n = clamp(math.floor(4.7 + S.rep / 16 + more + rnd(-.6, .9)), 4, 13)
	local names, q = table.clone(R.NAMES), R.filter(S.queue, function(v) return v.story end) for i = #names, 2, -1 do local j = math.random(i) names[i], names[j] = names[j], names[i] end
	for _, v in q do v.t = R.OPEN + 15 end
	for i = 0, n - 1 do
		local p = names[i % #names + 1] local st = R.PEOPLE[p].style
		local kind = pick({ "buy", "buy", "buy", "sell", "repair", "repair" })
		if st == "liar" or st == "shady" then kind = if chance(.75) then "sell" else "buy" end
		if kind == "sell" and st == "broke" then kind = "buy" end
		table.insert(q, { id = S.nextId, who = p, kind = kind, t = math.floor(R.OPEN + 25 + (i + rnd(.1, .8)) * (560 / n)) }) S.nextId += 1
	end
	S.queue = q S.open = false S.min = R.OPEN S.today = R.blankDay()
end
-- Dirty cash goes into the books as sales that never happened. Too much looks strange.
function R.washRoom(S) return math.max(0, math.floor((120 + (S.today.sales + S.today.repairs) * .7 + S.rep * 5) / 10 + .5) * 10 - S.today.washed) end
function R.wash(S, n)
	n = clamp(math.floor(n), 0, S.dirty) local room = R.washRoom(S) local over = math.max(0, n - room)
	S.dirty -= n S.cash += n S.today.washed += n
	local h = if over > 0 then math.ceil(over / math.max(200, room + S.today.washed) * 22) else 0
	S.heat = clamp(S.heat + h, 0, 100) return h
end
function R.endDay(S)
	local wage = if S.crew and S.crew.job ~= "off" then R.WAGE else 0
	S.today.rent = R.RENT S.today.wages = wage S.cash -= R.RENT + wage
	local late = R.filter(S.jobs, function(j) return j.due <= S.day end)
	for _, j in late do R.feel(S, j.who, -20) S.rep = clamp(S.rep - 3, 0, 100) end
	S.jobs = R.filter(S.jobs, function(j) return j.due > S.day end) S.heat = clamp(S.heat - 4, 0, 100)
	local d = table.clone(S.today) d.day = S.day d.late = #late d.cash = S.cash
	d.net = d.sales + d.repairs + d.washed + d.other - d.bought - d.materials - d.tools - d.rent - d.wages
	table.insert(S.ledger, d) if #S.ledger > 14 then table.remove(S.ledger, 1) end
	local a = S.all or { honest = 0, washed = 0, served = 0 } a.honest += d.sales + d.repairs a.washed += d.washed a.served += d.served S.all = a
	S.day += 1 return d
end
return R
