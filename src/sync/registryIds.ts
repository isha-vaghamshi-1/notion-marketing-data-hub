import { loadRegistry } from "../notion/registry.js";
import type { DbKey } from "../notion/schema.js";

export async function requireDbId(key: DbKey): Promise<string> {
  const registry = await loadRegistry();
  const id = registry?.databases[key];
  if (!id) {
    throw new Error(
      `Database "${key}" not in .notion-ids.json. Run npm run notion:bootstrap first.`,
    );
  }
  return id;
}

export async function requireSitesRowId(): Promise<string | undefined> {
  const registry = await loadRegistry();
  return registry?.sitesRowId;
}
