# Step 5A — Google Search Console + GA4 setup

Site: https://www.fanziz.com/

## What you need

1. Google Cloud project  
2. Enable APIs:
   - **Google Search Console API**
   - **Google Analytics Data API**
3. Service Account → download JSON key  
4. Add service account email:
   - **Search Console** → Settings → Users → Add user (Full or Restricted)
   - **GA4** → Admin → Property Access → Viewer  
5. Put values in `.env` (see `.env.example`)

## .env values

```env
GOOGLE_APPLICATION_CREDENTIALS=./secrets/google-service-account.json
GSC_SITE_URL=https://www.fanziz.com/
# or: GSC_SITE_URL=sc-domain:fanziz.com
GA4_PROPERTY_ID=123456789
SYNC_HISTORY_MONTHS=6
SYNC_ROW_LIMIT=100
```

Put the JSON file in `secrets/` (gitignored).

## Run sync

```bash
npm run sync:google        # GSC + GA4
npm run sync:gsc           # Search Console only
npm run sync:ga            # GA4 only
```

## After sync

Open Notion:
- `Databases → Google Search Console`
- `Databases → Google Analytics`
- `Dashboard — Google Search Console` / `Dashboard — Google Analytics`
- `Sync Status` → GSC & GA should show **Live**
