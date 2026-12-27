// Room server. Every key has exactly one writer (the host writes `state`,
// each phone writes its own slot), so no two devices can overwrite each other.
const LETTERS = "BCDFGHJKLMNPQRSTVWXZ";
export const SLOTS = 10; // El Farsante seats ten; every other game admits the first eight
const DAY = 86400e3;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
const fail = (error, status = 400) => json({ error }, status);
const uid = () => crypto.randomUUID().replaceAll("-", "");
const text = (v, max) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);

export async function handle(req, store) {
  const url = new URL(req.url);
  const op = url.pathname.split("/").pop();
  const get = (k) => store.get(k, { type: "json" });

  if (op === "state" && req.method === "GET") {
    const code = url.searchParams.get("code") ?? "", gid = url.searchParams.get("gid") ?? "";
    if (!/^[A-Z]{4}$/.test(code) || !/^[a-f0-9]{32}$/.test(gid)) return fail("bad_room");
    // Secrets (roles, words) live in their own record and only leave with that phone's own token.
    const [slot, token] = (req.headers.get("x-seat") ?? "").split("."), base = `${code}/${gid}`;
    const state = await get(`${base}/state`);
    if (!state?.secret || !/^[0-9]$/.test(slot) || !token) return json({ state });
    const [me, priv] = await Promise.all([get(`${base}/s${slot}`), get(`${base}/priv`)]);
    return json({ state, mine: me?.token === token && priv?.turn === state.turn && priv?.step === state.step ? priv.hands?.[me.id] ?? null : null });
  }
  if (req.method !== "POST") return fail("method", 405);
  const raw = await req.text();
  if (raw.length > 30000) return fail("too_big", 413);
  let b;
  try { b = JSON.parse(raw || "{}"); } catch { return fail("bad_json"); }
  if (!b || typeof b !== "object") return fail("bad_json");

  if (op === "create") {
    for (let i = 0; i < 12; i++) {
      const code = Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => LETTERS[n % 20]).join("");
      const meta = { gid: uid(), key: uid(), at: Date.now() };
      const { modified } = await store.setJSON(`${code}/meta`, meta, { onlyIfNew: true });
      if (!modified) {
        const old = await get(`${code}/meta`);
        if (old && Date.now() - old.at < DAY) continue;
        await store.setJSON(`${code}/meta`, meta);
      }
      return json({ code, gid: meta.gid, key: meta.key });
    }
    return fail("busy", 503);
  }

  const code = String(b.code ?? "").toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) return fail("no_room", 404);
  const meta = await get(`${code}/meta`);
  if (!meta || Date.now() - meta.at > DAY) return fail("no_room", 404);
  const slotKey = (i) => `${code}/${meta.gid}/s${i}`;

  if (op === "join") {
    const name = text(b.name, 12);
    if (!name) return fail("no_name");
    const me = { token: uid(), id: uid().slice(0, 10), name, av: text(b.av, 8), act: null };
    for (let i = 0; i < SLOTS; i++) {
      const { modified } = await store.setJSON(slotKey(i), me, { onlyIfNew: true });
      if (modified) return json({ code, gid: meta.gid, slot: i, id: me.id, token: me.token });
    }
    return fail("full", 409);
  }
  if (b.gid !== meta.gid) return fail("no_room", 404);

  if (op === "act") {
    const slot = Number(b.slot);
    if (!Number.isInteger(slot) || slot < 0 || slot >= SLOTS) return fail("bad_slot");
    const me = await get(slotKey(slot));
    if (!me || me.token !== b.token) return fail("not_you", 403);
    me.act = { turn: text(b.act?.turn, 40), kind: text(b.act?.kind, 10), to: text(b.act?.to, 12), say: text(b.act?.say, 40), n: Number(b.act?.n) || 0, k: Number(b.act?.k) || 0 };
    await store.setJSON(slotKey(slot), me);
    return json({ ok: true });
  }
  // Hands first, so a phone never sees a new step without being able to read its own hand.
  const put = async (base, { hands, ...state }) => {
    if (hands) await store.setJSON(`${base}/priv`, { turn: state.turn, step: state.step, hands });
    await store.setJSON(`${base}/state`, { ...state, secret: !!hands });
  };
  if (op === "host") {
    if (b.key !== meta.key) return fail("not_host", 403);
    if (Array.isArray(b.kick))
      for (const i of b.kick) if (Number.isInteger(i) && i >= 0 && i < SLOTS) await store.delete(slotKey(i));
    const [slots] = await Promise.all([
      Promise.all(Array.from({ length: SLOTS }, (_, i) => get(slotKey(i)))),
      b.state ? put(`${code}/${meta.gid}`, b.state) : null,
    ]);
    return json({
      slots: slots.map((s, slot) => s && { slot, id: s.id, name: s.name, av: s.av, act: s.act }).filter(Boolean),
    });
  }
  return fail("unknown", 404);
}
