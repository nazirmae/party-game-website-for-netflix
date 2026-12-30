-- The work you do with your hands: melt, hammer, set the stone, polish. And the loupe.
local UIS, RunService = game:GetService("UserInputService"), game:GetService("RunService")
local Shared = game:GetService("ReplicatedStorage"):WaitForChild("Shared") local R = require(Shared:WaitForChild("Rules")) local U = require(script.Parent:WaitForChild("Ui"))
local mk, hex, C = U.mk, U.hex, U.C local W, HH = 900, 460 local clamp, V2 = math.clamp, Vector2.new local mid = Enum.TextXAlignment.Center
local H = {}
local function fr(p, x, y, w, h, col, r, o) o = o or {} o.Position = UDim2.fromOffset(x, y) o.Size = UDim2.fromOffset(w, h) o.BackgroundColor3 = if type(col) == "string" then hex(col) else col o.Parent = p return mk("Frame", o, if r then { U.corner(r) } else nil) end
local CEN = V2(.5, .5)
local function gradient(p, a, b, rot) return mk("UIGradient", { Color = ColorSequence.new(hex(a), hex(b)), Rotation = rot or 90, Parent = p }) end
-- where a point of the piece is on a picture of size h
local function project(p, h, fov, dist) local k = h / 2 / (math.tan(math.rad(fov / 2)) * (dist - p.Z)) return V2(p.X * k, -p.Y * k) end

-- One stage for every job. P has the pointer in stage units.
local function stage(title, tip, make)
	local th = coroutine.running() local f, me = U.screen(.25) me.key = "stage" local w, h = W + 40, math.min(HH + 116, U.h - 8)
	local box = mk("Frame", { AnchorPoint = CEN, Position = UDim2.fromScale(.5, .5), Size = UDim2.fromOffset(w, h), BackgroundColor3 = C.bg, Active = true, Parent = f }, { U.corner(18), U.stroke(C.line, 2) })
	U.text(box, title, 30, { bold = true, color = C.gold, size = UDim2.new(1, -40, 0, 38), pos = UDim2.fromOffset(20, 8) }) U.text(box, tip, 20, { color = C.soft, size = UDim2.new(1, -40, 0, 26), pos = UDim2.fromOffset(20, 46) })
	local s = mk("Frame", { Position = UDim2.fromOffset(20, 82), Size = UDim2.fromOffset(W, HH), BackgroundColor3 = hex("33141f"), ClipsDescendants = true, Active = true, Parent = box }, { U.corner(12) })
	local P = { x = W / 2, y = HH / 2, down = false, taps = 0, moved = false } local cons, stick = {}, Vector2.zero
	local function at(i) local k = U.s P.x = clamp((i.Position.X - s.AbsolutePosition.X) / k, 0, W) P.y = clamp((i.Position.Y - s.AbsolutePosition.Y) / k, 0, HH) end
	local function press(i) return i.UserInputType == Enum.UserInputType.MouseButton1 or i.UserInputType == Enum.UserInputType.Touch end local function key(i) return i.KeyCode == Enum.KeyCode.Space or i.KeyCode == Enum.KeyCode.ButtonA end
	table.insert(cons, UIS.InputBegan:Connect(function(i) if press(i) then at(i) P.last = nil P.down = true P.taps += 1 elseif key(i) then P.down = true P.taps += 1 end end))
	table.insert(cons, UIS.InputEnded:Connect(function(i) if press(i) or key(i) then P.down = false end end))
	table.insert(cons, UIS.InputChanged:Connect(function(i) if i.UserInputType == Enum.UserInputType.MouseMovement then at(i) P.mouse = true elseif i.UserInputType == Enum.UserInputType.Touch then at(i) P.mouse = false elseif i.KeyCode == Enum.KeyCode.Thumbstick1 then stick = V2(i.Position.X, i.Position.Y) if stick.Magnitude < .15 then stick = Vector2.zero else P.mouse = true end end end))
	local step, over, t = make(s, P), false, 0 local out = nil
	function me.stop() for _, c in cons do c:Disconnect() end cons = {} if out == nil then out = .05 if coroutine.status(th) == "suspended" then task.spawn(th, nil) end end end
	table.insert(cons, RunService.RenderStepped:Connect(function(dt)
		if over then return end dt = math.min(dt, .05) t += dt if stick ~= Vector2.zero then P.x = clamp(P.x + stick.X * 520 * dt, 0, W) P.y = clamp(P.y - stick.Y * 520 * dt, 0, HH) end
		local q = step(dt, t) if q == nil then return end over = true q = clamp(q, .05, 1)
		local g = U.text(s, if q > .9 then "Perfect" elseif q > .72 then "Very good" elseif q > .5 then "Good" elseif q > .3 then "Rough" else "Bad", 72, { bold = true, color = C.gold, size = UDim2.fromScale(1, 1), align = mid, z = 50 }) mk("UIStroke", { Color = C.dark, Thickness = 5, Parent = g }) U.sfx(if q > .72 then "good" elseif q > .4 then "click" else "bad")
		task.delay(.85, function() if out == nil then out = q task.spawn(th, q) end end)
	end))
	return coroutine.yield()
