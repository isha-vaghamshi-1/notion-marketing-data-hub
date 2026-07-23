import { getNotionClient } from "../notion/client.js";
import { sleep } from "../notion/children.js";

/**
 * Archive existing Notion rows where Data Source = Live API (fresh snapshot sync).
 */
export async function archiveLiveApiRows(databaseId: string): Promise<number> {
  const notion = getNotionClient();
  let archived = 0;
  let cursor: string | undefined;

  do {
    const page = await notion.databases.query({
      database_id: databaseId,
      start_cursor: cursor,
      page_size: 100,
      filter: {
        property: "Data Source",
        select: { equals: "Live API" },
      },
    });

    for (const row of page.results) {
      if (!("id" in row)) continue;
      await notion.pages.update({
        page_id: row.id,
        archived: true,
      });
      archived += 1;
      await sleep(350);
    }

    cursor = page.has_more ? (page.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return archived;
}

export async function updateSyncStatusRow(
  sourceTitle: string,
  status: "Live" | "Demo" | "Pending keys" | "Error",
  blocker: string,
): Promise<void> {
  const { requireDbId } = await import("./registryIds.js");
  const syncDbId = await requireDbId("syncStatus");
  const notion = getNotionClient();
  const today = new Date().toISOString().slice(0, 10);

  const found = await notion.databases.query({
    database_id: syncDbId,
    page_size: 10,
    filter: {
      property: "Source",
      title: { equals: sourceTitle },
    },
  });

  const props = {
    Status: { select: { name: status } },
    Blocker: { rich_text: [{ text: { content: blocker } }] },
    "Last Synced": { date: { start: today } },
  };

  if (found.results[0] && "id" in found.results[0]) {
    await notion.pages.update({
      page_id: found.results[0].id,
      properties: props,
    });
  } else {
    await notion.pages.create({
      parent: { database_id: syncDbId },
      properties: {
        Source: { title: [{ text: { content: sourceTitle } }] },
        Cadence: {
          rich_text: [{ text: { content: "15 min (when live)" } }],
        },
        ...props,
      },
    });
  }
}
