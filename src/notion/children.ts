import type { Client } from "@notionhq/client";

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Find child databases under a page, keyed by database title.
 */
export async function findChildDatabasesByTitle(
  notion: Client,
  parentPageId: string,
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  let cursor: string | undefined;

  do {
    const response = await notion.blocks.children.list({
      block_id: parentPageId,
      start_cursor: cursor,
      page_size: 100,
    });

    for (const block of response.results) {
      if (!("type" in block)) continue;
      if (block.type !== "child_database") continue;
      map.set(block.child_database.title, block.id);
    }

    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
    if (cursor) await sleep(350);
  } while (cursor);

  return map;
}

/** True when database has zero rows */
export async function isDatabaseEmpty(
  notion: Client,
  databaseId: string,
): Promise<boolean> {
  const response = await notion.databases.query({
    database_id: databaseId,
    page_size: 1,
  });
  return response.results.length === 0;
}
