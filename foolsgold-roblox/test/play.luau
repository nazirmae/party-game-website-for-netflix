-- Runs the finished place with a bot that walks, uses things and presses the real buttons.
-- lune run test/play [days] [seed] [pictures folder]
local process, fs, serde, rbx = require("@lune/process"), require("@lune/fs"), require("@lune/serde"), require("@lune/roblox") local M = require("./mock")
local DAYS, SEED, SHOTS = tonumber(process.args[1]) or 12, tonumber(process.args[2]) or 1, process.args[3] math.randomseed(SEED) local V3, CF = rbx.Vector3, rbx.CFrame local raw = M.raw
local W, H = tonumber(process.args[4]) or 1280, tonumber(process.args[5]) or 720
local sv = M.load("FoolsGold.rbxl") local store, fail = {}, false
-- services
local function svc(n, extra) local o = sv[n] or M.new(n) if extra then raw[o].special = extra end sv[n] = o return o end
svc("Players") svc("Lighting") svc("ReplicatedStorage") svc("Workspace")
local RS = { Heartbeat = M.signal(), RenderStepped = M.signal(), IsStudio = function() return false end } sv.RunService = RS :: any
sv.HttpService = { GenerateGUID = function() return tostring(math.random()) end, JSONEncode = function(_, t) M.copy(t, "save") return serde.encode("json", t) end, JSONDecode = function(_, s) return serde.decode("json", s) end } :: any
sv.DataStoreService = { GetDataStore = function() return { GetAsync = function(_, k) M.task.wait(.1) if fail then error("DataStore down") end return store[k] and serde.decode("json", store[k]) end, SetAsync = function(_, k, v) M.task.wait(.1) store[k] = serde.encode("json", v) M.saves = (M.saves or 0) + 1 end } end } :: any
local UIS = { InputBegan = M.signal(), InputEnded = M.signal(), InputChanged = M.signal(), KeyboardEnabled = W > 900, TouchEnabled = W <= 900, GamepadEnabled = false, GetLastInputType = function() return if W > 900 then rbx.Enum.UserInputType.MouseMovement else rbx.Enum.UserInputType.Touch end, GetFocusedTextBox = function() return nil end }
local Ev, Do = sv.ReplicatedStorage.Remotes.Ev, sv.ReplicatedStorage.Remotes.Do
-- a player
local function player(id, name)
	local p = M.new("Player") raw[p].Name = name raw[p].v.UserId = id raw[p].v.DisplayName = name local c = M.new("Model") c.Name = name local r = M.new("Part") r.Name = "HumanoidRootPart" r.Parent = c c.PrimaryPart = r c.Parent = sv.Workspace raw[p].v.Character = c for _, n in { "PlayerGui", "PlayerScripts" } do local g = M.new(n) g.Parent = p end return p
end
local me = player(101, "Tester")
local client = table.clone(sv) client.UserInputService = UIS client.TextChatService = (function() local t = M.new("TextChatService") for _, n in { "ChatWindowConfiguration", "ChatInputBarConfiguration" } do local c = M.new(n) c.Parent = t end return t end)() client.TweenService = { Create = function(_, o, _, props) return { Play = function() for k, v in props do o[k] = v end end } end } client.GuiService = { GetGuiInset = function() return rbx.Vector2.new(0, 58) end } :: any
local cp = setmetatable({ LocalPlayer = me }, { __index = function(_, k) return sv.Players[k] end }) client.Players = cp :: any
local cam = M.new("Camera") cam.CFrame = CF.new(0, 6, 40) raw[sv.Workspace].v.CurrentCamera = cam
raw[Ev].special = {} local lastAsk = nil
local mt = getmetatable(Ev) local oldIndex = mt.__index
mt.__index = function(o, k)
	if k == "GetPlayers" then return function() return {} end elseif k == "AbsoluteSize" and raw[o].class == "ScreenGui" then return rbx.Vector2.new(W, H) elseif k == "AbsoluteContentSize" then return rbx.Vector2.new(400, 300) elseif k == "AbsolutePosition" then return rbx.Vector2.new(0, 0) elseif k == "AbsoluteSize" then return rbx.Vector2.new(100, 30) end
	if k == "FireClient" then return function(_, p, ...) local a = {} for i = 1, select("#", ...) do a[i] = M.copy((select(i, ...)), "FireClient") end if p == me then if a[1] == "ask" then lastAsk = a end M.task.defer(function() Ev.OnClientEvent:Fire(table.unpack(a, 1, 6)) end) end end elseif k == "FireAllClients" then return function(_, ...) local a = { ... } M.task.defer(function() Ev.OnClientEvent:Fire(table.unpack(a)) end) end elseif k == "FireServer" then return function(_, ...) local a = { ... } local n = select("#", ...) for i = 1, n do M.copy(a[i], "FireServer") end M.task.defer(function() Do.OnServerEvent:Fire(me, table.unpack(a, 1, n)) end) end end
	return oldIndex(o, k)
