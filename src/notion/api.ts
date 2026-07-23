/**
 * Low-level Notion HTTP helpers.
 * Uses Notion-Version 2026-03-11 for Views / data_sources.
 */
import { appConfig } from "../config.js";

const NOTION_VERSION = "2026-03-11";
const BASE = "https://api.notion.com/v1";

export class NotionApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
    this.name = "NotionApiError";
  }
}

export async function notionFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  if (!appConfig.notion.token) {
    throw new Error("NOTION_TOKEN is missing");
  }

  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${appConfig.notion.token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  const body = (await response.json()) as T & {
    message?: string;
    code?: string;
  };

  if (!response.ok) {
    throw new NotionApiError(
      body.message ?? `Notion API ${response.status}`,
      response.status,
      body,
    );
  }

  return body;
}

export type DataSourceRef = { id: string; name: string };

export type DatabaseWithDataSources = {
  id: string;
  data_sources?: DataSourceRef[];
  title?: Array<{ plain_text?: string }>;
};

export async function retrieveDatabase(
  databaseId: string,
): Promise<DatabaseWithDataSources> {
  return notionFetch<DatabaseWithDataSources>(`/databases/${databaseId}`);
}

export async function getPrimaryDataSourceId(
  databaseId: string,
): Promise<string> {
  const db = await retrieveDatabase(databaseId);
  const ds = db.data_sources?.[0];
  if (!ds?.id) {
    throw new Error(
      `No data_source on database ${databaseId}. Re-bootstrap may be required.`,
    );
  }
  return ds.id;
}

export type CreateViewBody = {
  name: string;
  type: "table" | "board" | "list" | "calendar" | "timeline" | "gallery" | "dashboard";
  data_source_id: string;
  database_id?: string;
  view_id?: string;
  create_database?: {
    parent: { type: "page_id"; page_id: string };
  };
  filter?: unknown;
  sorts?: Array<{ property: string; direction: "ascending" | "descending" }>;
};

export type ViewResponse = {
  id: string;
  name: string;
  type: string;
};

export async function createView(body: CreateViewBody): Promise<ViewResponse> {
  return notionFetch<ViewResponse>("/views", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
