import { CONFIG, CURRENCIES, TEMPLATES } from "./config.js?v=5";

const STORE_KEY = "quotepulse_v1_state";
const $ = (id) => document.getElementById(id);

let state = loadState();
let currentId = null;
let currentFilter = "all";

function defaultState() {
  return {
    isPro: false,
    licenseKey: "",
    business: {
      name: "Your Business Name",
      contact: "you@yourcompany.com · (555) 010-2026",
      address: "100 Main Street, Suite 200",
      payment: "Pay via ACH Bank Transfer, Zelle, or Card upon approval.",
      brandColor: "#2563eb",
      logoDataUrl: ""
    },
    docs: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {
      ...defaultState(),
      ...parsed,
      business: { ...defaultState().business, ...(parsed.business || {}) },
      docs: Array.isArray(parsed.docs) ? parsed.docs : []
    };
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function fmtMoney(amount, currency = "USD") {
  const sym = CURRENCIES[currency]?.symbol || "$";
  const val = Number(amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${sym}${val}`;
}

function calcTotals(doc) {
  const sub = (doc.items || []).reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
  const disc = sub * ((Number(doc.discount) || 0) / 100);
  const taxable = Math.max(0, sub - disc);
  const tax = taxable * ((Number(doc.tax) || 0) / 100);
  const total = taxable + tax;
  const deposit = total * ((Number(doc.deposit) || 0) / 100);
  return { sub, disc, tax, total, deposit };
}

function docsCreatedThisMonth() {
  const ym = new Date().toISOString().slice(0, 7);
  return state.docs.filter((d) => (d.createdAt || "").startsWith(ym)).length;
}

function showToast(id, msg, isErr = false) {
  const el = $(id);
  el.textContent = msg;
  el.classList.toggle("err", isErr);
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; }, 4500);
}

function switchView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  $(`view-${name}`).classList.add("active");
  document.querySelector(`.nav-btn[data-view="${name}"]`)?.classList.add("active");
  if (name === "dashboard") renderDashboard();
  if (name === "settings") renderSettings();
}

function createBlankDoc(templateKey = "trades") {
  const tpl = TEMPLATES[templateKey] || TEMPLATES.trades;
  const today = new Date().toISOString().slice(0, 10);
  const due = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  const seq = String(state.docs.length + 1).padStart(3, "0");
  return {
    id: "doc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    createdAt: new Date().toISOString(),
    type: "Quote",
    status: "Draft",
    number: `QT-${today.slice(0, 4)}-${seq}`,
    currency: "USD",
    issueDate: today,
    dueDate: due,
    title: tpl.docTitle,
    clientName: "",
    clientEmail: "",
    clientAddr: "",
    tax: tpl.taxRate,
    discount: 0,
    deposit: tpl.depositPct,
    notes: tpl.notes,
    items: tpl.items.map((x) => ({ ...x })),
    signature: null
  };
}

function openEditor(docId = null) {
  if (!docId) {
    if (!state.isPro && docsCreatedThisMonth() >= CONFIG.FREE_MONTHLY_DOC_LIMIT) {
      alert(`Free plan includes ${CONFIG.FREE_MONTHLY_DOC_LIMIT} new documents per month. Upgrade to Pro in Business & Pro settings for unlimited quotes and invoices.`);
      switchView("settings");
      return;
    }
    const fresh = createBlankDoc("trades");
    state.docs.unshift(fresh);
    saveState();
    currentId = fresh.id;
  } else {
    currentId = docId;
  }
  loadDocIntoEditor(getCurrentDoc());
  switchView("editor");
}

function getCurrentDoc() {
  return state.docs.find((d) => d.id === currentId);
}

function loadDocIntoEditor(doc) {
  if (!doc) return;
  $("fType").value = doc.type;
  $("fStatus").value = doc.status;
  $("fNumber").value = doc.number;
  $("fCurrency").value = doc.currency || "USD";
  $("fIssueDate").value = doc.issueDate || "";
  $("fDueDate").value = doc.dueDate || "";
  $("fTitle").value = doc.title || "";
  $("fClientName").value = doc.clientName || "";
  $("fClientEmail").value = doc.clientEmail || "";
  $("fClientAddr").value = doc.clientAddr || "";
  $("fTax").value = doc.tax ?? 0;
  $("fDiscount").value = doc.discount ?? 0;
  $("fDeposit").value = doc.deposit ?? 0;
  $("fNotes").value = doc.notes || "";
  renderItemsEditor(doc);
  renderPreview(doc);
}

function renderItemsEditor(doc) {
  const wrap = $("itemsEditor");
  wrap.innerHTML = "";
  (doc.items || []).forEach((it, idx) => {
    const row = document.createElement("div");
    row.className = "item-row";
    row.innerHTML = `
      <input type="text" data-k="desc" placeholder="Item / Service description" value="${escapeAttr(it.desc)}" />
      <input type="number" data-k="qty" min="0" step="any" value="${it.qty}" />
      <input type="number" data-k="price" min="0" step="0.01" value="${it.price}" />
      <button type="button" class="item-del" title="Remove">✕</button>
    `;
    row.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("input", () => {
        const k = inp.dataset.k;
        doc.items[idx][k] = k === "desc" ? inp.value : parseFloat(inp.value) || 0;
        saveState();
        renderPreview(doc);
      });
    });
    row.querySelector(".item-del").addEventListener("click", () => {
      doc.items.splice(idx, 1);
      saveState();
      renderItemsEditor(doc);
      renderPreview(doc);
    });
    wrap.appendChild(row);
  });
}

function syncFormToDoc() {
  const doc = getCurrentDoc();
  if (!doc) return;
  doc.type = $("fType").value;
  doc.status = $("fStatus").value;
  doc.number = $("fNumber").value.trim() || "QT-001";
  doc.currency = $("fCurrency").value;
  doc.issueDate = $("fIssueDate").value;
  doc.dueDate = $("fDueDate").value;
  doc.title = $("fTitle").value;
  doc.clientName = $("fClientName").value;
  doc.clientEmail = $("fClientEmail").value;
  doc.clientAddr = $("fClientAddr").value;
  doc.tax = parseFloat($("fTax").value) || 0;
  doc.discount = parseFloat($("fDiscount").value) || 0;
  doc.deposit = parseFloat($("fDeposit").value) || 0;
  doc.notes = $("fNotes").value;
  saveState();
  renderPreview(doc);
}

function renderPreview(doc) {
  if (!doc) return;
  document.documentElement.style.setProperty("--brand-accent", state.business.brandColor || "#2563eb");

  const logoEl = $("pLogo");
  if (state.business.logoDataUrl) {
    logoEl.src = state.business.logoDataUrl;
    logoEl.hidden = false;
  } else {
    logoEl.hidden = true;
  }

  $("pBizName").textContent = state.business.name || "Your Business Name";
  $("pBizMeta").textContent = [state.business.contact, state.business.address].filter(Boolean).join("\n");
  $("pDocType").textContent = (doc.type || "Quote").toUpperCase();
  $("pDocNumber").textContent = `#${doc.number}`;
  $("pStatusTag").textContent = doc.status;

  $("pClientName").textContent = doc.clientName || "Client Name";
  $("pClientEmail").textContent = doc.clientEmail || "";
  $("pClientAddr").textContent = doc.clientAddr || "";
  $("pTitle").textContent = doc.title || "—";
  $("pIssueDate").textContent = doc.issueDate || "—";
  $("pDueDate").textContent = doc.dueDate || "—";

  const cur = doc.currency || "USD";
  $("pItemsBody").innerHTML = (doc.items || [])
    .map((it) => {
      const amt = (Number(it.qty) || 0) * (Number(it.price) || 0);
      return `<tr>
        <td>${escapeHtml(it.desc || "Line item")}</td>
        <td class="num">${it.qty}</td>
        <td class="num">${fmtMoney(it.price, cur)}</td>
        <td class="num">${fmtMoney(amt, cur)}</td>
      </tr>`;
    })
    .join("");

  const t = calcTotals(doc);
  $("pSubtotal").textContent = fmtMoney(t.sub, cur);
  $("pDiscRow").hidden = t.disc <= 0;
  $("pDiscount").textContent = `-${fmtMoney(t.disc, cur)}`;
  $("pTaxRow").hidden = t.tax <= 0;
  $("pTax").textContent = `${fmtMoney(t.tax, cur)} (${doc.tax}%)`;
  $("pTotal").textContent = fmtMoney(t.total, cur);
  $("pDepRow").hidden = !(doc.type === "Quote" && t.deposit > 0);
  $("pDeposit").textContent = `${fmtMoney(t.deposit, cur)} (${doc.deposit}%)`;

  const fullNotes = [doc.notes, state.business.payment].filter(Boolean).join("\n\n");
  $("pNotesWrap").hidden = !fullNotes;
  $("pNotes").textContent = fullNotes;

  if (doc.signature) {
    $("pSigWrap").hidden = false;
    $("pSigImg").src = doc.signature.dataUrl;
    $("pSigName").textContent = doc.signature.name;
    $("pSigTime").textContent = doc.signature.signedAt;
    $("pSigHash").textContent = doc.signature.hash;
  } else {
    $("pSigWrap").hidden = true;
  }

  $("pWatermark").hidden = Boolean(state.isPro);
}

// UTF-8 safe base64 URL encoder for serverless client e-sign links
function encodePayload(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodePayload(str) {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function buildSignLink(doc) {
  const payload = {
    v: 1,
    docId: doc.id,
    number: doc.number,
    type: doc.type,
    title: doc.title,
    currency: doc.currency,
    issueDate: doc.issueDate,
    dueDate: doc.dueDate,
    clientName: doc.clientName,
    clientEmail: doc.clientEmail,
    clientAddr: doc.clientAddr,
    tax: doc.tax,
    discount: doc.discount,
    deposit: doc.deposit,
    notes: [doc.notes, state.business.payment].filter(Boolean).join("\n\n"),
    items: doc.items,
    biz: {
      name: state.business.name,
      contact: state.business.contact,
      address: state.business.address,
      brandColor: state.business.brandColor
    }
  };
  const base = new URL("sign.html", location.href).href;
  return `${base}?d=${encodePayload(payload)}`;
}

function renderDashboard() {
  updatePlanBadge();
  const used = docsCreatedThisMonth();
  $("usageSummary").textContent = state.isPro
    ? `Pro active · ${state.docs.length} total documents`
    : `Free plan: ${used} / ${CONFIG.FREE_MONTHLY_DOC_LIMIT} documents created this month.`;

  let quoted = 0, pending = 0, approved = 0, paid = 0;
  for (const d of state.docs) {
    const { total } = calcTotals(d);
    quoted += total;
    if (d.status === "Draft" || d.status === "Sent") pending += total;
    if (d.status === "Signed" || d.status === "Invoiced") approved += total;
    if (d.status === "Paid") paid += total;
  }
  $("kpiQuoted").textContent = fmtMoney(quoted, "USD");
  $("kpiPending").textContent = fmtMoney(pending, "USD");
  $("kpiApproved").textContent = fmtMoney(approved, "USD");
  $("kpiPaid").textContent = fmtMoney(paid, "USD");

  const q = ($("dashSearch").value || "").trim().toLowerCase();
  const list = state.docs.filter((d) => {
    if (currentFilter !== "all" && d.status !== currentFilter) return false;
    if (!q) return true;
    return `${d.number} ${d.clientName} ${d.title}`.toLowerCase().includes(q);
  });

  const wrap = $("docTableWrap");
  if (!list.length) {
    wrap.innerHTML = `<div class="muted" style="padding:28px;text-align:center;">No documents yet. Click <strong>+ New Quote</strong> to create your first quote in 60 seconds.</div>`;
    return;
  }

  wrap.innerHTML = list
    .map((d) => {
      const { total } = calcTotals(d);
      return `<div class="doc-row">
        <div>
          <div class="doc-num">${escapeHtml(d.number)}</div>
          <div class="doc-sub">${escapeHtml(d.type)} · ${escapeHtml(d.issueDate)}</div>
        </div>
        <div>
          <div class="doc-client">${escapeHtml(d.clientName || "Unnamed Client")}</div>
          <div class="doc-sub">${escapeHtml(d.title || "")}</div>
        </div>
        <div class="doc-amt">${fmtMoney(total, d.currency)}</div>
        <div><span class="status-badge st-${d.status}">${d.status}</span></div>
        <div class="row-actions">
          <button class="btn btn-secondary btn-sm" data-act="edit" data-id="${d.id}">Open</button>
          <button class="btn btn-secondary btn-sm" data-act="sign" data-id="${d.id}">E-Sign Link</button>
          ${d.status !== "Paid" ? `<button class="btn btn-secondary btn-sm" data-act="paid" data-id="${d.id}">Mark Paid</button>` : ""}
          <button class="btn btn-danger btn-sm" data-act="del" data-id="${d.id}">✕</button>
        </div>
      </div>`;
    })
    .join("");

  wrap.querySelectorAll("button[data-act]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const { act, id } = btn.dataset;
      const doc = state.docs.find((x) => x.id === id);
      if (!doc) return;
      if (act === "edit") openEditor(id);
      if (act === "paid") {
        doc.status = "Paid";
        saveState();
        renderDashboard();
      }
      if (act === "del") {
        if (confirm(`Delete ${doc.number}?`)) {
          state.docs = state.docs.filter((x) => x.id !== id);
          saveState();
          renderDashboard();
        }
      }
      if (act === "sign") {
        const link = buildSignLink(doc);
        if (doc.status === "Draft") doc.status = "Sent";
        saveState();
        await navigator.clipboard?.writeText(link).catch(() => {});
        renderDashboard();
        alert("Client E-Sign link copied to clipboard!\n\n" + link.slice(0, 140) + "...");
      }
    });
  });
}

function renderLogoPickerState() {
  const nameEl = $("sLogoFileName");
  const clearBtn = $("btnClearLogo");
  if (!nameEl || !clearBtn) return;
  if (state.business.logoDataUrl) {
    nameEl.textContent = state.business.logoFileName || "Custom logo saved";
    nameEl.style.color = "var(--text)";
    clearBtn.hidden = false;
  } else {
    nameEl.textContent = "No file chosen";
    nameEl.style.color = "";
    clearBtn.hidden = true;
  }
}

function renderSettings() {
  $("sBizName").value = state.business.name || "";
  $("sBizContact").value = state.business.contact || "";
  $("sBizAddr").value = state.business.address || "";
  $("sBizPay").value = state.business.payment || "";
  $("sBrandColor").value = state.business.brandColor || "#1b4fd6";
  $("sLicenseKey").value = state.licenseKey || "";
  $("linkBuyMonthly").href = CONFIG.CREEM_CHECKOUT_MONTHLY_URL;
  $("linkBuyYearly").href = CONFIG.CREEM_CHECKOUT_YEARLY_URL;
  renderLogoPickerState();
  updatePlanBadge();
}

function updatePlanBadge() {
  const pill = $("planPill");
  pill.textContent = state.isPro ? "PRO" : "FREE";
  pill.className = `pill ${state.isPro ? "pill-pro" : "pill-free"}`;
}

function exportAccountingCsv() {
  if (!state.isPro) {
    alert("CSV Accounting Export is a Pro feature. Upgrade in Business & Pro settings to export all quotes & invoices for bookkeeping.");
    switchView("settings");
    return;
  }
  const headers = ["Number", "Type", "Status", "Issue Date", "Due Date", "Client", "Currency", "Subtotal", "Tax", "Total", "Signed By"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [headers.map(esc).join(",")];
  for (const d of state.docs) {
    const t = calcTotals(d);
    rows.push([d.number, d.type, d.status, d.issueDate, d.dueDate, d.clientName, d.currency, t.sub.toFixed(2), t.tax.toFixed(2), t.total.toFixed(2), d.signature?.name || ""].map(esc).join(","));
  }
  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `quotepulse-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escapeAttr(s) {
  return escapeHtml(s);
}

// Wire events
document.querySelectorAll(".nav-btn[data-view]").forEach((b) => {
  b.addEventListener("click", () => {
    if (b.dataset.view === "editor") openEditor(null);
    else switchView(b.dataset.view);
  });
});

// Feedback & Issue Modal
$("btnOpenFeedback").addEventListener("click", () => {
  $("qpFbStatus").hidden = true;
  $("feedbackModal").hidden = false;
});
$("btnCloseFeedback").addEventListener("click", () => { $("feedbackModal").hidden = true; });
$("btnSubmitFeedback").addEventListener("click", async () => {
  const type = $("qpFbType").value;
  const email = $("qpFbEmail").value.trim();
  const msg = $("qpFbMsg").value.trim();
  if (!msg) return showToast("qpFbStatus", "Please enter your feedback or issue details.", true);

  const meta = `Version: QuotePulse v${CONFIG.VERSION}\nPlan: ${state.isPro ? "Pro" : "Free"}\nDocs Count: ${state.docs.length}${email ? `\nReply Email: ${email}` : ""}`;

  if (CONFIG.FEEDBACK_ENDPOINT) {
    showToast("qpFbStatus", "Sending feedback...");
    try {
      const res = await fetch(CONFIG.FEEDBACK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ product: "QuotePulse", type, message: msg, email, meta })
      });
      if (res.ok) {
        $("qpFbMsg").value = "";
        return showToast("qpFbStatus", "Thank you! Your feedback has been submitted.");
      }
    } catch {}
  }

  const title = encodeURIComponent(`[${type}] ${msg.slice(0, 60)}`);
  const body = encodeURIComponent(`### Feedback Details\n${msg}\n\n### Context\n${meta}`);
  const label = encodeURIComponent(type === "bug" ? "bug" : "user-feedback");
  window.open(`${CONFIG.GITHUB_ISSUES_URL}?title=${title}&body=${body}&labels=${label}`, "_blank", "noopener");
  $("qpFbMsg").value = "";
  showToast("qpFbStatus", "Opened pre-filled GitHub Issue. Thank you!");
});
$("btnEmailFeedback").addEventListener("click", () => {
  const type = $("qpFbType").value;
  const msg = $("qpFbMsg").value.trim();
  if (!msg) return showToast("qpFbStatus", "Please enter your feedback first.", true);
  location.href = `mailto:${CONFIG.SUPPORT_EMAIL}?subject=${encodeURIComponent("[QuotePulse " + type + "]")}&body=${encodeURIComponent(msg)}`;
});

$("btnNewQuoteTop").addEventListener("click", () => openEditor(null));
$("btnBackDash").addEventListener("click", () => switchView("dashboard"));
$("btnExportCsv").addEventListener("click", exportAccountingCsv);
$("dashSearch").addEventListener("input", renderDashboard);

document.querySelectorAll(".fp").forEach((fp) => {
  fp.addEventListener("click", () => {
    document.querySelectorAll(".fp").forEach((x) => x.classList.remove("active"));
    fp.classList.add("active");
    currentFilter = fp.dataset.filter;
    renderDashboard();
  });
});

["fType", "fStatus", "fNumber", "fCurrency", "fIssueDate", "fDueDate", "fTitle", "fClientName", "fClientEmail", "fClientAddr", "fTax", "fDiscount", "fDeposit", "fNotes"].forEach((id) => {
  $(id).addEventListener("input", syncFormToDoc);
  $(id).addEventListener("change", syncFormToDoc);
});

$("btnAddItem").addEventListener("click", () => {
  const doc = getCurrentDoc();
  if (!doc) return;
  doc.items.push({ desc: "", qty: 1, price: 0 });
  saveState();
  renderItemsEditor(doc);
  renderPreview(doc);
});

$("templatePicker").addEventListener("change", (e) => {
  const k = e.target.value;
  if (!k || !TEMPLATES[k]) return;
  const doc = getCurrentDoc();
  const tpl = TEMPLATES[k];
  doc.title = tpl.docTitle;
  doc.tax = tpl.taxRate;
  doc.deposit = tpl.depositPct;
  doc.notes = tpl.notes;
  doc.items = tpl.items.map((x) => ({ ...x }));
  saveState();
  loadDocIntoEditor(doc);
  e.target.value = "";
  showToast("editorToast", `Applied "${tpl.name}" template.`);
});

$("btnSaveDoc").addEventListener("click", () => {
  syncFormToDoc();
  showToast("editorToast", "Saved locally.");
});

$("btnCopySignLink").addEventListener("click", async () => {
  syncFormToDoc();
  const doc = getCurrentDoc();
  if (doc.status === "Draft") {
    doc.status = "Sent";
    $("fStatus").value = "Sent";
    saveState();
    renderPreview(doc);
  }
  const link = buildSignLink(doc);
  try {
    await navigator.clipboard.writeText(link);
    showToast("editorToast", "Client E-Sign link copied! Send it via text or email — client can sign on their phone.");
  } catch {
    prompt("Copy this Client E-Sign link:", link);
  }
});

$("btnConvertInvoice").addEventListener("click", () => {
  const doc = getCurrentDoc();
  if (!doc) return;
  doc.type = "Invoice";
  doc.number = doc.number.replace(/^QT-/i, "INV-");
  if (doc.status !== "Paid") doc.status = "Invoiced";
  saveState();
  loadDocIntoEditor(doc);
  showToast("editorToast", `Converted to Invoice ${doc.number}. Click Print / Save PDF to send.`);
});

$("btnPrintPdf").addEventListener("click", () => window.print());

// Business settings
$("btnChooseLogo").addEventListener("click", () => $("sLogoFile").click());
$("btnClearLogo").addEventListener("click", () => {
  state.business.logoDataUrl = "";
  state.business.logoFileName = "";
  $("sLogoFile").value = "";
  saveState();
  renderLogoPickerState();
  showToast("bizToast", "Logo removed.");
});
$("sLogoFile").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.business.logoDataUrl = reader.result;
    state.business.logoFileName = file.name;
    saveState();
    renderLogoPickerState();
    showToast("bizToast", "Logo uploaded and saved.");
  };
  reader.readAsDataURL(file);
});

