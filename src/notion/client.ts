import { Client } from "@notionhq/client";
import { appConfig } from "../config.js";

let client: Client | null = null;

export function getNotionClient(): Client {
  if (!appConfig.notion.token) {
    throw new Error("NOTION_TOKEN is missing. Add it to your .env file.");
  }
  if (!client) {
    client = new Client({ auth: appConfig.notion.token });
  }
  return client;
}