end
local function bench(s) fr(s, 0, 350, W, 110, "7d4d31") fr(s, 0, 350, W, 10, "9a6640") for i = 1, 3 do fr(s, 0, 358 + i * 24, W, 2, "5f3823") end end
local function clock(s) return U.text(s, "", 34, { bold = true, size = UDim2.fromOffset(70, 40), pos = UDim2.fromOffset(W - 84, 8), align = mid, z = 40 }) end
local PC = function() return UIS.KeyboardEnabled and not (UIS.TouchEnabled and UIS:GetLastInputType() == Enum.UserInputType.Touch) end

function H.melt(S, it)
	local wide = if S.upg.torch then .1 else .065 local gold = it.metal == "gold"
	return stage("Melt the metal", if PC() then "Hold Space or the mouse to heat, let go to cool. Keep the white line in the gold band." else "Hold to heat, let go to cool. Keep the white line in the gold band.", function(s, P)
		bench(s) local glow = fr(s, 300, 230, 420, 420, "ff7a1e", 210, { AnchorPoint = CEN, BackgroundTransparency = 1 }) local fl = {} for i = 1, 7 do fl[i] = fr(s, 180 + i * 30, 362, 34, 60, ({ "ff5a10", "ff8a2a", "ffc05a" })[i % 3 + 1], 17, { AnchorPoint = V2(.5, 1), Visible = false }) end
		local pot = fr(s, 300, 160, 230, 180, "5a5a63", 40, { AnchorPoint = V2(.5, 0) }) gradient(pot, "6d6d78", "3b3b42") fr(s, 300, 160, 260, 44, "7a7a86", 22, { AnchorPoint = CEN }) local mouth = fr(s, 300, 160, 228, 30, "222228", 15, { AnchorPoint = CEN, ClipsDescendants = true })
		local pool = fr(mouth, 114, 15, 0, 28, if gold then "ffb52a" else "dfe6ee", 14, { AnchorPoint = CEN }) local lump = {} for i = 1, 6 do lump[i] = fr(s, 220 + i * 23, 160, 20, 20, if gold then "e0a02a" else "aab3bf", 4, { AnchorPoint = V2(.5, 1), Rotation = i * 13 }) end
		fr(s, 640, 30, 76, 380, "180910", 12) local red = fr(s, 640, 30, 76, 100, "c2361f", 12) local band = fr(s, 640, 0, 76, wide * 760, "e0a02a", 6) local pin = fr(s, 626, 0, 104, 8, "ffffff", 4, { AnchorPoint = V2(0, .5), ZIndex = 3 }) U.text(s, "Too hot", 20, { size = UDim2.fromOffset(120, 26), pos = UDim2.fromOffset(736, 34), color = C.bad }) U.text(s, "Cold", 20, { size = UDim2.fromOffset(120, 26), pos = UDim2.fromOffset(736, 382), color = hex("a9c3ea") })
		local _, pr = U.bar(s, 0, C.gold, { size = UDim2.fromOffset(480, 18), pos = UDim2.fromOffset(60, 428) }) local heat, v, m, good, tot, burn, bt = .1, 0, 0, 0, 0, 0, 0
		return function(dt, t)
			v += ((if P.down then .75 else -.55) - v * 1.5) * dt heat = clamp(heat + v * dt, 0, 1) if heat == 0 or heat == 1 then v = 0 end bt += dt local b = .62 + math.sin(bt * .8) * .13 local inn = math.abs(heat - b) < wide
			if heat > b - wide then tot += dt if inn then good += dt else burn += dt end m += dt / 6 end
			band.Position = UDim2.fromOffset(640, 410 - (b + wide) * 380) red.Size = UDim2.fromOffset(76, math.max(0, 380 - (b + wide) * 380)) pin.Position = UDim2.fromOffset(626, 410 - heat * 380) pin.BackgroundColor3 = if inn then hex("ffffff") else hex("ffb3a0") glow.BackgroundTransparency = 1 - heat * .3
			for i, f in fl do f.Visible = P.down f.Size = UDim2.fromOffset(34, 58 + math.sin(t * 22 + i * 2) * 24) end pool.Size = UDim2.fromOffset(228 * math.sqrt(math.min(1, m)), 28) for i, l in lump do local k = 26 * math.max(0, 1 - m) l.Size = UDim2.fromOffset(k, k) end pr.Size = UDim2.fromScale(math.min(1, m), 1)
			if m >= 1 then return good / tot * 1.06 - burn * .06 end return nil
		end
	end)
