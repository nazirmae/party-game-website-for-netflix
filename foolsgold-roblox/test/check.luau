-- Checks that every script compiles. lune run test/check
local fs, luau = require("@lune/fs"), require("@lune/luau") local bad = 0
for _, d in { "src/shared", "src/server", "src/client" } do for _, f in fs.readDir(d) do local ok, e = pcall(luau.compile, fs.readFile(d .. "/" .. f)) if not ok then bad += 1 print(f, e) end end end print("compile errors:", bad)
