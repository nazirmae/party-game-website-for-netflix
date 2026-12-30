-- A small stand-in for Roblox, so the real scripts can run together without Studio.
-- Property names and types are checked against Roblox's own class list (it comes with lune).
local rbx, fs, luau, serde = require("@lune/roblox"), require("@lune/fs"), require("@lune/luau"), require("@lune/serde")
local db = rbx.getReflectionDatabase() local M = { now = 0, errors = {}, warns = {}, bad = {} }
-- ---------- time
local queue, seq = {}, 0
local function report(th, e) local s = tostring(e) .. "\n" .. debug.traceback(th) table.insert(M.errors, s) end
local function resume(th, ...) if coroutine.status(th) ~= "suspended" then return end local ok, e = coroutine.resume(th, ...) if not ok then report(th, e) end end
local function at(t, th, ...) seq += 1 table.insert(queue, { t = t, n = seq, th = th, a = table.pack(...) }) end
local function co(f) return if type(f) == "thread" then f else coroutine.create(f) end
M.task = {
	spawn = function(f, ...) local th = co(f) resume(th, ...) return th end, defer = function(f, ...) local th = co(f) at(M.now, th, ...) return th end,
	delay = function(n, f, ...) local th = co(f) at(M.now + (n or 0), th, ...) return th end, wait = function(n) at(M.now + math.max(n or 0, 1 / 60), coroutine.running()) local t = M.now coroutine.yield() return M.now - t end, cancel = function(th) for i, q in queue do if q.th == th then table.remove(queue, i) break end end end,
}
-- ---------- signals
local function signal() local s = { l = {} } function s:Connect(f) local c = { f = f, Connected = true } function c:Disconnect() c.Connected = false local i = table.find(s.l, c) if i then table.remove(s.l, i) end end table.insert(s.l, c) return c end function s:Once(f) local c c = s:Connect(function(...) c:Disconnect() f(...) end) return c end function s:Wait() local th = coroutine.running() s:Once(function(...) resume(th, ...) end) return coroutine.yield() end
	function s:Fire(...) for _, c in table.clone(s.l) do if c.Connected then M.task.spawn(c.f, ...) end end end return s end
M.signal = signal
-- ---------- instances
local info = {} local function class(n)
	if info[n] then return info[n] end local c = db:GetClass(n) if not c then error("No such class: " .. n, 3) end local o = { props = {}, defaults = {}, isa = {} } local k = c
	while k do o.isa[k.Name] = true for p, d in k.Properties do o.props[p] = o.props[p] or d end for p, v in k.DefaultProperties do if o.defaults[p] == nil then o.defaults[p] = v end end k = if k.Superclass and k.Superclass ~= "" then db:GetClass(k.Superclass) else nil end info[n] = o return o
end
local SIG = {} for _, s in { "Activated", "InputBegan", "InputEnded", "InputChanged", "Triggered", "OnServerEvent", "OnClientEvent", "PlayerAdded", "PlayerRemoving", "CharacterAdded", "Heartbeat", "RenderStepped", "Destroying", "ChildAdded" } do SIG[s] = true end
local raw = setmetatable({}, { __mode = "k" }) local I, meth = {}, {} local wrap
local function R_(o) return raw[o] end
local function setParent(o, p) local r = raw[o] if r.dead and p then error("Parent is locked: " .. r.Name, 3) end if r.parent then local l = raw[r.parent].kids local i = table.find(l, o) if i then table.remove(l, i) end end r.parent = p if p then table.insert(raw[p].kids, o) end end
local function okType(d, v)
	local t = typeof(v) local dt = d.Datatype local dn = tostring(dt) if v == nil then return true end
	if dn:match("^Enum") then return t == "EnumItem" or type(v) == "string" end local want = ({ Bool = "boolean", String = "string", Float32 = "number", Float64 = "number", Int32 = "number", Int64 = "number", ContentId = "string", Content = "string" })[dn] or dn
	if want == "Ref" then return type(v) == "table" end if want == "SharedString" or want == "BinaryString" then return true end return t == want
