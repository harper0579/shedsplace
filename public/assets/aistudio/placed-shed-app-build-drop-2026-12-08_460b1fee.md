# PLACED Outdoor — Shed App Build Drop
Date: Dec 8, 2026
Source chat: Build PLACED shed pricing API
Status: SPEC PACK ONLY — not a build, nothing locked, nothing deployed from this file

## 1. Identity — do not change
- Business: PLACED Outdoor, custom shed / RV porch / off-grid camp hub, Southern New Brunswick — Saint John, Quispamsis, Rothesay, Hampton
- Brand: PLACED OUTDOOR, not SHEDS. Tagline: Less but better.
- Live site: shedsplace.vercel.app — newer build, Catalog, Configurator, Blog, Portal, Quote, $4,499-$9,999 line
- Old build: placedsheds.vercel.app — still up, do not use as source of truth
- placed.sheds repo: 404. placed.life: EXPIRED / parked, not registered. info@placed.life cannot receive mail until renewed.
- Homepage currently shows Craig's cell and placed.sj@outlook.com — that is the working contact until placed.life is renewed.
- WEB3FORMS_KEY: still needs Craig to supply the value. Cannot be set without it.

## 2. Hard rules — these override the spec in Section 3
- Cash or e-transfer only. No third-party financing, no rent-to-own.
- Deposit 30-50% upfront. Do NOT hard-code 30/70.
- Ground-level sheds with Paul only. No ladders, no roof-hanging, no holiday lights.
- Do NOT enable Stripe in the app unless Craig says so in his own words. Stripe is in the Dec 5 spec, it conflicts with cash-only.
- Do NOT enable Twilio / SendGrid order emails from orders@placed.life — that address cannot receive until placed.life is renewed.
- Dec 2, 2026: NOTHING LOCKED, TRYING TO BUILD THE SITE, NOT PRICE LOCK. Prices in this pack are supplied / placeholder, not locked.
- Camp Hub lock (still stands): 18 ft x 10 ft, battery locker left wing, gas locker right wing, ladder $4,999 to $6,899, extras locked. V10 remains on strict hold.
- Pictured 8x10 Campground Special flyer cannot be built for $3,999. Base 8x10 can. Porch figure needs Paul to confirm.
- Logo: clean black/green, bottom-left, no outline, no yellow/white outline. Ovals locked.

## 3. Backend API spec — supplied Dec 5, 2026, NOT a confirmed build
Source: Craig pasted spec, FastAPI + ScrapingBee. Filed here, not verified live.

### 3.1 Stack / layout
- mkdir placed-backend, python -m venv venv
- pip: fastapi uvicorn requests beautifulsoup4 scrapy selenium python-dotenv sqlalchemy psycopg2-binary stripe twilio sendgrid
- Layout: main.py / scraper/{homedepot.py, lowes.py, rona.py, kent.py} / models/{shed.py, materials.py, order.py} / services/{pricing.py, build_doc.py, notifications.py} / db/database.py / .env / requirements.txt
- Run: uvicorn main:app --reload --port 8000
- CORS in spec: https://placed.life, http://localhost:3000 — WRONG for live site. Must add https://shedsplace.vercel.app, keep placed.life only after domain is renewed.

### 3.2 Env (placeholders — do not commit real keys)
- SCRAPINGBEE_API_KEY=your_scrapingbee_key_here — ScrapingBee Hobby $49/mo, per spec Next Steps
- DATABASE_URL=postgresql://user:password@localhost/placed_db, or sqlite:///./placed.db for dev
- STRIPE_SECRET_KEY=sk_test_... — see Section 2, do not enable
- TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_PHONE_NUMBER=+15065551234 — do not enable
- SENDGRID_API_KEY, FROM_EMAIL=orders@placed.life — do not enable until domain renewed
- LABOR_RATE_PER_HOUR=37.50
- MARKUP_PERCENTAGE=0.45
- HST_RATE=0.15

