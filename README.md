# Weymouth-Braintree Elks Lodge No. 2232 — Sandbox Redesign

Local sandbox prototype for **elks2232.org** (not deployed). Built with **Astro** using real Lodge #2232 photos from `elks.org`, BPOE 2025 brand colors (`#1C3F94` / `#EF4135`), and Modern Web Guidance standards.

## Local Preview

```powershell
npm install
npm run build
npm run preview   # Opens http://localhost:4322/
```

## Updating Content (YAML Files)

- **Hall Pricing & Policies**: `src/data/hall-rental.yaml` (sample sandbox prices are clearly marked for Manager Heidi to confirm)
- **Hall Availability Calendar**: `src/data/hall-calendar.yaml` (or paste a public Google Calendar embed URL into `googleCalendarEmbedUrl`)
- **Events & Weekly Games**: `src/data/events.yaml`
- **Officers & Committee Chairs**: `src/data/officers.yaml`
- **Veterans & Community Programs**: `src/data/programs.yaml`
- **Analytics (GA4 & Search Console)**: `src/config/lodge.ts` (`analytics.ga4MeasurementId` & `googleSiteVerification`)

## Members-Only Gate (Sandbox vs. Production)

- In this sandbox, `/members/` uses a client-side demo passcode (`2232`) or 1-click **Preview Member View** button.
- Before deploying publicly, replace the demo gate with real edge authentication (such as **Cloudflare Access** or **Netlify Identity**) if storing private member-only PDFs.

## Printable Flyers (Anti-AI-Slop Kit)

Visit `/brand-guide/` in the preview to open any of the 4 print-ready flyers (including the **Funeral Home / Bereavement Flyer**) or `/members/dues-voucher/` and click **Print / Save as PDF**.