$("btnSaveBiz").addEventListener("click", () => {
  state.business.name = $("sBizName").value.trim() || "Your Business Name";
  state.business.contact = $("sBizContact").value.trim();
  state.business.address = $("sBizAddr").value.trim();
  state.business.payment = $("sBizPay").value.trim();
  state.business.brandColor = $("sBrandColor").value;
  saveState();
  showToast("bizToast", "Business profile saved.");
});

$("btnBackupJson").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `quotepulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
});

$("btnRestoreJson").addEventListener("click", () => $("restoreFileInput").click());
$("restoreFileInput").addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed.docs)) throw new Error("Invalid backup");
      state = { ...defaultState(), ...parsed };
      saveState();
      renderSettings();
      showToast("bizToast", `Restored ${state.docs.length} documents.`);
    } catch {
      showToast("bizToast", "Invalid backup file.", true);
    }
  };
  reader.readAsText(f);
});

$("btnActivatePro").addEventListener("click", async () => {
  const key = $("sLicenseKey").value.trim();
  if (!key) return showToast("proToast", "Please enter your Creem license key.", true);
  showToast("proToast", "Validating license...");
  try {
    const endpoint = CONFIG.LICENSE_PROXY_URL || CONFIG.CREEM_VALIDATE_ENDPOINT;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, instance_name: "QuotePulse Web" })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.status === "active" || data.valid === true) {
        state.isPro = true;
        state.licenseKey = key;
        saveState();
        updatePlanBadge();
        return showToast("proToast", "QuotePulse Pro activated!");
      }
    }
    showToast("proToast", "Invalid or inactive license key.", true);
  } catch {
    showToast("proToast", "Could not reach license server.", true);
  }
});

// Import Signed Receipt Modal
$("btnImportReceipt").addEventListener("click", () => {
  $("receiptInput").value = "";
  $("receiptErr").hidden = true;
  $("receiptModal").hidden = false;
});
$("btnCancelReceipt").addEventListener("click", () => { $("receiptModal").hidden = true; });
$("btnConfirmReceipt").addEventListener("click", () => {
  const raw = $("receiptInput").value.trim().replace(/^QPSIG:/, "");
  try {
    const rec = decodePayload(raw);
    const doc = state.docs.find((d) => d.id === rec.docId || d.number === rec.number);
    if (!doc) throw new Error("Matching quote not found in your workspace.");
    doc.signature = {
      name: rec.name,
      signedAt: rec.signedAt,
      hash: rec.hash,
      dataUrl: rec.dataUrl
    };
    doc.status = "Signed";
    saveState();
    $("receiptModal").hidden = true;
    openEditor(doc.id);
    showToast("editorToast", `Quote ${doc.number} marked Signed by ${rec.name}!`);
  } catch (err) {
    showToast("receiptErr", err.message || "Invalid receipt code.", true);
  }
});

// Initial route (supports #pro and ?template=trades|freelance|consulting deep links)
const initTemplate = new URLSearchParams(location.search).get("template");
if (location.hash === "#pro") {
  switchView("settings");
} else if (initTemplate && TEMPLATES[initTemplate]) {
  openEditor(null);
  const doc = getCurrentDoc();
  if (doc) {
    const tpl = TEMPLATES[initTemplate];
    doc.title = tpl.docTitle;
    doc.tax = tpl.taxRate;
    doc.deposit = tpl.depositPct;
    doc.notes = tpl.notes;
    doc.items = tpl.items.map((x) => ({ ...x }));
    saveState();
    loadDocIntoEditor(doc);
    showToast("editorToast", `Loaded "${tpl.name}" template. Edit client details and send in 60 seconds.`);
    try { history.replaceState(null, "", "app.html"); } catch {}
  }
} else {
  renderDashboard();
}
