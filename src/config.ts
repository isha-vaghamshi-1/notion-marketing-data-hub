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
  notion: {
    token: env("NOTION_TOKEN"),
    parentPageId: env("NOTION_PARENT_PAGE_ID"),
  },
  openai: {
    apiKey: env("OPENAI_API_KEY"),
    monthlyBudgetUsd: Number(process.env.OPENAI_MONTHLY_BUDGET_USD ?? "50"),
  },
} as const;
