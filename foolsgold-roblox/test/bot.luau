-- A bot plays the shop rules and the story without Roblox. lune run test/bot [runs]
local process = require("@lune/process")
local R = require("../src/shared/Rules")
local Game = require("../src/server/Game")
local function play(seed, mode, days)
	R.seed(seed) local rng = { NextNumber = function() return math.random() end, NextInteger = function(_, a, b) return math.random(a, math.max(a, b)) end } local g, stats = nil, { asks = 0, kinds = {} } local st = {}
	local function answer(kind, d)
		local S = g.S stats.asks += 1 stats.kinds[kind] = (stats.kinds[kind] or 0) + 1
		assert(stats.asks < 40000, "endless loop in " .. kind)
		if kind == "choose" then
			assert(#d.opts > 0) for _, o in d.opts do assert(type(o[1]) == "string" and type(o[2]) == "string", "bad option") end
			if mode == "no" and d.text:find("Three gold rings") then return "no" end
			if d.text:find("If it is real") then st.n = (st.n or 0) + 1 return if st.n % 3 == 0 then "n" elseif st.n % 3 == 1 then "i" else "h" end
			local on = R.filter(d.opts, function(o) return not o[4] end) if rng:NextNumber() < .2 and not d.text:find("bed") and not d.text:find("rings") then return on[rng:NextInteger(1, #on)][1] end
			for _, o in on do if o[3] == "go" then return o[1] end end return on[1][1]
		elseif kind == "haggle" then return if rng:NextNumber() < .15 then nil else { v = rng:NextInteger(d.lo, d.hi) }
		elseif kind == "inspect" then return { loupe = true }
		elseif kind == "craft" then return .7 + rng:NextNumber() * .25
		elseif kind == "keypad" then return { v = "0714" }
		elseif kind == "bench" then
			st.b = (st.b or 0) + 1 if st.b > 6 then st.b = 0 return nil end
			for _, i in S.items do if i.job == "alba" and S.flags.alba == "have" then return { a = "look", id = i.id } end end
			for _, i in S.items do if i.where == "bag" and (i.hot or i.fake) and i.job ~= "alba" then return { a = "melt", id = i.id, tab = "melt" } end end
			for _, j in S.jobs do if j.kind == "repair" then return { a = "repair", job = j.id } elseif R.ready(S, j) then return { a = "deliver", job = j.id } elseif not R.canMake(S, j) then return { a = "make", d = j } end end
			if S.flags.j2 == "melted" and S.metal.gold >= 4 then return { a = "make", d = { type = "ring", metal = "gold", gem = "none" } } end
			if #S.items < R.slots(S) then for _ = 1, 12 do local d = { type = R.pick(R.TYPE_LIST), metal = R.pick({ "silver", "gold" }), gem = R.pick(R.GEM_LIST) } if not R.canMake(S, d) then return { a = "make", d = d, fast = rng:NextNumber() < .3 } end end end
			st.b = 0 return nil
		elseif kind == "cases" then for _, i in S.items do if i.where == "bag" and not i.hot and not i.fake and #R.shown(S) < R.slots(S) and not (S.flags.j2 == "melted" and i.type == "ring") then return { a = "price", id = i.id, price = R.worth(S, i) * R.rnd(.95, 1.25) } end end return nil
		elseif kind == "books" then if S.dirty > 0 and d.room > 0 then return { a = "wash", v = math.min(S.dirty, d.room) } end return nil
		elseif kind == "chucho" then
			st.c = (st.c or 0) + 1 if st.c > 8 then st.c = 0 return nil end
			for _, k in R.UPG_LIST do if not S.upg[k] and R.UPG[k].lvl <= R.level(S) and S.cash > R.UPG[k].cost * 2.2 then return { a = "upg", k = k } end end
			for _, j in S.jobs do if j.gem and j.gem ~= "none" and S.gems[j.gem] < 1 and S.cash > R.GEMS[j.gem].cost then return { a = "gem", k = j.gem } end end
			if S.metal.gold < 9 and S.cash > 900 then return { a = "metal", m = "gold", n = 14 } end if S.metal.gold < 9 and S.cash > 420 then return { a = "metal", m = "gold", n = 4 } end if S.metal.silver < 25 and S.cash > 150 then return { a = "metal", m = "silver", n = 30 } end
			local k = R.GEM_LIST[1 + math.min(5, R.level(S) + 1)] if k and R.GEMS[k].lvl <= R.level(S) and S.gems[k] < 1 and S.cash > R.GEMS[k].cost * 4 then return { a = "gem", k = k } end st.c = 0 return nil
		end return nil
	end
	local no = function() end local env env = { bot = true, ask = function(k, d) return answer(k, d) end, toast = no, sfx = no, fade = no, line = no, push = no, done = no, save = no, home = no, shop = no, level = no, pop = no, look = no, chase = no }
	g = Game.new(env, R.newGame()) g:startDay() local S, n, last, same, cash = g.S, 0, "", 0, {}
	while S.day <= days do
		n += 1 for _ = 1, 8 do g:tick(.25, true) end
		local _, k = g:goal() local d0 = S.day
		if S.min < R.CLOSE and S.open and not g:front() and not g.ringing and S.day > 1 and (st.shop ~= S.day * 10 + math.floor(S.min / 200)) then st.shop = S.day * 10 + math.floor(S.min / 200) k = "chucho" end
		if n % 40 == 0 then k = R.pick({ "case", "safe", "cafe", "aurum", "locker", "notebook", "frame" }) end
		if rng:NextNumber() < .02 and S.min > 1185 and g:hotOnMe() then g:run(function() g:caught(rng:NextNumber() < .5) end) end
		g:use(k) if g.err then error(`{g.err} at {k} day {S.day}`) end
		if S.day ~= d0 then table.insert(cash, math.floor(S.cash)) end
		local key = `{S.day},{math.floor(S.min / 30)},{k},{#S.items},{math.floor(S.cash)}` same = if key == last then same + 1 else 0 last = key
		assert(same < 300, `stuck at {k} day {S.day} min {S.min} line {#g.line}`)
		for m, v in S.metal do assert(v >= -.01, m .. " below zero") end for m, v in S.gems do assert(v >= 0, m .. " below zero") end
	end
	return S, cash
end
local N = tonumber(process.args[1]) or 60 local ends, med = {}, {}
for i = 1, N do
	local S, cash = play(i, if i % 2 == 0 then "no" else "yes", 15) local k = `{S.flags.albaEnd} clues{#S.clues}` ends[k] = (ends[k] or 0) + 1 assert(S.flags.ended, "no ending in run " .. i)
	for d, c in cash do med[d] = med[d] or {} table.insert(med[d], c) end
end
local o = {} for d, l in med do table.sort(l) o[d] = l[math.ceil(#l / 2)] end print("cash each morning, middle run:", table.concat(o, " ")) for k, v in ends do print(k, v) end
R.seed(5) local S, c = play(777, "yes", 60) print("day 60: cash", R.money(S.cash), "level", R.level(S), "earned", R.money(S.earned), "debt", R.money(S.debt)) print("ok")
