# Fanziz Marketing Data Hub — Notion Schema (Phase 0)

**Site:** https://www.fanziz.com/  
**Goal:** Professional structured hub so client trusts delivery. Live APIs connect when keys arrive.

---

## Hub page structure

```
Marketing Data Hub (Fanziz)
├── 00 — Overview & Sync Status
├── 01 — Marketer Home
├── 02 — Dashboards Hub
├── Dashboard — LinkedIn / SA / Sync / GSC / GA / Content
└── Databases/                    ← all raw tables nested here
    ├── Sites
    ├── Sync Status
    ├── Content Performance
    ├── Campaign Tracking
    ├── Google Analytics
    ├── Google Search Console
    ├── Mailchimp
    ├── SemRush
    ├── YouTube
    ├── LinkedIn
    ├── Seeking Alpha
    ├── Microsoft Clarity
    ├── AI Insights
    └── Action Items
```

---

## Database: Sites (multi-site ready)

| Property | Type | Notes |
|----------|------|--------|
| Name | Title | e.g. Fanziz |
| Domain | URL | https://www.fanziz.com/ |
| Status | Select | Active / Planned |
| Primary? | Checkbox | Yes for Fanziz |

Seed row: **Fanziz** → https://www.fanziz.com/

---

## Database: Content Performance

| Property | Type |
|----------|------|
| Title | Title |
| URL | URL |
| Site | Relation → Sites |
| Channel | Multi-select (Web, LinkedIn, YouTube, SA, Email…) |
| Published Date | Date |
| Pageviews (30d) | Number |
| Sessions (30d) | Number |
| Conversions (30d) | Number |
| Avg Position | Number |
| Performance Flag | Select: Top / Average / Underperforming / Demo |
| Last Synced | Date |

---

## Database: Google Search Console  ← live when GSC key ready

| Property | Type |
|----------|------|
| Query or Page | Title |
| Type | Select: Query / Page |
| Site | Relation → Sites |
| Clicks | Number |
| Impressions | Number |
| CTR | Number (%) |
| Position | Number |
| Date Range | Date (start–end) or Text |
| Data Source | Select: Live API / Demo |
| Last Synced | Date |

---

## Database: Google Analytics

| Property | Type |
|----------|------|
| Page / Screen | Title |
| Site | Relation → Sites |
| Pageviews | Number |
| Sessions | Number |
| Users | Number |
| Bounce Rate | Number |
| Conversions | Number |
| Signup Events | Number (modal funnel) |
| Date Range | Text or Date |
| Data Source | Select: Live API / Demo |
| Last Synced | Date |

---

## Database: LinkedIn (API later + CSV + Sync)

| Property | Type |
|----------|------|
| Post Title / Snippet | Title |
| Post URL | URL |
| Impressions | Number |
| Reactions | Number |
| Comments | Number |
| Clicks | Number |
| CTR | Number |
| Posted At | Date |
| Data Source | Select: Live API / CSV Upload / **Demo** |
| Last Synced | Date |

**Phase 0:** 5–8 rows with `Data Source = Demo`.

---

## Database: Seeking Alpha (API later + CSV + Sync)

| Property | Type |
|----------|------|
| Article Title | Title |
| Article URL | URL |
| Views / Reads | Number |
| Engagement | Number |
| Published At | Date |
| Data Source | Select: Live API / CSV Upload / **Demo** |
| Last Synced | Date |

**Phase 0:** 5–8 rows with `Data Source = Demo`.

---

## Other DBs (same pattern)

- **Mailchimp** — campaign name, opens, clicks, unsubs, list growth  
- **SemRush** — keyword, volume, difficulty, position, visibility  
- **YouTube** — video title, views, watch time, CTR  
- **Microsoft Clarity** — page URL, scroll depth, rage clicks, heatmap link  
- **Campaign Tracking** — campaign name, channel, UTM, spend, conversions  

Each includes: `Site` relation, `Data Source` (Live / CSV / Demo), `Last Synced`.

---

## Sync status (Overview page)

| Source | Status | Cadence target | Blocker |
|--------|--------|----------------|---------|
| Google Search Console | Pending keys | 15 min | Need GSC property access |
| Google Analytics | Pending keys | 15 min | Need GA4 access |
| Mailchimp | Pending keys | 15 min | Need API key |
| SemRush | Pending keys | Daily/15m mix | Need API key |
| YouTube | Pending keys | 15 min | Need channel OAuth |
| LinkedIn | Demo + CSV path | Manual / later API | No Company API yet |
| Seeking Alpha | Demo + CSV path | Manual / later API | Access TBD |
| Clarity | Pending keys | Daily | Need project token |

---

## What we do NOW vs NEXT

| NOW (no live keys required) | NEXT (when you give access) |
|-----------------------------|-----------------------------|
| Create all Notion DBs + views | Connect **Google Search Console** → pull last 6 months |
| Seed Sites = Fanziz | Connect **GA4** (incl. signup modal events) |
| Demo rows for LinkedIn + SA | Connect Mailchimp, SemRush, YouTube, Clarity |
| Empty-but-ready GSC/GA tables + column structure | CSV upload / Sync button for LinkedIn & SA |
| Overview “How data flows” | AWS Node workers every 15 min |

**Yes — GSC data is in scope.** We are not skipping it.  
We create the GSC database **now**, and **fill it with live data as soon as Search Console access/token is available**.
