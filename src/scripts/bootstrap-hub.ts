/**
 * Step 3 CLI — create Notion databases + demo seed
 */
import "dotenv/config";
import process from "node:process";
import { bootstrapHub } from "../notion/bootstrap.js";
import { DB_TITLES } from "../notion/schema.js";

async function main() {
  console.log("Step 3 — Bootstrap Notion hub");
  console.log("─────────────────────────────");
  try {
    const registry = await bootstrapHub();
    console.log("");
    console.log("Step 3 OK — hub ready.");
    console.log(`Databases: ${Object.keys(registry.databases).length}`);
    for (const [key, id] of Object.entries(registry.databases)) {
      const title = DB_TITLES[key as keyof typeof DB_TITLES] ?? key;
      console.log(`  - ${title}: ${id}`);
    }
    console.log("");
    console.log("Open Notion → Marketing Data Hub (Fanziz) to review.");
  } catch (err) {
    console.error("Step 3 FAILED:");
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}

main();
