# QuotePulse — 60-Second Quotes, Client E-Sign & Instant PDF Invoices

A lightweight, zero-bloat Micro-SaaS built for solo contractors (HVAC, electrical, cleaning, photography), freelancers, and small agencies.

## Features
- **60-Second Quote & Invoice Builder**: 3 industry templates, multi-currency (`USD`, `EUR`, `GBP`, `CAD`, `AUD`), automatic tax, discount, and upfront deposit calculations.
- **Serverless Client E-Sign Portal (`sign.html`)**: Generates a mobile-friendly approval & handwritten canvas signature link with SHA-256 verification hash — zero backend infrastructure cost to launch.
- **1-Click Quote → Invoice Conversion**: Flip any approved quote into a branded invoice, track status (`Draft`, `Sent`, `Signed`, `Invoiced`, `Paid`), and view real-time revenue KPIs.
- **Crisp Print / PDF Export**: Clean print stylesheet for client-ready PDF quotes and invoices.
- **Built-in Creem.io Monetization**: Free tier (3 docs/month + viral footer) and Pro tier ($19/mo or $149/yr — unlimited docs, watermark removal, custom logo, CSV accounting export).

## Zero-Cost Deployment ($0/month)
Deploy directly with zero build step on any static host:
- **GitHub Pages**: `Settings → Pages → main branch → / (root)`
- **Cloudflare Pages** or **Vercel**: Connect this GitHub repository and deploy immediately.

## Monetization Setup
1. Create a Pro subscription product ($19/mo, $149/yr) on [Creem.io](https://www.creem.io/) with License Keys enabled.
2. Update `js/config.js` with your Creem checkout URLs.
