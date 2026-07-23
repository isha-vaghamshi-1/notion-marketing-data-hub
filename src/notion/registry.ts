import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import type { DbKey } from "./schema.js";
import type { DashboardPageKey } from "./dashboardSpecs.js";

export type NotionIdRegistry = {
  parentPageId: string;
  databases: Partial<Record<DbKey, string>>;
  /** Parent page that holds all raw databases (sidebar folder) */
  databasesPageId?: string;
  overviewPageId?: string;
  sitesRowId?: string;
  dashboardPages?: Partial<Record<DashboardPageKey, string>>;
  sourceViews?: Record<string, string>;
  linkedViews?: Record<string, string>;
  updatedAt: string;
};

const REGISTRY_PATH = path.join(process.cwd(), ".notion-ids.json");

export async function loadRegistry(): Promise<NotionIdRegistry | null> {
  try {
    const raw = await readFile(REGISTRY_PATH, "utf8");
    return JSON.parse(raw) as NotionIdRegistry;
  } catch {
    return null;
  }
}

export async function saveRegistry(registry: NotionIdRegistry): Promise<void> {
  await writeFile(REGISTRY_PATH, JSON.stringify(registry, null, 2) + "\n", "utf8");
}

export async function ensureDataDir(): Promise<void> {
  await mkdir(path.join(process.cwd(), "data"), { recursive: true });
}
