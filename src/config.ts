/**
 * Central config — secrets from env (DevOps sets these on AWS later)
 */
import process from "node:process";

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export const appConfig = {
  siteName: process.env.SITE_NAME ?? "Fanziz",
  siteUrl: process.env.SITE_URL ?? "https://www.fanziz.com/",
  syncIntervalMinutes: Number(process.env.SYNC_INTERVAL_MINUTES ?? "15"),
  syncHistoryMonths: Number(process.env.SYNC_HISTORY_MONTHS ?? "6"),
  syncRowLimit: Number(process.env.SYNC_ROW_LIMIT ?? "100"),
  notion: {
    token: env("NOTION_TOKEN"),
    parentPageId: env("NOTION_PARENT_PAGE_ID"),
  },
  openai: {
    apiKey: env("OPENAI_API_KEY"),
    monthlyBudgetUsd: Number(process.env.OPENAI_MONTHLY_BUDGET_USD ?? "50"),
  },
  google: {
    credentialsPath: env("GOOGLE_APPLICATION_CREDENTIALS"),
    credentialsJson: env("GOOGLE_SERVICE_ACCOUNT_JSON"),
    gscSiteUrl: env("GSC_SITE_URL") || "https://www.fanziz.com/",
    ga4PropertyId: env("GA4_PROPERTY_ID"),
  },
} as const;

/** YYYY-MM-DD range for last N months */
export function syncDateRange(): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date();
  start.setMonth(start.getMonth() - appConfig.syncHistoryMonths);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { startDate: fmt(start), endDate: fmt(end) };
}
