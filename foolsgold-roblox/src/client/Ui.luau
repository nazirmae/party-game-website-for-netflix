-- Building blocks for every screen, plus the sounds.
local Players, UIS, TS, GS = game:GetService("Players"), game:GetService("UserInputService"), game:GetService("TweenService"), game:GetService("GuiService")
local Shared = game:GetService("ReplicatedStorage"):WaitForChild("Shared") local Pieces = require(Shared:WaitForChild("Pieces"))
local U = {}
local function hex(s) return Color3.fromHex(s) end U.hex = hex
U.C = { bg = hex("2a101a"), card = hex("3d1a28"), card2 = hex("53263a"), line = hex("d8a441"), text = hex("fff0d8"), soft = hex("d9b8a8"), gold = hex("ffd56b"), go = hex("e0a02a"), goText = hex("2a101a"), good = hex("5fcf8a"), bad = hex("ff7a6b"), dark = hex("180910") }
local C = U.C local BOLD, BODY = Font.fromEnum(Enum.Font.FredokaOne), Font.fromEnum(Enum.Font.GothamMedium)
function U.mk(class, props, kids) local o = Instance.new(class) if o:IsA("GuiObject") then o.BorderSizePixel = 0 end local parent = props.Parent for k, v in props do if k ~= "Parent" then o[k] = v end end for _, k in kids or {} do k.Parent = o end o.Parent = parent return o end
local mk = U.mk
function U.corner(r) return mk("UICorner", { CornerRadius = UDim.new(0, r or 12) }) end
function U.stroke(c, t) return mk("UIStroke", { Color = c or C.line, Thickness = t or 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }) end
function U.pad(n, m) return mk("UIPadding", { PaddingLeft = UDim.new(0, n), PaddingRight = UDim.new(0, n), PaddingTop = UDim.new(0, m or n), PaddingBottom = UDim.new(0, m or n) }) end
function U.list(gap, dir, ha, va) return mk("UIListLayout", { Padding = UDim.new(0, gap or 8), FillDirection = dir or Enum.FillDirection.Vertical, HorizontalAlignment = ha or Enum.HorizontalAlignment.Left, VerticalAlignment = va or Enum.VerticalAlignment.Top, SortOrder = Enum.SortOrder.LayoutOrder }) end

local gui = mk("ScreenGui", { Name = "Game", IgnoreGuiInset = true, ResetOnSpawn = false, DisplayOrder = 5, ZIndexBehavior = Enum.ZIndexBehavior.Sibling, Parent = Players.LocalPlayer:WaitForChild("PlayerGui") })
local root = mk("Frame", { Name = "Root", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Parent = gui }) local scale = mk("UIScale", { Parent = root })
U.gui, U.root, U.w, U.h, U.s = gui, root, 1280, 720, 1
U.hud = mk("Frame", { Name = "Hud", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 1, Parent = root }) U.layer = mk("Frame", { Name = "Screens", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10, Parent = root }) U.top = mk("Frame", { Name = "Top", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 20, Parent = root })
local function resize() local v = gui.AbsoluteSize if v.X < 10 then return end local s = math.clamp(math.min(v.X / 1100, v.Y / 620), .4, 1.7) scale.Scale = s root.Size = UDim2.fromOffset(v.X / s, v.Y / s) U.w, U.h, U.s = v.X / s, v.Y / s, s U.inset = GS:GetGuiInset().Y / s if U.onResize then U.onResize() end end
gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(resize) resize()

-- Text. size is the letter size; the height grows with the text when no height is given.
function U.text(p, s, size, o)
	o = o or {} return mk("TextLabel", { Text = s, TextSize = size or 22, FontFace = if o.bold then BOLD else BODY, TextColor3 = o.color or C.text, BackgroundTransparency = 1, TextWrapped = true, RichText = o.rich or false, TextXAlignment = o.align or Enum.TextXAlignment.Left, TextYAlignment = o.valign or Enum.TextYAlignment.Center, Size = o.size or UDim2.new(1, 0, 0, 0), AutomaticSize = if o.size then Enum.AutomaticSize.None else Enum.AutomaticSize.Y, Position = o.pos or UDim2.new(), LayoutOrder = o.order or 0, ZIndex = o.z or 1, Parent = p })
end
function U.button(p, s, f, o)
	o = o or {} local go, off = o.style == "go", o.off local col = if off then C.bg elseif go then C.go elseif o.style == "bad" then hex("8c2236") elseif o.style == "on" then C.line else C.card2
	local b = mk("TextButton", { Text = s, TextSize = o.text or 22, FontFace = BOLD, TextColor3 = if off then hex("8d6b70") elseif go or o.style == "on" then C.goText else C.text, TextWrapped = true, BackgroundColor3 = col, AutoButtonColor = not off, Active = true, Selectable = not off, Size = o.size or UDim2.new(1, 0, 0, 54), Position = o.pos or UDim2.new(), AnchorPoint = o.anchor or Vector2.zero, LayoutOrder = o.order or 0, ZIndex = o.z or 1, Parent = p }, { U.corner(12), U.pad(12, 4) })
	if not off then b.Activated:Connect(function() U.sfx("click") f(b) end) end return b
