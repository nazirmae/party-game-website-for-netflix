-- Builds the street and six shops as real parts, so you can see and change them in Studio.
local rbx = require("@lune/roblox")
local I, CF, V3, C3, E = rbx.Instance, rbx.CFrame, rbx.Vector3, rbx.Color3, rbx.Enum
local U2, U = rbx.UDim2, rbx.UDim
local M = E.Material
local function hex(s) return C3.fromHex(s) end
local W = {}

local function new(class, props, parent) local o = I.new(class) for k, v in props do o[k] = v end if parent then o.Parent = parent end return o end
-- x and z are the middle, y is the bottom. ctx has the frame the numbers are relative to.
local function box(ctx, name, w, h, d, x, y, z, color, mat, o)
	o = o or {} local p = I.new("Part") p.Name = name p.Size = V3.new(w, h, d) p.CFrame = ctx.cf * CF.new(x, y + h / 2, z) * (o.rot or CF.new())
	p.Color = hex(color) p.Material = if mat == M.Glass and (o.t or 0) > 0 then M.SmoothPlastic else mat or M.SmoothPlastic -- real glass hides see-through things behind it
	 p.Anchored = true p.TopSurface = E.SurfaceType.Smooth p.BottomSurface = E.SurfaceType.Smooth
	p.CanCollide = o.solid ~= false p.Transparency = o.t or 0 p.CastShadow = o.shadow ~= false p.Reflectance = o.ref or 0 if o.shape then p.Shape = o.shape end
	if o.attr then for k, v in o.attr do p:SetAttribute(k, v) end end
	p.Parent = o.to or ctx.m return p
end
-- standing cylinder: r radius, h height
local function cyl(ctx, name, r, h, x, y, z, color, mat, o)
	o = o or {} o.shape = E.PartType.Cylinder o.rot = CF.Angles(0, 0, math.pi / 2)
	local p = box(ctx, name, h, r * 2, r * 2, x, y, z, color, mat, o) p.CFrame = ctx.cf * CF.new(x, y + h / 2, z) * CF.Angles(0, 0, math.pi / 2) return p
end
local function ball(ctx, name, r, x, y, z, color, mat, o) o = o or {} o.shape = E.PartType.Ball return box(ctx, name, r * 2, r * 2, r * 2, x, y, z, color, mat, o) end
local function text(part, face, s, color, o)
	o = o or {} local g = new("SurfaceGui", { Name = "Text", Face = face, SizingMode = E.SurfaceGuiSizingMode.PixelsPerStud, PixelsPerStud = o.px or 40, LightInfluence = o.glow and 0 or 1, Brightness = o.glow and 1.4 or 1 }, part)
	return new("TextLabel", { Name = "Label", Size = U2.new(1, -16, 1, -10), Position = U2.new(0, 8, 0, 5), BackgroundTransparency = 1, Text = s, TextColor3 = hex(color), TextScaled = true, FontFace = rbx.Font.fromEnum(E.Font.FredokaOne) }, g)
end
local function light(part, color, range, b, class) return new(class or "PointLight", { Color = hex(color), Range = range, Brightness = b, Shadows = false }, part) end
local function spot(ctx, kind, x, y, z, action, object, dist)
	local p = box(ctx, "Spot_" .. kind, 1, 1, 1, x, y - .5, z, "ffffff", nil, { t = 1, solid = false, shadow = false, to = ctx.spots }) p.CanQuery = false p.CanTouch = false
	new("ProximityPrompt", { Name = "Prompt", ActionText = action, ObjectText = object, RequiresLineOfSight = false, MaxActivationDistance = dist or 8, KeyboardKeyCode = E.KeyCode.E }, p)
	p:SetAttribute("Kind", kind) return p
end

local BRICKS = { "9c5a44", "b0705a", "8a4f56", "a8785a", "7d5548", "b58563" }
local function windows(ctx, w, z, y0, rows, cols, lit)
	for r = 0, rows - 1 do for c = 0, cols - 1 do
		local x, y = -w / 2 + (c + .5) * w / cols, y0 + r * 9
		box(ctx, "Frame", 4.6, 5.8, .5, x + ctx.dx, y, z - .15, "e8dcc8", M.Concrete, { solid = false }) box(ctx, "Sill", 5.4, .5, 1, x + ctx.dx, y - .5, z - .4, "d8c8ae", M.Concrete, { solid = false })
		box(ctx, "Window", 3.8, 5, .3, x + ctx.dx, y + .4, z - .4, "46505e", M.Glass, { solid = false, attr = { Lit = (r * 5 + c * 3 + lit) % 7 < 3 } })
		box(ctx, "Bar", .2, 5, .3, x + ctx.dx, y + .4, z - .5, "e8dcc8", nil, { solid = false, shadow = false })
	end end
end
local function awning(ctx, x, w, y, z, a, b)
	local n = math.floor(w / 2) for i = 0, n - 1 do box(ctx, "Awning", w / n, .35, 4.6, x - w / 2 + (i + .5) * w / n, y, z - 2.1, if i % 2 == 0 then a else b, M.Fabric, { rot = CF.Angles(-.3, 0, 0), solid = false }) end
