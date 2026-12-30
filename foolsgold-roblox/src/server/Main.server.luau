-- Gives every player a shop, runs their day and saves their game.
local Players, RS, DSS, HS = game:GetService("Players"), game:GetService("ReplicatedStorage"), game:GetService("DataStoreService"), game:GetService("HttpService")
local Shared = RS:WaitForChild("Shared") local R, Pieces = require(Shared.Rules), require(Shared.Pieces) local Game = require(script.Parent.Game)
local Ev, Do = RS.Remotes.Ev, RS.Remotes.Do
local Shops, Street = workspace:WaitForChild("Shops"), workspace:WaitForChild("Street") local sessions, VERSION = {}, 1
local okStore, store = pcall(function() return DSS:GetDataStore("FoolsGold_v1") end) if not okStore then store = nil end

-- ---------- Saving. A game that could not be loaded is never saved over.
local function load(p)
	if not store then return nil, false end
	for try = 1, (if game:GetService("RunService"):IsStudio() then 1 else 4) do local ok, d = pcall(function() return store:GetAsync("p" .. p.UserId) end) if ok then return d, true end task.wait(try) end return nil, false
end
local function save(s)
	if not s.canSave or not store then return end s.lastSave = os.clock() s.g.S.seen = os.time() local id = HS:GenerateGUID(false) s.saveId = id
	local data = HS:JSONDecode(HS:JSONEncode(s.g.S))
	for try = 1, 3 do if s.saveId ~= id then return end local ok, e = pcall(function() store:SetAsync("p" .. s.p.UserId, data) end) if ok then return end warn("Save failed:", e) task.wait(try * 2) end
end
local function fix(S) -- saves from older versions get what is new
	local n = R.newGame() for k, v in n do if S[k] == nil then S[k] = v end end for k, v in n.gems do S.gems[k] = S.gems[k] or v end for k, v in n.today do S.today[k] = S.today[k] or v end
	return S
end

-- ---------- What the shop looks like
local function shopLook(s)
	local S, m = s.g.S, s.shop local up = m.Up
	for _, u in up:GetChildren() do local on = S.upg[u.Name] ~= nil for _, d in u:GetDescendants() do
		if d:IsA("BasePart") then if d:GetAttribute("T") == nil then d:SetAttribute("T", d.Transparency) d:SetAttribute("C", d.CanCollide) end d.Transparency = if on then d:GetAttribute("T") else 1 d.CanCollide = on and d:GetAttribute("C") elseif d:IsA("Light") or d:IsA("SurfaceGui") then d.Enabled = on end end end
	for _, d in m:GetChildren() do if d:IsA("BasePart") then
		if d:GetAttribute("Wall") then d.Color = Color3.fromHex(if S.upg.paint then "2f5d4c" else "d9c3a0") elseif d:GetAttribute("Floor") then d.Material = if S.upg.floor then Enum.Material.Marble else Enum.Material.WoodPlanks d.Color = Color3.fromHex(if S.upg.floor then "ece6dc" else "8a5a38") d.Reflectance = if S.upg.floor then .08 else 0 end end end
	local back, open = m.BackDoor, S.flags.back == true if s.back ~= open then s.back = open local c = m.Origin.CFrame back.CFrame = if open then c * CFrame.new(5.2, 4.5, 50.4) * CFrame.Angles(0, math.rad(90), 0) else c * CFrame.new(8, 4.5, 47.5) m.KeyLight.Color = Color3.fromHex(if open then "4aff7a" else "ff4a4a") end
	m.OpenSign.Color = Color3.fromHex(if S.open then "1d6b4a" else "8c1d2c") for _, g in m.OpenSign:GetChildren() do if g:IsA("SurfaceGui") then g.Label.Text = if S.open then "OPEN" else "CLOSED" end end
end
local function caseLook(s) -- the pieces on show
	local S, key = s.g.S, {} local l = R.shown(S) table.sort(l, function(a, b) return a.id < b.id end) for _, i in l do table.insert(key, i.id) end key = table.concat(key, ",") if key == s.caseKey then return end s.caseKey = key
	local f = s.shop:FindFirstChild("Pieces") if f then f:Destroy() end f = Instance.new("Folder") f.Name = "Pieces" local n = 0
	for _, i in l do n += 1 local c = s.shop:FindFirstChild("Slot" .. n, true) if not c then break end local m = Pieces.new(i, .95) m:PivotTo(c.CFrame * CFrame.new(0, .72, 0)) m.Parent = f end f.Parent = s.shop
end
local function board(s) local l = s.p:FindFirstChild("leaderstats") if l then l.Cash.Value = math.floor(s.g.S.cash) l.Level.Value = R.level(s.g.S) end end

local function free() for _, m in Shops:GetChildren() do if m:GetAttribute("Owner") == 0 then return m end end end
local function release(m) m:SetAttribute("Owner", 0) m.NameSign.Text.Label.Text = "Shop for rent" local f = m:FindFirstChild("Pieces") if f then f:Destroy() end for _, u in m.Up:GetChildren() do for _, d in u:GetDescendants() do if d:IsA("BasePart") then d.Transparency = 1 d.CanCollide = false elseif d:IsA("Light") or d:IsA("SurfaceGui") then d.Enabled = false end end end end
for _, m in Shops:GetChildren() do for _, u in m.Up:GetChildren() do for _, d in u:GetDescendants() do if d:IsA("BasePart") then d:SetAttribute("T", d.Transparency) d:SetAttribute("C", d.CanCollide) end end end release(m) end

