import type { Client } from "@notionhq/client";
import type { CreateDatabaseParameters } from "@notionhq/client/build/src/api-endpoints.js";
import { appConfig } from "../config.js";
import {
  linkedInDemoRows,
  seekingAlphaDemoRows,
  syncStatusSeed,
} from "../demo/data.js";
import { findChildDatabasesByTitle, isDatabaseEmpty, sleep } from "./children.js";
import { getNotionClient } from "./client.js";
import { normalizeNotionId } from "./ids.js";
import { loadRegistry, saveRegistry, type NotionIdRegistry } from "./registry.js";
import {
  DB_TITLES,
  type DbKey,
  actionItemsProperties,
  aiInsightsProperties,
  campaignProperties,
  clarityProperties,
  contentProperties,
  gaProperties,
  gscProperties,
  linkedinProperties,
  mailchimpProperties,
  seekingAlphaProperties,
  semrushProperties,
  sitesProperties,
  syncStatusProperties,
  youtubeProperties,
} from "./schema.js";
import { verifyNotionConnection } from "./verify.js";

type Props = CreateDatabaseParameters["properties"];

function dbTitle(title: string): CreateDatabaseParameters["title"] {
  return [{ type: "text", text: { content: title } }];
}

async function createDatabase(
  notion: Client,
  parentPageId: string,
  title: string,
  properties: Props,
): Promise<string> {
  const db = await notion.databases.create({
    parent: { type: "page_id", page_id: parentPageId },
    title: dbTitle(title),
    properties,
  });
  await sleep(400);
  return db.id;
}

async function ensureDatabase(
  notion: Client,
  parentPageId: string,
  key: DbKey,
  existingByTitle: Map<string, string>,
  registry: NotionIdRegistry,
  properties: Props,
): Promise<string> {
  const title = DB_TITLES[key];
  const existingId = registry.databases[key] ?? existingByTitle.get(title);
  if (existingId) {
    registry.databases[key] = existingId;
    console.log(`  · exists: ${title}`);
    return existingId;
  }
  const id = await createDatabase(notion, parentPageId, title, properties);
  registry.databases[key] = id;
  existingByTitle.set(title, id);
  console.log(`  + created: ${title}`);
  return id;
}

async function seedSites(
  notion: Client,
  sitesDbId: string,
  registry: NotionIdRegistry,
): Promise<string> {
  if (registry.sitesRowId) {
    console.log("  · Sites row already tracked");
    return registry.sitesRowId;
  }

  if (!(await isDatabaseEmpty(notion, sitesDbId))) {
    console.log("  · Sites already has rows — skip seed");
    return "";
  }

  const page = await notion.pages.create({
    parent: { database_id: sitesDbId },
    properties: {
      Name: { title: [{ text: { content: appConfig.siteName } }] },
      Domain: { url: appConfig.siteUrl },
      Status: { select: { name: "Active" } },
      "Primary?": { checkbox: true },
    },
  });
  await sleep(350);
  registry.sitesRowId = page.id;
  console.log(`  + seeded site: ${appConfig.siteName}`);
  return page.id;
}

async function seedSyncStatus(notion: Client, dbId: string): Promise<void> {
  if (!(await isDatabaseEmpty(notion, dbId))) {
    console.log("  · Sync Status already has rows — skip");
    return;
  }
  for (const row of syncStatusSeed) {
    await notion.pages.create({
      parent: { database_id: dbId },
      properties: {
        Source: { title: [{ text: { content: row.source } }] },
        Status: { select: { name: row.status } },
        Cadence: { rich_text: [{ text: { content: row.cadence } }] },
        Blocker: { rich_text: [{ text: { content: row.blocker } }] },
      },
    });
    await sleep(350);
  }
  console.log(`  + seeded Sync Status (${syncStatusSeed.length} rows)`);
}

