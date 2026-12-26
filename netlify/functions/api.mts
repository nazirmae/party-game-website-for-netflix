import { getStore } from "@netlify/blobs";
import { handle } from "../../lib/core.mjs";

export default async (req: Request) =>
  handle(req, getStore({ name: "pirate-rooms", consistency: "strong" }));

export const config = { path: "/api/:op" };