local function begin(p, shop)
	shop:SetAttribute("Owner", p.UserId) shop.NameSign.Text.Label.Text = p.DisplayName .. "'s Jewelry"
	local data, loaded = load(p) if not p.Parent then release(shop) return end
	local s = { p = p, shop = shop, canSave = loaded, asks = 0, lastSave = os.clock() } local env = {}
	local function send(...) if p.Parent then Ev:FireClient(p, ...) end end
	function env.push()
		if not s.g then return end local S = s.g.S local text, key = s.g:goal() local c = s.g:front()
		send("state", S, { goal = text, at = key, front = c and c.v.id or nil, ringing = s.g.ringing, teo = S.min >= 1170 and s.g:nightWork(), night = S.min > 1185, hot = s.g:hotOnMe(), busy = s.g.busy > 0 }) caseLook(s) board(s)
	end
	function env.ask(kind, d)
		s.asks += 1 local id = s.asks env.push() s.wait = { id = id, th = coroutine.running(), kind = kind } send("ask", id, kind, d) return coroutine.yield()
	end
	function env.toast(t, k) send("toast", t, k) end function env.sfx(n) send("sfx", n) end function env.look(id) send("look", id) end function env.pop(n) send("pop", n) end function env.level(l, t, x) send("level", l, t, x) end function env.chase(on) send("chase", on) end
	function env.done() send("done") end function env.fade(t) send("fade", t) task.wait(.9) end function env.shop() shopLook(s) end
	function env.line(l) Ev:FireAllClients("line", shop:GetAttribute("Index"), l) s.line = l end
	function env.save() task.spawn(save, s) end
	function env.home() local c = p.Character if c and c.PrimaryPart then c:PivotTo(shop.Home.CFrame) end end
	local new = data == nil or data.v ~= VERSION s.g = Game.new(env, if new then R.newGame() else fix(data)) sessions[p] = s local S = s.g.S
	if new then s.g:startDay() end shopLook(s) env.home() Ev:FireClient(p, "shop", shop) for _, o in sessions do if o.line then send("line", o.shop:GetAttribute("Index"), o.line) end end env.push()
	if not loaded then env.toast("Your game could not be loaded or saved right now. You can play, but this visit will not be saved.", "bad") end
	s.g:run(function()
		if new then env.ask("letter", { first = true })
		elseif S.crew and S.seen then local h = math.clamp((os.time() - S.seen) / 3600, 0, 8) local n = math.floor(h * 12 * R.level(S)) if n >= 10 then S.cash += n env.ask("away", { n = n, h = h }) end end
	end)
end
local function join(p)
	local ls = Instance.new("Folder") ls.Name = "leaderstats" for _, n in { "Cash", "Level" } do local v = Instance.new("IntValue") v.Name = n v.Parent = ls end ls.Parent = p
	p.CharacterAdded:Connect(function(c) c:WaitForChild("HumanoidRootPart", 10) task.wait(.1) local s = sessions[p] if s and c.Parent then c:PivotTo(s.shop.Home.CFrame) end end)
	local m = free() while not m and p.Parent do Ev:FireClient(p, "toast", "All the shops are taken. You get the next free one.") task.wait(10) m = free() end if m and p.Parent then begin(p, m) end
end
local function leave(p) local s = sessions[p] if not s then return end sessions[p] = nil s.g.alive = false Ev:FireAllClients("line", s.shop:GetAttribute("Index"), {}) release(s.shop) save(s) end
Players.PlayerAdded:Connect(join) Players.PlayerRemoving:Connect(leave) for _, p in Players:GetPlayers() do task.spawn(join, p) end
game:BindToClose(function() local n = 0 for _, s in sessions do n += 1 task.spawn(function() save(s) n -= 1 end) end local t = os.clock() while n > 0 and os.clock() - t < 25 do task.wait(.1) end end)

-- ---------- Players use things
local function near(s, part, d) local c = s.p.Character local r = c and c:FindFirstChild("HumanoidRootPart") return r and part and (r.Position - part.Position).Magnitude < d end
local function use(p, prompt) local s, k = sessions[p], prompt.Parent:GetAttribute("Kind") if not s or not k then return end if prompt:IsDescendantOf(Shops) and not prompt:IsDescendantOf(s.shop) then return end s.g:use(k) end
for _, d in workspace:GetDescendants() do if d:IsA("ProximityPrompt") then d.Triggered:Connect(function(p) use(p, d) end) end end
Do.OnServerEvent:Connect(function(p, what, a, b)
	local s = sessions[p] if not s then return end
	if what == "answer" then local w = s.wait if w and w.id == a then s.wait = nil task.spawn(w.th, b) end
	elseif what == "notebook" or what == "letter" then s.g:use(what)
	elseif what == "caught" then if s.g.S.min > 1185 and os.clock() - (s.caughtAt or 0) > 3 and not near(s, s.shop.Home, 24) then s.caughtAt = os.clock() s.g:run(function() s.g:caught(a == true) end) end
	elseif what == "reset" and a == "yes" and s.g.busy == 0 then local g = Game.new(s.g.env, R.newGame()) s.g.alive = false s.g = g s.back = nil s.caseKey = nil g:startDay() g.env.line({}) shopLook(s) g.env.home() g.env.push() save(s) g:run(function() g.env.ask("letter", { first = true }) end) end
end)

-- ---------- Time
local acc, pushT = 0, 0
game:GetService("RunService").Heartbeat:Connect(function(dt)
	acc += dt if acc < .25 then return end local step = math.min(acc, 1) acc = 0 pushT += step local push = pushT >= 1 if push then pushT = 0 end
	for _, s in sessions do task.spawn(function() s.g:tick(step, near(s, s.shop.Spots.Spot_cust, 14)) if push and s.g.busy == 0 then s.g.env.push() end if os.clock() - s.lastSave > 120 then save(s) end end) end
end)