### 3.3 Scrapers
- HomeDepotScraper + LowesScraper via ScrapingBee API, country_code ca, render_js false
- Home Depot SKUs in spec — UNVERIFIED, must check live before use:
  - Lumber: 2x4x8 PT 1000117579, 2x4x8 SPF 1000106907, 2x6x12 SPF 1000143976, 2x4x12 SPF 1000143988
  - Sheathing: OSB 4x8 5/8 1000169719, Plywood 4x8 1/2 1000169834, T1-11 4x8 1000177648
  - Roofing: Shingles bundle 1000405779, Metal panel 10ft 1000742856, Underlayment roll 1000169283
  - Hardware: Deck screws 5lb 1000108644, Framing nails 5lb 1000171862, Joist hangers 1000114788
- Selectors in spec will break: Home Depot [data-testid="product-price"], Lowe's .price-amount — treat as starting points only.
- RONA / Kent scrapers are named in layout only. No code supplied for either.
- Models: Material (category, name, sku_homedepot / sku_lowes / sku_rona, unit, price_homedepot / price_lowes / price_rona, best_price, best_store, last_updated, is_active), PriceHistory, ShedOrder (order_number PLACED-YYYY-MMDDHHMM, customer, design_specs JSON, material_cost, labor_cost, markup, subtotal, tax, total, status enum design / quote_sent / deposit_paid / in_production / ready_for_delivery / delivered / completed)

### 3.4 Pricing engine — CONFLICTS, read before coding
Spec pricing.py uses static base prices, NOT live scraper prices:
- Sizes: 8x10 $2,400, 10x12 $3,200, 12x16 $4,650, 12x20 $5,800, 12x24 $6,300
- Styles: A-Frame $0, Lofted Barn $400, Modern Saltbox $600, Gambrel $800, Quaker $500
- Roof: Asphalt Shingles $0, Metal (50yr) $800
- Siding: Smart Panel T1-11 $0, Vinyl Dutchlap $1,200, Cedar $2,000
- Addons: Loft Storage $400, Extra Window $150, Double Doors $300, Electrical Package $600, Insulation $500, Workbench $350
- Labor in code: materials * 0.25 — CONFLICTS with LABOR_RATE_PER_HOUR $37.50 in .env. Pick one, do not use both.
- Markup: subtotal * 0.45. Tax: (subtotal + markup) * 0.15 HST. Total = subtotal + markup + tax.
- Spec API returns deposit_30 / balance_70 — CONFLICTS with 30-50% deposit rule in Section 2. Change to deposit range, do not ship 30/70.
- Endpoints in spec: GET / , GET /api/prices/materials, POST /api/calculate-price, POST /api/orders/create, GET /api/orders/{order_number}, POST /api/scraper/update-prices
- Cron in spec: run /api/scraper/update-prices every 12 hours.
- Build doc: services/build_doc.py, ReportLab, letter, build_docs/{order_number}.pdf, customer + specs + pricing table, delivery target +14 days. Verify output before shipping.

### 3.5 Next steps from spec (not done)
1. Sign up ScrapingBee ($49/mo Hobby)
2. Get real SKUs from Home Depot / Lowe's
3. Deploy FastAPI to production
4. Connect frontend (React shed designer) to API
5. Cron /api/scraper/update-prices every 12 hours

## 4. BuildIntel Saint John leads — add as a TIMING list only, NOT a call list
Files: ~/workspace/user/files/buildintel-selected-*.csv — 13 files, 508 rows, 273 unique project URLs, 235 duplicates. Do NOT import raw, dedupe by URL first.

### 4.1 What is in the files
- All Saint John. BP dates Mar 2, 2026 to Dec 2, 2026. 340 rows carry a BP-issued date, 281 rows carry a declared value.
- Types: laneway / accessory largest group, then single-family, apartment, townhouse, fourplex, duplex, commercial, renovation, institutional, demolition, industrial, triplex.
- City page claims (do not quote as exact — they conflict): 866 projects 12 mo, 307 in 90 days, $325.0M declared 12 mo, 351 ready to build, 75 under construction, latest permit Dec 2, 2026. Header says 68 new projects last 30 days, body says 19, pipeline text says 116. Value $17.6M in body vs $22.2M in box.

