import type { DbKey } from "./schema.js";

export type DashboardPageKey =
  | "marketerHome"
  | "dashboardsHub"
  | "linkedinPerf"
  | "seekingAlphaPerf"
  | "syncOverview"
  | "gscReady"
  | "gaReady"
  | "contentPerf";

export type DashboardSpec = {
  key: DashboardPageKey;
  title: string;
  blurb: string;
  /** Linked table views to embed on this page */
  linkedViews: Array<{
    name: string;
    dbKey: DbKey;
    filter?: unknown;
    sorts?: Array<{ property: string; direction: "ascending" | "descending" }>;
  }>;
};

/** Named views created on the source database itself */
export type SourceViewSpec = {
  dbKey: DbKey;
  name: string;
  filter?: unknown;
  sorts?: Array<{ property: string; direction: "ascending" | "descending" }>;
};

export const SOURCE_VIEWS: SourceViewSpec[] = [
  {
    dbKey: "linkedin",
    name: "Demo Posts",
    filter: { property: "Data Source", select: { equals: "Demo" } },
    sorts: [{ property: "Impressions", direction: "descending" }],
  },
  {
    dbKey: "linkedin",
    name: "Top by Impressions",
    sorts: [{ property: "Impressions", direction: "descending" }],
  },
  {
    dbKey: "seekingAlpha",
    name: "Demo Articles",
    filter: { property: "Data Source", select: { equals: "Demo" } },
    sorts: [{ property: "Views / Reads", direction: "descending" }],
  },
  {
    dbKey: "seekingAlpha",
    name: "Top by Views",
    sorts: [{ property: "Views / Reads", direction: "descending" }],
  },
  {
    dbKey: "syncStatus",
    name: "Pending keys",
    filter: { property: "Status", select: { equals: "Pending keys" } },
  },
  {
    dbKey: "syncStatus",
    name: "Demo sources",
    filter: { property: "Status", select: { equals: "Demo" } },
  },
  {
    dbKey: "content",
    name: "Top Performing",
    filter: { property: "Performance Flag", select: { equals: "Top" } },
    sorts: [{ property: "Pageviews (30d)", direction: "descending" }],
  },
  {
    dbKey: "content",
    name: "Underperforming",
    filter: {
      property: "Performance Flag",
      select: { equals: "Underperforming" },
    },
    sorts: [{ property: "Pageviews (30d)", direction: "ascending" }],
  },
  {
    dbKey: "gsc",
    name: "By Clicks",
    sorts: [{ property: "Clicks", direction: "descending" }],
  },
  {
    dbKey: "ga",
    name: "By Pageviews",
    sorts: [{ property: "Pageviews", direction: "descending" }],
  },
];

export const DASHBOARD_PAGES: DashboardSpec[] = [
  {
    key: "marketerHome",
    title: "01 — Marketer Home",
    blurb:
      "Start here. Live sync status + LinkedIn / Seeking Alpha demo performance for Fanziz pitch.",
    linkedViews: [
      {
        name: "Sync Status",
        dbKey: "syncStatus",
        sorts: [{ property: "Source", direction: "ascending" }],
      },
      {
        name: "LinkedIn — Demo",
        dbKey: "linkedin",
        filter: { property: "Data Source", select: { equals: "Demo" } },
        sorts: [{ property: "Impressions", direction: "descending" }],
      },
      {
        name: "Seeking Alpha — Demo",
        dbKey: "seekingAlpha",
        filter: { property: "Data Source", select: { equals: "Demo" } },
        sorts: [{ property: "Views / Reads", direction: "descending" }],
      },
    ],
  },
  {
    key: "dashboardsHub",
    title: "02 — Dashboards Hub",
    blurb:
      "Index of reporting pages. Open child pages below (or siblings) for channel detail.",
    linkedViews: [],
  },
  {
    key: "linkedinPerf",
    title: "Dashboard — LinkedIn Performance",
    blurb:
      "Demo rows until Company Page API / CSV upload is live. Filter Data Source = Demo.",
    linkedViews: [
      {
        name: "All LinkedIn posts",
        dbKey: "linkedin",
        sorts: [{ property: "Posted At", direction: "descending" }],
      },
      {
        name: "Demo only",
        dbKey: "linkedin",
        filter: { property: "Data Source", select: { equals: "Demo" } },
        sorts: [{ property: "Impressions", direction: "descending" }],
      },
    ],
  },
  {
    key: "seekingAlphaPerf",
    title: "Dashboard — Seeking Alpha Performance",
    blurb: "Demo article metrics for pitch. Replace with Live/CSV when access is ready.",
    linkedViews: [
      {
        name: "All articles",
        dbKey: "seekingAlpha",
        sorts: [{ property: "Published At", direction: "descending" }],
      },
      {
        name: "Demo only",
        dbKey: "seekingAlpha",
        filter: { property: "Data Source", select: { equals: "Demo" } },
        sorts: [{ property: "Views / Reads", direction: "descending" }],
      },
    ],
  },
  {
    key: "syncOverview",
    title: "Dashboard — Sync & Pipeline Status",
    blurb: "Which sources are Live, Demo, or waiting on keys.",
    linkedViews: [
      {
        name: "All sources",
        dbKey: "syncStatus",
      },
      {
        name: "Pending keys",
        dbKey: "syncStatus",
        filter: { property: "Status", select: { equals: "Pending keys" } },
      },
    ],
  },
  {
    key: "gscReady",
    title: "Dashboard — Google Search Console",
    blurb:
      "Structure ready. Rows appear after GSC keys + sync (last 6 months for fanziz.com).",
    linkedViews: [
      {
        name: "Queries & Pages",
        dbKey: "gsc",
        sorts: [{ property: "Clicks", direction: "descending" }],
      },
    ],
  },
  {
    key: "gaReady",
    title: "Dashboard — Google Analytics",
    blurb:
      "Structure ready. Includes Signup Events column for modal funnel once GA4 is connected.",
    linkedViews: [
      {
        name: "Pages",
        dbKey: "ga",
        sorts: [{ property: "Pageviews", direction: "descending" }],
      },
    ],
  },
  {
    key: "contentPerf",
    title: "Dashboard — Content Performance",
    blurb: "Top / Underperforming flags fill when content sync + scoring is enabled.",
    linkedViews: [
      {
        name: "All content",
        dbKey: "content",
        sorts: [{ property: "Pageviews (30d)", direction: "descending" }],
      },
      {
        name: "Top",
        dbKey: "content",
        filter: { property: "Performance Flag", select: { equals: "Top" } },
      },
      {
        name: "Underperforming",
        dbKey: "content",
        filter: {
          property: "Performance Flag",
          select: { equals: "Underperforming" },
        },
      },
    ],
  },
];