end
function H.hammer(S, it)
	local gold = it.metal == "gold"
	return stage("Shape it", if PC() then "Press Space or click when the hammer is over the bright mark. Five hits." else "Tap when the hammer is over the bright mark. Five hits.", function(s, P)
		bench(s) gradient(fr(s, 130, 300, 640, 50, "ffffff", 8), "8d8d99", "5d5d68") fr(s, 350, 350, 200, 50, "4a4a53", 6) local bar = fr(s, 450, 300, 340, 26, if gold then "ffb52a" else "d5dbe3", 8, { AnchorPoint = V2(.5, 1) }) gradient(bar, "ffffff", if gold then "d08a1c" else "9aa3ae")
		local soft = fr(s, 0, 300, 110, 50, "fff0be", 8, { AnchorPoint = V2(.5, 1), BackgroundTransparency = .65, ZIndex = 2 }) local mark = fr(s, 0, 300, 50, 50, "fff6d6", 8, { AnchorPoint = V2(.5, 1), BackgroundTransparency = .1, ZIndex = 2 })
		local ham = fr(s, 0, 0, 100, 200, "000000", nil, { AnchorPoint = V2(.5, 1), BackgroundTransparency = 1, ZIndex = 5 }) fr(ham, 41, 0, 18, 150, "8a5a36", 6, { ZIndex = 5 }) gradient(fr(ham, 0, 140, 100, 60, "ffffff", 8, { ZIndex = 6 }), "7a7a86", "3d3d46") local word = U.text(s, "", 48, { bold = true, color = C.gold, size = UDim2.fromOffset(W, 60), pos = UDim2.fromOffset(0, 14), align = mid, z = 9 }) local dots = {} for i = 1, 5 do dots[i] = fr(s, 330 + i * 40, 415, 24, 24, "4d2230", 12) end
		local ph, n, sc, seen, tx, hit = 0, 0, 0, P.taps, R.rnd(.25, .75), 0 local function px(v) return 180 + v * 540 end
		return function(dt)
			ph += dt * (1.9 + n * .28) local x = .5 + math.sin(ph) * .5
			if P.taps > seen and hit <= 0 and n < 5 then local d = math.abs(x - tx) local q = if d < .045 then 1 elseif d < .1 then .8 elseif d < .18 then .45 else 0 sc += q n += 1 hit = .34 word.Text = if q == 1 then "Perfect" elseif q > .7 then "Good" elseif q > 0 then "Off" else "Miss" U.sfx("hammer") dots[n].BackgroundColor3 = if q > .7 then C.gold elseif q > 0 then hex("c98a1c") else C.bad task.delay(.28, function() tx = R.rnd(.12, .88) end) end seen = P.taps
			hit = math.max(0, hit - dt) if hit > 0 then ph -= dt * (1.9 + n * .28) else word.Text = "" end soft.Position = UDim2.fromOffset(px(tx), 306) mark.Position = soft.Position ham.Position = UDim2.fromOffset(px(x), if hit > .16 then 284 else 196) bar.Size = UDim2.fromOffset(340 + n * 48, 26 - n * 2.5) if n >= 5 and hit <= 0 then return sc / 5 end return nil
		end
	end)
