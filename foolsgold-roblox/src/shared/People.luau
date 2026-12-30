-- The people of the street, made of parts. Runs on the player's side only, so nobody has to send every step.
local P = {}
local LOOK = {
	lupe = { skin = "b97a55", hair = "d9d4d0", top = "7a2f6b", low = "3c2a44", bun = true, skirt = true, h = .94 }, marco = { skin = "c98d64", hair = "2a1a12", top = "2f6fa8", low = "27303d", h = 1.02 },
	ines = { skin = "8a5a3c", hair = "1c1512", top = "d8c9a8", low = "5b4632", glasses = true, long = true, h = .98 }, tito = { skin = "a86c46", hair = "120d0a", top = "e4552d", low = "2c3b57", cap = "e4552d", h = .88 },
	han = { skin = "e6bd95", hair = "17131a", top = "1f5c55", low = "1b2b2b", skirt = true, long = true, h = .94 }, kilo = { skin = "5c3a28", hair = "0e0b0a", top = "1b1b22", low = "1b1b22", cap = "f2f2f2", chain = true, h = 1.06 },
	amara = { skin = "4a2e20", hair = "0d0a09", top = "56b3b0", low = "56b3b0", bun = true, h = 1 }, wes = { skin = "d7a582", hair = "b9b2a8", top = "6d6a4a", low = "4a3d2f", beard = true, hat = "4a3d2f", h = .99 },
	bruna = { skin = "efc7a6", hair = "8c2f1c", top = "111016", low = "111016", long = true, h = 1.04 }, felix = { skin = "caa07c", hair = "3b2a1d", top = "4a4f58", low = "22252b", hood = true, h = 1.01 },
	salcedo = { skin = "d9ab86", hair = "26201e", top = "5b2a86", low = "2a1a38", beard = true, tie = "f1b53b", h = 1.08 }, vera = { skin = "a8714d", hair = "1a1210", top = "c2a878", low = "33302e", bun = true, tie = "33302e", h = 1 },
	valcourt = { skin = "f0d0b4", hair = "d8d2c6", top = "15121a", low = "15121a", tie = "ffd56b", pin = true, h = 1.07 }, emilio = { skin = "cf9d78", hair = "e9e4dc", top = "4f6b62", low = "4a3f36", glasses = true, h = .95 },
	nico = { skin = "94603f", hair = "1b120d", top = "f1b53b", low = "33425e", h = .97 }, teo = { skin = "b98860", hair = "15100d", top = "2c2f38", low = "1b1c22", hood = true, h = 1.03 }, cop = { skin = "d6a37c", hair = "3a2a1c", top = "24386b", low = "1b2747", police = true, h = 1.05 },
}
P.LOOK = LOOK
local function hex(s) return Color3.fromHex(s) end
local CFN, ANG = CFrame.new, CFrame.Angles
-- feet are at y 0, looking to -z. Every part belongs to a bone: body, head, or an arm or leg that swings.
function P.new(who, parent)
	local k = if type(who) == "table" then who else LOOK[who] or LOOK.marco local H = k.h or 1
	local m = Instance.new("Model") m.Name = if type(who) == "string" then who else "Person" local list = {}
	local function add(bone, size, cf, color, shape, mat)
		local p = Instance.new("Part") p.Anchored = true p.CanCollide = false p.CanQuery = false p.CanTouch = false p.Size = size * H p.Color = hex(color) p.Material = mat or Enum.Material.SmoothPlastic
		if shape then p.Shape = shape end p.Parent = m table.insert(list, { p = p, bone = bone, cf = CFN(cf.Position * H) * cf.Rotation }) return p
	end
	local Ball, Cyl, V = Enum.PartType.Ball, Enum.PartType.Cylinder, Vector3.new
	-- bones start at: legs y 2, arms y 3.9, head y 4.05
	add("body", V(1.9, 1.95, .95), CFN(0, 3, 0), k.top) add("body", V(1.75, .3, .98), CFN(0, 2.1, 0), if k.skirt then k.low else "1c161a") add("body", V(.6, .3, .6), CFN(0, 4.05, 0), k.skin)
	if k.skirt then add("body", V(1.95, 1.1, 1.15), CFN(0, 1.6, 0), k.low) end
	for _, s in { -1, 1 } do
		local leg, arm = if s < 0 then "legL" else "legR", if s < 0 then "armL" else "armR"
		add(leg, V(.82, 1.75, .85), CFN(0, -.9, 0), if k.skirt then k.skin else k.low) add(leg, V(.84, .34, 1.1), CFN(0, -1.83, -.12), "1c161a") add(arm, V(.62, 1.25, .75), CFN(0, -.6, 0), k.top) add(arm, V(.52, .6, .6), CFN(0, -1.5, 0), k.skin)
	end
	add("head", V(1.2, 1.2, 1.15), CFN(0, .72, 0), k.skin) local eyes = {}
	for _, x in { -.26, .26 } do add("head", V(.24, .28, .05), CFN(x, .8, -.58), "ffffff") add("head", V(.13, .2, .05), CFN(x, .78, -.6), "1c161a") add("head", V(.3, .07, .06), CFN(x, 1.02, -.59) * ANG(0, 0, x * .4), k.hair) end
	add("head", V(.18, .2, .16), CFN(0, .64, -.63), k.skin) local mouth = add("head", V(.36, .08, .05), CFN(0, .4, -.585), "7a2b2b")
	add("head", V(1.3, .42, 1.28), CFN(0, 1.28, .04), k.hair) add("head", V(1.3, .8, .4), CFN(0, .86, .46), k.hair) for _, x in { -.62, .62 } do add("head", V(.12, .5, .7), CFN(x, 1, .18), k.hair) end
	if k.long then add("head", V(1.3, 1.3, .36), CFN(0, .3, .56), k.hair) end if k.bun then add("head", V(.7, .7, .7), CFN(0, 1.6, .4), k.hair, Ball) end
	if k.beard then add("head", V(1, .42, .22), CFN(0, .22, -.52), k.hair) end
	if k.glasses then for _, x in { -.27, .27 } do add("head", V(.4, .06, .05), CFN(x, .98, -.65), "1c161a") add("head", V(.4, .06, .05), CFN(x, .62, -.65), "1c161a") add("head", V(.06, .36, .05), CFN(x * 1.75, .8, -.65), "1c161a") end add("head", V(.16, .06, .05), CFN(0, .84, -.65), "1c161a") end
	local c = k.cap or (k.police and "1b2747") if c then add("head", V(1.36, .4, 1.34), CFN(0, 1.42, .02), c) add("head", V(1.1, .1, .6), CFN(0, 1.26, -.85), c) if k.police then add("head", V(.26, .26, .06), CFN(0, 1.45, -.68), "ffd56b", nil, Enum.Material.Metal) end end
	if k.hat then add("head", V(.12, 2.1, 2.1), CFN(0, 1.34, 0) * ANG(0, 0, math.pi / 2), k.hat, Cyl) add("head", V(.6, 1.3, 1.3), CFN(0, 1.68, 0) * ANG(0, 0, math.pi / 2), k.hat, Cyl) end
	if k.hood then add("head", V(1.46, .5, 1.44), CFN(0, 1.32, .08), k.top) add("head", V(1.46, 1.3, .4), CFN(0, .76, .58), k.top) for _, x in { -.68, .68 } do add("head", V(.14, 1.2, 1), CFN(x, .76, .14), k.top) end end
	if k.chain then for i = -3, 3 do add("body", V(.16, .16, .1), CFN(i * .16, 3.55 + math.abs(i) * .1, -.52), "ffc23d", nil, Enum.Material.Metal) end end if k.tie then add("body", V(.28, 1.2, .06), CFN(0, 3.3, -.5), k.tie) end if k.pin then add("body", V(.2, .2, .08), CFN(.55, 3.6, -.5) * ANG(0, 0, .8), "ffd56b", nil, Enum.Material.Neon) end
	m.PrimaryPart = list[1].p m.Parent = parent
	local o = { model = m, cf = CFN(), path = {}, speed = 9, ph = math.random() * 6, talk = 0, swing = 0, height = 5.5 * H }
	local J = { legL = CFN(-.47 * H, 2 * H, 0), legR = CFN(.47 * H, 2 * H, 0), armL = CFN(-1.27 * H, 3.9 * H, 0), armR = CFN(1.27 * H, 3.9 * H, 0), head = CFN(0, 4.05 * H, 0) }
	local parts, frames = table.create(#list), table.create(#list) for i, e in list do parts[i] = e.p end
	function o.go(pts, after) o.path = pts o.after = after end
	function o.update(dt, t)
		local walking, pos = false, o.cf.Position local want = nil
		if o.path[1] then
			local to = o.path[1] local d = Vector3.new(to.X - pos.X, 0, to.Z - pos.Z) local step = o.speed * dt
			if d.Magnitude <= step + .05 then pos = Vector3.new(to.X, to.Y, to.Z) table.remove(o.path, 1) if #o.path == 0 and o.after then local f = o.after o.after = nil task.spawn(f) end
			else pos = pos + d.Unit * step pos = Vector3.new(pos.X, to.Y, pos.Z) want = d.Unit walking = true end
		elseif o.face then local d = Vector3.new(o.face.X - pos.X, 0, o.face.Z - pos.Z) if d.Magnitude > .1 then want = d.Unit end end
		local look = o.cf.LookVector if want then look = look:Lerp(want, math.min(1, dt * 9)) if look.Magnitude < .05 then look = want end end
		o.cf = CFrame.lookAt(pos, pos + Vector3.new(look.X, 0, look.Z))
		if walking then o.ph += dt * o.speed * .95 end o.swing += ((if walking then 1 else 0) - o.swing) * math.min(1, dt * 9) o.talk = math.max(0, o.talk - dt)
		local s, talk = math.sin(o.ph) * .7 * o.swing, o.talk > 0 local bob = math.abs(math.cos(o.ph)) * .12 * o.swing + math.sin(t * 1.8 + o.ph) * .02 local base = o.cf * CFN(0, bob, 0)
		local B = { body = base, head = base * J.head * ANG(if talk then math.sin(t * 6) * .05 else 0, math.sin(t * .7 + o.ph) * .06, 0), legL = base * J.legL * ANG(s, 0, 0), legR = base * J.legR * ANG(-s, 0, 0), armL = base * J.armL * ANG(-s * .8, 0, -.05), armR = base * J.armR * ANG(if talk then .7 + math.sin(t * 7) * .3 else s * .8, 0, .05) }
		for i, e in list do frames[i] = B[e.bone] * e.cf end workspace:BulkMoveTo(parts, frames, Enum.BulkMoveMode.FireCFrameChanged)
		mouth.Size = Vector3.new(.36, if talk then .08 + math.abs(math.sin(t * 15)) * .16 else .08, .05) * H
	end
	function o.destroy() m:Destroy() o.dead = true end
	return o
end
return P
