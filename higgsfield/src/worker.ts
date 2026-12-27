/** Static files are served first; only /api/* and unknown paths get here. */
import { handle, type Store } from "./core.mjs";
import type { Env } from "./env";
import { Room } from "./room";
export { Room };

const json = (error: string, status: number) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });
const CODE = /^[A-Z]{4}$/;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const room = (code: string) => env.ROOMS.get(env.ROOMS.idFromName(code));

    if (url.pathname.startsWith("/api/")) {
      // Making a room has to try several codes, so it runs here and asks each room if it is free.
      if (url.pathname === "/api/create") {
        const store: Store = {
          get: (key) => room(key.slice(0, 4)).read(key),
          setJSON: (key, value, options) => room(key.slice(0, 4)).write(key, JSON.stringify(value), !!options?.onlyIfNew),
          delete: async () => {},
        };
        return handle(request, store);
      }
      // Everything else belongs to one room: run it right next to that room's data.
      if (request.method === "GET") {
        const code = url.searchParams.get("code") ?? "";
        return CODE.test(code) ? room(code).fetch(request) : json("bad_room", 400);
      }
      const body = await request.text();
      if (body.length > 30000) return json("too_big", 413);
      let code = "";
      try {
        code = String((JSON.parse(body) as { code?: unknown } | null)?.code ?? "").toUpperCase();
      } catch {
        return json("bad_json", 400);
      }
      if (!CODE.test(code)) return json("no_room", 404);
      return room(code).fetch(new Request(url, { method: request.method, body }));
    }
    if (request.method === "GET" && request.headers.get("Accept")?.includes("text/html"))
      return env.ASSETS.fetch(new Request(new URL("/", url), request));
    return new Response("not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