end
local mt = {}
mt.__index = function(o, k)
	local r = raw[o] if meth[k] then return meth[k] end if k == "Parent" then return r.parent elseif k == "Name" then return r.Name elseif k == "ClassName" then return r.class end
	if SIG[k] then local s = r.sig[k] if not s then s = signal() r.sig[k] = s end return s end
	if r.v[k] ~= nil then return r.v[k] end if r.special and r.special[k] then return r.special[k](o) end
	if k == "Position" and r.info.isa.BasePart then return r.v.CFrame.Position end
	for _, c in r.kids do if raw[c].Name == k then return c end end
	if r.info.props[k] or k == "PrimaryPart" or k == "Character" or k == "AbsoluteSize" then if k == "Size" and r.info.isa.BasePart then return rbx.Vector3.new(4, 1.2, 2) end return r.info.defaults[k] end
	error(`{k} is not a member of {r.class} "{r.Name}"`, 2)
end
mt.__newindex = function(o, k, v)
	local r = raw[o] if k == "Parent" then setParent(o, v) return elseif k == "Name" then r.Name = v return end
	if r.dead then return end local d = r.info.props[k] if not d and k ~= "BackgroundTransparency" then error(`{k} is not a property of {r.class}`, 2) end
	if v ~= v then error(`{k} is not a number`, 2) end if d and not okType(d, v) then error(`{r.class}.{k} needs {tostring(d.Datatype)}, got {typeof(v)}`, 2) end if v == nil and d and k ~= "SelectedObject" and k ~= "PrimaryPart" and k ~= "SelectionImageObject" then error(`{r.class}.{k} can't be nil`, 2) end
	if k == "Position" and r.info.isa.BasePart then r.v.CFrame = (r.v.CFrame or rbx.CFrame.new()).Rotation + v return end r.v[k] = v local s = r.changed[k] if s then s:Fire() end