async function seedLinkedIn(
  notion: Client,
  dbId: string,
  sitesRowId: string,
): Promise<void> {
  if (!(await isDatabaseEmpty(notion, dbId))) {
    console.log("  · LinkedIn already has rows — skip demo");
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  for (const row of linkedInDemoRows) {
    await notion.pages.create({
      parent: { database_id: dbId },
      properties: {
        "Post Title / Snippet": {
          title: [{ text: { content: row.title } }],
        },
        Site: sitesRowId
          ? { relation: [{ id: sitesRowId }] }
          : { relation: [] },
        Impressions: { number: row.impressions },
        Reactions: { number: row.reactions },
        Comments: { number: row.comments },
        Clicks: { number: row.clicks },
        "CTR (%)": { number: row.ctr },
        "Posted At": { date: { start: row.postedAt } },
        "Data Source": { select: { name: "Demo" } },
        "Last Synced": { date: { start: today } },
      },
    });
    await sleep(350);
  }
  console.log(`  + seeded LinkedIn demo (${linkedInDemoRows.length} rows)`);
}

async function seedSeekingAlpha(
  notion: Client,
  dbId: string,
  sitesRowId: string,
): Promise<void> {
  if (!(await isDatabaseEmpty(notion, dbId))) {
    console.log("  · Seeking Alpha already has rows — skip demo");
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  for (const row of seekingAlphaDemoRows) {
    await notion.pages.create({
      parent: { database_id: dbId },
      properties: {
        "Article Title": { title: [{ text: { content: row.title } }] },
        Site: sitesRowId
          ? { relation: [{ id: sitesRowId }] }
          : { relation: [] },
        "Views / Reads": { number: row.views },
        Engagement: { number: row.engagement },
        "Published At": { date: { start: row.publishedAt } },
        "Data Source": { select: { name: "Demo" } },
        "Last Synced": { date: { start: today } },
      },
    });
    await sleep(350);
  }
  console.log(
    `  + seeded Seeking Alpha demo (${seekingAlphaDemoRows.length} rows)`,
  );
}

async function ensureOverviewPage(
  notion: Client,
  parentPageId: string,
  registry: NotionIdRegistry,
): Promise<void> {
  if (registry.overviewPageId) {
    console.log("  · Overview page already tracked");
    return;
  }

  const page = await notion.pages.create({
    parent: { page_id: parentPageId },
    properties: {
      title: {
        title: [{ text: { content: "00 — Overview & Sync Status" } }],
      },
    },
    children: [
      {
        object: "block",
        type: "heading_2",
        heading_2: {
          rich_text: [{ type: "text", text: { content: "Fanziz Marketing Data Hub" } }],
        },
      },
      {
        object: "block",
        type: "paragraph",
        paragraph: {
          rich_text: [
            {
              type: "text",
              text: {
                content:
                  "Site: https://www.fanziz.com/ — Phase 0 credibility hub. Live APIs connect when keys arrive. LinkedIn & Seeking Alpha show Demo rows for pitch.",
              },
            },
          ],
        },
      },
      {
        object: "block",
        type: "heading_3",
        heading_3: {
          rich_text: [{ type: "text", text: { content: "How data flows" } }],
        },
      },
      {
        object: "block",
        type: "bulleted_list_item",
        bulleted_list_item: {
          rich_text: [
            {
              type: "text",
              text: {
                content: "Source (GA / GSC / …) → Node workers on AWS → Notion databases",
              },
            },
          ],
        },
      },
      {
        object: "block",
        type: "bulleted_list_item",
        bulleted_list_item: {
          rich_text: [
            {
              type: "text",
              text: {
                content:
                  "LinkedIn / Seeking Alpha: API when ready, else Sync + CSV upload (Demo until then)",
              },
            },
          ],
        },
      },
      {
        object: "block",
        type: "paragraph",
        paragraph: {
          rich_text: [
            {
              type: "text",
              text: {
                content:
                  "Open the Sync Status database below the parent page for per-source blockers.",
              },
            },
          ],
        },
      },
    ],
  });
  registry.overviewPageId = page.id;
  console.log("  + created Overview page");
  await sleep(400);
}

/**
 * Creates all Phase 0 Notion databases under a Databases folder page and seeds demo data.
 * Safe to re-run: skips DBs/rows that already exist.
 */
export async function bootstrapHub(): Promise<NotionIdRegistry> {
  const verified = await verifyNotionConnection();
  const parentPageId = verified.parentPageId;
  const notion = getNotionClient();

  console.log(`Bootstrapping under: ${verified.parentTitle}`);
  console.log("");

  const existing = await loadRegistry();
  const registry: NotionIdRegistry = {
    parentPageId,
    databases: { ...(existing?.databases ?? {}) },
    databasesPageId: existing?.databasesPageId,
    overviewPageId: existing?.overviewPageId,
    sitesRowId: existing?.sitesRowId,
    dashboardPages: existing?.dashboardPages,
    sourceViews: existing?.sourceViews,
    linkedViews: existing?.linkedViews,
    updatedAt: new Date().toISOString(),
  };

  // Prefer a Databases folder so sidebar stays: Dashboards + Databases
  if (!registry.databasesPageId) {
    const folder = await notion.pages.create({
      parent: { page_id: parentPageId },
      properties: {
        title: { title: [{ text: { content: "Databases" } }] },
      },
    });
    registry.databasesPageId = folder.id;
    console.log("  + created: Databases folder");
    await sleep(400);
  } else {
    console.log("  · Databases folder exists");
  }

  const dbParentId = registry.databasesPageId;
  const existingByTitle = new Map<string, string>([
    ...(await findChildDatabasesByTitle(notion, parentPageId)),
    ...(await findChildDatabasesByTitle(notion, dbParentId)),
  ]);

  console.log("Databases:");
  const sitesId = await ensureDatabase(
    notion,
    dbParentId,
    "sites",
    existingByTitle,
    registry,
    sitesProperties(),
  );

  const withSites: Array<[DbKey, Props]> = [
    ["syncStatus", syncStatusProperties()],
    ["content", contentProperties(sitesId)],
    ["campaigns", campaignProperties(sitesId)],
    ["ga", gaProperties(sitesId)],
    ["gsc", gscProperties(sitesId)],
    ["mailchimp", mailchimpProperties(sitesId)],
    ["semrush", semrushProperties(sitesId)],
    ["youtube", youtubeProperties(sitesId)],
    ["linkedin", linkedinProperties(sitesId)],
    ["seekingAlpha", seekingAlphaProperties(sitesId)],
    ["clarity", clarityProperties(sitesId)],
    ["aiInsights", aiInsightsProperties(sitesId)],
    ["actionItems", actionItemsProperties(sitesId)],
  ];

  for (const [key, props] of withSites) {
    await ensureDatabase(notion, dbParentId, key, existingByTitle, registry, props);
  }

  console.log("");
  console.log("Seed:");
  const sitesRowId = await seedSites(notion, sitesId, registry);
  await seedSyncStatus(notion, registry.databases.syncStatus!);
  await seedLinkedIn(notion, registry.databases.linkedin!, sitesRowId || registry.sitesRowId || "");
  await seedSeekingAlpha(
    notion,
    registry.databases.seekingAlpha!,
    sitesRowId || registry.sitesRowId || "",
  );

  console.log("");
  console.log("Pages:");
  await ensureOverviewPage(notion, parentPageId, registry);

  registry.updatedAt = new Date().toISOString();
  await saveRegistry(registry);
  console.log("");
  console.log("Saved .notion-ids.json (gitignored)");

  return registry;
}

/** Re-export for scripts that need normalized parent id without full bootstrap */
export function getParentPageIdFromEnv(): string {
  return normalizeNotionId(appConfig.notion.parentPageId);
}
