export const CONFIG = {
  APP_NAME: "QuotePulse",
  VERSION: "1.0.0",
  FREE_MONTHLY_DOC_LIMIT: 3,
  // Creem.io reusable Payment Links (Live Mode)
  CREEM_CHECKOUT_MONTHLY_URL: "https://www.creem.io/payment/prod_7MjdnVZLAy1FQd0IuzYWYz",
  CREEM_CHECKOUT_YEARLY_URL: "https://www.creem.io/payment/prod_3do0IidORnsMKgoYH9ZlK8",
  CREEM_VALIDATE_ENDPOINT: "https://api.creem.io/v1/licenses/validate",
  LICENSE_PROXY_URL: "",
  GITHUB_ISSUES_URL: "https://github.com/zhanghucheng/quotepulse-app/issues/new",
  // Optional: set a Formspree / Cloudflare Worker URL for inline POST feedback
  FEEDBACK_ENDPOINT: "",
  SUPPORT_EMAIL: "support@meloza.app"
};

export const CURRENCIES = {
  USD: { symbol: "$", label: "USD ($)" },
  EUR: { symbol: "€", label: "EUR (€)" },
  GBP: { symbol: "£", label: "GBP (£)" },
  CAD: { symbol: "C$", label: "CAD (C$)" },
  AUD: { symbol: "A$", label: "AUD (A$)" }
};

export const TEMPLATES = {
  trades: {
    name: "Home Services / HVAC & Trades",
    docTitle: "Service Proposal & Quote",
    taxRate: 8.25,
    depositPct: 30,
    notes: "Includes all standard materials, installation labor, and 1-year workmanship warranty. Remaining balance due upon completion.",
    items: [
      { desc: "On-site diagnostic inspection & load calculation", qty: 1, price: 120 },
      { desc: "Equipment installation & system calibration (labor)", qty: 4, price: 115 },
      { desc: "Replacement parts, fittings & consumables", qty: 1, price: 285 }
    ]
  },
  freelance: {
    name: "Freelance Web / Design Project",
    docTitle: "Project Quote",
    taxRate: 0,
    depositPct: 50,
    notes: "50% deposit due upon approval to schedule kickoff. Includes 2 rounds of revisions. Final files delivered upon balance payment.",
    items: [
      { desc: "UI/UX Design & Responsive Landing Page Architecture", qty: 1, price: 1200 },
      { desc: "Frontend Development & Performance Optimization", qty: 1, price: 1500 },
      { desc: "Analytics, SEO Metadata & Launch Deployment", qty: 1, price: 350 }
    ]
  },
  consulting: {
    name: "Consulting / Retainer",
    docTitle: "Advisory Proposal",
    taxRate: 0,
    depositPct: 50,
    notes: "Net-15 payment terms via ACH bank transfer or credit card. Valid for 14 days from issue date.",
    items: [
      { desc: "Technical Audit & Architecture Roadmap", qty: 1, price: 1800 },
      { desc: "Weekly Implementation Advisory (hours)", qty: 8, price: 175 }
    ]
  },
  plumbing: {
    name: "Plumbing Service & Repair",
    docTitle: "Plumbing Estimate & Proposal",
    taxRate: 8.0,
    depositPct: 30,
    notes: "Includes leak pressure test, licensed labor, code-compliant fittings, and 1-year workmanship warranty. Balance due upon completion.",
    items: [
      { desc: "Service call, leak detection & shut-off valve inspection", qty: 1, price: 95 },
      { desc: "Pipe repair / fixture replacement labor (hours)", qty: 3, price: 125 },
      { desc: "Copper/PEX piping, brass valves & sealants", qty: 1, price: 185 }
    ]
  },
  electrical: {
    name: "Electrical Installation & Panel Work",
    docTitle: "Electrical Service Estimate",
    taxRate: 8.25,
    depositPct: 35,
    notes: "All work performed to NEC code standards by licensed technician. Permit fees billed separately if required by municipality.",
    items: [
      { desc: "Circuit load assessment & safety grounding check", qty: 1, price: 110 },
      { desc: "Dedicated 20A/240V circuit installation labor (hours)", qty: 4, price: 130 },
      { desc: "Breakers, 12/2 Romex wiring, conduit & GFCI hardware", qty: 1, price: 240 }
    ]
  },
  landscaping: {
    name: "Landscaping & Lawn Maintenance",
    docTitle: "Landscaping Project Proposal",
    taxRate: 7.5,
    depositPct: 40,
    notes: "Includes green-waste haul away and final site cleanup. Material pricing valid for 14 days; weather delays rescheduled at next open slot.",
    items: [
      { desc: "Site clearing, grading & bed edging prep", qty: 1, price: 320 },
      { desc: "Mulch, topsoil & native shrub materials", qty: 1, price: 460 },
      { desc: "Crew installation & irrigation check (hours)", qty: 6, price: 85 }
    ]
  },
  photography: {
    name: "Photography / Creative Shoot",
    docTitle: "Photography Proposal & Booking Quote",
    taxRate: 0,
    depositPct: 50,
    notes: "50% non-refundable retainer secures shoot date. Includes commercial web usage license and high-res digital gallery delivered within 7 business days.",
    items: [
      { desc: "On-location half-day photography session (4 hours)", qty: 1, price: 850 },
      { desc: "Color grading, retouching & 40 high-res edited photos", qty: 1, price: 450 },
      { desc: "Lighting kit setup & local travel fee", qty: 1, price: 150 }
    ]
  },
  cleaning: {
    name: "Residential & Commercial Cleaning",
    docTitle: "Cleaning Service Estimate",
    taxRate: 7.0,
    depositPct: 25,
    notes: "Includes all eco-safe supplies and HEPA vacuum equipment. 24-hour satisfaction re-clean guarantee; 24-hour notice for rescheduling.",
    items: [
      { desc: "Deep kitchen, appliance & bathroom sanitization", qty: 1, price: 165 },
      { desc: "Living areas, bedrooms, baseboards & floor care", qty: 1, price: 140 },
      { desc: "Interior window glass & high-dusting add-on", qty: 1, price: 65 }
    ]
  }
};