end
function H.set(S, it)
	local gem = if it.gem == "none" then "garnet" else it.gem local rad = if S.upg.vise then 36 else 26 local amp = if S.upg.vise then 46 else 78
	return stage("Set the stone", if PC() then "Move the mouse to keep the stone over the setting until the ring closes." else "Drag to keep the stone over the setting until the ring closes.", function(s, P)
		bench(s) local hold = fr(s, 0, 0, 150, 150, "180910", 75, { AnchorPoint = CEN }) mk("UIStroke", { Color = hex(if it.metal == "gold" then "e0a02a" else "c9d0d9"), Thickness = 9, Parent = hold }) fr(hold, 75, 230, 70, 170, if it.metal == "gold" then "d08a1c" else "9aa3ae", 20, { AnchorPoint = CEN, ZIndex = 0 }) local cl = {} for i = 1, 4 do cl[i] = fr(s, 0, 0, 14, 34, if it.metal == "gold" then "ffd56b" else "e5ebf2", 6, { AnchorPoint = CEN, ZIndex = 4 }) end
		local dots = {} for i = 1, 28 do dots[i] = fr(s, 0, 0, 13, 13, "4d2230", 7, { AnchorPoint = CEN, ZIndex = 3 }) end
		local g = fr(s, 0, 0, 62, 62, R.GEMS[gem].color, 10, { AnchorPoint = CEN, ZIndex = 6, Rotation = 45 }) mk("UIStroke", { Color = hex("ffffff"), Transparency = .4, Thickness = 2, Parent = g }) fr(g, 31, 31, 34, 34, "ffffff", 6, { AnchorPoint = CEN, BackgroundTransparency = .65, ZIndex = 7 }) local tw = {} for i = 1, 2 do tw[i] = fr(s, 0, 0, 8, 300, "cfd3d8", 4, { AnchorPoint = CEN, ZIndex = 7, Rotation = 40 + i * 4 }) end
		local ck, h, time, good, off, gx, gy = clock(s), 0, 0, 0, 0, 200, 120
		return function(dt, t)
			local cx, cy = 450 + math.sin(t * 1.15) * amp + math.sin(t * 2.3) * amp * .4, 215 + math.cos(t * 1.45) * amp * .55 time += dt gx += (P.x - gx) * math.min(1, dt * 11) gy += (P.y - gy) * math.min(1, dt * 11) local d = math.sqrt((gx - cx) ^ 2 + (gy - cy) ^ 2)
			if d < rad * 1.5 then h += dt / 3.6 good += dt * (if d < rad * .7 then 1 elseif d < rad then .8 else .45) else h = math.max(0, h - dt * .12) if time > 1.5 then off += dt end end
			hold.Position = UDim2.fromOffset(cx, cy) for i, c in cl do local a = i * math.pi / 2 + .78 local r = 70 - h * 28 c.Position = UDim2.fromOffset(cx + math.cos(a) * r, cy + math.sin(a) * r) c.Rotation = math.deg(a) + 90 end for i, c in dots do local a = i / 28 * math.pi * 2 - 1.57 c.Position = UDim2.fromOffset(cx + math.cos(a) * 100, cy + math.sin(a) * 100) c.BackgroundColor3 = if i / 28 <= h then C.gold else hex("4d2230") end
			g.Position = UDim2.fromOffset(gx, gy) for i, c in tw do local a = math.rad(c.Rotation) c.Position = UDim2.fromOffset(gx + math.sin(a) * 172, gy - math.cos(a) * 172) end ck.Text = tostring(math.max(0, math.ceil(14 - time)))
			if h >= 1 then return good / 3.5 + .1 - off * .045 end if time > 14 then return h * .5 end return nil
		end
	end)
