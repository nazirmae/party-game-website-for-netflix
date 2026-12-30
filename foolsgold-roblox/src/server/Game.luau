-- One player's shop: time, customers and everything they can use.
-- env does the talking to the player: ask(kind, data) waits for an answer; toast, sfx, fade, line, push do not wait.
local shared = game and game:GetService("ReplicatedStorage"):FindFirstChild("Shared")
local R = require(shared and shared.Rules or "../shared/Rules")
local L = require(shared and shared.Lines or "../shared/Lines")
local Story = require(shared and script.Parent.Story or "./Story")
local money, nice, clamp, chance = R.money, R.nice, math.clamp, R.chance

local G = {} G.__index = G
function G.new(env, S)
	local g = setmetatable({ env = env, S = S, busy = 0, line = {}, bench = 0, ringing = false, alive = true }, G)
	return g
end
function G:toast(t, k) self.env.toast(t, k) end
function G:sfx(n) self.env.sfx(n) end
function G:say(name, text) self.env.ask("say", { name = name, text = text }) end
-- opts: { id, label, "go"|"bad"|nil, off }
function G:choose(name, text, opts)
	local send = {} -- no empty places in the list: Roblox would cut it there
	for i, o in opts do send[i] = { o[1], o[2], o[3] or "", o[4] == true } end
	local a = self.env.ask("choose", { name = name, text = text, opts = send })
	for _, o in opts do if o[1] == a and not o[4] then return a end end
	return opts[#opts][1] -- a strange answer counts as the last one, which is always the safe one
end
function G:earned(n, k) local a = R.level(self.S) R.earn(self.S, n, k) self:levelUp(a) end
function G:levelUp(before)
	local l = R.level(self.S) if l <= before then return end
	self:sfx("level") local new = {}
	for _, k in R.GEM_LIST do if R.GEMS[k].lvl == l and l > 1 then table.insert(new, k .. "s") end end
	for _, k in R.UPG_LIST do if R.UPG[k].lvl == l then table.insert(new, R.UPG[k].name:lower()) end end
	self.env.level(l, R.TITLES[l], if #new > 0 then "New at Chucho's: " .. table.concat(new, ", ") else "Customers now bring more money.")
end
function G:pass(min, text)
	self.env.fade(text or "") self.S.min = math.min(R.MIDNIGHT - 2, self.S.min + min) self:crewWork(min) self:arrivals() self.env.push()
end

-- ---------- Time and customers
function G:lineChanged() local o = {} for _, c in self.line do table.insert(o, { id = c.v.id, who = c.v.who }) end self.env.line(o) end
function G:leave(c)
	self.line = R.filter(self.line, function(x) return x ~= c end) self.S.queue = R.filter(self.S.queue, function(v) return v ~= c.v end) self:lineChanged()
end
function G:arrivals()
	local S = self.S
	for _, v in S.queue do
		if S.min >= v.t and #self.line < 4 and (S.open or v.story) and not R.find(self.line, function(c) return c.v == v end) then
			table.insert(self.line, { v = v, since = S.min + 6 }) self:lineChanged() self:sfx("bell") break
		end
	end
end
function G:front() local c = self.line[1] return if c and self.S.min >= c.since then c else nil end
function G:nightWork() local f = self.S.flags return f.j1 == "go" or f.j2 == "go" or f.alba == "go" end
function G:hotOnMe() return R.find(self.S.items, function(i) return i.hot and i.where == "bag" end) ~= nil or self.S.flags.j1 == "melted" end
function G:crewWork(min)
	local S = self.S if not (S.crew and S.crew.job == "bench" and S.min < R.CLOSE + 60) then return end
	self.bench += min if self.bench <= 85 then return end self.bench = 0
	local j = R.find(S.jobs, function(j) return j.kind == "repair" end)
	if j then local b = R.level(S) local p = R.finishRepair(S, j, R.rnd(.55, .8)) self:sfx("cash") self:toast(`Nico finished a repair: +{money(p)}`, "good") self:levelUp(b) end
end
function G:crewSell(c)
	local S, v = self.S, c.v local b = R.level(S)
	if v.kind == "buy" then
		local it = R.choosePiece(S, v.who)
		if it and it.price <= R.buyerLimit(S, v.who, it) * 1.02 then R.sell(S, it, it.price) self:sfx("cash") self:toast(`Nico sold {R.a(it)} for {money(it.price)}`, "good")
		else self:toast(`Nico could not sell to {R.nameOf(v.who)}. {if it then "Too expensive." else "Nothing they liked."}`) end
	elseif v.kind == "repair" then R.addJob(S, R.repairJob(S, v.who)) self:toast(`Nico took a repair from {R.nameOf(v.who)}.`)
	else self:toast(`Nico said no to {R.nameOf(v.who)}. He does not buy old pieces.`) end
	self:leave(c) self:levelUp(b)
end
function G:tick(dt, nearCounter)
	local S = self.S if self.busy > 0 or not self.alive then return end
	S.min += dt * 1.15 self:arrivals()
	if S.open and S.min >= R.CLOSE then
		S.open = false self:toast("6 pm. The shop closes.")
		S.queue = R.filter(S.queue, function(v) return v.story or R.find(self.line, function(c) return c.v == v end) end)
	end
	local c = self.line[1]
	if c and not c.v.story then
		local w = S.min - c.since
		if S.crew and S.crew.job == "counter" and w > 14 and not nearCounter then self:crewSell(c)
		elseif w > 110 then self:toast(`{R.nameOf(c.v.who)} got tired of waiting and left.`, "bad") R.feel(S, c.v.who, -8) S.rep = math.max(0, S.rep - 1) S.missed += 1 self:leave(c) end
	end
	if S.phone and S.min >= S.phone.t and not self.ringing and #self.line == 0 then self.ringing = true end
	self:crewWork(dt * 1.15)
	if S.min >= R.MIDNIGHT then self:run(function() self:night(true) end) end
end
-- Runs something that talks to the player. Only one at a time.
function G:run(f)
	if self.busy > 0 then return end
	self.busy += 1 local ok, e = pcall(f) self.busy -= 1
	if not ok and self.alive then warn(e) self.err = e self:toast("Something went wrong. Your game is saved.", "bad") end
	if self.alive then self.env.done() self.env.push() end
end

-- What you should do next: text, and where the arrow points
function G:goal()
	local S = self.S local f, c = S.flags, self:front()
	local bag = R.filter(R.bag(S), function(i) return not i.hot and not i.fake end)
	local function forHer(i) return i.mine and i.type == "ring" and i.metal == "gold" and i.gem == "none" and i.q >= .6 end
	local n = if f.j2 == "melted" then #R.filter(S.items, forHer) else 2 -- the two rings for the Godmother
	if f.j2 == "melted" then bag = R.filter(bag, function(i) return not forHer(i) end) end
	local gold = S.cash >= S.gold * 4 and S.min < 1200
	local function job(k) return R.find(S.jobs, function(j) return j.kind == k end) end
	if self.ringing then return "The phone is ringing.", "phone" end
	if f.alba == "have" then return "Look at the necklace with the loupe at the workbench.", "bench" end
	if c then return `{R.nameOf(c.v.who)} is at the counter.`, "cust" end
	if S.min < R.CLOSE then
		if not S.open then return "Open the shop: turn the sign by the door.", "sign" end
		if job("repair") then return "Do the repair at the workbench.", "bench" end
		local shop = S.min < 1200 local o = job("order") local why = o and not R.ready(S, o) and R.canMake(S, o)
		if o and not why then return "You have an order to make at the workbench.", "bench" end
		if o and shop then
			local need = 0 if S.metal[o.metal] < R.TYPES[o.type].g then need = R.metalPrice(S, o.metal) * (if o.metal == "gold" then (if R.TYPES[o.type].g > 4 then 14 else 4) else 10) elseif o.gem ~= "none" then need = R.GEMS[o.gem].cost end
			if S.cash >= need then return `{why} for an order. Go to Chucho's Metals, on the street.`, "chucho" end
		end
		local broke = S.metal.silver < 3 and S.metal.gold < 3
		if broke and #bag == 0 then if S.cash >= 40 then return "Buy metal at Chucho's Metals, on the street.", "chucho" end return "You are low on cash. Sit on the stool and wait for repairs and buyers.", "stool" end
		if #R.shown(S) == 0 and #bag == 0 then return "Make a piece at the workbench. Silver is cheap.", "bench" end
		if #bag > 0 and #R.shown(S) < R.slots(S) then return "Put your pieces in the display case.", "case" end
		if n < 2 and S.metal.gold >= 4 then return `Make plain gold rings with 3 stars or more ({n} of 2). Don't sell them.`, "bench" end
		if n < 2 and gold then return "Buy 4 g of gold at Chucho's Metals for the Godmother's rings.", "chucho" end
		if #R.shown(S) < 3 and S.metal.silver < 5 and S.metal.gold < 4 and S.cash >= 40 then return "Buy metal at Chucho's Metals, on the street.", "chucho" end
		return "Make more pieces, or sit on the stool until someone comes.", if #R.shown(S) < math.min(4, R.slots(S)) then "bench" else "stool"
	end
	if self:nightWork() then if S.min < 1170 then return "Meet Teo in the alley after 7:30 pm.", "stool" end return "Meet Teo in the alley next to your shop.", "teo" end
	if f.j1 == "have" then return "Melt the three rings at the workbench.", "bench" end
	if f.j1 == "melted" then return "Take the gold to locker 7 at the bus stop. Avoid the policeman.", "locker" end
	if f.j2 == "have" then return "Melt the bracelet at the workbench.", "bench" end
	if f.j2 == "melted" then
		if n < 2 and S.metal.gold >= 4 then return `Make plain gold rings with 3 stars or more ({n} of 2).`, "bench" end
		if n < 2 and gold then return "Buy 4 g of gold at Chucho's Metals for the Godmother's rings.", "chucho" end
		if n >= 2 then return "Leave the two rings in locker 7 at the bus stop.", "locker" end
	end
	if f.dadCall and not f.back then if f.code then return "Try the numbers from Mom's ring on the back room door.", "back" end return "Look at Mom's ring, in the frame by your desk.", "frame" end
	if f.back and not R.has(S.clues, "wall") then return "Look around in the back room.", "wall" end
	if S.dirty > 0 then return "Clean your dirty cash in the books.", "books" end
	return "The shop is closed. Check the books, or go to bed.", "bed"
end

-- ---------- Customers at the counter
function G:serve(c)
	local S, v = self.S, c.v local n = R.nameOf(v.who) self.env.look(v.id)
	if v.story then Story.visit(v.story, self, n) self:leave(c) return end
	R.person(S, v.who).visits += 1
	if v.kind == "repair" then self:doRepair(c, n) elseif v.kind == "sell" then self:doBuyOld(c, n)
	elseif v.kind == "propose" then
		local d = { type = "ring", metal = "gold", gem = "sapphire", minQ = .6 }
		if R.level(S) < 3 then d.gem = "topaz" end
		d.pay = nice(R.worth(S, { type = "ring", metal = "gold", gem = d.gem, q = .7 }) * 1.35)
		self:doOrder(c, n, d, `I'm going to propose to Amara! It has to be a gold ring with a {d.gem}. Please, please don't tell her.`)
	else self:doSell(c, n) end
	self:leave(c)
end
local function hello(w) return R.pick(L[w].hi) end
function G:doRepair(c, n)
	local S, w = self.S, c.v.who
	local j = if c.v.first then { kind = "repair", who = w, rep = "polish", type = "ring", metal = "gold", gem = "garnet", pay = 60, due = 1 } else R.repairJob(S, w)
	if c.v.first then
		self:say(n, "Ay, you are so grown up! I am Lupe. I have been coming here since your mother stood behind that counter.")
		self:say(n, "My wedding ring lost its shine. Like my husband. Can you clean it for me? I come back for it today.")
	else self:say(n, hello(w)) end
	local a = self:choose(n, `{R.repairOf(j).name}: my {R.label(j)}. I pay {money(j.pay)}, and I need it by the end of {if j.due == S.day then "today" else "day " .. j.due}.`, { { "y", "Leave it with me", "go" }, { "n", "I can't do it now" } })
	if a == "y" then R.addJob(S, j) self:toast("New repair. Do it at the workbench in the back.") else R.feel(S, w, -4) end
end
function G:doOrder(c, n, d, text)
	local S, w = self.S, c.v.who local due = S.day + 2
	local a = self:choose(n, `{text} I pay {money(d.pay)}. By the end of day {due}.`, { { "y", `I'll make it ({R.stars(d.minQ)} stars or better, material about {money(R.matCost(S, d))})`, "go" }, { "m", `Ask for {money(nice(d.pay * 1.15))}` }, { "n", "Sorry, not this time" } })
	if a == "n" then return end
	if a == "m" then
		if chance(.55 + (R.person(S, w).mood - 50) / 150) then d.pay = nice(d.pay * 1.15) self:say(n, "Okay. But make it beautiful.")
		elseif self:choose(n, `No. {money(d.pay)} is what I have.`, { { "y", "Okay, deal", "go" }, { "n", "Then no" } }) == "n" then return end
	end
	d.kind, d.who, d.due = "order", w, due R.addJob(S, d) self:toast(`New order: {R.label(d)}, by day {due}.`)
end
function G:sold(it, p) local b = R.level(self.S) R.sell(self.S, it, p) self:sfx("cash") self.env.pop(p) self:toast(`Sold for {money(p)}`, "good") self:levelUp(b) end
-- Returns a price, "gone" when they walk out, or nil for no deal
function G:haggle(h, d)
	local S = self.S d.side, d.style = h.side, h.style
	d.lo = math.max(5, nice(if h.side == "sell" then h.now else h.now * .25))
	d.hi = nice(if h.side == "sell" then math.max(R.worth(S, d.it) * 1.9, h.now * 1.6) else h.now)
	d.v = nice(if h.side == "sell" then math.min(d.hi, h.now * 1.3) else h.now * .6)
	d.msg = if h.side == "sell" then `I can give you {money(h.now)}.` else `I want {money(h.now)} for it.`
	local SAID = { closer = { "Hmm. Meet me at ", "You are getting warmer. How about ", "Fine, let's say " }, toofar = { "No. My number is ", "That is too far. I can do ", "Not possible. Maybe " }, insult = { "Are you joking? Still ", "Do not insult me. It is " } }
	while true do
		d.now, d.left, d.max = h.now, h.left, h.max
		local a = self.env.ask("haggle", d) if type(a) ~= "table" then return nil end
		if a.look and d.old then self:look(d.old, d.title) continue end
		local o = tonumber(a.v) if not o or o ~= o then return nil end o = clamp(math.floor(o + .5), 1, 1e9) d.v = o
		if h.side == "buy" and o > S.cash then self:toast("You don't have that much.", "bad") continue end
		local r = R.offer(h, o)
		if r == "deal" or r == "final" then self:sfx("cash") if r == "final" then self:toast(`Last word: {money(h.price)}.`) end if h.side == "buy" and h.price > S.cash then return nil end return h.price end
		if r == "gone" then self:sfx("bad") self:toast(`{d.name} walks out.`, "bad") return "gone" end
		self:sfx(if r == "insult" then "bad" else "click") d.msg = R.pick(SAID[r]) .. money(h.now) .. "."
	end
end
function G:doSell(c, n)
	local S, w = self.S, c.v.who local it = R.choosePiece(S, w) self:say(n, hello(w))
	if not it then
		local empty = #R.shown(S) == 0 if empty then self:say(n, "Your cases are empty. How do you sell anything?") end
		local d = R.wish(S, w) return self:doOrder(c, n, d, `{if empty then "But maybe you can make it." else "I don't see what I want."} I'm looking for {R.a(d)}.`)
	end
	local l = R.buyerLimit(S, w, it)
	if it.price <= l * .97 then
		self:choose(n, `{R.pick(L[w].like)} The {R.label(it)}, for {money(it.price)}. I'll take it.`, { { "y", `Sell it for {money(it.price)}`, "go" } })
		R.feel(S, w, if it.price < l * .85 then 6 else 3) return self:sold(it, it.price)
	end
	local now = nice(l * R.rnd(.72, .86))
	local a = self:choose(n, `I like the {R.label(it)}. But {money(it.price)}? I was thinking {money(now)}.`, { { "h", "Let's talk about it", "go" }, { "y", `Take {money(now)}` }, { "n", "The price is the price" } })
	if a == "y" then R.feel(S, w, 5) return self:sold(it, now) end
	if a == "n" then if it.price <= l * 1.06 then self:say(n, "You're tough. Fine.") return self:sold(it, it.price) end self:say(n, "Then not today.") R.feel(S, w, -3) return end
	local r = self:haggle(R.startHaggle("sell", l, now, R.PEOPLE[w].style), { name = n, it = it, title = `Haggling with {n}`, note = `Worth about {money(R.worth(S, it))}. Your price: {money(it.price)}` })
	if type(r) == "number" then R.feel(S, w, if r < l * .9 then 5 else 1) self:sold(it, r) else R.feel(S, w, if r == "gone" then -10 else -3) end
end
-- Look at a piece with the tools. Returns true when the loupe was used.
function G:look(it, title, btn)
	local s = table.clone(it) s.fake = nil
	local a = self.env.ask("inspect", { it = s, title = title or R.label(it), signs = R.signs(self.S, it), list = if self.S.flags.vera then self.S.bulletin else {}, btn = btn })
	return type(a) == "table" and a.loupe == true
end
function G:doBuyOld(c, n)
	local S, w = self.S, c.v.who local o = R.oldPiece(S, w, c.v.set) self:say(n, R.pick(L[w].sell))
	local h = R.startHaggle("buy", o.floor, o.ask, R.PEOPLE[w].style) local title = `{n}'s {R.label(o.it)}`
	while true do
		local opts = { { "i", "Look at it with the loupe", "go" }, { "h", "Make an offer" } } if S.flags.vera then table.insert(opts, { "v", "Call Detective Vera: this is stolen" }) end table.insert(opts, { "n", "No, thanks" })
		local a = self:choose(n, `{R.A(o.it)}. {money(o.ask)}. (If it is real, it is worth about {money(o.seem)}.)`, opts)
		if a == "n" then return end
		if a == "i" then self:look(o.it, title) continue end
		if a == "v" then
			if o.it.hot then self:earned(120, "other") S.heat = math.max(0, S.heat - 10) S.rep = clamp(S.rep + 3, 0, 100) R.feel(S, w, -40) self:say(n, "You called who?") self:toast("It was on the list. Vera pays you $120, and the police trust you more.", "good")
			else R.feel(S, w, -25) S.rep = math.max(0, S.rep - 3) self:say(n, "Stolen? This was my aunt's! Everybody will hear about this.") self:toast("It was not stolen. That hurt your name.", "bad") end
			return
		end
		local show = table.clone(o.it) show.fake = nil
		local r = self:haggle(h, { name = n, it = show, old = o.it, title = `Buying from {n}`, note = `If it is real: about {money(o.seem)}` })
		if type(r) ~= "number" then R.feel(S, w, if r == "gone" then -8 else -1) return end
		local it = R.buyPiece(S, o.it, r) local real = R.worth(S, it)
		if it.fake then self:sfx("bad") self:toast(`You test it at the bench. {if it.fake == "plated" then "Cheap metal with gold paint" else "The stone is glass"}. Worth {money(real)}.`, "bad")
		elseif it.hot then S.heat += 2 self:toast("This one is on the police list. Melt it before anyone sees it.", "bad")
		else self:toast(`Real. Worth {money(real)}, you paid {money(r)}.`, if real > r then "good" else nil) end
		return
	end
end

-- ---------- Places in the shop
function G:play(games, it) -- hands-on work. Returns how well it went, 0.05 to 1
	local t0 = os.clock() local q = self.env.ask("craft", { games = games, it = it })
	if type(q) ~= "number" or q ~= q then q = .05 end
	if os.clock() - t0 < #games * 1.2 and not self.env.bot then q = .3 end -- nobody is that fast
	return clamp(q, .05, 1)
end
local function gamesFor(d) return if d.gem ~= "none" then { "melt", "hammer", "set", "polish" } else { "melt", "hammer", "polish" } end
function G:back(j) -- someone came in while you worked
	local c = self.line[1] return c ~= nil and (not self.S.crew or self.S.crew.job ~= "counter" or c.v.story ~= nil)
end
function G:workbench()
	local S = self.S local tab = if #S.jobs > 0 then "jobs" else "make"
	while true do
		local a = self.env.ask("bench", { tab = tab }) if type(a) ~= "table" then return end
		tab = a.tab or tab local worked = false
		local it = a.id and R.find(S.items, function(i) return i.id == a.id end) local j = a.job and R.find(S.jobs, function(j) return j.id == a.job end)
		if a.a == "repair" and j and j.kind == "repair" then
			local r = R.repairOf(j) local b, q = R.level(S), self:play(r.games, j) local p = R.finishRepair(S, j, q) self:sfx("cash") self.env.pop(p)
			self:toast(`{R.nameOf(j.who)} is {if q > .85 then "delighted" elseif q > .45 then "happy" else "not happy"}: +{money(p)}`, if q > .45 then "good" else "bad") self:pass(r.min) self:levelUp(b) worked = true
		elseif a.a == "deliver" and j and j.kind == "order" and R.ready(S, j) then
			local b = R.level(S) local p = R.finishOrder(S, j, R.ready(S, j)) self:sfx("cash") self.env.pop(p) self:toast(`Order delivered: +{money(p)}`, "good") self:levelUp(b)
		elseif a.a == "make" and type(a.d) == "table" and R.TYPES[a.d.type] and (a.d.metal == "gold" or a.d.metal == "silver") and R.GEMS[a.d.gem] then
			local d = { type = a.d.type, metal = a.d.metal, gem = a.d.gem }
			if R.canMake(S, d) then continue end local fast = a.fast and (S.made[d.type] or 0) >= 3
			local q = if fast then clamp(S.best[d.type] - R.rnd(.06, .16), .2, .9) else self:play(gamesFor(d), d)
			if R.canMake(S, d) then continue end
			local n = R.make(S, d, q) self:sfx("good") self:pass(if fast then 35 else 50) self:toast(`{R.starRow(q)} {R.label(n)}, worth {money(R.worth(S, n))}`, "good")
			if R.find(S.jobs, function(j) return R.fits(j, n) end) then tab = "jobs" end worked = true
		elseif a.a == "melt" and it and it.where ~= "case" and it.job ~= "alba" then if self:meltIt(it) then worked = true end
		elseif a.a == "look" and it then self:lookAt(it) if S.flags.albaDay == S.day and it.job == "alba" then return end end
		if worked and self:back() then self:toast(`{R.nameOf(self.line[1].v.who)} is here.`) return end
	end
end
function G:lookAt(it)
	if self:look(it) and it.star then Story.clue(self, "star") if it.star == "A0418" then Story.clue(self, "serial") end end
	if it.job == "alba" and self.S.flags.alba == "have" then Story.albaScene(self) end
end
function G:meltIt(it)
	local S = self.S local f = S.flags
	if it.job and it.star and not R.has(S.clues, if it.star == "A0418" then "serial" else "star") and self:choose("You", "Melt it without looking? Once it's melted, there is nothing left to see.", { { "l", "Look at it first", "go" }, { "m", "Just melt it" } }) == "l" then self:lookAt(it) return false end
	self:play({ "melt" }, it) local out = R.melt(S, it) if it.hot and not f.back then S.heat += 2 end
	if it.job == "j1" then
		S.metal.gold = R.round1(S.metal.gold - out.g) f.bar = R.round1((f.bar or 0) + out.g)
		if not R.find(S.items, function(x) return x.job == "j1" end) then f.j1 = "melted" self:toast("All three rings are melted. Take the gold to locker 7 at the bus stop.") end
	else
		if it.job == "j2" then f.j2 = "melted" end
		self:toast(if out.g > 0 then `You got {out.g} g of {out.metal}{if out.gem then ` and a {out.gem}` else ""}.` else "Cheap metal. Nothing worth keeping.", if out.g > 0 then "good" else "bad")
	end
	self:pass(15) return true
end
function G:cases()
	local S = self.S
	while true do
		local a = self.env.ask("cases", {}) if type(a) ~= "table" then return end
		local it = R.find(S.items, function(i) return i.id == a.id end) if not it then continue end
		if a.a == "out" and it.where == "case" then it.where = "bag"
		elseif a.a == "price" and tonumber(a.price) and it.where ~= "safe" and it.where ~= "back" then
			if it.where == "bag" then
				if it.hot then self:toast("Anyone could recognize it here. Melt it first.", "bad") continue end
				if #R.shown(S) >= R.slots(S) then self:toast("The cases are full.", "bad") continue end
			end
			local w = R.worth(S, it) it.price = clamp(math.floor(tonumber(a.price)), math.max(1, math.floor(w * .4)), math.floor(w * 2.2) + 5) it.where = "case" self:sfx("click")
		elseif a.a == "all" then end
	end
end
function G:books()
	local S = self.S
	while true do
		local a = self.env.ask("books", { room = R.washRoom(S) }) if type(a) ~= "table" then return end
		if a.a == "wash" and tonumber(a.v) and a.v >= 1 and S.dirty > 0 then local h = R.wash(S, a.v) self:sfx("cash") self:toast(if h > 0 then `Clean, but it looks strange. Police attention +{h}` else "Clean money.", if h > 0 then "bad" else "good")
		elseif a.a == "debt" and S.debt > 0 and S.cash >= math.min(1000, S.debt) then local n = math.min(1000, S.debt) S.cash -= n S.debt -= n S.today.debt += n self:sfx("cash") if S.debt <= 0 then self:toast("The debt is gone. The shop is yours.", "good") end
		elseif a.a == "crew" and S.crew and (a.v == "counter" or a.v == "bench" or a.v == "off") then S.crew.job = a.v
		elseif a.a == "hire" and S.flags.nicoLater then S.crew = { job = "counter" } S.flags.nicoLater = nil self:toast("Nico starts now.") end
	end
end
function G:chucho()
	local S = self.S if S.min > 1200 then return self:say("Chucho's Metals", "A sign on the door: open 8 am to 8 pm.") end
	local hi = R.pick(L.chucho)
	while true do
		local a = self.env.ask("chucho", { hi = hi }) if type(a) ~= "table" then return end
		local lv = R.level(S)
		local function buy(c, k) if S.cash < c then self:toast("Not enough clean cash.", "bad") return false end S.cash -= c S.today[k] += c self:sfx("cash") return true end
		if a.a == "metal" and (a.m == "gold" or a.m == "silver") and (a.n == 4 or a.n == 10 or a.n == 14 or a.n == 30 or a.n == 60) then
			if buy(math.floor(R.metalPrice(S, a.m) * a.n + .5), "materials") then S.metal[a.m] = R.round1(S.metal[a.m] + a.n) end
		elseif a.a == "gem" and R.GEMS[a.k] and a.k ~= "none" and R.GEMS[a.k].lvl <= lv then if buy(R.GEMS[a.k].cost, "materials") then S.gems[a.k] += 1 end
		elseif a.a == "sell" and S.metal.gold >= 5 then local m = math.floor(5 * S.gold * .92 + .5) S.metal.gold = R.round1(S.metal.gold - 5) S.cash += m S.today.other += m self:sfx("cash")
		elseif a.a == "upg" and R.UPG[a.k] and not S.upg[a.k] and R.UPG[a.k].lvl <= lv then if buy(R.UPG[a.k].cost, "tools") then S.upg[a.k] = 1 self.env.shop() self:sfx("good") self:toast(`{R.UPG[a.k].name}: ready in your shop`, "good") end end
	end
end
function G:safe()
	local S = self.S
	while true do
		local a = self.env.ask("safe", {}) if type(a) ~= "table" then return end
		if a.a == "letter" then self.env.ask("letter", {}) continue end
		local it = R.find(S.items, function(i) return i.id == a.id and i.where ~= "case" end)
		if it and (a.to == "bag" or a.to == "safe" or a.to == "back" and S.flags.back) then it.where = a.to self:sfx("click") end
	end
end
function G:stairs()
	local S = self.S if #self.line > 0 then return self:toast("There is someone in the shop.") end
	local v = R.find(S.queue, function(v) return v.story ~= nil end)
	if v and S.min < R.CLOSE + 60 then self:toast("Not yet. Someone is about to come in.") v.t = math.min(v.t, S.min) return end
	if S.phone and not self.ringing then S.min = math.max(S.min, S.phone.t) return end
	if self.ringing then return self:toast("The phone is ringing.") end
	local t = if S.min < R.CLOSE then "Go to bed now? You lose the customers who are still coming today." elseif self:nightWork() then "Go to bed? Teo is still waiting in the alley tonight." elseif S.dirty > 0 then `Go to bed? You still have {money(S.dirty)} of dirty cash you could write in the books.` else "Go to bed and finish the day?"
	if self:choose("", t, { { "y", "Go to bed", "go" }, { "n", "Not yet" } }) == "y" then self:night() end
end
function G:startDay() R.planDay(self.S) Story.planStory(self.S) end
function G:night(forced)
	local S = self.S self.line = {} self:lineChanged() self.ringing = false self.env.fade(if forced then "You fall asleep at midnight" else "Good night")
	local d = R.endDay(S) self:startDay() self.env.home() self.env.push() self.env.save() self.env.ask("dayend", d)
	if S.heat >= 65 and chance(.5) then
		local h = R.filter(S.items, function(i) return i.hot and i.where ~= "back" and i.job ~= "alba" end) local f = math.floor(S.dirty * .4)
		S.items = R.filter(S.items, function(i) return not table.find(h, i) end) S.dirty -= f S.heat -= 25 self:sfx("alert")
		self:say("Detective Vera", `Police! Too many strange sales, too many stories. We take {if #h > 0 then "the stolen pieces" else "nothing from the safe"}{if f > 0 then ` and {money(f)} you can't explain` else ""}.`)
	end
	if S.flags.alba == "done" and not S.flags.ended then Story.ending(self) end
	self.env.ask("news", {}) self.env.save()
end
function G:caught(ran)
	local S = self.S if not self:hotOnMe() then return end local n = "Officer Pardo" local price = if ran then 300 else 150
	local opts = { { "bribe", `“Maybe you dropped this.” ({money(price)})`, nil, S.cash + S.dirty < price }, { "show", "Open the bag" } } if not ran then table.insert(opts, 1, { "run", "Run!", "bad" }) end
	local c = self:choose(n, if ran then "Got you. Why do honest people run?" else "Good evening. Late for a walk. What is in the bag?", opts)
	if c == "run" then S.heat = clamp(S.heat + 8, 0, 100) self.env.chase(true) return end
	if c == "bribe" then
		local d = math.min(S.dirty, price) S.dirty -= d S.cash -= price - d self:say(n, "Ah, yes. My wallet. Go home, it's cold.") S.heat = clamp(S.heat + 2, 0, 100)
	else
		local hot = R.filter(S.items, function(i) return i.hot and i.where == "bag" end) local f = S.flags
		if R.find(hot, function(i) return i.job == "alba" end) then self:say(n, "A necklace. Pretty. My wife likes green too. Is it your mother's? Okay. Go home, kid.")
		else
			S.items = R.filter(S.items, function(i) return not table.find(hot, i) end)
			if f.j1 == "have" or f.j1 == "melted" then f.bar = 0 f.j1 = "done" S.trust -= 2 end
			if R.find(hot, function(i) return i.job == "j2" end) then f.j2 = "no" S.trust -= 2 end
			S.cash -= 250 S.heat = clamp(S.heat + 22, 0, 100) self:sfx("bad") self:say(n, "I know what this is. I keep it, and you pay the fine. Next time I write your name down.") self:toast("You lost it all. Fine: $250. The Godmother is not happy.", "bad")
		end
	end
	self.env.chase(false)
end

local USE = {
	cust = function(g) local c = g:front() if c then g:serve(c) end end,
	sign = function(g) local S = g.S if S.min >= R.CLOSE then return g:toast("It's late. The shop opens tomorrow at 8.") end S.open = not S.open g:sfx("click") g.env.shop() g:toast(if S.open then "The shop is open." else "The shop is closed.") end,
	bench = G.workbench, case = G.cases, books = G.books, chucho = G.chucho, safe = G.safe, bed = G.stairs,
	phone = function(g)
		local S = g.S if not g.ringing then return g:say("The phone", if S.flags.vera then "The line is quiet. Detective Vera's card is stuck under it." else "The line is quiet.") end
		local p = S.phone g.ringing = false S.phone = p.next Story.call(p.id, g)
	end,
	frame = function(g)
		local a = g.env.ask("inspect", { it = { type = "ring", metal = "gold", gem = "garnet", q = 1 }, title = "Mom's wedding ring", list = {}, signs = { loupe = { "Inside it says “R & R 0714”.", "Rosa and Ramón. The date they got married." }, magnet = "The magnet does nothing. Of course.", scale = "It weighs 4.1 g. It feels like more." } })
		if type(a) == "table" and a.loupe then g.S.flags.code = true end
	end,
	back = function(g)
		local S = g.S if S.flags.back then return end
		while true do
			local a = g.env.ask("keypad", {}) if type(a) ~= "table" then return end
			if a.v == "0714" then S.flags.back = true g.env.shop() g:sfx("good") g:toast("The back room is open.", "good") return g:say("You", "It smells like him in here. Coffee and metal polish.") end
			g:sfx("bad") g:toast("Wrong code.", "bad")
		end
	end,
	wall = function(g) if not g.S.flags.back then return end g:say("You", "Photos, red string, newspaper pages. Dad was not hiding from the police. He was working.") g:say("You", "AURUM. ALBA. INSURANCE. WHO PAYS? And in the corner, his old camera, with film in it.") Story.clue(g, "wall") end,
	stool = function(g)
		local S = g.S if S.min < R.CLOSE and not S.open then return g:toast("Open the shop first.") end if #g.line > 0 and S.min < R.CLOSE and g:front() then return g:toast("Someone is waiting at the counter.") end
		local to, ph = 9999, S.phone and S.phone.t
		for _, v in S.queue do if not R.find(g.line, function(c) return c.v == v end) then to = math.min(to, math.max(v.t, S.min + 5)) end end
		for _, c in g.line do to = math.min(to, math.max(c.since, S.min + 1)) end
		if ph and ph > S.min then to = math.min(to, ph) end if S.min < R.CLOSE then to = math.min(to, R.CLOSE) end
		if to > 9000 then to = if S.min < 1172 and g:nightWork() then 1172 else math.min(S.min + 60, 1430) end
		g:pass(math.max(5, to - S.min), "You wait...")
	end,
	cafe = function(g)
		local S = g.S if S.min > 1320 then return g:say("Café Luna", "Closed.") end
		if g:choose("Café Luna", "Coffee is $6. Gossip is free with the coffee.", { { "y", "Buy a coffee", "go", S.cash < 6 }, { "n", "No, thanks" } }) == "n" then return end S.cash -= 6 S.today.other -= 6
		g:say("The barista", if chance(.65) and S.tip then `You sell gold, right? I heard this for tomorrow: “{S.tip[1]}.” So gold goes {if S.tip[2] > 1 then "up" elseif S.tip[2] < -1 then "down" else "nowhere"}, I guess.` else R.pick(L.cafe))
	end,
	aurum = function(g) g:say("You", if R.has(g.S.clues, "pin") then "The same star is on every price tag, so small you'd never see it." else `The cheapest ring is {money(4900)}. The guard is already looking at me.`) end,
	locker = function(g) Story.locker(g) end,
	teo = function(g) if g.S.min >= 1170 and g:nightWork() then Story.teo(g) end end,
	notebook = function(g) g.env.ask("notebook", { clues = Story.CLUES }) end,
	letter = function(g) g.env.ask("letter", {}) end,
}
G.KINDS = USE
function G:use(k) if USE[k] then self:run(function() USE[k](self) end) end end
return G
