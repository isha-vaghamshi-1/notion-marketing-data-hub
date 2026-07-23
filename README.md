# Fanziz — Notion Marketing Data Hub

Custom Node.js workers that sync marketing data into Notion for [fanziz.com](https://www.fanziz.com/).

## Stack (locked)

| Layer | Choice |
|-------|--------|
| Runtime | Node.js (TypeScript) |
| Hosting | AWS (DevOps deploys) |
| Hub | Notion (new project databases) |
| AI | OpenAI later (configurable budget) |
| Frontend | **Not started** — ask before adding UI (CSV upload / Sync buttons) |

## Phase 0 focus

1. Project foundation ✅
2. Notion API connection ✅
3. Create structured databases + demo rows (LinkedIn / SA) ✅
4. Dashboards & views ✅
5. Connect live sources when keys ready (GSC, GA, …)

## Scripts

```bash
cp .env.example .env   # then add NOTION_TOKEN + NOTION_PARENT_PAGE_ID
npm install
npm run notion:verify      # test Notion token + parent page
npm run notion:bootstrap   # create DBs + demo seed (safe to re-run)
npm run notion:dashboards  # Marketer Home + filtered views
npm run notion:reorganize  # nest all DBs under Databases/ folder
npm run sync:google        # GSC + GA4 → Notion (needs Google keys)
npm run sync:gsc           # Search Console only
npm run sync:ga            # GA4 only
```

Google setup: [docs/google-setup.md](./docs/google-setup.md)

## Docs

- [Implementation flow](./IMPLEMENTATION_FLOW.md)
- [Notion schema](./docs/notion-schema.md)
- [Demo data](./docs/demo-data-linkedin-sa.md)