end
function H.polish(S, it)
	local rub = if S.upg.wheel then 72 else 44
	return stage("Polish it", if PC() then "Move the mouse over every dark spot until it shines." else "Rub every dark spot until it shines.", function(s, P)
		fr(s, 450, 225, 780, 420, "4b0f24", 210, { AnchorPoint = CEN }) local v, m = U.piece(s, it, { size = UDim2.fromOffset(420, 420), pos = UDim2.fromOffset(450, 225), anchor = CEN, clear = true, fov = 30, dist = 4.4 })
		local parts, spots = m:GetChildren(), {} local step = math.max(1, #parts // 26) for i = 1, #parts, step do local p = project(parts[i].Position, 420, 30, 4.4) local x, y = 450 + p.X, 225 + p.Y local r = math.random(34, 52) table.insert(spots, { x = x, y = y, a = 1, f = fr(s, x, y, r, r, "2b2014", 99, { AnchorPoint = CEN, BackgroundTransparency = .12, ZIndex = 3 }) }) end
		local cloth = fr(s, 0, 0, rub * 1.8, rub * 1.2, "e9dfcd", 24, { AnchorPoint = CEN, BackgroundTransparency = .35, Rotation = 20, ZIndex = 6 }) local _, pr = U.bar(s, 0, C.gold, { size = UDim2.fromOffset(560, 18), pos = UDim2.fromOffset(170, 432), z = 7 }) local ck, time, lx, ly, snd = clock(s), 0, P.x, P.y, 0
		return function(dt)
			time += dt snd -= dt if not P.last then P.last = true if not P.mouse then lx, ly = P.x, P.y end end local d = math.sqrt((P.x - lx) ^ 2 + (P.y - ly) ^ 2)
			if d > .5 and (P.down or P.mouse) then local n = math.ceil(d / 14) for i = 1, n do local x, y = lx + (P.x - lx) * i / n, ly + (P.y - ly) * i / n for _, q in spots do if q.a > 0 and (q.x - x) ^ 2 + (q.y - y) ^ 2 < rub * rub then q.a = math.max(0, q.a - .09) q.f.BackgroundTransparency = 1 - q.a * .88 if q.a == 0 then q.f.Visible = false local k = fr(s, q.x, q.y, 8, 40, "fff6d6", 4, { AnchorPoint = CEN, ZIndex = 5, Rotation = 45 }) local k2 = fr(s, q.x, q.y, 40, 8, "fff6d6", 4, { AnchorPoint = CEN, ZIndex = 5, Rotation = 45 }) task.delay(.3, function() k:Destroy() k2:Destroy() end) end end end end if snd <= 0 then snd = .16 U.sfx("rub") end end lx, ly = P.x, P.y
			local left = 0 for _, q in spots do left += q.a end left /= #spots cloth.Position = UDim2.fromOffset(P.x, P.y) pr.Size = UDim2.fromScale(1 - left, 1) ck.Text = tostring(math.max(0, math.ceil(16 - time)))
			if left < .02 then return clamp(1.1 - math.max(0, time - 7) * .04, .6, 1) end if time > 16 then return (1 - left) * .85 end return nil
		end
	end)
end
-- Several jobs in a row. Gives the average.
function H.craft(S, games, it) local t, n = 0, 0 for _, k in games do local q = H[k](S, it) if q == nil then return nil end t += q n += 1 end return if n > 0 then t / n else .5 end

-- The loupe. answer(value) is called once.
function H.inspect(S, d, answer)
	local seen, need, it = 0, #d.signs.loupe, d.it local list = d.list or {}
	local f, me = U.screen(.25) me.key = "inspect" local bw, bh = 1000, math.min(590, U.h - 8) local box = mk("Frame", { AnchorPoint = CEN, Position = UDim2.fromScale(.5, .5), Size = UDim2.fromOffset(bw, bh), BackgroundColor3 = C.bg, Active = true, Parent = f }, { U.corner(18), U.stroke(C.line, 2) })
	U.text(box, d.title:gsub("^%l", string.upper), 28, { bold = true, color = C.gold, size = UDim2.new(1, -40, 0, 38), pos = UDim2.fromOffset(20, 8) }) U.text(box, "Move the loupe over the bright dots to read what is there.", 19, { color = C.soft, size = UDim2.new(1, -40, 0, 24), pos = UDim2.fromOffset(20, 44) })
	local s = mk("Frame", { Position = UDim2.fromOffset(20, 76), Size = UDim2.fromOffset(560, 490), BackgroundColor3 = hex("4b0f24"), ClipsDescendants = true, Active = true, Parent = box }, { U.corner(14) }) local SZ, FOV, D, Z = 470, 30, 4.6, 2.6 local _, m = U.piece(s, it, { size = UDim2.fromOffset(SZ, SZ), pos = UDim2.fromOffset(280, 245), anchor = CEN, clear = true, fov = FOV, dist = D })
	-- one dot for each thing there is to read, spread over the piece
	local parts, dots = m:GetChildren(), {} for i = 1, need do local k = clamp(math.floor((i - .5) / need * #parts) + 1, 1, #parts) local p = parts[k].Position local q = project(p, SZ, FOV, D) dots[i] = { p = p, x = 280 + q.X, y = 245 + q.Y, f = fr(s, 280 + q.X, 245 + q.Y, 16, 16, "fff6d6", 8, { AnchorPoint = CEN, ZIndex = 3 }) } end
	local RAD = if S.upg.lens then 110 else 84 local lens = mk("CanvasGroup", { AnchorPoint = CEN, Size = UDim2.fromOffset(RAD * 2, RAD * 2), BackgroundColor3 = hex("5a1932"), ZIndex = 5, Parent = s }, { U.corner(RAD) }) local rim = mk("Frame", { AnchorPoint = CEN, Size = UDim2.fromOffset(RAD * 2, RAD * 2), BackgroundTransparency = 1, ZIndex = 6, Parent = s }, { U.corner(RAD), U.stroke(C.line, 10) })
	local big = U.piece(lens, it, { size = UDim2.fromOffset(SZ * Z, SZ * Z), anchor = CEN, clear = true, fov = FOV, dist = D }) local stamp = U.text(lens, "", 26, { bold = true, color = hex("4d2a00"), size = UDim2.new(1, -20, 0, 60), pos = UDim2.new(0, 10, .5, -30), align = mid, z = 7 }) stamp.TextStrokeColor3 = hex("ffe9a0") stamp.TextStrokeTransparency = .3
	local side = mk("Frame", { BackgroundTransparency = 1, Position = UDim2.fromOffset(596, 76), Size = UDim2.new(1, -616, 0, bh - 160), Parent = box }, { U.list(8) }) local tools = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 50), Parent = side }) local notes = mk("ScrollingFrame", { BackgroundColor3 = C.card, Size = UDim2.new(1, 0, 1, -58), CanvasSize = UDim2.new(), ScrollBarThickness = 6, LayoutOrder = 2, Parent = side }, { U.corner(12), U.pad(12), U.list(7) }) U.fit(notes) local order = 0
	local function note(t, col) order -= 1 U.text(notes, t, 19, { color = col, order = order }) notes.CanvasPosition = Vector2.zero end if #list > 0 then U.text(notes, "Police list: stolen pieces", 20, { bold = true, color = C.gold, order = 100 }) for i, b in list do U.text(notes, `{R.label(b)}. It says “{b.mark}”.`, 18, { color = C.soft, order = 100 + i }) end end note("What you find shows up here.", C.soft)
	for i, k in { "magnet", "scale" } do U.button(tools, if i == 1 then "Magnet" else "Scale", function(b) note(d.signs[k]) b.Visible = false end, { size = UDim2.new(.5, -4, 1, 0), pos = UDim2.new((i - 1) * .5, (i - 1) * 4, 0, 0) }) end
	local done = false local function finish() if done then return end done = true answer({ loupe = need > 0 and seen >= need or seen >= 1 and need == 1 }) end me.esc = finish local db = U.button(box, d.btn or "Done", finish, { style = "go", size = UDim2.new(1, -616, 0, 56), pos = UDim2.new(0, 596, 1, -72) }) U.focus(db)
	local x, y, stick = 120, 400, Vector2.zero local a = UIS.InputChanged:Connect(function(i) if i.UserInputType == Enum.UserInputType.MouseMovement or i.UserInputType == Enum.UserInputType.Touch then x = clamp((i.Position.X - s.AbsolutePosition.X) / U.s, 0, 560) y = clamp((i.Position.Y - s.AbsolutePosition.Y) / U.s, 0, 490) elseif i.KeyCode == Enum.KeyCode.Thumbstick1 then stick = V2(i.Position.X, i.Position.Y) if stick.Magnitude < .15 then stick = Vector2.zero end end end) local a2 = s.InputBegan:Connect(function(i) if i.UserInputType == Enum.UserInputType.Touch then x = (i.Position.X - s.AbsolutePosition.X) / U.s y = (i.Position.Y - s.AbsolutePosition.Y) / U.s end end)
	local b = RunService.RenderStepped:Connect(function(dt)
		x = clamp(x + stick.X * 380 * dt, 0, 560) y = clamp(y - stick.Y * 380 * dt, 0, 490) lens.Position = UDim2.fromOffset(x, y) rim.Position = lens.Position big.Position = UDim2.fromOffset(RAD + (280 - x) * Z, RAD + (245 - y) * Z) local t = "" local pulse = 14 + math.sin(os.clock() * 5) * 4
		for i, q in dots do local near = (q.x - x) ^ 2 + (q.y - y) ^ 2 < (RAD * .45) ^ 2 if not q.seen then q.f.Size = UDim2.fromOffset(pulse, pulse) if near then q.seen = true seen += 1 q.f.Visible = false note(d.signs.loupe[i], if d.signs.loupe[i]:match("FAKE") then C.bad else nil) U.sfx("click") end end
			if near then local l = d.signs.loupe[i] t = l:match("“(.-)”") or (it.star and l:find(it.star, 1, true) and "★ " .. it.star) or l:match("18K GP") or l:match("says (%d+)") or t end end stamp.Text = t
	end)
	function me.stop() a:Disconnect() a2:Disconnect() b:Disconnect() end
end
return H
