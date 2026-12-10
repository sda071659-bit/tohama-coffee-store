# Tohama Coffee — Vercel migration starter

This package contains the original Vite/React app source, exported product/category/order/favorites records, and downloaded media files.

## Important status
This is a migration staging package, NOT a completed standalone deployment. The original app still calls Whacka APIs for database operations and authentication, and several media URLs point to Whacka storage. Those integrations must be replaced with a new Supabase project and its Storage buckets before the app can run independently.

## Deploy settings (after migration)
- Framework: Vite
- Root Directory: `code`
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm ci`

The app uses HashRouter, so client-side routes are hash-based.

## Data and privacy
The exported `data/` records include customer order information. Keep this GitHub repository PRIVATE. This package intentionally excludes user/team CSV exports and recycle-bin records. Never commit service-role keys or passwords.
