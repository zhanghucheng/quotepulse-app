export const CONFIG = {
  APP_NAME: "QuotePulse",
  VERSION: "1.0.0",
  FREE_MONTHLY_DOC_LIMIT: 3,
  // Creem.io reusable Payment Links (Test Mode; switch to Live Mode URLs after KYC approval)
  CREEM_CHECKOUT_MONTHLY_URL: "https://www.creem.io/test/payment/prod_GOZKQZSVnHZ2QCDsGRbSW",
  CREEM_CHECKOUT_YEARLY_URL: "https://www.creem.io/test/payment/prod_5JYbIjd7fd5q3aaKRY8YNQ",
  CREEM_VALIDATE_ENDPOINT: "https://test-api.creem.io/v1/licenses/validate",
  LICENSE_PROXY_URL: "",
  GITHUB_ISSUES_URL: "https://github.com/zhanghucheng/quotepulse-app/issues/new",
  // Optional: set a Formspree / Cloudflare Worker URL for inline POST feedback
  FEEDBACK_ENDPOINT: "",
  SUPPORT_EMAIL: "support@quotepulse.app"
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
  }
};
