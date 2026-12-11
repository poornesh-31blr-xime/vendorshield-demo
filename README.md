# VendorShield: vendor onboarding & third-party risk for RBI-regulated India

Demo portal for the B2B Shark Tank pitch. "Fintechs mastered customer KYC. We solve vendor KYC for regulated India."

Stack: Vite + React + Tailwind, Supabase (Postgres, Mumbai region) for shared demo data. All external government and bureau checks are **simulated** with realistic responses. All companies and people are fictional.

## Deploy on Netlify (5 minutes)
1. Netlify → **Add new site → Import an existing project → GitHub** → pick this repo.
2. Build settings are read from `netlify.toml` (build `npm run build`, publish `dist`). Nothing to change.
3. Supabase keys are already in `.env.production` (publishable key, safe for browsers). To use another project, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Site configuration → Environment variables**, and run `supabase/schema.sql` there.
4. Deploy. Without Supabase the app still works using browser-stored demo data.

Local: `npm install && npm run dev`.

## What's in the demo
| Screen | Shows |
| --- | --- |
| Dashboard | KPIs (avg onboarding days, high-risk vendors, expiring certificates), pipeline, risk heat-map, live alerts |
| Vendors → Invite | Invite a vendor; secure self-onboarding link |
| Vendor portal (`#/onboard/<id>`) | GST auto-fetch, category-specific smart form, document upload, DPDP consent, Aadhaar OTP e-sign (demo OTP `123456`) |
| Verification engine | 10 animated checks (GST, PAN, MCA, DIN, Udyam, penny-drop, courts, defaulter lists, sanctions, adverse media) with source, plus PAN/GST/bank name cross-match |
| Risk score | 5 weighted dimensions, knock-out rule, category controls (e.g. recovery agents: police verification, IIBF, calling hours) |
| Approvals | Maker-checker: Procurement → Compliance → CISO → CRO → Board (material outsourcing). Switch role from the profile menu |
| Monitoring | GST cancelled, complaint spike after 7 PM, ISO/police verification expiry, director linkage; acknowledge / request evidence / suspend |
| RBI Inspection Report | Printable register citing RBI MD on Outsourcing of IT Services (2023); per-vendor inspection file |

## Two portals
- **Lender portal** (`#/`): bank / NBFC staff. Role-based dashboards, vendor registry, verification, AI Risk Analyst, maker-checker approvals, vendor requests inbox, monitoring, recovery monitor, RBI report, demo center.
- **Vendor portal** (`#/vendor/login`): vendors create an account, fill the onboarding application, track status, manage documents and renewals, view a sample documents kit, raise requests (bank change, renewal, rate revision, invoice query, director change, security incident) and answer evidence requests from the lender.
  Demo vendor logins (password `demo1234`): ops@trinetrarecovery.example, compliance@nimbusdatacloud.example, karan@payrail.example.

Profile menu → **Reset demo data** restores the seed before each run.
