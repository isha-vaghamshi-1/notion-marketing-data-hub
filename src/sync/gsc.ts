import { google } from "googleapis";
import { appConfig, syncDateRange } from "../config.js";
import { getGoogleAuth } from "../google/auth.js";
import { sleep } from "../notion/children.js";
import { getNotionClient } from "../notion/client.js";
import {
  archiveLiveApiRows,
  updateSyncStatusRow,
} from "./notionWrite.js";
import { requireDbId, requireSitesRowId } from "./registryIds.js";

export type GscRow = {
  key: string;
  type: "Query" | "Page";
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

async function fetchGscDimension(
  dimension: "query" | "page",
): Promise<GscRow[]> {
  const auth = await getGoogleAuth();
  const searchconsole = google.searchconsole({ version: "v1", auth });
  const { startDate, endDate } = syncDateRange();

  const res = await searchconsole.searchanalytics.query({
    siteUrl: appConfig.google.gscSiteUrl,
    requestBody: {
      startDate,
      endDate,
      dimensions: [dimension],
      rowLimit: appConfig.syncRowLimit,
      startRow: 0,
    },
  });

  const type = dimension === "query" ? "Query" : "Page";
  return (res.data.rows ?? []).map((row) => ({
    key: row.keys?.[0] ?? "(unknown)",
    type,
    clicks: row.clicks ?? 0,
    impressions: row.impressions ?? 0,
    // Notion stores CTR as percent number e.g. 5.2
    ctr: Number(((row.ctr ?? 0) * 100).toFixed(2)),
    position: Number((row.position ?? 0).toFixed(2)),
  }));
}

export async function syncGoogleSearchConsole(): Promise<{
  written: number;
  archived: number;
}> {
  const dbId = await requireDbId("gsc");
  const sitesRowId = await requireSitesRowId();
  const { startDate, endDate } = syncDateRange();
  const dateRangeLabel = `${startDate} → ${endDate}`;
  const today = new Date().toISOString().slice(0, 10);

  console.log(`GSC site: ${appConfig.google.gscSiteUrl}`);
  console.log(`Range:    ${dateRangeLabel}`);

  const [queries, pages] = await Promise.all([
    fetchGscDimension("query"),
    fetchGscDimension("page"),
  ]);
  const rows = [...queries, ...pages];
  console.log(`Fetched:  ${queries.length} queries + ${pages.length} pages`);

  const archived = await archiveLiveApiRows(dbId);
  console.log(`Archived: ${archived} old Live API rows`);

  const notion = getNotionClient();
  let written = 0;
  for (const row of rows) {
    await notion.pages.create({
      parent: { database_id: dbId },
      properties: {
        "Query or Page": { title: [{ text: { content: row.key.slice(0, 2000) } }] },
        Type: { select: { name: row.type } },
        Site: sitesRowId ? { relation: [{ id: sitesRowId }] } : { relation: [] },
        Clicks: { number: row.clicks },
        Impressions: { number: row.impressions },
        "CTR (%)": { number: row.ctr },
        Position: { number: row.position },
        "Date Range": { rich_text: [{ text: { content: dateRangeLabel } }] },
        "Data Source": { select: { name: "Live API" } },
        "Last Synced": { date: { start: today } },
      },
    });
    written += 1;
    await sleep(350);
  }

  await updateSyncStatusRow(
    "Google Search Console",
    "Live",
    `Synced ${written} rows (${dateRangeLabel})`,
  );

  return { written, archived };
}
