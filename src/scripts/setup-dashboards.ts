/**
 * Step 4 CLI — Notion dashboards + filtered views
 */
import "dotenv/config";
import process from "node:process";
import { setupDashboards } from "../notion/dashboards.js";

async function main() {
  console.log("Step 4 — Dashboards & Views");
  console.log("───────────────────────────");
  try {
    const registry = await setupDashboards();
    console.log("");
    console.log("Step 4 OK — dashboards ready.");
    console.log(
      `Pages: ${Object.keys(registry.dashboardPages ?? {}).length}`,
    );
    console.log(
      `Source views: ${Object.keys(registry.sourceViews ?? {}).length}`,
    );
    console.log(
      `Linked views: ${Object.keys(registry.linkedViews ?? {}).length}`,
    );
    console.log("");
    console.log("Open Notion → 01 — Marketer Home");
  } catch (err) {
    console.error("Step 4 FAILED:");
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}

main();