### 4.2 What is MISSING — this is the point
- No real street address on any row — only "Saint John parcel" + parcel number.
- Builder / GC blank on all 508 rows. Developer blank on all 508. Units blank on all 508. Contact on file = "no" on all 508.
- Active firms (12 mo): 0. Top developers & GCs: "No named firms on this city's recent permits yet."
- BuildIntel does NOT show the actual permit document. It shows a cleaned summary record only. Example: BP26-666, D105, "Construct 14x20 garden shed", submitted Jun 22, 2026, issued Jun 23, 2026, parcel 94758. No applicant, owner, contractor, or plans.
- BuildIntel Pro: $99 USD/mo. Trial Dec 5: 7 days left, 5 contact reveals, 5 AI Lookups. Do NOT pay for Saint John until the feed names a builder — there is nothing to unlock here.
- Leads by trade on city page are predicted project counts, not firms: roofing contractors 15, plumbing 223, demolition 117, custom home 71, townhouse 37, multi-family 26.

### 4.3 Big jobs — your CSVs miss most of them
- City mega/large list: 40 parcels, only 5 are in your CSVs.
- In your CSVs and verified: parcel 155762, Apartment, $6.2M, BP Nov 5, 2026; parcel 157622, Apartment, $3.8M, BP Oct 14, 2026; parcel 154872, Apartment, $9.7M, BP Aug 7, 2026; parcel 156188, Apartment, $5.0M, BP Jun 18, 2026; parcel 155498, Commercial, $2.9M, BP Apr 15, 2026.
- Missing from CSVs: all top mega parcels including 50712, 84330, 156176, 155940, 156254.
- Parcel 84330 is NOT a shed lead: Property report Dec 5, 2026, 12 permits, $82.3M declared, Limekiln / Next Gen Project Phase 1-3, foundations + steel, 2023-2026, under construction. Named on permit blank on all 12 rows. No builder identified. Do not chase as a shed / roofing lead. Note: the PDF uploaded for 84330 was actually the old laneway shed PDF (BP26-666), not the 84330 report — re-print from the 84330 page if needed.
- Only true shed permit found: BP26-666, 14x20 garden shed, parcel 94758, issued Jun 23, 2026. BuildIntel labels the same permit "Construct 14x20 garden shed" on one tab and "Demolition permit" on the other — milestone labels are unreliable.

### 4.4 How to log it (if Craig approves)
- One deduped master list, 273 unique, columns: Project, Parcel, Type, Stage, BP issued, Stage date, Value, Value basis, URL.
- Tag: lead-timing only. No outreach, no contact, no address until a builder is named in the source.
- Do NOT build a call list, CRM import, or outreach sequence from this data.

## 5. What is NOT in this drop
- No new prices locked. No Stripe / Twilio / SendGrid enabled.
- No RONA / Kent scraper code — was not supplied.
- No verified Home Depot / Lowe's SKUs — must be checked live.
- No deduped BuildIntel master CSV built yet — offered Dec 5, not confirmed. Build it only if Craig says yes.
- No deployment. Live site remains shedsplace.vercel.app as of Dec 6.

## 6. Handoff checklist for the builder
- [ ] Confirm Section 2 rules in writing before coding pricing / payments
- [ ] Fix CORS to shedsplace.vercel.app
- [ ] Replace static base prices with scraper DB, or label them clearly as placeholder
- [ ] Resolve labor: hourly $37.50 OR 25% of materials, not both
- [ ] Replace 30/70 deposit with 30-50% deposit, cash/e-transfer
- [ ] Verify all 14 SKUs live on homedepot.ca / lowes.ca, update selectors
- [ ] Build RONA / Kent scrapers, or drop them from the layout
- [ ] Build doc PDF: verify with a real order, check pricing table totals
- [ ] Do NOT wire Stripe / Twilio / SendGrid until Craig approves in his own words
- [ ] BuildIntel: import deduped 273 only, timing-only, no outreach