end
mt.__tostring = function(o) return raw[o].Name end
function M.new(cn, special) local o = setmetatable({}, mt) raw[o] = { class = cn, Name = cn, info = class(cn), kids = {}, v = {}, sig = {}, changed = {}, attr = {}, special = special } if raw[o].info.isa.BasePart then raw[o].v.CFrame = rbx.CFrame.new() raw[o].v.Transparency = 0 raw[o].v.CanCollide = true end if raw[o].info.isa.Light or cn == "SurfaceGui" then raw[o].v.Enabled = true end return o end
M.raw = raw
function meth:IsA(n) return raw[self].info.isa[n] == true end function meth:GetChildren() return table.clone(raw[self].kids) end
function meth:GetDescendants() local out = {} local function f(o) for _, c in raw[o].kids do table.insert(out, c) f(c) end end f(self) return out end
function meth:FindFirstChild(n, deep) for _, c in raw[self].kids do if raw[c].Name == n then return c end end if deep then for _, c in raw[self].kids do local x = c:FindFirstChild(n, true) if x then return x end end end return nil end
function meth:FindFirstChildOfClass(n) for _, c in raw[self].kids do if raw[c].class == n then return c end end return nil end
function meth:WaitForChild(n, t) local t0 = M.now while true do local c = self:FindFirstChild(n) if c then return c end if M.now - t0 > (t or 10) then if t then return nil end error("Never appeared: " .. n, 2) end M.task.wait(.1) end end
function meth:IsDescendantOf(p) local o = raw[self].parent while o do if o == p then return true end o = raw[o].parent end return false end
function meth:Destroy() local r = raw[self] if r.dead then return end if r.sig.Destroying then r.sig.Destroying:Fire() end for _, c in table.clone(r.kids) do c:Destroy() end setParent(self, nil) r.dead = true end
function meth:GetAttribute(k) return raw[self].attr[k] end function meth:SetAttribute(k, v) raw[self].attr[k] = v end
function meth:GetPropertyChangedSignal(k) local r = raw[self] if not r.info.props[k] then error("No property " .. k, 2) end r.changed[k] = r.changed[k] or signal() return r.changed[k] end
function meth:GetPivot() local r = raw[self] if r.info.isa.BasePart then return r.v.CFrame end if r.v.WorldPivot then return r.v.WorldPivot end if r.v.PrimaryPart then return r.v.PrimaryPart.CFrame end local n, s = 0, rbx.Vector3.zero for _, p in self:GetDescendants() do if p:IsA("BasePart") then n += 1 s += p.Position end end return rbx.CFrame.new(s / math.max(1, n)) end
function meth:PivotTo(cf) local a = self:GetPivot():Inverse() for _, p in self:GetDescendants() do if p:IsA("BasePart") then p.CFrame = cf * (a * p.CFrame) end end if raw[self].v.WorldPivot then raw[self].v.WorldPivot = cf end end
function meth:BulkMoveTo(p, c) assert(#p == #c) for i, q in p do raw[q].v.CFrame = c[i] end end function meth:Raycast() return M.wall end function meth:Play() if raw[self].class == "Sound" then M.sounds = (M.sounds or 0) + 1 end end
local function typecheck(v, path) local t = typeof(v) if t == "table" then if raw[v] then return v end local n, h = 0, false for k in v do if type(k) == "number" then n += 1 else h = true end end if n > 0 and h then error("Mixed table sent: " .. path) end if n > 0 and n ~= #v then error("Table with holes sent: " .. path) end local o = {} for k, x in v do o[k] = typecheck(x, path .. "." .. tostring(k)) end return o elseif t == "function" or t == "thread" then error("Can't send a function: " .. path) end return v end
M.copy = typecheck
-- ---------- loading the place
function M.load(file)
	local g = rbx.deserializePlace(fs.readFile(file)) local map = {} local services = {}
	local function conv(o) local n = M.new(o.ClassName) map[o] = n raw[n].Name = o.Name for p, d in raw[n].info.props do if p == "Parent" or p == "Name" or p == "ClassName" or p == "Attributes" or p == "Tags" then continue end local ok, v = pcall(function() return o[p] end) if ok and v ~= nil and typeof(v) ~= "Instance" then raw[n].v[p] = v end end for k, v in o:GetAttributes() do raw[n].attr[k] = v end for _, c in o:GetChildren() do setParent(conv(c), n) end return n end
	for _, s in g:GetChildren() do services[s.ClassName] = conv(s) end return services
end
-- ---------- running scripts. side is a table with the services that side sees.
local function strict(s) local env = {} for k, v in s do env[k] = v end return env end
function M.env(side)
	local cache = {} local env = {} local G = {} function G:GetService(n) local s = side[n] if not s then error("No service " .. n) end return s end function G:IsLoaded() return true end function G:BindToClose(f) M.onClose = f end
	local inst = { new = function(c) return M.new(c) end }
	local tos = setmetatable({ clock = function() return M.now end, time = function() return 1700000000 + math.floor(M.now) end }, { __index = os })
	for _, n in { "Vector2", "Vector3", "CFrame", "Color3", "UDim", "UDim2", "Enum", "Font", "ColorSequence", "NumberSequence", "BrickColor", "Rect" } do env[n] = rbx[n] end env.Color3 = rbx.Color3
	env.game, env.workspace, env.Instance, env.task, env.os = G, side.Workspace, inst, M.task, tos env.TweenInfo = { new = function(...) return { ... } end } env.RaycastParams = { new = function() return {} end } env.warn = function(...) local t = { ... } for i, v in t do t[i] = tostring(v) end table.insert(M.warns, table.concat(t, " ")) end
	env.typeof = function(v) return if raw[v] then "Instance" else typeof(v) end
	env.require = function(m) local r = raw[m] or error("require of something strange", 2) if cache[m] == nil then cache[m] = M.run(m, env) end return cache[m] end side.env = env side.modules = cache return env
end
function M.run(scr, env) local r = raw[scr] local e = setmetatable({ script = scr }, { __index = function(_, k) local v = env[k] if v ~= nil then return v end local n = getfenv and nil return M.std[k] end }) local f = luau.load(r.v.Source, { debugName = r.Name, environment = e, injectGlobals = false }) return f() end
M.std = { math = math, table = table, string = string, utf8 = utf8, coroutine = coroutine, debug = debug, buffer = buffer, bit32 = bit32, print = print, pcall = pcall, xpcall = xpcall, error = error, assert = assert, type = type, tostring = tostring, tonumber = tonumber, setmetatable = setmetatable, getmetatable = getmetatable, select = select, next = next, pairs = pairs, ipairs = ipairs, unpack = unpack, rawget = rawget, rawset = rawset, rawequal = rawequal }
function M.step(dt, each) M.now += dt local n = 0 while true do table.sort(queue, function(a, b) return if a.t == b.t then a.n < b.n else a.t < b.t end) local q = queue[1] if not q or q.t > M.now then break end table.remove(queue, 1) resume(q.th, table.unpack(q.a, 1, q.a.n)) n += 1 assert(n < 5000, "too much work in one frame") end each(dt) end
return M
