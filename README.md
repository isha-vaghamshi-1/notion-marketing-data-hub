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
4. Connect live sources when keys ready (GSC, GA, …)

## Scripts

```bash
cp .env.example .env   # then add NOTION_TOKEN + NOTION_PARENT_PAGE_ID
npm install
npm run notion:verify     # test Notion token + parent page
npm run notion:bootstrap  # create DBs + demo seed (safe to re-run)
```

## Docs

- [Implementation flow](./IMPLEMENTATION_FLOW.md)
- [Notion schema](./docs/notion-schema.md)
- [Demo data](./docs/demo-data-linkedin-sa.md)
