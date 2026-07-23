/**
 * Fanziz Marketing Data Hub — entry point
 * Default: verify Notion connection (npm run notion:verify)
 * Bootstrap hub: npm run notion:bootstrap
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
    console.log("Notion connected.");
    console.log(`Parent page: ${result.parentTitle}`);
    console.log(`Page ID:     ${result.parentPageId}`);
    console.log("");
    console.log("Hub bootstrap: npm run notion:bootstrap");
  } catch (err) {
    console.error("Notion connection error:");
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}

main();
