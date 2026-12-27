export interface Store {
  get(key: string, options?: unknown): Promise<unknown>;
  setJSON(key: string, value: unknown, options?: { onlyIfNew?: boolean }): Promise<{ modified: boolean }>;
  delete(key: string): Promise<void>;
}
export function handle(req: Request, store: Store): Promise<Response>;
