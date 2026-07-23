# Step 4 — Dashboards & Views

## Command

```bash
npm run notion:dashboards
```

Creates reporting pages under **Marketing Data Hub (Fanziz)** and filtered Notion views.

## Pages created

| Page | Purpose |
|------|---------|
| 01 — Marketer Home | Sync status + LinkedIn/SA demo (pitch start) |
| 02 — Dashboards Hub | Index |
| Dashboard — LinkedIn Performance | Demo + all posts |
| Dashboard — Seeking Alpha Performance | Demo + all articles |
| Dashboard — Sync & Pipeline Status | Live / Demo / Pending keys |
| Dashboard — Google Search Console | Ready (empty until keys) |
| Dashboard — Google Analytics | Ready (empty until keys) |
| Dashboard — Content Performance | Top / Underperforming views |

## Views on source databases

- LinkedIn: **Demo Posts**, **Top by Impressions**
- Seeking Alpha: **Demo Articles**, **Top by Views**
- Sync Status: **Pending keys**, **Demo sources**
- Content: **Top Performing**, **Underperforming**
- GSC / GA: sort views ready for live data

## Note

Notion Views API uses `Notion-Version: 2026-03-11`. Safe to re-run — skips IDs in `.notion-ids.json`.

## Manual tip

If a linked view is missing on a page, open the DB → **+ Add view** → copy filter from this doc / Marketer Home callout.
