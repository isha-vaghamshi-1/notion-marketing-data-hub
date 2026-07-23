/**
 * Notion page/database IDs in URLs are 32 hex chars (no dashes).
 * API prefers UUID with dashes: 8-4-4-4-12
 */
export function normalizeNotionId(id: string): string {
  const raw = id.trim().replace(/-/g, "");
  if (!/^[a-f0-9]{32}$/i.test(raw)) {
    throw new Error(
      `Invalid Notion ID "${id}". Expected 32 hex characters (from page URL).`,
    );
  }
  return [
    raw.slice(0, 8),
    raw.slice(8, 12),
    raw.slice(12, 16),
    raw.slice(16, 20),
    raw.slice(20),
  ].join("-");
}
