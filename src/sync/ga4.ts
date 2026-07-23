import { BetaAnalyticsDataClient } from "@google-analytics/data";
import { appConfig, syncDateRange } from "../config.js";
import { getGoogleAuth } from "../google/auth.js";
import { sleep } from "../notion/children.js";
import { getNotionClient } from "../notion/client.js";
import {
  archiveLiveApiRows,
  updateSyncStatusRow,
} from "./notionWrite.js";
import { requireDbId, requireSitesRowId } from "./registryIds.js";

function normalizePropertyId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("GA4_PROPERTY_ID is missing. See docs/google-setup.md");
  }
  return trimmed.startsWith("properties/")
    ? trimmed
    : `properties/${trimmed}`;
}

export type GaRow = {
  page: string;
  pageviews: number;
  sessions: number;
  users: number;
  bounceRate: number;
  conversions: number;
  signupEvents: number;
};

export async function fetchGa4TopPages(): Promise<GaRow[]> {
  const auth = await getGoogleAuth();
  const client = new BetaAnalyticsDataClient({ auth });
  const property = normalizePropertyId(appConfig.google.ga4PropertyId);
  const { startDate, endDate } = syncDateRange();

  const [pageReport] = await client.runReport({
    property,
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: "pagePath" }],
    metrics: [
      { name: "screenPageViews" },
      { name: "sessions" },
      { name: "totalUsers" },
      { name: "bounceRate" },
      { name: "conversions" },
    ],
    orderBys: [
      {
        metric: { metricName: "screenPageViews" },
        desc: true,
      },
    ],
    limit: appConfig.syncRowLimit,
  });

  let signupByPage = new Map<string, number>();
  try {
    const [signupReport] = await client.runReport({
      property,
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "eventCount" }],
      dimensionFilter: {
        filter: {
          fieldName: "eventName",
          inListFilter: {
            values: [
              "sign_up",
              "signup",
              "signup_complete",
              "signup_modal_open",
            ],
          },
        },
      },
      limit: appConfig.syncRowLimit,
    });
    signupByPage = new Map(
      (signupReport.rows ?? []).map((row) => [
        row.dimensionValues?.[0]?.value ?? "",
        Number(row.metricValues?.[0]?.value ?? 0),
      ]),
    );
  } catch {
    signupByPage = new Map();
  }

  return (pageReport.rows ?? []).map((row) => {
    const page = row.dimensionValues?.[0]?.value ?? "(unknown)";
    const m = row.metricValues ?? [];
    return {
      page,
      pageviews: Number(m[0]?.value ?? 0),
      sessions: Number(m[1]?.value ?? 0),
      users: Number(m[2]?.value ?? 0),
      bounceRate: Number(Number(m[3]?.value ?? 0).toFixed(2)),
      conversions: Number(m[4]?.value ?? 0),
      signupEvents: signupByPage.get(page) ?? 0,
    };
  });
}

export async function syncGoogleAnalytics(): Promise<{
  written: number;
  archived: number;
}> {
  const dbId = await requireDbId("ga");
  const sitesRowId = await requireSitesRowId();
  const { startDate, endDate } = syncDateRange();
  const dateRangeLabel = `${startDate} → ${endDate}`;
  const today = new Date().toISOString().slice(0, 10);
  const property = normalizePropertyId(appConfig.google.ga4PropertyId);

  console.log(`GA4 property: ${property}`);
  console.log(`Range:        ${dateRangeLabel}`);

  const rows = await fetchGa4TopPages();
  console.log(`Fetched:      ${rows.length} pages`);

  const archived = await archiveLiveApiRows(dbId);
  console.log(`Archived:     ${archived} old Live API rows`);

  const notion = getNotionClient();
  let written = 0;
  for (const row of rows) {
    await notion.pages.create({
      parent: { database_id: dbId },
      properties: {
        "Page / Screen": {
          title: [{ text: { content: row.page.slice(0, 2000) } }],
        },
        Site: sitesRowId ? { relation: [{ id: sitesRowId }] } : { relation: [] },
        Pageviews: { number: row.pageviews },
        Sessions: { number: row.sessions },
        Users: { number: row.users },
        "Bounce Rate": { number: row.bounceRate },
        Conversions: { number: row.conversions },
        "Signup Events": { number: row.signupEvents },
        "Date Range": { rich_text: [{ text: { content: dateRangeLabel } }] },
        "Data Source": { select: { name: "Live API" } },
        "Last Synced": { date: { start: today } },
      },
    });
    written += 1;
    await sleep(350);
  }

  await updateSyncStatusRow(
    "Google Analytics",
    "Live",
    `Synced ${written} pages (${dateRangeLabel})`,
  );

  return { written, archived };
}
