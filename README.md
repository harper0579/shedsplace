# PLACED OUTDOOR — placedsheds.vercel.app
Built in our shop. Placed in one day.
Next.js App Router + Vercel + GitHub. main = production.

## Run locally
npm install
npm run dev

## Env vars (Vercel only, never in code)
NEXT_PUBLIC_SITE_URL=https://placedsheds.vercel.app
STORAGE_URL / STORAGE_KEY, EMAIL_API_KEY, ANALYTICS_ID

## Assets
- Covers: optimized only in public/covers/ (max 1600px, <300KB, WebP/JPG, sRGB)
- Videos: posters in public/videos/posters/, full videos in Vercel Blob / Cloudinary / S3 — NOT in public/
- Source of truth: data/blogs.json, BRAND.md, NOTEBOOK-TRUTH.md

## Branches
main = production, preview/feature = Vercel previews, archive/html-prototype = old HTML prototype
