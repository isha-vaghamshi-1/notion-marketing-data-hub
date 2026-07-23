/**
 * Reorganize hub sidebar:
 * Marketing Data Hub
 *   ├── Marketer Home / Dashboard pages (stay)
 *   └── Databases (page)
 *         ├── Sites
 *         ├── LinkedIn
 *         └── …
 *
 * Uses Notion-Version 2026-03-11 PATCH /databases/:id { parent }
 */
import "dotenv/config";
import process from "node:process";
import { notionFetch } from "../notion/api.js";
import { sleep } from "../notion/children.js";
import { getNotionClient } from "../notion/client.js";
import {
  loadRegistry,
  saveRegistry,
  type NotionIdRegistry,
} from "../notion/registry.js";
import { DB_TITLES, type DbKey } from "../notion/schema.js";
import { verifyNotionConnection } from "../notion/verify.js";

const DATABASES_PAGE_TITLE = "Databases";

async function ensureDatabasesFolder(
  parentPageId: string,
  registry: NotionIdRegistry,
): Promise<string> {
  if (registry.databasesPageId) {
    console.log(`  · Databases page tracked`);
    return registry.databasesPageId;
  }

  // Reuse existing child page titled "Databases" if already created
  const notion = getNotionClient();
  let cursor: string | undefined;
  do {
    const children = await notion.blocks.children.list({
      block_id: parentPageId,
      start_cursor: cursor,
      page_size: 100,
    });
    for (const block of children.results) {
      if (!("type" in block) || block.type !== "child_page") continue;
      if (block.child_page.title === DATABASES_PAGE_TITLE) {
        registry.databasesPageId = block.id;
        console.log(`  · found existing: ${DATABASES_PAGE_TITLE}`);
        return block.id;
      }
    }
    cursor = children.has_more
      ? (children.next_cursor ?? undefined)
      : undefined;
  } while (cursor);

  const page = await notion.pages.create({
    parent: { page_id: parentPageId },
    properties: {
      title: {
        title: [{ text: { content: DATABASES_PAGE_TITLE } }],
      },
    },
    children: [
      {
        object: "block",
        type: "callout",
        callout: {
          rich_text: [
            {
              type: "text",
              text: {
                content:
                  "All raw data tables live here. Use Marketer Home / Dashboard pages for reports.",
              },
            },
          ],
          icon: { emoji: "📦" as const },
        },
      },
    ],
  });

  registry.databasesPageId = page.id;
  console.log(`  + created: ${DATABASES_PAGE_TITLE}`);
  await sleep(400);
  return page.id;
}

async function moveDatabaseUnderFolder(
  databaseId: string,
  databasesPageId: string,
  label: string,
): Promise<void> {
  const updated = await notionFetch<{
    parent?: { page_id?: string };
  }>(`/databases/${databaseId}`, {
    method: "PATCH",
    body: JSON.stringify({
      parent: { type: "page_id", page_id: databasesPageId },
    }),
  });

  const newParent = updated.parent?.page_id;
  if (newParent === databasesPageId) {
    console.log(`  → moved: ${label}`);
  } else {
    console.log(`  · ${label} parent now: ${newParent ?? "unknown"}`);
  }
  await sleep(400);
}

async function main() {
  console.log("Reorganize — Databases folder");
  console.log("─────────────────────────────");

  try {
    const verified = await verifyNotionConnection();
    const existing = await loadRegistry();
    if (!existing?.databases) {
      throw new Error("Run notion:bootstrap first.");
    }

    const registry: NotionIdRegistry = {
      ...existing,
      parentPageId: verified.parentPageId,
      databases: { ...existing.databases },
      updatedAt: new Date().toISOString(),
    };

    console.log("Folder:");
    const databasesPageId = await ensureDatabasesFolder(
      verified.parentPageId,
      registry,
    );

    // Share: Databases page already under parent (integration has access via parent)

    console.log("");
    console.log("Move databases:");
    for (const [key, id] of Object.entries(registry.databases)) {
      if (!id) continue;
      const title = DB_TITLES[key as DbKey] ?? key;
      try {
        await moveDatabaseUnderFolder(id, databasesPageId, title);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(`  ! skip ${title}: ${msg}`);
      }
    }

    registry.updatedAt = new Date().toISOString();
    await saveRegistry(registry);

    console.log("");
    console.log("OK — expected sidebar:");
    console.log("Marketing Data Hub (Fanziz)");
    console.log("  ├── 01 — Marketer Home");
    console.log("  ├── Dashboard — LinkedIn / …");
    console.log("  └── Databases");
    console.log("        ├── Sites");
    console.log("        ├── LinkedIn");
    console.log("        └── …");
  } catch (err) {
    console.error("FAILED:");
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}

main();