end
function U.row(p, h, o) o = o or {} return mk("Frame", { Size = UDim2.new(1, 0, 0, h), BackgroundColor3 = o.color or C.card, BackgroundTransparency = if o.clear then 1 else 0, LayoutOrder = o.order or 0, Parent = p }, { U.corner(12) }) end
function U.bar(p, v, col, o) local f = mk("Frame", { Size = o.size, Position = o.pos or UDim2.new(), BackgroundColor3 = C.dark, ZIndex = o.z or 1, LayoutOrder = o.order or 0, Parent = p }, { U.corner(8) }) local i = mk("Frame", { Name = "In", Size = UDim2.fromScale(math.clamp(v, 0, 1), 1), BackgroundColor3 = col, ZIndex = o.z or 1, Parent = f }, { U.corner(8) }) return f, i end
-- A 3D picture of a piece. Returns the frame, the model and its camera.
function U.piece(p, it, o)
	o = o or {} local v = mk("ViewportFrame", { Size = o.size or UDim2.fromOffset(72, 72), Position = o.pos or UDim2.new(), AnchorPoint = o.anchor or Vector2.zero, BackgroundColor3 = o.bg or C.dark, BackgroundTransparency = o.clear and 1 or 0, Ambient = Color3.fromRGB(190, 180, 175), LightColor = Color3.fromRGB(255, 246, 230), LightDirection = Vector3.new(-.6, -1, -1), LayoutOrder = o.order or 0, ZIndex = o.z or 1, Parent = p }, { U.corner(o.round or 10) })
	local m = Pieces.new(it) m.Parent = v local cam = mk("Camera", { FieldOfView = o.fov or 30, CFrame = CFrame.lookAt(Vector3.new(0, 0, o.dist or 4.6), Vector3.zero), Parent = v }) v.CurrentCamera = cam return v, m, cam
end