end
-- A neighbor building: x is its middle inside the cell
local function building(ctx, x, w, name, o)
	ctx.dx = x local floors = o.floors or 2 local top = 13 + floors * 9
	box(ctx, "Building", w, top, 40, x, 0, 20, o.col, o.mat or M.Brick) box(ctx, "Cornice", w + .6, 1.4, 41, x, top, 20.2, "d8c8ae", M.Concrete) box(ctx, "Band", w + .1, .8, .8, x, 12.4, -.2, "d8c8ae", M.Concrete)
	windows(ctx, w, 0, 15, floors, math.floor(w / 8), o.seed)
	local dark = o.front or "3a2a2e" box(ctx, "Front", w - 3, 11, .6, x, 0, -.2, dark, M.WoodPlanks)
	box(ctx, "Glass", w - 13, 6.4, .3, x - 4, 2.6, -.5, "5d6b78", M.Glass, { attr = { Lit = true, Shop = true } }) box(ctx, "Door", 5, 8.6, .3, x + w / 2 - 6, .1, -.5, o.awn[1], M.Wood) box(ctx, "DoorGlass", 3.4, 4, .3, x + w / 2 - 6, 3.8, -.6, "5d6b78", M.Glass, { attr = { Lit = true, Shop = true } }) ball(ctx, "Knob", .22, x + w / 2 - 7.8, 3.6, -.8, "e0b04a", M.Metal)
	awning(ctx, x, w - 5, 9.8, -.3, o.awn[1], o.awn[2]) local s = box(ctx, "NameSign", math.min(w - 4, 20), 2.8, .5, x, 10.9, -.9, o.sign or "241a20", M.SmoothPlastic, { solid = false }) text(s, E.NormalId.Front, name, o.fg or "ffe2b0")
end

