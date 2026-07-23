import { getNotionClient } from "./client.js";
import {
  createView,
  getPrimaryDataSourceId,
  NotionApiError,
} from "./api.js";
import { sleep } from "./children.js";
import {
  DASHBOARD_PAGES,
  SOURCE_VIEWS,
  type DashboardPageKey,
} from "./dashboardSpecs.js";
import {
  loadRegistry,
  saveRegistry,
  type NotionIdRegistry,
} from "./registry.js";
import type { DbKey } from "./schema.js";
import { verifyNotionConnection } from "./verify.js";

function paragraph(text: string) {
  return {
    object: "block" as const,
    type: "paragraph" as const,
    paragraph: {
      rich_text: [{ type: "text" as const, text: { content: text } }],
    },
  };
}

function callout(text: string) {
  return {
    object: "block" as const,
    type: "callout" as const,
    callout: {
      rich_text: [{ type: "text" as const, text: { content: text } }],
      icon: { emoji: "📌" as const },
    },
  };
}

async function ensureDashboardPage(
  parentPageId: string,
  key: DashboardPageKey,
  title: string,
  blurb: string,
  registry: NotionIdRegistry,
): Promise<string> {
  registry.dashboardPages ??= {};
  const existing = registry.dashboardPages[key];
  if (existing) {
    console.log(`  · page exists: ${title}`);
    return existing;
  }

  const notion = getNotionClient();
  const page = await notion.pages.create({
    parent: { page_id: parentPageId },
    properties: {
      title: { title: [{ text: { content: title } }] },
    },
    children: [callout(blurb), paragraph("Linked views appear below.")],
  });
  registry.dashboardPages[key] = page.id;
  console.log(`  + page: ${title}`);
  await sleep(400);
  return page.id;
}

async function ensureSourceViews(registry: NotionIdRegistry): Promise<void> {
  registry.sourceViews ??= {};
  console.log("Source database views:");

  for (const spec of SOURCE_VIEWS) {
    const dbId = registry.databases[spec.dbKey];
    if (!dbId) {
      console.log(`  ! skip ${spec.name} — missing DB ${spec.dbKey}`);
      continue;
    }

    const viewKey = `${spec.dbKey}:${spec.name}`;
    if (registry.sourceViews[viewKey]) {
      console.log(`  · view exists: ${spec.name} (${spec.dbKey})`);
      continue;
    }

    try {
      const dataSourceId = await getPrimaryDataSourceId(dbId);
      const view = await createView({
        database_id: dbId,
        data_source_id: dataSourceId,
        name: spec.name,
        type: "table",
        filter: spec.filter,
        sorts: spec.sorts,
      });
      registry.sourceViews[viewKey] = view.id;
      console.log(`  + view: ${spec.name} on ${spec.dbKey}`);
      await sleep(400);
    } catch (err) {
      const msg =
        err instanceof NotionApiError
          ? `${err.message} (${err.status})`
          : err instanceof Error
            ? err.message
            : String(err);
      console.log(`  ! failed ${spec.name}: ${msg}`);
    }
  }
}

async function ensureLinkedViewsOnPages(
  registry: NotionIdRegistry,
): Promise<void> {
  registry.linkedViews ??= {};
  console.log("");
  console.log("Dashboard linked views:");

  for (const pageSpec of DASHBOARD_PAGES) {
    const pageId = registry.dashboardPages?.[pageSpec.key];
    if (!pageId) continue;

    for (const linked of pageSpec.linkedViews) {
      const viewKey = `${pageSpec.key}:${linked.name}`;
      if (registry.linkedViews[viewKey]) {
        console.log(`  · linked exists: ${linked.name}`);
        continue;
      }

      const dbId = registry.databases[linked.dbKey as DbKey];
      if (!dbId) {
        console.log(`  ! skip linked ${linked.name} — missing DB`);
        continue;
      }

      try {
        const dataSourceId = await getPrimaryDataSourceId(dbId);
        const view = await createView({
          create_database: {
            parent: { type: "page_id", page_id: pageId },
          },
          data_source_id: dataSourceId,
          name: linked.name,
          type: "table",
          filter: linked.filter,
          sorts: linked.sorts,
        });
        registry.linkedViews[viewKey] = view.id;
        console.log(`  + linked: ${linked.name} → ${pageSpec.title}`);
        await sleep(450);
      } catch (err) {
        const msg =
          err instanceof NotionApiError
            ? `${err.message} (${err.status})`
            : err instanceof Error
              ? err.message
              : String(err);
        console.log(`  ! failed linked ${linked.name}: ${msg}`);
      }
    }
  }
}

/**
 * Step 4 — Create Marketer Home + dashboard pages, filtered views, linked embeds.
 * Safe to re-run (skips IDs already in .notion-ids.json).
 */
export async function setupDashboards(): Promise<NotionIdRegistry> {
  const verified = await verifyNotionConnection();
  const existing = await loadRegistry();
  if (!existing?.databases?.linkedin) {
    throw new Error(
      "Run npm run notion:bootstrap first (databases missing in .notion-ids.json).",
    );
  }

  const registry: NotionIdRegistry = {
    ...existing,
    parentPageId: verified.parentPageId,
    databases: { ...existing.databases },
    dashboardPages: { ...(existing.dashboardPages ?? {}) },
    sourceViews: { ...(existing.sourceViews ?? {}) },
    linkedViews: { ...(existing.linkedViews ?? {}) },
    updatedAt: new Date().toISOString(),
  };

  console.log(`Dashboards under: ${verified.parentTitle}`);
  console.log("");
  console.log("Pages:");

  for (const pageSpec of DASHBOARD_PAGES) {
    await ensureDashboardPage(
      verified.parentPageId,
      pageSpec.key,
      pageSpec.title,
      pageSpec.blurb,
      registry,
    );
  }

  console.log("");
  await ensureSourceViews(registry);
  await ensureLinkedViewsOnPages(registry);

  registry.updatedAt = new Date().toISOString();
  await saveRegistry(registry);
  console.log("");
  console.log("Saved .notion-ids.json");
  return registry;
}
