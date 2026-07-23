/**
 * Fanziz Marketing Data Hub — entry point
 * Step 2: verify Notion connection
 */
import "dotenv/config";
import process from "node:process";
import { appConfig } from "./config.js";
import { verifyNotionConnection } from "./notion/verify.js";

async function main() {
  console.log("Notion Marketing Data Hub");
  console.log("─────────────────────────");
  console.log(`Site:     ${appConfig.siteName}`);
  console.log(`URL:      ${appConfig.siteUrl}`);
  console.log(`Sync:     every ${appConfig.syncIntervalMinutes} min (target)`);
  console.log(
    `Notion:   token ${appConfig.notion.token ? "set" : "NOT set"}`,
  );
  console.log(
    `Parent:   ${appConfig.notion.parentPageId ? "set" : "NOT set"}`,
  );
  console.log("");

  if (!appConfig.notion.token || !appConfig.notion.parentPageId) {
    console.error("Add NOTION_TOKEN and NOTION_PARENT_PAGE_ID to .env first.");
    process.exitCode = 1;
    return;
  }

  try {
    const result = await verifyNotionConnection();
    console.log("Step 2 OK — Notion connected.");
    console.log(`Parent page: ${result.parentTitle}`);
    console.log(`Page ID:     ${result.parentPageId}`);
    console.log("");
    console.log("Next: Step 3 — create databases + demo rows.");
  } catch (err) {
    console.error("Step 2 FAILED — Notion connection error:");
    console.error(err instanceof Error ? err.message : err);
    console.error("");
    console.error("Check:");
    console.error("1) NOTION_TOKEN is correct");
    console.error("2) Parent page has connection: Fanziz Marketing Data Hub");
    console.error("3) NOTION_PARENT_PAGE_ID is from that page URL");
    process.exitCode = 1;
  }
}

main();
