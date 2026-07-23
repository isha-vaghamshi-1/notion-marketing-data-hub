/**
 * Fanziz Marketing Data Hub — entry point
 * Step 1: foundation only (no Notion sync yet)
 */
import "dotenv/config";
import { appConfig } from "./config.js";

function main() {
  console.log("Notion Marketing Data Hub");
  console.log("─────────────────────────");
  console.log(`Site:     ${appConfig.siteName}`);
  console.log(`URL:      ${appConfig.siteUrl}`);
  console.log(`Sync:     every ${appConfig.syncIntervalMinutes} min (target)`);
  console.log(`Notion:   token ${appConfig.notion.token ? "set" : "NOT set (add later)"}`);
  console.log("");
  console.log("Step 1 OK — project foundation ready.");
  console.log("Next: Step 2 — Notion client + config wiring.");
}

main();
