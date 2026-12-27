// Local stand-in for Netlify: static files + the API on Netlify's own Blobs test server.
import http from "node:http"; import { readFile, mkdtemp } from "node:fs/promises"; import path from "node:path"; import os from "node:os";
import { BlobsServer } from "@netlify/blobs/server"; import { getStore } from "@netlify/blobs"; import { handle } from "../lib/core.mjs";
const token = "dev", blobs = new BlobsServer({ directory: await mkdtemp(path.join(os.tmpdir(), "blobs-")), token });
const { port } = await blobs.start(), edgeURL = `http://localhost:${port}`;
const store = getStore({ name: "pirate-rooms", siteID: "dev", token, edgeURL, uncachedEdgeURL: edgeURL, consistency: "strong" });
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const root = path.resolve("public"), PORT = process.env.PORT || 8899;
http.createServer(async (q, s) => {
  try {
    const url = new URL(q.url, `http://localhost:${PORT}`);
    if (url.pathname.startsWith("/api/")) {
      const body = []; for await (const c of q) body.push(c);
      const r = await handle(new Request(url, { method: q.method, headers: { "x-seat": q.headers["x-seat"] ?? "" }, body: q.method === "POST" ? Buffer.concat(body) : undefined }), store);
      s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(await r.text());
    }
    const f = path.join(root, url.pathname === "/" ? "index.html" : url.pathname);
    if (!f.startsWith(root)) throw 0;
    const data = await readFile(f); s.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); s.end(data);
  } catch (e) { if (e?.code !== "ENOENT") console.error(e); s.writeHead(404); s.end("not found"); }
}).listen(PORT, () => console.log("http://localhost:" + PORT));
