-- Makes FoolsGold.rbxl from src. Run from this folder: lune run build/build
local rbx, fs, serde = require("@lune/roblox"), require("@lune/fs"), require("@lune/serde")
local W = require("./world")
local new, E, C3 = W.new, rbx.Enum, rbx.Color3
local game = rbx.Instance.new("DataModel") local function svc(n) return game:GetService(n) end
local ws = svc("Workspace") W.build(ws) ws.StreamingEnabled = false ws.FallenPartsDestroyHeight = -200
new("SpawnLocation", { Name = "Spawn", Size = rbx.Vector3.new(8, 1, 8), CFrame = rbx.CFrame.new(34, -.45, 20), Anchored = true, CanCollide = false, Transparency = 1, Neutral = true, Duration = 0 }, ws)
local L = svc("Lighting") for k, v in { Ambient = C3.fromRGB(96, 84, 84), OutdoorAmbient = C3.fromRGB(128, 116, 118), Brightness = 2.4, ClockTime = 9, GeographicLatitude = 30, ShadowSoftness = .25, EnvironmentDiffuseScale = .7, EnvironmentSpecularScale = .7, ExposureCompensation = 0, GlobalShadows = true } do L[k] = v end
pcall(function() L.Technology = E.Technology.Future end)
new("Atmosphere", { Density = .28, Offset = .1, Color = C3.fromRGB(240, 214, 190), Decay = C3.fromRGB(150, 110, 100), Glare = .2, Haze = 1.2 }, L) new("BloomEffect", { Intensity = .35, Size = 20, Threshold = 1.4 }, L) new("ColorCorrectionEffect", { Contrast = .08, Saturation = .12, TintColor = C3.fromRGB(255, 248, 238) }, L) new("SunRaysEffect", { Intensity = .06, Spread = .7 }, L)
local RS = svc("ReplicatedStorage") local shared = new("Folder", { Name = "Shared" }, RS) local rem = new("Folder", { Name = "Remotes" }, RS) for _, n in { "Ev", "Do" } do new("RemoteEvent", { Name = n }, rem) end
local function scripts(dir, parent)
	for _, f in fs.readDir(dir) do
		local n = f:gsub("%.luau$", "") if n == f then continue end local class = "ModuleScript"
		if n:match("%.server$") then class = "Script" n = n:gsub("%.server$", "") elseif n:match("%.client$") then class = "LocalScript" n = n:gsub("%.client$", "") end
		new(class, { Name = n, Source = fs.readFile(dir .. "/" .. f) }, parent)
	end
end
scripts("src/shared", shared) scripts("src/server", new("Folder", { Name = "Server" }, svc("ServerScriptService"))) local sp = svc("StarterPlayer") scripts("src/client", new("Folder", { Name = "Client" }, sp:FindFirstChildOfClass("StarterPlayerScripts") or new("StarterPlayerScripts", {}, sp)))
sp.CameraMaxZoomDistance = 22 sp.CharacterWalkSpeed = 18
svc("StarterGui").ScreenOrientation = E.ScreenOrientation.LandscapeSensor
fs.writeFile("FoolsGold.rbxl", rbx.serializePlace(game))
-- a list of parts, only for the preview pictures
local out = {} for _, p in ws:GetDescendants() do if p:IsA("BasePart") and p.Transparency < 1 then
	local t for _, g in p:GetChildren() do if g:IsA("SurfaceGui") and g.Name == "Text" then local l = g:FindFirstChild("Label") t = { l.Text, l.TextColor3:ToHex(), g.Face.Name } end end
	local up = p.Parent and p.Parent.Parent and p.Parent.Parent.Name == "Up" and p.Parent.Name or nil
	table.insert(out, { n = p.Name, s = { p.Size.X, p.Size.Y, p.Size.Z }, c = { p.CFrame:GetComponents() }, k = p.Color:ToHex(), t = p.Transparency, m = p.Material.Name, sh = if p.ClassName == "Part" then p.Shape.Name else "Block", x = t, u = up, l = p:FindFirstChildOfClass("PointLight") ~= nil, w = p:GetAttribute("Wall"), f = p:GetAttribute("Floor") }) end end
if fs.isDir("out") then fs.writeFile("out/parts.json", serde.encode("json", out)) end
print("FoolsGold.rbxl", #out, "parts")
