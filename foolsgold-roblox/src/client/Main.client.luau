-- The player's side: what you see on screen, the people in the street, the night and the arrow.
local Players, RS, RunService, UIS, Lighting = game:GetService("Players"), game:GetService("ReplicatedStorage"), game:GetService("RunService"), game:GetService("UserInputService"), game:GetService("Lighting")
if not game:IsLoaded() then game.Loaded:Wait() end
local me = Players.LocalPlayer local Shared = RS:WaitForChild("Shared") local R, People = require(Shared:WaitForChild("Rules")), require(Shared:WaitForChild("People"))
local U, Sc = require(script.Parent:WaitForChild("Ui")), require(script.Parent:WaitForChild("Screens")) local rem = RS:WaitForChild("Remotes") local Ev, Do = rem:WaitForChild("Ev"), rem:WaitForChild("Do")
local Shops, Street = workspace:WaitForChild("Shops"), workspace:WaitForChild("Street") local mk, C, money = U.mk, U.C, R.money
local S, X, shop, controls = nil, { at = "sign" }, nil, nil local V3 = Vector3.new
task.spawn(function() local ok, m = pcall(function() return require(me:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule", 20)) end) if ok and m then controls = m:GetControls() if U.isOpen() then controls:Disable() end end end)
local function freeze(on) if controls then if on then controls:Disable() else controls:Enable() end end end

-- the chat goes to the bottom right, so it does not cover the money
pcall(function() for _, n in { "ChatWindowConfiguration", "ChatInputBarConfiguration" } do local c = game:GetService("TextChatService"):WaitForChild(n, 5) if n == "ChatWindowConfiguration" then c.HorizontalAlignment = Enum.HorizontalAlignment.Right end c.VerticalAlignment = Enum.VerticalAlignment.Bottom end end)
-- ---------- On screen while you walk
local hud = U.hud local top = 62
local box = mk("Frame", { BackgroundColor3 = C.bg, BackgroundTransparency = .12, Position = UDim2.fromOffset(14, top), Size = UDim2.fromOffset(250, 112), Parent = hud }, { U.corner(14), U.stroke(C.line, 1) })
local cash = U.text(box, "", 32, { bold = true, color = C.gold, size = UDim2.new(1, -24, 0, 38), pos = UDim2.fromOffset(12, 4) }) local dirty = U.text(box, "", 17, { color = C.bad, size = UDim2.fromOffset(110, 38), pos = UDim2.new(1, -122, 0, 5), align = Enum.TextXAlignment.Right }) local clock = U.text(box, "", 19, { size = UDim2.new(1, -24, 0, 24), pos = UDim2.fromOffset(12, 42) }) local lv = U.text(box, "", 16, { color = C.soft, size = UDim2.new(1, -24, 0, 20), pos = UDim2.fromOffset(12, 68) }) local _, lvIn = U.bar(box, 0, C.gold, { size = UDim2.new(1, -24, 0, 10), pos = UDim2.fromOffset(12, 92) })
local goal = mk("Frame", { BackgroundColor3 = C.bg, BackgroundTransparency = .12, AnchorPoint = Vector2.new(.5, 0), Position = UDim2.new(.5, 0, 0, top), Size = UDim2.fromOffset(440, 58), Parent = hud }, { U.corner(14), U.stroke(C.gold, 2) }) local goalT = U.text(goal, "Opening the shop...", 20, { bold = true, size = UDim2.new(1, -28, 1, 0), pos = UDim2.fromOffset(14, 0), align = Enum.TextXAlignment.Center })
local function hudButton(name, i, f) return U.button(hud, name, f, { size = UDim2.fromOffset(121, 44), pos = UDim2.fromOffset(14 + (i - 1) * 129, top + 120), text = 19 }) end
local function menu()
	if U.isOpen() then return end freeze(true) local function shut() U.close() freeze(false) end
	local body = U.panel({ key = "menu", title = "Menu", w = 640, h = 540, close = shut }) U.text(body, "Your game saves by itself, at the end of every day and when you leave.", 20, { color = C.soft })
	for i, t in { "Walk to the diamond to do the next thing. Press E, or tap the button that shows up.", "In a hurry? Sit on the stool: time goes faster until something happens.", "Repairs are safe money. Pieces you make give the most. Old pieces are a gamble, so use the loupe.", "Better work gives more stars, and more stars give more money.", "Scroll or pinch to look through your own eyes." } do U.text(body, "•  " .. t, 20, { order = i }) end
	local sure = false U.button(body, "Start over from day 1", function(b) if not sure then sure = true b.Text = "This deletes your whole game. Press again to do it" return end shut() Do:FireServer("reset", "yes") end, { style = "bad", order = 20 })
end
hudButton("Notebook", 1, function() if not U.isOpen() then Do:FireServer("notebook") end end) hudButton("Menu", 2, menu) UIS.InputBegan:Connect(function(i, used) if used or U.isOpen() then return end if i.KeyCode == Enum.KeyCode.N then Do:FireServer("notebook") elseif i.KeyCode == Enum.KeyCode.M then menu() end end)
local watch = U.text(hud, "", 30, { bold = true, color = C.bad, size = UDim2.fromOffset(600, 44), pos = UDim2.new(.5, -300, 0, top + 70), align = Enum.TextXAlignment.Center }) local watchB, watchIn = U.bar(hud, 0, C.bad, { size = UDim2.fromOffset(260, 14), pos = UDim2.new(.5, -130, 0, top + 116) }) watch.Visible = false watchB.Visible = false

-- the diamond over the next thing to do
local mark = mk("Part", { Name = "Goal", Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false, Size = V3(1, 1, 1), Color = C.gold, Material = Enum.Material.Neon, Parent = workspace }) local sign = mk("BillboardGui", { AlwaysOnTop = true, Size = UDim2.fromOffset(120, 60), StudsOffset = V3(0, 1.6, 0), Parent = mark }) mk("Frame", { AnchorPoint = Vector2.new(.5, .5), Position = UDim2.fromScale(.5, .7), Size = UDim2.fromOffset(16, 16), Rotation = 45, BackgroundColor3 = C.gold, Parent = sign }, { U.stroke(C.bg, 2) }) local far = U.text(sign, "", 17, { bold = true, color = C.gold, size = UDim2.new(1, 0, 0, 24), align = Enum.TextXAlignment.Center }) far.TextStrokeTransparency = .3 far.TextStrokeColor3 = C.dark
local function target(k) if not shop or not k then return nil end local n = "Spot_" .. k return shop.Spots:FindFirstChild(n) or Street.Spots:FindFirstChild(n) end

-- ---------- Things you can use
local prompts = {} local function addPrompts(folder, own) for _, p in folder:GetChildren() do local q = p:FindFirstChild("Prompt") if q then table.insert(prompts, { q = q, k = p:GetAttribute("Kind"), shop = own }) end end end
for _, m in Shops:GetChildren() do addPrompts(m:WaitForChild("Spots"), m) end addPrompts(Street:WaitForChild("Spots"), nil)
local function refresh()
	local free = S and not X.busy and not U.isOpen() for _, p in prompts do local on = free and (p.shop == nil or p.shop == shop)
		if on then local k = p.k if k == "cust" then on = X.front ~= nil elseif k == "back" then on = not S.flags.back elseif k == "wall" then on = S.flags.back == true elseif k == "teo" then on = X.teo == true elseif k == "sign" then on = S.min < R.CLOSE p.q.ActionText = if S.open then "Close the shop" else "Open the shop" elseif k == "bed" or k == "stool" then on = true elseif k == "phone" then p.q.ActionText = if X.ringing then "Pick up" else "Listen" end end
		p.q.Enabled = on == true end
end

-- ---------- People
local lines, crowd, extra = {}, {}, {} -- lines[shop index][customer id] = person
local function spawn(who) local p = People.new(who, workspace) table.insert(crowd, p) return p end local function gone(p) local i = table.find(crowd, p) if i then table.remove(crowd, i) end p.destroy() end
local function at(m, x, z) return (m.Origin.CFrame * CFrame.new(x, 0, z)).Position end -- the origin is at floor height
local function spotIn(m, i) return at(m, if i == 1 then -1 elseif i % 2 == 0 then 1.5 else -2, 18.6 - (i - 1) * 3.6) end
local function setLine(ix, l)
	local m = Shops:FindFirstChild("Shop" .. ix) if not m then return end local cur = lines[ix] or {} lines[ix] = cur local on = {}
	for i, c in l do on[c.id] = true local p = cur[c.id] local to = spotIn(m, i)
		if not p then p = spawn(c.who) p.who = c.who cur[c.id] = p local s = if math.random() < .5 then -1 else 1 p.speed = 10.5 p.cf = CFrame.new(at(m, s * 26, -6)) p.go({ at(m, 0, -6), at(m, 0, 3), to }) elseif p.slot ~= i then if #p.path > 1 then p.path[#p.path] = to else p.go({ to }) end end p.slot = i p.face = at(m, -1, 30) end
	for id, p in cur do if not on[id] then cur[id] = nil local s = if math.random() < .5 then -1 else 1 p.speed = 9 p.go({ at(m, 2.2, 14), at(m, 1, 3), at(m, 0, -6), at(m, s * 30, -6) }, function() gone(p) end) end end
end
function Sc.talk(name, t) if not shop then return end for _, p in lines[shop:GetAttribute("Index")] or {} do if R.nameOf(p.who) == name then p.talk = t end end if extra.teo and name == "Teo" then extra.teo.talk = t end if extra.cop and name == "Officer Pardo" then extra.cop.talk = t end end
-- people who just walk by
task.spawn(function()
	local skins, tops = { "c98d64", "8a5a3c", "e6bd95", "5c3a28", "f0d0b4", "a86c46" }, { "4f7d8c", "c9572e", "8c6a78", "5d8a4a", "d8a441", "4a5d7a", "b3362c", "e9e0d0" }
	for i = 1, 7 do local k = { skin = skins[i % #skins + 1], hair = ({ "1a1210", "3b2a1d", "8c2f1c", "d9d4d0" })[i % 4 + 1], top = tops[i], low = ({ "27303d", "3c2a44", "4a3d2f" })[i % 3 + 1], long = i % 3 == 0, bun = i % 4 == 1, cap = if i % 5 == 2 then tops[i % 8 + 1] else nil, h = .92 + i % 4 * .04 } local p = spawn(k) local side = if i % 2 == 0 then 1 else -1 local z = side * (18.6 + i % 3 * .9) p.speed = 5 + i % 3 p.cf = CFrame.new(-120 + i * 42, 0, z) local dir = if i % 3 == 0 then -1 else 1 local function walk() local x = if dir > 0 then 196 else -126 dir = -dir p.go({ V3(x, 0, z) }, walk) end walk() end
end)

-- ---------- Night: the policeman, Teo, Nico
local sus, chase, lastCaught, calm = 0, false, 0, 0
local function night(dt)
	local ch = me.Character local r = ch and ch:FindFirstChild("HumanoidRootPart") local on = S and X.night
	if on and not extra.cop then local p = spawn("cop") extra.cop = p p.speed = 6 p.cf = CFrame.new(190, 0, -20.4) local i = 0 local function beat() i += 1 local a = ({ V3(-120, 0, -20.4), V3(-120, -.5, 0), V3(-120, 0, 20.4), V3(190, 0, 20.4), V3(190, -.5, 0), V3(190, 0, -20.4) })[(i - 1) % 6 + 1] p.go({ a }, beat) end extra.beat = beat beat() elseif not on and extra.cop then gone(extra.cop) extra.cop = nil chase = false sus = 0 end
	watch.Visible = false watchB.Visible = false local p = extra.cop if not p or not r then return end local d = r.Position - p.cf.Position local flat = V3(d.X, 0, d.Z) local dist = flat.Magnitude
	local inside = shop and (r.Position - shop.Home.Position).Magnitude < 30 and math.abs(shop.Origin.CFrame:PointToObjectSpace(r.Position).X) < 21 and shop.Origin.CFrame:PointToObjectSpace(r.Position).Z > 1 or false
	if X.busy or U.isOpen() then if chase then p.path = {} end return end
	if chase then
		if inside or dist > 75 or not X.hot then chase = false sus = 0 p.speed = 6 extra.beat() U.toast(if inside then "You are home. He did not see which door." else "You lost him.", "good") return end
		p.speed = 16.4 p.path = { V3(r.Position.X, r.Position.Y - 3, r.Position.Z) } p.after = nil watch.Visible = true watch.Text = "Run! Get to your shop" if dist < 4.5 and os.clock() - lastCaught > 4 then lastCaught = os.clock() Do:FireServer("caught", true) end return
	end
	local sees = false if X.hot and not inside and dist < 30 and dist > .1 then local facing = p.cf.LookVector:Dot(flat.Unit) if facing > .45 or dist < 7 then local rp = RaycastParams.new() rp.FilterDescendantsInstances = { ch, p.model } rp.FilterType = Enum.RaycastFilterType.Exclude local eye = p.cf.Position + V3(0, 4.6, 0) sees = workspace:Raycast(eye, r.Position + V3(0, 1, 0) - eye, rp) == nil end end
	sus = math.clamp(sus + (if sees then dt * (1.25 - dist / 34) * .75 else -dt * .35), 0, 1) if sus > .02 then watch.Visible = true watchB.Visible = true watch.Text = if sees then "He is looking at you" else "Stay out of his sight" watchIn.Size = UDim2.fromScale(sus, 1) end
	if sus >= 1 and os.clock() - lastCaught > 6 then lastCaught = os.clock() sus = 0 p.path = {} p.face = r.Position U.sfx("alert") Do:FireServer("caught", false) task.delay(3, function() if extra.cop == p and not chase and #p.path == 0 then local t = os.clock() while X.busy and os.clock() - t < 60 do task.wait(.5) end if extra.cop == p and not chase then p.face = nil extra.beat() end end end) end
end
local function helpers()
	if not S or not shop then return end
	if X.teo and not extra.teo then local p = spawn("teo") p.cf = CFrame.new(at(shop, 28, 41.5)) p.face = at(shop, 28, 20) extra.teo = p elseif not X.teo and extra.teo and not X.busy then local p = extra.teo extra.teo = nil p.face = nil p.go({ at(shop, 28, 56) }, function() gone(p) end) end
	local job = S.crew and S.crew.job ~= "off" and S.min < R.CLOSE + 60 and S.crew.job or nil if job and not extra.nico then local p = spawn("nico") p.cf = CFrame.new(at(shop, -8, 28)) extra.nico = p extra.nicoJob = nil elseif not job and extra.nico then gone(extra.nico) extra.nico = nil end
	if extra.nico and extra.nicoJob ~= job then extra.nicoJob = job local bench = job == "bench" extra.nico.go({ at(shop, if bench then -9 else -8, if bench then 41 else 26) }) extra.nico.face = at(shop, if bench then -12 else -4, if bench then 50 else 10) end
end

-- ---------- Light: the time of day, windows and lamps
local lit, lamps, isNight = {}, {}, nil for _, d in workspace:GetDescendants() do if d:IsA("BasePart") then if d:GetAttribute("Lit") then table.insert(lit, { d, d.Color, d.Material }) elseif d.Name == "StreetLamp" then table.insert(lamps, d) end end end
local hour = 8 local DAY, NIGHT = Color3.fromRGB(128, 116, 118), Color3.fromRGB(62, 62, 98)
local function sky(dt)
	if not S then return end local want = S.min / 60 hour = if math.abs(want - hour) > 1 then want else hour + (want - hour) * math.min(1, dt * 2) Lighting.ClockTime = hour % 24 local k = math.clamp((S.min - 1050) / 110, 0, 1) Lighting.OutdoorAmbient = DAY:Lerp(NIGHT, k) Lighting.Ambient = Color3.fromRGB(96, 84, 84):Lerp(Color3.fromRGB(70, 60, 74), k)
	local n = S.min > 1080 if n ~= isNight then isNight = n for _, l in lit do l[1].Color = if n then Color3.fromHex(if l[1]:GetAttribute("Shop") then "d99a4a" else "ffcf87") else l[2] l[1].Material = if n then Enum.Material.Neon else l[3] end for _, l in lamps do l.Material = if n then Enum.Material.Neon else Enum.Material.SmoothPlastic local g = l:FindFirstChildOfClass("PointLight") if g then g.Enabled = n end end end
end

-- ---------- Messages from the server
local function show()
	cash.Text = money(S.cash) dirty.Text = if S.dirty > 0 then money(S.dirty) .. " dirty" else "" local m = math.floor(S.min) local h = m // 60 clock.Text = `Day {S.day}, {(h - 1) % 12 + 1}:{string.format("%02d", m % 60)} {if h % 24 < 12 then "am" else "pm"}` local l = R.level(S) lv.Text = `Level {l}: {R.TITLES[l]}` lvIn.Size = UDim2.fromScale((R.levelPart(S)), 1) goalT.Text = X.goal or ""
end
local On = {}
function On.state(s, x) S, X = s, x show() refresh() helpers() end
function On.shop(m) shop = m end
function On.ask(id, kind, d) if not S or not Sc[kind] then Do:FireServer("answer", id, nil) return end freeze(true) hud.Visible = kind == "say" or kind == "choose" local sent = false Sc[kind](S, d or {}, function(v) if sent then return end sent = true Do:FireServer("answer", id, v) end) refresh() end
function On.done() U.close() freeze(false) hud.Visible = true X.busy = false refresh() end
function On.toast(t, k) U.toast(t, k) end function On.sfx(n) U.sfx(n) end function On.pop(n) U.pop(n) end function On.level(n, t, x) U.level(n, t, x) end function On.fade(t) U.close() U.fade(t) end
function On.look() local c = me.Character if c and c.PrimaryPart and shop then local r = c.PrimaryPart if (r.Position - at(shop, -1, 22)).Magnitude < 14 then local to = at(shop, -1, 18) r.CFrame = CFrame.lookAt(r.Position, V3(to.X, r.Position.Y, to.Z)) end end end
function On.line(ix, l) setLine(ix, l) end
function On.chase(on) chase = on local p = extra.cop if not p then return end p.face = nil if on then U.toast("Run to your shop!", "bad") lastCaught = os.clock() else sus = 0 p.speed = 6 extra.beat() end end
Ev.OnClientEvent:Connect(function(n, ...) local f = On[n] if f then f(...) end end)

local ringT = 0
RunService.RenderStepped:Connect(function(dt)
	local t = os.clock() local cam = workspace.CurrentCamera.CFrame.Position for i = #crowd, 1, -1 do local p = crowd[i] if p then p.skip = (p.skip or 0) + dt if (p.cf.Position - cam).Magnitude < 90 or p.skip > .15 then p.update(math.min(p.skip, .2), t) p.skip = 0 end end end
	sky(dt) night(dt) ringT -= dt if X.ringing and ringT < 0 and not U.isOpen() then ringT = 1.6 U.sfx("ring") task.delay(.18, U.sfx, "ring") end
	local spot = target(X.at) local free = spot ~= nil and not X.busy and not U.isOpen() sign.Enabled = free mark.Transparency = if free then .1 else 1 if free then local up = if X.at == "cust" then 4 else 2.4 mark.CFrame = CFrame.new(spot.Position + V3(0, up + math.sin(t * 3) * .25, 0)) * CFrame.Angles(math.rad(45), t * 1.5, math.rad(35)) local r = me.Character and me.Character.PrimaryPart if r then far.Text = `{math.floor((r.Position - spot.Position).Magnitude)} m` end end
end)