local toasts = mk("Frame", { BackgroundTransparency = 1, AnchorPoint = Vector2.new(.5, 0), Size = UDim2.new(0, 560, 0, 300), Position = UDim2.new(.5, 0, 0, 128), Parent = U.top }, { U.list(6, nil, Enum.HorizontalAlignment.Center) }) local shown = {}
-- ---------- Screens. Only one is open at a time.
local open, kept = nil, {}
-- small messages go to the bottom edge while a window is open, so they do not cover it
function U.place(win) toasts.AnchorPoint = Vector2.new(.5, if win then 1 else 0) toasts.Position = if win then UDim2.new(.5, 0, 1, -8) else UDim2.new(.5, 0, 0, 128) toasts.UIListLayout.VerticalAlignment = if win then Enum.VerticalAlignment.Bottom else Enum.VerticalAlignment.Top end
function U.close() if open then U.place(false) if open.stop then open.stop() end open.frame:Destroy() open = nil end end
function U.isOpen() return open ~= nil end
function U.focus(b) if b and UIS.GamepadEnabled and UIS:GetLastInputType().Name:match("Gamepad") then GS.SelectedObject = b end end
function U.screen(dim) U.close() U.place(dim ~= 1) local f = mk("TextButton", { Text = "", AutoButtonColor = false, Modal = true, Selectable = false, Active = true, Size = UDim2.fromScale(1, 1), BackgroundColor3 = hex("0c0408"), BackgroundTransparency = dim or .45, Parent = U.layer }) open = { frame = f } return f, open end
-- The list is as long as what is in it. (The automatic way does not work well on scaled screens.)
function U.fit(b) local l = b:FindFirstChildOfClass("UIListLayout") local function f() b.CanvasSize = UDim2.fromOffset(0, l.AbsoluteContentSize.Y / U.s + 24) end l:GetPropertyChangedSignal("AbsoluteContentSize"):Connect(f) f() end
-- A window with a title, optional tabs and a list that scrolls. The place where you were stays when it opens again.
function U.panel(o)
	local same = open and open.key == o.key local f, me = U.screen(.45) me.key = o.key local w, h = math.min(o.w or 860, U.w - 24), math.min(o.h or 600, U.h - 16)
	local box = mk("Frame", { Name = "Panel", AnchorPoint = Vector2.new(.5, .5), Position = UDim2.fromScale(.5, .5), Size = UDim2.fromOffset(w, h), BackgroundColor3 = C.bg, Active = true, Parent = f }, { U.corner(18), U.stroke(C.line, 2) })
	U.text(box, o.title, 30, { bold = true, color = C.gold, size = UDim2.new(1, -90, 0, 44), pos = UDim2.fromOffset(20, 8) })
	if o.close then me.esc = o.close U.button(box, "X", o.close, { size = UDim2.fromOffset(46, 42), pos = UDim2.new(1, -10, 0, 10), anchor = Vector2.new(1, 0) }) end
	local y = 58
	if o.sub then U.text(box, o.sub, 20, { color = C.soft, size = UDim2.new(1, -40, 0, 26), pos = UDim2.fromOffset(20, 50) }) y = 82 end
	if o.tabs then local r = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, -40, 0, 44), Position = UDim2.fromOffset(20, y), Parent = box }, { U.list(8, Enum.FillDirection.Horizontal) }) for i, t in o.tabs do U.button(r, t[2], function() o.onTab(t[1]) end, { style = if o.tab == t[1] then "on" else nil, size = UDim2.new(1 / #o.tabs, -8, 1, 0), order = i, text = 20 }) end y += 52 end
	local foot = o.foot or 0
	local body = mk("ScrollingFrame", { Name = "Body", BackgroundTransparency = 1, Position = UDim2.fromOffset(20, y), Size = UDim2.new(1, -30, 1, -y - 12 - foot), CanvasSize = UDim2.new(), ScrollBarThickness = 8, ScrollBarImageColor3 = C.line, ScrollingDirection = Enum.ScrollingDirection.Y, Selectable = false, Parent = box }, { U.list(8), mk("UIPadding", { PaddingRight = UDim.new(0, 14), PaddingBottom = UDim.new(0, 4) }) })
	U.fit(body) local key = o.key .. (o.tab or "") local old = if o.fresh then 0 else kept[key] or 0 task.delay(.05, function() if not body.Parent then return end if old > 0 then body.CanvasPosition = Vector2.new(0, old) end body:GetPropertyChangedSignal("CanvasPosition"):Connect(function() kept[key] = body.CanvasPosition.Y end) end)
	if not same then local s = mk("UIScale", { Scale = .94, Parent = box }) TS:Create(s, TweenInfo.new(.16, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = 1 }):Play() end
	return body, box, f, me
end
UIS.InputBegan:Connect(function(i) if open and open.key ~= nil or open and open.onKey then if open.onKey and open.onKey(i) then return end if (i.KeyCode == Enum.KeyCode.Tab or i.KeyCode == Enum.KeyCode.Q or i.KeyCode == Enum.KeyCode.ButtonB) and open and open.esc and not UIS:GetFocusedTextBox() then open.esc() end end end)
-- Dragging a handle between lo and hi. onChange(value) while it moves.
function U.slider(p, lo, hi, v, step, onChange, o)
	o = o or {} local f = mk("TextButton", { Text = "", AutoButtonColor = false, BackgroundColor3 = C.dark, Size = UDim2.new(1, 0, 0, 34), LayoutOrder = o.order or 0, Parent = p }, { U.corner(17) }) local fill = mk("Frame", { BackgroundColor3 = C.line, Size = UDim2.fromScale(0, 1), Parent = f }, { U.corner(17) }) local knob = mk("Frame", { AnchorPoint = Vector2.new(.5, .5), Size = UDim2.fromOffset(44, 44), BackgroundColor3 = C.gold, ZIndex = 2, Parent = f }, { U.corner(22), U.stroke(C.bg, 3) })
	local function show() local k = if hi > lo then (v - lo) / (hi - lo) else 1 fill.Size = UDim2.new(k, 0, 1, 0) knob.Position = UDim2.new(k, 0, .5, 0) end
	local function set(n, quiet) v = math.clamp(math.floor(n / step + .5) * step, lo, hi) show() if not quiet then onChange(v) end end
	local drag = false local function at(i) set(lo + (hi - lo) * math.clamp((i.Position.X - f.AbsolutePosition.X) / math.max(1, f.AbsoluteSize.X), 0, 1)) end
	local function press(i) return i.UserInputType == Enum.UserInputType.MouseButton1 or i.UserInputType == Enum.UserInputType.Touch end
	f.InputBegan:Connect(function(i) if press(i) then drag = true at(i) elseif i.KeyCode == Enum.KeyCode.DPadLeft then set(v - step) elseif i.KeyCode == Enum.KeyCode.DPadRight then set(v + step) end end)
	local a = UIS.InputChanged:Connect(function(i) if drag and (i.UserInputType == Enum.UserInputType.MouseMovement or i.UserInputType == Enum.UserInputType.Touch) then at(i) end end) local b = UIS.InputEnded:Connect(function(i) if press(i) then drag = false end end) f.Destroying:Connect(function() a:Disconnect() b:Disconnect() end)
	set(v, true) return function(n) set(v + n) end, function() return v end
end

-- ---------- Sounds: only the ones that come with Roblox, so there is nothing to upload
local SND = { click = { "clickfast.wav", 1, .35 }, good = { "electronicpingshort.wav", 1.2, .5 }, clue = { "electronicpingshort.wav", .7, .6 }, cash = { "electronicpingshort.wav", 1.7, .45 }, bell = { "electronicpingshort.wav", 2.2, .4 }, ring = { "electronicpingshort.wav", 1.45, .6 }, level = { "victory.wav", 1, .5 }, bad = { "bass.wav", .8, .5 }, alert = { "bass.wav", 1.4, .7 }, hammer = { "hit.wav", 1.1, .6 }, rub = { "swordslash.wav", 1.8, .12 }, page = { "pageturn.wav", 1, .5 } }
local made = {} for k, d in SND do made[k] = mk("Sound", { Name = k, SoundId = "rbxasset://sounds/" .. d[1], PlaybackSpeed = d[2], Volume = d[3], Parent = gui }) end
function U.sfx(n) local s = made[n] if s then s:Play() end end

-- ---------- Small messages
function U.toast(t, k)
	local l = mk("TextLabel", { Text = t, TextSize = 20, FontFace = BODY, TextWrapped = true, TextColor3 = C.text, BackgroundColor3 = if k == "good" then hex("1d5a40") elseif k == "bad" then hex("7d1e30") else C.card, BackgroundTransparency = .05, AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.new(), Parent = toasts }, { U.corner(12), U.pad(16, 9), mk("UISizeConstraint", { MaxSize = Vector2.new(540, 200) }), U.stroke(if k == "good" then C.good elseif k == "bad" then C.bad else C.line, 1) })
	local win = open and open.key ~= "talk" U.place(win)
	table.insert(shown, l) while #shown > (if win then 2 else 3) do table.remove(shown, 1):Destroy() end
	task.delay(3 + #t / 24, function() local i = table.find(shown, l) if i then table.remove(shown, i) l:Destroy() end end)
end
function U.pop(n) local l = U.text(U.top, "+" .. require(Shared.Rules).money(n), 46, { bold = true, color = C.gold, size = UDim2.fromOffset(400, 60), pos = UDim2.new(.5, -200, .55, 0), align = Enum.TextXAlignment.Center }) U.stroke(C.dark, 3).Parent = l l.UIStroke.ApplyStrokeMode = Enum.ApplyStrokeMode.Contextual TS:Create(l, TweenInfo.new(1.1), { Position = UDim2.new(.5, -200, .38, 0), TextTransparency = 1 }):Play() TS:Create(l.UIStroke, TweenInfo.new(1.1), { Transparency = 1 }):Play() task.delay(1.2, l.Destroy, l) end
local black = mk("Frame", { BackgroundColor3 = hex("0c0408"), BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 5, Parent = U.top }) local bt = U.text(black, "", 34, { bold = true, color = C.gold, size = UDim2.fromScale(1, 1), align = Enum.TextXAlignment.Center, z = 6 }) bt.TextTransparency = 1
local fades = 0
function U.fade(t) fades += 1 local me = fades bt.Text = t or "" local i = TweenInfo.new(.25) TS:Create(black, i, { BackgroundTransparency = 0 }):Play() TS:Create(bt, i, { TextTransparency = 0 }):Play() task.delay(1, function() if me ~= fades then return end local o = TweenInfo.new(.45) TS:Create(black, o, { BackgroundTransparency = 1 }):Play() TS:Create(bt, o, { TextTransparency = 1 }):Play() end) end
function U.level(n, title, text)
	local f = mk("Frame", { AnchorPoint = Vector2.new(.5, 0), Position = UDim2.new(.5, 0, 0, -180), Size = UDim2.fromOffset(560, 150), BackgroundColor3 = C.go, ZIndex = 8, Parent = U.top }, { U.corner(20), U.stroke(C.gold, 4) }) local mid = Enum.TextXAlignment.Center
	U.text(f, `Shop level {n}`, 24, { bold = true, color = C.goText, size = UDim2.new(1, 0, 0, 34), pos = UDim2.fromOffset(0, 10), align = mid, z = 9 }) U.text(f, title, 38, { bold = true, color = C.goText, size = UDim2.new(1, 0, 0, 46), pos = UDim2.fromOffset(0, 42), align = mid, z = 9 }) U.text(f, text, 19, { color = C.goText, size = UDim2.new(1, -40, 0, 48), pos = UDim2.fromOffset(20, 92), align = mid, z = 9 })
	TS:Create(f, TweenInfo.new(.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Position = UDim2.new(.5, 0, 0, 120) }):Play() task.delay(4.5, function() TS:Create(f, TweenInfo.new(.4), { Position = UDim2.new(.5, 0, 0, -200) }):Play() task.wait(.5) f:Destroy() end)
end
return U
