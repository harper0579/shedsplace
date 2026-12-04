# PLACED OUTDOOR — Notebook: Owner of Truth — Handoff for Muse / Gemini / QA

## 1. Brand Bible — see BRAND.md (same rules, do not invent new ones)
Tagline, URL, locations, colours, fonts, do-not-use list are in BRAND.md. If BRAND.md and any other doc conflict, BRAND.md wins.

## 2. Pricing + HST + Deposit Math (single source)
- Base prices (CAD, + HST):
  Luxury Sheds: 8x10 $4,499, 10x12 $5,899, 10x16 $7,499, 12x16 $8,999, 18x10 Full Station $9,999
  Heat Pump $899-$1,199, Generator $1,299-$2,499, Garbage $799-$1,399
- Math (must be identical in configurator, quote PDF, email, admin):
  subtotal = (Base + Options + Delivery) * Qty
  HST = subtotal * 0.15
  total = subtotal + HST
  deposit = subtotal * 0.30  // 30% PRE-TAX, not on total
  balance = total - deposit
- Display: always show Subtotal, HST (15% NB), Total CAD, Deposit (30% pre-tax), Balance. Never show total without HST disclosure.
- Payment: Cash or Interac E-Transfer only.

## 3. All 108 Blogs — see blogs.json (single manifest)
- blogs.json is the manifest. Slug, title, category, cover path, video path or null, price hint, blurb, meta, alt, end-card line.
- Categories (7): Sheds, Offices, Studios, Camps, Covers / Boxes, Farm / Outdoor Living, Commercial
- Video blogs (42): #16-#25 (10), #30-#50 (21), #98-#108 (11). All other blogs are COVER-ONLY. Do NOT make 108 videos.
- Total videos in job (53): 1 initial poster + 3 scenic + 5 core + 2 clean-spec replacements + 42 blog ads = 53. Blog ads are the 42 above.
- Cover naming: covers/blog-001-dealer-lot-arbitrage.jpg ... covers/blog-108-placed-less-but-better.jpg (see blogs.json cover field)
- Video naming: videos/blog-016-bear-proof-garbage-lock-it-down.mp4 etc, only for 42 video blogs.

## 4. Prototype Logic — Port Exactly (do not hand-retype pricing)
### Configurator
- Steps: Pick product (Luxury Shed / Heat Pump Shield / Generator Home / Garbage Box / Full Station) -> Pick size (8x10, 10x12, 10x16, 12x16, 18x10) -> Pick options (insulation, windows, doors, panels, solar, etc) -> Delivery (Quispamsis / Saint John / Southern NB) -> Qty -> Live price (formula above) -> Material list + Cut list output for builder.
- Material list + cut list must be generated from same rules as prototype app.js (source of truth in prototype). Muse: copy logic, do not re-invent.
- Output: Quote summary page with all math, plus builder material list.

### Quote Flow
Configurator -> Quote summary -> Save quote -> Email + portal copy. No checkout, no payment in v1. No Stripe unless explicitly added later.
- Quote fields: customer name, email, location, product, size, options, delivery, qty, subtotal, HST, total, deposit, balance, material list, cut list, placement notes.
- Email: quote confirmation to customer + builder notification with material list + cut list as text/PDF.

### Orders / Shop
- Order history, shop schedule, build checklists, QC checks, timesheets, supplier ordered + lines, delivery, placement checklist + signoffs.
- Checklist items: site prep, gravel pad, level, delivery, placement, levelling, trim, QC photos, signoff.
- Supplier orders: supplier, lines (material, qty, cost), status.

### Portal / Admin
- Customer portal: view quotes, orders, placement checklist, messages, reviews.
- Admin / shop: orders, shop schedule, build checklists, QC, supplier ordered + lines, timesheets, delivery / placement signoffs, leads, price admin, service requests.
- Leads: name, email, location, product interest, message, source (blog # if from blog page).
- Service requests, reviews, referrals: separate tables, separate forms.

## 5. Checklist Items (seed)
- Pre-build: materials locked (deposit received), cut list printed, shop schedule assigned
- Build: frame, walls, roof 4:12 steel pitch, trim cedar, doors/windows, QC
- Delivery: gravel pad checked, access checked, placement in one day, levelling, photos
- Signoff: customer signoff, placement checklist signed, warranty handed over

## 6. Warranty + Delivery Copy (use verbatim in pages)
- Built in our shop. Placed in one day.
- Black shed + cedar trim. Built for NB winters, Bay of Fundy snow loads, 4:12 steel pitch where specified.
- Delivery + Placement in one day — Quispamsis, Saint John, Southern NB. Site must be prepared (gravel pad) or booked as site prep.
- Warranty: see warranty page copy in repo — do not invent years.

## 7. Handoff
- Notebook -> Gemini: blogs.json + BRAND.md + this doc
- Gemini -> Muse: clean /assets + inventory.csv + alt/SEO sheet
- Muse -> QA: repo + preview links + production deploy
- QA (Meta AI) -> Sign-off checklist

## 8. QA Gates (must all pass before main)
- All 108 detail pages load, correct cover, correct number, correct end-card
- Configurator math matches formula for 5 test cases (8x10 base, 10x12 + options, 10x16 + delivery, 12x16 qty 2, Full Station)
- Video: only 42 blogs have video, muted loop on cards, click-to-play with sound on detail, poster = cover
- Forms: quote -> email -> admin -> portal (end-to-end)
- Brand: only two logos, black shed + cedar trim, correct URL, no phone, no financing, no 10x16 text
