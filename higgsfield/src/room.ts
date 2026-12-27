/** One party room: its data lives here and is wiped a day after the room was made. */
import { DurableObject } from "cloudflare:workers";
import { handle, type Store } from "./core.mjs";
import type { Env } from "./env";

export class Room extends DurableObject<Env> {
  // Requests to a room run one after another, so two phones can never take the same seat.
  private queue: Promise<unknown> = Promise.resolve();
  private inOrder<T>(job: () => Promise<T>): Promise<T> {
    const run = this.queue.then(job);
    this.queue = run.catch(() => {});
    return run;
  }
  private async put(key: string, text: string, onlyIfNew: boolean): Promise<{ modified: boolean }> {
    if (onlyIfNew && (await this.ctx.storage.get(key)) !== undefined) return { modified: false };
    await this.ctx.storage.put(key, text);
    if (key.endsWith("/meta")) await this.ctx.storage.setAlarm(Date.now() + 25 * 3600e3);
    return { modified: true };
  }
  private async take(key: string): Promise<unknown> {
    const text = await this.ctx.storage.get<string>(key);
    return text === undefined ? null : JSON.parse(text);
  }
  private store: Store = {
    get: (key) => this.take(key),
    setJSON: (key, value, options) => this.put(key, JSON.stringify(value), !!options?.onlyIfNew),
    delete: async (key) => { await this.ctx.storage.delete(key); },
  };

  read(key: string): Promise<{ at: number } | null> {
    return this.inOrder(() => this.take(key) as Promise<{ at: number } | null>);
  }
  write(key: string, text: string, onlyIfNew: boolean): Promise<{ modified: boolean }> {
    return this.inOrder(() => this.put(key, text, onlyIfNew));
  }
  override fetch(request: Request): Promise<Response> {
    return this.inOrder(() => handle(request, this.store));
  }
  override async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}