-- ---------- One shop. Its own space: x -22..22, the street is at z below 0, the back is z 62
local function shop(root, i, cf)
	local m = new("Model", { Name = "Shop" .. i }, root) local ctx = { cf = cf, m = m, dx = 0 } ctx.spots = new("Folder", { Name = "Spots" }, m) local up = new("Folder", { Name = "Up" }, m)
	local o = box(ctx, "Origin", 1, 1, 1, 0, -.5, 0, "ffffff", nil, { t = 1, solid = false, shadow = false }) m.PrimaryPart = o m:SetAttribute("Index", i) m:SetAttribute("Owner", 0)
	local H, wall, wood, dark = 14, "d9c3a0", "6b4228", "4a2c1c"
	-- floor, ceiling, walls: thick, and none of them overlap
	box(ctx, "Floor", 42, .5, 60, 0, -.5, 31, "8a5a38", M.WoodPlanks, { attr = { Floor = true } }) box(ctx, "Ceiling", 42, .6, 60, 0, H, 31, "efe2cb", M.SmoothPlastic)
	box(ctx, "OuterL", .5, H + .6, 62, -21.75, 0, 31, BRICKS[(i - 1) % #BRICKS + 1], M.Brick) box(ctx, "WallL", .5, H + .6, 62, -21.25, 0, 31, wall, M.SmoothPlastic, { attr = { Wall = true } }) box(ctx, "OuterR", .5, H + .6, 62, 21.75, 0, 31, BRICKS[(i - 1) % #BRICKS + 1], M.Brick) box(ctx, "WallR", .5, H + .6, 62, 21.25, 0, 31, wall, M.SmoothPlastic, { attr = { Wall = true } })
	box(ctx, "WallBack", 42, H, 1, 0, 0, 61.5, wall, M.SmoothPlastic, { attr = { Wall = true } })
	box(ctx, "WallMid1", 26, H, 1, -8, 0, 47.5, wall, M.SmoothPlastic, { attr = { Wall = true } }) box(ctx, "WallMid2", 10, H, 1, 16, 0, 47.5, wall, M.SmoothPlastic, { attr = { Wall = true } }) box(ctx, "WallMid3", 6, H - 9, 1, 8, 9, 47.5, wall, M.SmoothPlastic, { attr = { Wall = true } })
	-- wood panels, rails and beams, sitting on the walls
	for _, s in { -1, 1 } do
		box(ctx, "Panel", .3, 3.6, 46, s * 20.85, 0, 24, wood, M.Wood, { solid = false }) box(ctx, "Rail", .5, .4, 46, s * 20.75, 3.6, 24, dark, M.Wood, { solid = false }) box(ctx, "Skirt", .5, .6, 46, s * 20.75, 0, 24, dark, M.Wood, { solid = false })
		for z = 4, 44, 5 do box(ctx, "Inset", .15, 2, 3.6, s * 20.65, 1.1, z, "7d5033", M.Wood, { solid = false, shadow = false }) end box(ctx, "Crown", .7, .7, 46, s * 20.65, H - .7, 24, "f4ead6", nil, { solid = false })
	end
	box(ctx, "PanelM1", 26, 3.6, .3, -8, 0, 46.85, wood, M.Wood, { solid = false }) box(ctx, "RailM1", 26, .4, .5, -8, 3.6, 46.75, dark, M.Wood, { solid = false }) box(ctx, "PanelM2", 9.7, 3.6, .3, 15.8, 0, 46.85, wood, M.Wood, { solid = false }) box(ctx, "RailM2", 9.7, .4, .5, 15.8, 3.6, 46.75, dark, M.Wood, { solid = false }) box(ctx, "CrownM", 40.6, .7, .7, 0, H - .7, 46.65, "f4ead6", nil, { solid = false })
	for _, z in { 12, 24, 36 } do box(ctx, "Beam", 40.4, .8, 1, 0, H - .8, z, wood, M.Wood, { solid = false }) end
	-- the front: two windows and an open door in the middle
	local fr = "3d1a26" for _, s in { -1, 1 } do
		box(ctx, "Pillar", 1.4, H, 1.4, s * 21.3, 0, -.7, fr, M.Wood) box(ctx, "Jamb", .8, 10, 1, s * 3.6, 0, .5, fr, M.Wood) box(ctx, "Low", 16.8, 2.6, 1, s * 12.4, 0, .5, fr, M.Wood) box(ctx, "ShopGlass", 16.8, 7.4, .2, s * 12.4, 2.6, .5, "cfe3ea", M.Glass, { t = .75, shadow = false }) box(ctx, "Mullion", .3, 7.4, .5, s * 12.4, 2.6, .5, fr, M.Wood, { solid = false })
		box(ctx, "SillIn", 16.4, .3, 1.6, s * 12.4, 2.6, 1.7, wood, M.Wood, { solid = false }) box(ctx, "DoorLeaf", .3, 8.8, 2.9, s * 3.1, .1, 2.5, "6e2036", M.Wood, { solid = false }) box(ctx, "DoorPane", .34, 4.6, 1.9, s * 3.1, 3.4, 2.5, "cfe3ea", M.Glass, { t = .5, solid = false, shadow = false })
	end
	box(ctx, "Header", 42, H - 10, 1, 0, 10, .5, fr, M.Wood)
	-- upper floors outside
	box(ctx, "Upper", 44, 18, 62, 0, H + .6, 31, BRICKS[(i - 1) % #BRICKS + 1], M.Brick) box(ctx, "Cornice", 45, 1.4, 63, 0, H + 18.6, 31, "e8dcc8", M.Concrete) windows(ctx, 44, 0, H + 5, 1, 5, i) awning(ctx, 0, 40, 10.6, -.2, "8c1d3a", "f3e3c4")
	local nm = box(ctx, "NameSign", 26, 3.4, .6, 0, H + .2, -.7, "2a0d18", M.SmoothPlastic, { solid = false }) text(nm, E.NormalId.Front, "Shop for rent", "f3cf7a") box(ctx, "NameTrim", 27, 4.2, .4, 0, H - .2, -.35, "d8a441", M.Metal, { solid = false })
	local sg = box(ctx, "OpenSign", 3.4, 1.7, .3, 7.4, 6.4, .2, "8c1d2c", M.SmoothPlastic, { solid = false }) text(sg, E.NormalId.Front, "CLOSED", "fff3dc") text(sg, E.NormalId.Back, "CLOSED", "fff3dc").Parent.Name = "Text2"
	-- counter with a way around it on the right
	box(ctx, "Counter", 29, 3.4, 2.6, -6, 0, 22, wood, M.Wood) box(ctx, "CounterTop", 30, .4, 3.4, -5.7, 3.4, 22, "4a1c2a", M.Marble, { ref = .05 }) for x = -18, 6, 6 do box(ctx, "CounterInset", 4.6, 2.2, .2, x, .7, 20.6, "7d5033", M.Wood, { solid = false }) box(ctx, "Brass", 4.6, .12, .24, x, 2.9, 20.58, "d8a441", M.Metal, { solid = false, shadow = false }) end
	box(ctx, "Register", 2, 1.3, 1.7, -14, 3.8, 22, "c9983f", M.Metal) box(ctx, "RegisterTop", 1.7, .9, .4, -14, 5.1, 22.4, "7a5520", M.Metal) box(ctx, "RegisterScreen", 1.3, .5, .1, -14, 5.3, 22.65, "bfe8c9", M.Neon, { solid = false }) cyl(ctx, "Bell", .35, .3, 4, 3.8, 21.6, "ffd56b", M.Metal, { solid = false })
	cyl(ctx, "StoolLeg", .25, 2, 2, 0, 26.5, "2e2830", M.Metal) cyl(ctx, "StoolSeat", 1, .4, 2, 2, 26.5, "9c2e48", M.Fabric)
	-- display cases
	local function case(to, x, z, ry, id, first)
		local c = { cf = cf * CF.new(x, 0, z) * CF.Angles(0, ry, 0), m = new("Model", { Name = id }, to), dx = 0 } box(c, "Base", 12, 2.9, 3, 0, 0, 0, wood, M.Wood) box(c, "Skirt", 12.2, .4, 3.2, 0, 0, 0, dark, M.Wood) box(c, "Velvet", 11.6, .15, 2.6, 0, 2.9, 0, "4b0f24", M.Fabric) box(c, "Glass", 11.8, 1.7, 2.8, 0, 2.95, 0, "dff1f7", M.Glass, { t = .82, shadow = false })
		for _, a in { -5.9, 5.9 } do for _, b in { -1.4, 1.4 } do box(c, "Post", .14, 1.8, .14, a, 2.9, b, "d8a441", M.Metal, { solid = false }) end end for _, b in { -1.4, 1.4 } do box(c, "Edge", 11.9, .14, .14, 0, 4.65, b, "d8a441", M.Metal, { solid = false }) end
		for k = 0, 5 do box(c, "Slot" .. (first + k), .2, .2, .2, -4.75 + k * 1.9, 3.05, 0, "ffffff", nil, { t = 1, solid = false, shadow = false }) end
	end
	case(m, -18.4, 11, math.pi / 2, "case1", 1) case(up, 18.4, 11, -math.pi / 2, "case2", 7) case(up, 9.5, 11.5, math.pi / 2, "case3", 13)
	-- workbench and furnace
	box(ctx, "BenchTop", 11, .5, 3.4, -13.5, 3, 44.6, "9a6640", M.WoodPlanks) for _, x in { -18.4, -8.6 } do box(ctx, "BenchLeg", .7, 3, 2.8, x, 0, 44.6, dark, M.Wood) end box(ctx, "ToolBoard", 10.6, 3.6, .3, -13.5, 5, 46.8, "7d5033", M.Wood, { solid = false })
	for k = 0, 6 do box(ctx, "Tool", .16, 1.5, .16, -17.7 + k * 1.4, 6.4, 46.5, "cfd3d8", M.Metal, { solid = false }) box(ctx, "Handle", .34, .9, .3, -17.7 + k * 1.4, 5.6, 46.5, ({ "c9572e", "d8a441", "4f7d8c" })[k % 3 + 1], nil, { solid = false }) end
	cyl(ctx, "Crucible", .55, .9, -16.5, 3.5, 44.4, "4d4d55", M.Metal) box(ctx, "Anvil", 1.6, .5, .8, -12.6, 3.9, 44, "767680", M.Metal) box(ctx, "AnvilFoot", .9, .4, .7, -12.6, 3.5, 44, "5a5a63", M.Metal) box(ctx, "Mat", 3, .06, 2, -10.4, 3.5, 44.4, "1f5c55", M.Fabric) local bl = ball(ctx, "BenchLamp", .4, -14.4, 6.2, 44.8, "fff0cc", M.Neon, { solid = false, shadow = false }) light(bl, "ffb765", 14, .9)
	box(ctx, "Furnace", 4.4, 4.6, 3.6, -4, 0, 44.6, "7b6a62", M.Slate) cyl(ctx, "Chimney", .9, H - 4.6, -4, 4.6, 45, "4a4146", M.Metal) box(ctx, "Fire", 2, 1.4, .2, -4, 1.3, 42.75, "ff8a2a", M.Neon, { solid = false }) box(ctx, "FireFrame", 2.6, 2, .15, -4, 1, 42.85, "2b2126", M.Metal, { solid = false })
	-- desk, books, phone, safe
	box(ctx, "Desk", 3.6, .4, 8, 18.7, 2.8, 33, wood, M.Wood) for _, z in { 29.4, 36.6 } do box(ctx, "DeskLeg", 3.2, 2.8, .5, 18.8, 0, z, dark, M.Wood) end box(ctx, "Ledger", 1.5, .25, 2, 18.4, 3.2, 31.6, "1f5c55", M.Fabric, { solid = false }) box(ctx, "Pages", 1.4, .08, 1.9, 18.4, 3.45, 31.6, "f3e6cc", nil, { solid = false })
	box(ctx, "Phone", 1, .4, 1, 18.6, 3.2, 35, "b3122e", nil, { solid = false }) box(ctx, "Handset", .4, .3, 1.4, 18.6, 3.65, 35, "8c0d22", nil, { solid = false }) box(ctx, "Chair", 2, .4, 2, 15, 2, 33, "7a1f35", M.Fabric) box(ctx, "ChairBack", .4, 2.6, 2, 14, 2.4, 33, "7a1f35", M.Fabric) cyl(ctx, "ChairLeg", .25, 2, 15, 0, 33, "2e2830", M.Metal)
	box(ctx, "Safe", 3.2, 4, 3.2, 18.9, 0, 44.7, "3b3f46", M.DiamondPlate) local dial = box(ctx, "Dial", .3, 1, 1, 17.2, 1.8, 44.7, "d8a441", M.Metal, { solid = false, shape = E.PartType.Cylinder })
	-- Mom's ring, and the stairs to the bedroom
	box(ctx, "RingFrame", .3, 2.6, 2.2, 20.75, 5.4, 27, "d8a441", M.Metal, { solid = false }) box(ctx, "RingPaper", .3, 2.1, 1.7, 20.65, 5.65, 27, "f3e6cc", nil, { solid = false }) box(ctx, "RingSlot", .2, .2, .2, 20.35, 6.2, 27, "ffffff", nil, { t = 1, solid = false, shadow = false })
	box(ctx, "BedDoorFrame", .4, 9, 5, -20.7, 0, 33, dark, M.Wood, { solid = false }) box(ctx, "BedDoor", .4, 8.6, 4.2, -20.55, 0, 33, "8a5a38", M.Wood, { solid = false }) ball(ctx, "Knob", .2, -20.2, 3.8, 34.5, "e0b04a", M.Metal, { solid = false }) local us = box(ctx, "UpSign", .2, 1, 3.4, -20.75, 9.4, 33, "2a0d18", nil, { solid = false }) text(us, E.NormalId.Right, "Upstairs", "f3cf7a")
	-- back room
	local bd = box(ctx, "BackDoor", 6, 9, .6, 8, 0, 47.5, "4b4f57", M.DiamondPlate) box(ctx, "Keypad", .8, 1.1, .2, 11.8, 4, 46.6, "17121a", nil, { solid = false }) box(ctx, "KeyLight", .5, .3, .1, 11.8, 4.7, 46.5, "ff4a4a", M.Neon, { solid = false })
	local ck = box(ctx, "Cork", 22, 7.4, .3, 4, 3.6, 60.8, "b07c4a", M.Fabric, { solid = false }) for _, n in { { "AURUM", -3.4, 8.2 }, { "ALBA", 3.6, 8.4 }, { "WHO PAYS?", 11, 8.1 }, { "Emilio", -2.4, 4.8 }, { "insurance", 4.6, 4.5 }, { "TEO?", 11.4, 4.7 } } do local p = box(ctx, "Note", 4, 2, .1, n[2], n[3], 60.6, "f3e6cc", nil, { solid = false }) text(p, E.NormalId.Front, n[1], "6e1020") end
	for _, l in { { 0, 8.9, 5, .1 }, { 7.2, 8.9, 5, -.05 }, { 4.2, 7, 14.2, -.24 }, { 1.4, 5.7, 5, -.04 }, { 8, 5.6, 5, .03 } } do box(ctx, "String", l[3], .1, .1, l[1], l[2], 60.5, "d11c36", nil, { solid = false, shadow = false, rot = CF.Angles(0, 0, l[4]) }) end
	box(ctx, "OldBench", 11, 3, 3, -14, 0, 58.6, dark, M.Wood) box(ctx, "Camera", 1.4, .9, .8, -12, 3, 58.6, "1c161a", M.Metal, { solid = false }) box(ctx, "Crate", 3, 3, 3, -18.4, 0, 51, "a5773f", M.WoodPlanks) box(ctx, "Crate", 2.4, 2.4, 2.4, -18.3, 3, 51, "8f6433", M.WoodPlanks)
	for _, l in { { -8, 12 }, { 8, 12 }, { -8, 30 }, { 8, 30 }, { 0, 54 } } do cyl(ctx, "Cord", .08, 1.8, l[1], H - 1.8, l[2], "2b1118", nil, { solid = false }) cyl(ctx, "Shade", .9, .6, l[1], H - 2.4, l[2], "c9983f", M.Metal, { solid = false }) local b = ball(ctx, "Bulb", .45, l[1], H - 2.9, l[2], "fff0cc", M.Neon, { solid = false, shadow = false }) light(b, "ffd9a8", 26, .85) end
	-- things you can buy: hidden until the owner has them
	local u = { cf = cf, m = new("Model", { Name = "sign" }, up), dx = 0 } local ns = box(u, "Neon", 9, 5, .4, 15, H + 4.6, -2.4, "2a0d18", M.SmoothPlastic, { solid = false }) text(ns, E.NormalId.Front, "GOLD", "ffd56b", { glow = true }) for _, q in { { 9.6, .3, 0, 4.4 }, { 9.6, .3, 0, 9.4 }, { .3, 5.2, -4.7, 4.5 }, { .3, 5.2, 4.7, 4.5 } } do box(u, "Tube", q[1], q[2], .4, 15 + q[3], H + q[4], -2.6, "ff4fa0", M.Neon, { solid = false }) end light(ns, "ff4fa0", 24, 1.5)
	u.m = new("Model", { Name = "plants" }, up) for _, p in { { -19, 3.5 }, { 19, 3.5 }, { 19.4, 24 }, { -19.4, 26 } } do cyl(u, "Pot", .9, 1.5, p[1], 0, p[2], "b5654a", M.Slate) ball(u, "Leaf", 1.4, p[1], 1.6, p[2], "4f7f45", M.Grass, { solid = false }) ball(u, "Leaf", 1, p[1] + .4, 3.4, p[2] + .2, "5f9450", M.Grass, { solid = false }) end box(u, "Rug", 9, .08, 12, 0, 0, 11, "a2742f", M.Fabric, { solid = false }) box(u, "Rug2", 8, .1, 11, 0, 0, 11, "7a1f35", M.Fabric, { solid = false })
	u.m = new("Model", { Name = "lamps" }, up) for _, x in { -18.4, 18.4 } do box(u, "Track", .3, .2, 12, x * .93, 10.6, 11, "2e2830", M.Metal, { solid = false }) for _, z in { 7, 11, 15 } do local b = box(u, "Spot", .6, .8, .6, x * .93, 9.8, z, "fff3d8", M.Neon, { solid = false, shadow = false }) if z == 11 then light(b, "fff0d0", 16, 1.6) end end end
	u.m = new("Model", { Name = "chandelier" }, up) cyl(u, "Rod", .1, 2.2, 0, H - 2.2, 18, "d8a441", M.Metal, { solid = false }) cyl(u, "Ring", 2.6, .3, 0, H - 3, 18, "ffd56b", M.Metal, { solid = false }) cyl(u, "Ring", 1.5, .3, 0, H - 2.4, 18, "ffd56b", M.Metal, { solid = false }) for k = 0, 9 do local a = k * math.pi / 5 box(u, "Crystal", .3, .9, .3, math.cos(a) * 2.4, H - 4, 18 + math.sin(a) * 2.4, "e8f6ff", M.Neon, { solid = false, shadow = false, t = .25 }) end light(ball(u, "Glow", .6, 0, H - 4, 18, "fff6e0", M.Neon, { solid = false, shadow = false }), "fff0d0", 34, 1.4)
	u.m = new("Model", { Name = "statue" }, up) u.cf = cf * CF.new(-26.5, 0, 0) u.cf = cf box(u, "Plinth", 4, 2.4, 4, -8.5, 0, -4, "e9e4dc", M.Marble) local g = "ffc83d" box(u, "Body", 1.7, 1.7, 3, -8.5, 3.6, -3.8, g, M.Metal, { ref = .2 }) ball(u, "Mane", 1.25, -8.5, 4.6, -5.4, "d99a1e", M.Metal, { ref = .2 }) ball(u, "Head", .85, -8.5, 5, -6.1, g, M.Metal, { ref = .2 }) for _, x in { -.55, .55 } do for _, z in { -5, -2.6 } do box(u, "Leg", .5, 1.3, .5, -8.5 + x, 2.4, z, g, M.Metal) end end box(u, "Tail", .25, 1.6, .25, -8.5, 4.4, -2.2, g, M.Metal, { solid = false, rot = CF.Angles(.5, 0, 0) })
	-- alley on the right: Teo waits there
	box(ctx, "AlleyFloor", 12, .5, 62, 28, -.5, 31, "6d6560", M.Cobblestone) box(ctx, "AlleyEnd", 12, 20, 1, 28, 0, 61.5, "7d5548", M.Brick) box(ctx, "Dumpster", 4.4, 3.6, 7, 31.4, 0, 14, "3f6156", M.CorrodedMetal) box(ctx, "Lid", 4.6, .4, 7.2, 31.4, 3.6, 14, "2e4a41", M.Metal) box(ctx, "Crate", 2.6, 2.6, 2.6, 23.6, 0, 26, "a5773f", M.WoodPlanks) box(ctx, "Crate", 2, 2, 2, 23.6, 2.6, 26, "8f6433", M.WoodPlanks)
	local al = box(ctx, "AlleyLamp", 1, .6, 1.4, 22.7, 10, 38, "ffe0a8", M.Neon, { solid = false, shadow = false }) light(al, "ffb765", 26, 1.1) box(ctx, "TeoSpot", .2, .2, .2, 28, 0, 40, "ffffff", nil, { t = 1, solid = false, shadow = false })
	-- where things are used
	spot(ctx, "cust", -1, 5, 21, "Talk", "Customer", 10) spot(ctx, "sign", 7.4, 5, 2.5, "Open the shop", "Sign", 8) spot(ctx, "case", -18, 4.4, 11, "Change", "Display case", 8) spot(ctx, "bench", -13.5, 4, 43.6, "Work", "Workbench", 8) spot(ctx, "books", 18, 3.8, 31.4, "Open", "The books", 7) spot(ctx, "phone", 18, 4.2, 35.4, "Pick up", "Phone", 7) spot(ctx, "safe", 17.4, 2.6, 43.4, "Open", "Safe", 7) spot(ctx, "frame", 20, 6, 26.6, "Look closely", "Mom's ring", 7) spot(ctx, "bed", -19.8, 4, 33, "Go to bed", "Upstairs", 8) spot(ctx, "stool", 2, 3, 26.5, "Sit and wait", "Stool", 6) spot(ctx, "back", 9, 4.6, 46.2, "Enter the code", "Steel door", 7) spot(ctx, "wall", 4, 6, 59.4, "Look", "Dad's wall", 9) spot(ctx, "teo", 28, 4, 39, "Talk", "Teo", 9)
	box(ctx, "Home", 1, 1, 1, -3, 2.6, 28, "ffffff", nil, { t = 1, solid = false, shadow = false })
	return ctx
end

function W.build(ws)
	local st = new("Folder", { Name = "Street" }, ws) local shops = new("Folder", { Name = "Shops" }, ws) local ctx = { cf = CF.new(), m = st, dx = 0 } ctx.spots = new("Folder", { Name = "Spots" }, st)
	local cx, L = 34, 336 box(ctx, "Road", L + 60, 1, 28, cx, -1.5, 0, "4b474d", M.Asphalt) for _, s in { -1, 1 } do box(ctx, "Sidewalk", L + 60, 1, 12, cx, -1, s * 20, "b3a392", M.Pavement) box(ctx, "Curb", L + 60, 1.02, .6, cx, -1, s * 14.3, "8d8279", M.Concrete) end
	box(ctx, "Ground", L + 400, 1, 500, cx, -2.6, 0, "7d8a63", M.Grass) for x = cx - 160, cx + 160, 12 do box(ctx, "Dash", 6, .06, .5, x, -.5, 0, "e9d9a8", nil, { solid = false, shadow = false }) end
	for _, x in { -78, 34, 146 } do for k = -3, 3 do box(ctx, "Zebra", 1.6, .07, 24, x + k * 3.2, -.5, 0, "efe8da", nil, { solid = false, shadow = false }) end end
	-- the road surface is at y -0.5, sidewalks and shops at 0
	local cells = {} for i, x in { -112, 0, 112 } do cells[i] = CF.new(x, 0, 26) end for i, x in { -44, 68, 180 } do cells[3 + i] = CF.new(x, 0, -26) * CF.Angles(0, math.pi, 0) end
	for i, cf in cells do shop(shops, i, cf) end
	local function cell(i) return { cf = cells[i], m = new("Model", { Name = "Block" .. i }, st), dx = 0, spots = ctx.spots } end
	local function b(i, x, w, name, o) local c = cell(i) building(c, x, w, name, o) return c end
	local c = b(1, 48, 28, "Chucho's Metals", { col = "a8653f", awn = { "c9572e", "f3e3c4" }, floors = 1, seed = 2 }) spot(c, "chucho", 56, 4, -2.4, "Go in", "Chucho's Metals", 10)
	b(1, 76, 28, "Laundromat", { col = "8c6a78", awn = { "4f7d8c", "e9e0d0" }, seed = 4 }) c = b(2, 48, 28, "Café Luna", { col = "7d4d56", awn = { "e08a3c", "f3e3c4" }, seed = 1 }) spot(c, "cafe", 56, 4, -2.4, "Go in", "Café Luna", 10)
	for _, x in { 40, 45 } do cyl(c, "Table", 1.2, .2, x, 2.6, -6, "e9e0d0", M.Marble) cyl(c, "TableLeg", .15, 2.6, x, 0, -6, "2e2830", M.Metal) for _, s in { -1.8, 1.8 } do cyl(c, "Seat", .6, 1.6, x + s, 0, -6, "c9572e", M.Metal) end end
	b(2, 76, 28, "Barber", { col = "b58563", awn = { "2f6fa8", "f2f2f2" }, floors = 1, seed = 3 }) b(3, 48, 28, "Bakery", { col = "9c5a44", awn = { "d8a441", "f3e3c4" }, seed = 5 }) b(3, 76, 28, "Flowers", { col = "a8785a", awn = { "5d8a4a", "f3e3c4" }, floors = 1, seed = 6 })
	c = b(4, 62, 56, "AURUM", { col = "2a2430", mat = M.Marble, front = "17121a", awn = { "17121a", "d8a441" }, sign = "0d0a10", fg = "ffd56b", floors = 3, seed = 9 }) spot(c, "aurum", 60, 4, -2.4, "Look in the window", "Aurum", 11) for _, x in { 37, 87 } do cyl(c, "Column", 1.1, 11, x, 0, -2.4, "e9e4dc", M.Marble) end
	b(5, 48, 28, "Emilio & Sons", { col = "6b5a3c", awn = { "4f6b62", "f3e3c4" }, floors = 1, seed = 7 })
	c = cell(5) box(c, "Plaza", 28, .5, 40, 76, -.5, 20, "b9a893", M.Pavement) box(c, "PlazaBack", 28, 24, 1, 76, 0, 40.5, "8a4f56", M.Brick) box(c, "Roof", 14, .5, 6, 72, 9, 2, "33545e", M.Metal) for _, x in { 65.4, 78.6 } do box(c, "RoofPost", .5, 9, .5, x, 0, 4.4, "2e2830", M.Metal) box(c, "RoofPost", .5, 9, .5, x, 0, -.4, "2e2830", M.Metal) end box(c, "ShelterBack", 13, 6, .2, 72, 2, 4.6, "9fc3cc", M.Glass, { t = .5 }) box(c, "Bench", 8, .4, 1.8, 69.5, 1.8, 3.2, "8a5a38", M.Wood) for _, x in { 66.4, 72.6 } do box(c, "BenchLeg", .4, 1.8, 1.4, x, 0, 3.2, "2e2830", M.Metal) end
	local bs = box(c, "BusSign", 7, 1.6, .3, 72, 9.7, -1, "33545e", nil, { solid = false }) text(bs, E.NormalId.Front, "Bus stop", "fff3dc") box(c, "Lockers", 8.6, 7, 2, 83.5, 0, 6, "c9572e", M.Metal) for k = 0, 7 do local p = box(c, "LockerDoor", 1.9, 3, .15, 86.7 - (k % 4) * 2.1, 3.6 - (k // 4) * 3.3, 4.9, if k == 6 then "f1b53b" else "a13f1d", M.Metal, { solid = false }) text(p, E.NormalId.Front, tostring(k + 1), "2a0d18") end spot(c, "locker", 83.5, 4, 3.6, "Open", "Locker 7", 9)
	b(6, 48, 28, "Pharmacy", { col = "5f7a70", awn = { "3d7f6b", "f2f2f2" }, seed = 8 }) b(6, 76, 28, "Tacos El Güero", { col = "b5654a", awn = { "f1b53b", "c2452d" }, floors = 1, seed = 10 })
	-- street things
	local function tree(x, z) box(ctx, "TreeBox", 3.4, .3, 3.4, x, 0, z, "5d4a3a", M.Ground) cyl(ctx, "Trunk", .45, 6, x, 0, z, "6b4a32", M.Wood) for _, q in { { 0, 5, 0, 2.9 }, { 1.2, 7, .6, 2.1 }, { -1.2, 6.6, -.5, 2.2 } } do ball(ctx, "Leaves", q[4], x + q[1], q[2], z + q[3], "648f4a", M.Grass, { solid = false }) end end
	for i, x in { -120, -92, -64, -36, -8, 20, 48, 76, 104, 132, 160, 188 } do for _, s in { -1, 1 } do local z = s * 16.2
		if (i + (if s > 0 then 0 else 1)) % 2 == 0 then cyl(ctx, "LampPost", .25, 14, x, 0, z, "2e2830", M.Metal) box(ctx, "LampArm", .3, .3, 4, x, 13.6, z - s * 1.8, "2e2830", M.Metal, { solid = false }) local p = box(ctx, "StreetLamp", 1, .3, 1.8, x, 13.3, z - s * 3.2, "ffe0a8", M.Neon, { solid = false, shadow = false }) light(p, "ffbe76", 32, 1.3) p:SetAttribute("Lamp", true) else tree(x, z) end end end
	local function car(x, z, col) box(ctx, "CarBody", 13, 2, 5.6, x, .4, z, col, M.SmoothPlastic, { ref = .08 }) box(ctx, "CarTop", 7, 1.7, 5, x - .5, 2.4, z, "2a2e38", M.Glass) box(ctx, "CarRoof", 6.4, .25, 4.9, x - .5, 4.1, z, col, M.SmoothPlastic, { ref = .08 }) for _, a in { -4, 4 } do for _, s in { -1, 1 } do local w = box(ctx, "Wheel", .8, 1.9, 1.9, x + a, -.5, z + s * 2.6, "1a171c", nil, { shape = E.PartType.Cylinder }) w.CFrame = CF.new(x + a, .45, z + s * 2.6) * CF.Angles(0, math.pi / 2, 0) end end for _, s in { -1.8, 1.8 } do box(ctx, "Headlight", .2, .5, 1, x + 6.5, 1.3, z + s, "fff0c4", M.Neon, { solid = false }) box(ctx, "Taillight", .2, .4, .9, x - 6.5, 1.4, z + s, "d11c36", M.Neon, { solid = false }) end end
	car(-60, 10.6, "b3362c") car(20, 10.6, "2f6f78") car(76, 10.6, "e3d8c6") car(166, 10.6, "d8a441") car(-96, -10.6, "d8a441") car(18, -10.6, "4a5d7a") car(124, -10.6, "b3362c")
	for _, x in { -70, 60, 150 } do for _, s in { -1, 1 } do box(ctx, "Bench", 5, .3, 1.6, x + 8, 1.6, s * 23, "8a5a38", M.Wood) for _, a in { -2, 2 } do box(ctx, "BenchLeg", .3, 1.6, 1.4, x + 8 + a, 0, s * 23, "2e2830", M.Metal) end cyl(ctx, "Bin", .8, 2.4, x + 13, 0, s * 23, "3f6156", M.Metal) end end
	-- the ends of the street, and the city behind
	for _, s in { -1, 1 } do local x = cx + s * (L / 2 + 14) box(ctx, "End", 28, 34, 110, x, -1, 0, "7a4a5c", M.Brick) for z = -42, 42, 12 do for y = 6, 26, 9 do box(ctx, "Window", .4, 5, 4, x - s * 14.1, y, z, "46505e", M.Glass, { solid = false, attr = { Lit = (z + y) % 5 < 2 } }) end end end
	for i = 0, 15 do for _, s in { -1, 1 } do local h = 40 + (i * 37 + (if s > 0 then 11 else 0)) % 50 box(ctx, "City", 22, h, 22, cx - 190 + i * 25, -2, s * (110 + (i * 13) % 20), ({ "5d5668", "6d6070", "7a6a70", "54586a" })[i % 4 + 1], M.Concrete) end end
	return st
end
W.new, W.hex = new, hex
return W
