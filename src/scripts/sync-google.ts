/**
 * Step 5A — sync Google Search Console + GA4 into Notion
 */
import "dotenv/config";
import process from "node:process";
import { syncGoogleAnalytics } from "../sync/ga4.js";
import { syncGoogleSearchConsole } from "../sync/gsc.js";
import { updateSyncStatusRow } from "../sync/notionWrite.js";

type Mode = "all" | "gsc" | "ga";

function parseMode(): Mode {
  const arg = process.argv[2];
  if (arg === "gsc" || arg === "ga") return arg;
  return "all";
}

async function main() {
  const mode = parseMode();
  console.log("Step 5A — Google sync → Notion");
  console.log("──────────────────────────────");
  console.log(`Mode: ${mode}`);
  console.log("");

  try {
    if (mode === "all" || mode === "gsc") {
      console.log("▸ Google Search Console");
      const gsc = await syncGoogleSearchConsole();
      console.log(`OK GSC — wrote ${gsc.written} rows (archived ${gsc.archived})`);
      console.log("");
    }

    if (mode === "all" || mode === "ga") {
      console.log("▸ Google Analytics (GA4)");
      const ga = await syncGoogleAnalytics();
      console.log(`OK GA4 — wrote ${ga.written} rows (archived ${ga.archived})`);
      console.log("");
    }

    console.log("Done. Open Notion dashboards for GSC / GA.");
  } catch (err) {
    console.error("Google sync FAILED:");
    console.error(err instanceof Error ? err.message : err);
    try {
      if (mode === "gsc" || mode === "all") {
        await updateSyncStatusRow(
          "Google Search Console",
          "Error",
          err instanceof Error ? err.message.slice(0, 500) : "Sync failed",
        );
      }
      if (mode === "ga" || mode === "all") {
        await updateSyncStatusRow(
          "Google Analytics",
          "Error",
          err instanceof Error ? err.message.slice(0, 500) : "Sync failed",
        );
      }
    } catch {
      // ignore status update failures
    }
    process.exitCode = 1;
  }
}

main();
