-- Jewelry made of small parts. Pieces.new(item, scale) gives a Model around the point 0,0,0.
local R = require(script.Parent.Rules)
local P = {}
local function hex(s) return Color3.fromHex(s) end
function P.new(it, k)
	k = k or 1 local m = Instance.new("Model") m.Name = "Piece" local gold = it.metal == "gold"
	local col, dark = hex(if gold then "ffc23d" else "dfe5ec"), hex(if gold then "c98a1c" else "9aa3ae")
	local function part(size, cf, color, mat, shape)
		local p = Instance.new("Part") p.Anchored = true p.CanCollide = false p.CanQuery = false p.CanTouch = false p.CastShadow = false p.Size = size * k p.CFrame = CFrame.new(cf.Position * k) * cf.Rotation
		p.Color = color p.Material = mat or Enum.Material.Metal p.Reflectance = if mat then 0 else .18 if shape then p.Shape = shape end p.Parent = m return p
	end
	local function ring(c, r, w, n, sy) -- a circle of short bars standing up
		for i = 0, n - 1 do local a = i / n * math.pi * 2 part(Vector3.new(w, 2 * r * math.pi / n * 1.12, w), c * CFrame.Angles(0, 0, a) * CFrame.new(r, 0, 0), if i % 5 == 1 then dark else col) end
	end
	local function gem(cf, r, odd)
		if it.gem == "none" then part(Vector3.new(r, r, r) * 1.5, cf, col, nil, Enum.PartType.Ball) return end
		local c = hex(R.GEMS[it.gem].color) local g = part(Vector3.new(r, r, r) * 1.7, cf * CFrame.Angles(math.pi / 4, 0, math.pi / 4), c, Enum.Material.SmoothPlastic) g.Reflectance = .22
		part(Vector3.new(r, r * 1.25, r) * 1.3, cf * CFrame.Angles(0, math.pi / 4, 0), c:Lerp(Color3.new(1, 1, 1), .35), Enum.Material.SmoothPlastic).Reflectance = .1
		part(Vector3.new(r * 2.3, r * .5, r * 2.3), cf * CFrame.new(0, -r * .7, 0), dark)
	end
	if it.type == "ring" then ring(CFrame.new(0, -.1, 0), .42, .13, 18) gem(CFrame.new(0, .5, 0), .2)
	elseif it.type == "earrings" then for _, x in { -.32, .32 } do ring(CFrame.new(x, .38, 0), .14, .05, 10) part(Vector3.new(.06, .3, .06), CFrame.new(x, .1, 0), col) ring(CFrame.new(x, -.22, 0), .2, .07, 12) gem(CFrame.new(x, -.22, 0), .15) end
	elseif it.type == "bracelet" then ring(CFrame.new(0, 0, 0) * CFrame.Angles(1.2, 0, 0), .55, .15, 22) for _, x in { -.22, 0, .22 } do gem(CFrame.new(x, -.12 - (if x == 0 then .06 else 0), .52), if x == 0 then .15 else .11) end
	else
		local big = it.type == "necklace" local n = if big then 19 else 21
		for i = 0, n - 1 do local a = math.rad(200 + i * 140 / (n - 1)) local x, y = math.cos(a) * .72, math.sin(a) * .85 + .5 part(Vector3.new(if big then .1 else .06, .17, if big then .1 else .06), CFrame.new(x, y, 0) * CFrame.Angles(0, 0, a), if i % 4 == 1 then dark else col) end
		for _, s in { -1, 1 } do for i = 1, 4 do part(Vector3.new(.06, .16, .06), CFrame.new(s * (.68 - i * .035), .22 + i * .14, 0) * CFrame.Angles(0, 0, s * .25), col) end end
		if big then for _, q in { { -.5, -.16, .1 }, { -.27, -.31, .12 }, { 0, -.38, .2 }, { .27, -.31, .12 }, { .5, -.16, .1 } } do gem(CFrame.new(q[1], q[2], .06), q[3]) end
		else ring(CFrame.new(0, -.55, 0), .2, .07, 12) gem(CFrame.new(0, -.55, 0), .17) end
	end
	m.WorldPivot = CFrame.new() return m
end
return P