end
local senv = M.env(sv) local cenv = M.env(client) M.task.spawn(function() M.run(sv.ServerScriptService.Server.Main, senv) end)
local cs = sv.StarterPlayer.StarterPlayerScripts.Client
-- the size of the screen: enough layout for what the scripts read
local function setup() local g = me.PlayerGui:FindFirstChild("Game") if g then raw[g].v.AbsoluteSize = rbx.Vector2.new(W, H) local s = raw[g].changed.AbsoluteSize if s then s:Fire() end end end
M.task.spawn(function() M.run(cs.Main, cenv) end) setup() raw[me].parent = sv.Players table.insert(raw[sv.Players].kids, me) sv.Players.PlayerAdded:Fire(me)
local root = me.Character.HumanoidRootPart
-- ---------- the bot
local gui = nil local function vis(o) while o and raw[o].class ~= "ScreenGui" do if raw[o].v.Visible == false then return false end o = o.Parent end return true end
local function screen() local g = me.PlayerGui:FindFirstChild("Game") return g and g.Root.Screens:GetChildren()[1] end
local function buttons(s) local l = {} for _, b in s:GetDescendants() do if b:IsA("TextButton") and b.Active and raw[b].sig.Activated and vis(b) then table.insert(l, b) end end return l end
local shotN, shotKinds, kinds, used = 0, {}, {}, {}
local function clear() for _, c in me.PlayerGui.Game.Root.Top:GetChildren() do if c.ZIndex == 5 and c.Size.X.Scale == 1 and c.BackgroundTransparency < .98 then return false end end return true end
local function dump(name)
	if not SHOTS then return end local function ser(o) local r = raw[o] local v = {} for k, x in r.v do if o:IsA("BasePart") and not ({ Size = 1, CFrame = 1, Color = 1, Shape = 1, Material = 1 })[k] then continue end local t = typeof(x) v[k] = if t == "UDim2" then { x.X.Scale, x.X.Offset, x.Y.Scale, x.Y.Offset } elseif t == "UDim" then { x.Scale, x.Offset } elseif t == "Vector2" then { x.X, x.Y } elseif t == "Vector3" then { x.X, x.Y, x.Z } elseif t == "Color3" then x:ToHex() elseif t == "EnumItem" then x.Name elseif t == "CFrame" then { x:GetComponents() } elseif t == "Font" then x.Family elseif t == "ColorSequence" then { x.Keypoints[1].Value:ToHex(), x.Keypoints[#x.Keypoints].Value:ToHex() } elseif t == "number" or t == "string" or t == "boolean" then x else nil end local kids = {} for _, c in r.kids do table.insert(kids, ser(c)) end return { c = r.class, n = r.Name, v = v, k = kids } end
	fs.writeFile(`{SHOTS}/{name}.json`, serde.encode("json", { w = W, h = H, root = ser(me.PlayerGui.Game.Root) }))
end
local function world(name) if not SHOTS then return end local out = {} for _, p in sv.Workspace:GetDescendants() do if p:IsA("BasePart") and p.Transparency < 1 then local s, c = p.Size, p.CFrame table.insert(out, { n = p.Name, s = { s.X, s.Y, s.Z }, c = { c:GetComponents() }, k = p.Color:ToHex(), t = p.Transparency, m = (p.Material or rbx.Enum.Material.Plastic).Name, sh = if p.ClassName == "Part" and raw[p].v.Shape then p.Shape.Name else "Block", x = (function() local g = p:FindFirstChild("Text") local l = g and g:FindFirstChild("Label") return l and { l.Text, l.TextColor3:ToHex(), g.Face.Name } or nil end)(), l = p:FindFirstChildOfClass("PointLight") ~= nil }) end end fs.writeFile(`{SHOTS}/{name}.json`, serde.encode("json", out)) end
local E = rbx.Enum local function key(k) UIS.InputBegan:Fire({ KeyCode = k, UserInputType = E.UserInputType.Keyboard, Position = V3.zero }, false) end
local S0, X0 = nil, nil Ev.OnClientEvent:Connect(function(n, s, x) if n == "state" then S0, X0 = s, x end end)
local nextPress, stageT, visits, wsh = 0, 0, {}, 0
local function press(b) local e = #M.errors raw[b].sig.Activated:Fire() used[b.Text ~= "" and b.Text:gsub("%d[%d,%.]*", "#") or raw[b].Name] = true end
local function playStage(s) -- plays the hands-on games by reading the screen like a player
	stageT += 1 local f = s:GetDescendants() local title for _, l in f do if l:IsA("TextLabel") and l.TextSize == 30 then title = l.Text break end end
	local st for _, l in f do if l.ClassName == "Frame" and raw[l].v.ClipsDescendants and l.Size.X.Offset == 900 then st = l end end if not st then return end if M.st ~= st then M.st = st M.held = false end
	local function move(x, y, down) UIS.InputChanged:Fire({ UserInputType = E.UserInputType.MouseMovement, KeyCode = E.KeyCode.World0, Position = V3.new(x * SC, y * SC, 0) }) end
	if title == "Melt the metal" then local band, pin for _, c in raw[st].kids do local v = raw[c].v if v.Size and v.Size.X.Offset == 76 and v.BackgroundColor3 and v.BackgroundColor3:ToHex():lower() == "e0a02a" then band = c elseif v.Size and v.Size.X.Offset == 104 then pin = c end end if band and pin then local want = band.Position.Y.Offset + band.Size.Y.Offset / 2 local down = pin.Position.Y.Offset > want + 6 if down ~= M.held then M.held = down if down then key(E.KeyCode.Space) else UIS.InputEnded:Fire({ KeyCode = E.KeyCode.Space, UserInputType = E.UserInputType.Keyboard }) end end end
	elseif title == "Shape it" then local mark, ham for _, c in raw[st].kids do local v = raw[c].v if v.Size and v.Size.X.Offset == 50 and v.Size.Y.Offset == 50 then mark = c elseif v.Size and v.Size.X.Offset == 100 and v.Size.Y.Offset == 200 then ham = c end end if mark and ham and math.abs(mark.Position.X.Offset - ham.Position.X.Offset) < 24 then key(E.KeyCode.Space) end
	elseif title == "Set the stone" then for _, c in raw[st].kids do local v = raw[c].v if v.Size and v.Size.X.Offset == 150 then move(v.Position.X.Offset, v.Position.Y.Offset) end end
	elseif title == "Polish it" then local dirt for _, c in raw[st].kids do local v = raw[c].v if v.BackgroundColor3 and v.BackgroundColor3:ToHex():lower() == "2b2014" and v.Visible ~= false then dirt = c break end end if dirt then local j = (stageT % 6 - 3) * 16 move(dirt.Position.X.Offset + j, dirt.Position.Y.Offset + j / 2) end end
end
local function playInspect(s) local st, dot for _, l in s:GetDescendants() do if l.ClassName == "Frame" and l.Size.X.Offset == 560 and l.Size.Y.Offset == 490 then st = l end end if st then for _, c in raw[st].kids do local v = raw[c].v if c.ClassName == "Frame" and v.Visible ~= false and v.BackgroundColor3 and v.BackgroundColor3:ToHex():lower() == "fff6d6" then dot = c break end end end if dot then UIS.InputChanged:Fire({ UserInputType = E.UserInputType.MouseMovement, KeyCode = E.KeyCode.World0, Position = V3.new(dot.Position.X.Offset * SC, dot.Position.Y.Offset * SC, 0) }) return false end return true end
SC = math.clamp(math.min(W / 1100, H / 620), .4, 1.7)
local benchN, cN = 0, 0
local function answerScreen()
	local s = screen() if not s or not lastAsk then return end local kind = lastAsk[3] kinds[kind] = (kinds[kind] or 0) + 1 if not shotKinds[kind] and kinds[kind] > 1 then if M.now - (M.shotAt or 0) > 3 and clear() then shotKinds[kind] = true M.shotAt = M.now dump("ui_" .. kind) end end
	if kind == "craft" then if stageT == 40 or stageT == 300 or stageT == 420 then dump(`ui_craft{stageT}`) end return playStage(s) end if M.now < nextPress then return end nextPress = M.now + .3
	if kind == "inspect" and not playInspect(s) then return end if kind == "say" then return key(E.KeyCode.Space) end if kind == "keypad" then for i, k in { "Zero", "Seven", "One", "Four" } do M.task.delay(i * .05, key, E.KeyCode[k]) end nextPress = M.now + 2 return end
	local l = buttons(s) if #l == 0 then return end local function find(p) local o = {} for _, b in l do if b.Text:find(p) and b.AutoButtonColor then table.insert(o, b) end end return o[1] and o[math.random(#o)] end local b
	if kind == "bench" then benchN += 1 if benchN > 9 then benchN = 0 b = find("^X$") else
		local tab = lastAsk[4].tab local melt = false for _, i in S0.items do if i.where == "bag" and (i.hot or i.fake) then melt = true end end if melt and X0.at == "bench" then if S0.flags.alba == "have" then b = find("^Look$") or find("Your pieces") elseif not find("^Melt$") then b = find("Your pieces") else b = if math.random() < .3 then find("^Look$") else find("^Melt$") end end
		b = b or find("^Do it$") or find("^Deliver$") or (if math.random() < .6 then find("^Make it$") else nil) or find("^Quick make$") or (if math.random() < .5 then find("^Make a piece$") else nil) or l[math.random(#l)] end
	elseif kind == "cases" then b = (if math.random() < .8 then find("Put on show") else nil) or (if math.random() < .15 then l[math.random(#l)] else find("^X$")) elseif kind == "chucho" then cN += 1 if cN > 12 then cN = 0 b = find("^X$") else b = l[math.random(#l)] end elseif kind == "books" then b = find("^Clean") or (if math.random() < .3 then l[math.random(#l)] else find("^X$")) elseif kind == "safe" or kind == "notebook" then b = if math.random() < .6 then l[math.random(#l)] else find("^X$") elseif kind == "haggle" then b = if math.random() < .5 then find("^Ask for") or find("^Offer") else l[math.random(#l)] else for _, q in l do if q.BackgroundColor3:ToHex():lower() == "e0a02a" and math.random() < .85 then b = q end end end
	b = b or find("^X$") or l[math.random(#l)] press(b)
end
local lastDay, dayT, useT, moved = 1, 0, 0, nil
local function frame(dt)
	RS.Heartbeat:Fire(dt) cam.CFrame = CF.new(root.Position + V3.new(0, 4, 8)) RS.RenderStepped:Fire(dt) if #M.errors > 0 then return end
	if screen() then answerScreen() return end stageT = 0 if not S0 or not X0 or X0.busy or M.now < useT then return end useT = M.now + .8 local shop for _, m in sv.Workspace.Shops:GetChildren() do if m:GetAttribute("Owner") == 101 then shop = m end end if not shop then return end
	local k = X0.at if math.random() < .06 then k = ({ "safe", "case", "books", "chucho", "cafe", "aurum", "locker", "frame" })[math.random(8)] end if S0.min < 1080 and S0.open and #S0.items < 3 and math.random() < .15 then k = "chucho" end if S0.day > 1 and math.random() < .02 then Do:FireServer("notebook") return end
	local p = shop.Spots:FindFirstChild("Spot_" .. k) or sv.Workspace.Street.Spots:FindFirstChild("Spot_" .. k) if not p then table.insert(M.errors, "no spot " .. k) return end root.CFrame = CF.new(p.Position + V3.new(0, 0, 3))
	if X0.night and X0.hot and k == "locker" then local cop for _, c in sv.Workspace:GetChildren() do if c.Name == "cop" then cop = c end end if cop and math.random() < .85 then M.met = (M.met or 0) + 1 root.CFrame = CF.new(cop.PrimaryPart.Position + V3.new(0, 0, 3)) useT = M.now + 6 return end end
	if not p.Prompt.Enabled then M.off = M.off or {} M.off[k] = (M.off[k] or 0) + 1 if k == X0.at then return end end if p.Prompt.Enabled then visits[k] = (visits[k] or 0) + 1 if k == X0.at then M.goals = M.goals or {} local z = `{X0.goal} [day {S0.day}]` M.goals[z] = (M.goals[z] or 0) + 1 end p.Prompt.Triggered:Fire(me) end
end
local t0, shotW = os.clock(), {} local lastState, same = "", 0
while true do
	M.step(1 / 20, frame) if #M.errors > 0 then print("ERROR on day", S0 and S0.day, "at", M.now, lastAsk and lastAsk[3]) for i = 1, math.min(3, #M.errors) do print(M.errors[i]) end process.exit(1) end if #M.warns > 0 then print("WARN", M.warns[1]) process.exit(1) end
	if S0 then if S0.day ~= lastDay then lastDay = S0.day print(`day {S0.day}: cash {math.floor(S0.cash)} dirty {S0.dirty} level {S0.earned} items {#S0.items} clues {#S0.clues} time {math.floor(M.now)}s`) end if S0.day > DAYS then break end
		if SHOTS and not shotW.hud and S0.min > 540 and not screen() and X0.front and clear() then shotW.hud = true dump("ui_hud") end if SHOTS and not shotW.day and S0.min > 640 and S0.day >= 2 and X0.front then shotW.day = true world("w_day") end if SHOTS and not shotW.night and X0.night and X0.teo then shotW.night = true world("w_night") end
		local q = `{S0.day}{S0.min}{lastAsk and lastAsk[2]}{X0.at}{#S0.items}{S0.cash}` if q == lastState then same += 1 else same = 0 lastState = q end if same > 20 * 90 then print("STUCK", S0.day, S0.min, X0.at, X0.goal, lastAsk and lastAsk[3], screen() ~= nil, X0.busy) process.exit(1) end end
	if os.clock() - t0 > 70 then print("too slow") break end
end
print("played", math.floor(M.now), "s of game, saves", M.saves, "sounds", M.sounds, "met the policeman", M.met or 0, "ending", S0.flags.ended, S0.flags.albaEnd) local function list(t) local o = {} for k, v in t do table.insert(o, k .. "=" .. v) end table.sort(o) return table.concat(o, " ") end print("screens:", list(kinds)) print("used:", list(visits)) for z, n in M.goals or {} do if n > 40 then print("REPEATED GOAL", n, z) end end print("prompt off:", M.off and list(M.off) or "none")
-- leave and come back: the game must be the same
local before = S0.cash local s1 = S0.day raw[me].parent = nil sv.Players.PlayerRemoving:Fire(me) for _ = 1, 60 do M.step(1 / 30, function(dt) RS.Heartbeat:Fire(dt) end) end local saved = serde.decode("json", store.p101) print("saved day", saved.day, "cash", math.floor(saved.cash), "shown", s1, math.floor(before)) -- come back, then start over, then come back while saving is broken
local function run(sec) for _ = 1, sec * 20 do M.step(1 / 20, function(dt) RS.Heartbeat:Fire(dt) RS.RenderStepped:Fire(dt) end) end end
local function join() S0 = nil raw[me].parent = sv.Players for _, c in me:GetChildren() do if c.Name == "leaderstats" then c:Destroy() end end sv.Players.PlayerAdded:Fire(me) run(14) end local function leave() raw[me].parent = nil sv.Players.PlayerRemoving:Fire(me) run(2) end
local function owned() local n = 0 for _, m in sv.Workspace.Shops:GetChildren() do if m:GetAttribute("Owner") ~= 0 then n += 1 end end return n end
assert(owned() == 0, "shop still taken after leaving") join() assert(S0 and S0.day == saved.day, "came back to another day") assert(owned() == 1)
for _ = 1, 5 do if screen() then local b = buttons(screen())[1] if b then press(b) end end run(1) end Do:FireServer("reset", "yes") run(4) assert(S0.day == 1, "start over did not work: day " .. S0.day) leave() assert(serde.decode("json", store.p101).day == 1)
store.p101 = serde.encode("json", saved) fail = true local n = M.saves join() assert(S0 and S0.day == 1) leave() assert(M.saves == n and serde.decode("json", store.p101).day == saved.day, "a broken load was saved over the real game") print("come back, start over, broken saving: ok")
if M.onClose then M.task.spawn(M.onClose) run(1) end
print("errors", #M.errors, M.errors[1] or "") process.exit(#M.errors > 0 and 1 or 0)
