import { appConfig } from "../config.js";
import { getNotionClient } from "./client.js";
import { normalizeNotionId } from "./ids.js";

export type NotionVerifyResult = {
  ok: true;
  parentPageId: string;
  parentTitle: string;
};

/**
 * Confirms token works and integration can access the parent page.
 */
export async function verifyNotionConnection(): Promise<NotionVerifyResult> {
  if (!appConfig.notion.parentPageId) {
    throw new Error(
      "NOTION_PARENT_PAGE_ID is missing. Add it to your .env file.",
    );
  }

  const parentPageId = normalizeNotionId(appConfig.notion.parentPageId);
  const notion = getNotionClient();
  const page = await notion.pages.retrieve({ page_id: parentPageId });

  if (!("properties" in page)) {
    throw new Error("Parent page retrieve returned an unexpected response.");
  }

  const title = extractPageTitle(page);
  return { ok: true, parentPageId, parentTitle: title };
}

function extractPageTitle(page: {
  properties: Record<string, unknown>;
}): string {
  for (const prop of Object.values(page.properties)) {
    if (
      typeof prop === "object" &&
      prop !== null &&
      "type" in prop &&
      (prop as { type: string }).type === "title" &&
      "title" in prop
    ) {
      const rich = (prop as { title: Array<{ plain_text?: string }> }).title;
      const text = rich.map((t) => t.plain_text ?? "").join("");
      if (text) return text;
    }
  }
  return "(untitled)";
}
