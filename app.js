// Mörkgröna fonder hos Swedbank — render, filter, sort.
// Vanilla JS, ingen build-step. Datakälla: data/funds.json.

const SOURCE_LABELS = {
  sfdr: "SFDR-källa",
  returns: "Avkastning",
  fee: "Avgift",
  risk: "Risk",
  swedbankAvailability: "Köpbar i Swedbank",
};

const TYPE_BUCKET = {
  Aktiefond: "equity",
  Räntefond: "bond",
  Blandfond: "mixed",
};

const TRACK_LABELS = {
  "Investering": { label: "Investering", className: "track-investment" },
  "Grön obligation": { label: "Grön obligation", className: "track-bond" },
  "Humanfond-donation": { label: "Humanfond-donation", className: "track-donation" },
};

const state = {
  funds: [],
  filtered: [],
  meta: null,
  projects: [],
  projectsMeta: null,
};

const els = {};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  cacheEls();

  try {
    const res = await fetch("data/funds.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.funds = Array.isArray(data) ? data : data.funds || [];
    state.meta = Array.isArray(data) ? null : data.meta || null;
  } catch (err) {
    showLoadError(err);
    return;
  }

  // Lazy-load projekt — sektionen är inte kritisk för fond-listan, så fel
  // här ska inte stoppa resten av sidan.
  try {
    const res = await fetch("data/projects.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      state.projects = data.projects || [];
      state.projectsMeta = data.meta || null;
    }
  } catch (err) {
    console.warn("Kunde inte ladda projects.json:", err);
  }

  populateFilters();
  bindEvents();
  bindProjectJumpHandler();
  applyAndRender();
  renderProjects();
  setFooterDate();
}

function cacheEls() {
  els.fType = document.getElementById("f-type");
  els.fCompany = document.getElementById("f-company");
  els.fFee = document.getElementById("f-fee");
  els.fRisk = document.getElementById("f-risk");
  els.fMin5y = document.getElementById("f-min5y");
  els.fConfirmed = document.getElementById("f-confirmed");
  els.fSort = document.getElementById("f-sort");
  els.fReset = document.getElementById("f-reset");
  els.metaCount = document.getElementById("meta-count");
  els.metaUpdated = document.getElementById("meta-updated");
  els.tpl = document.getElementById("tpl-fund");
  els.sections = document.querySelectorAll(".fund-section");
}

function populateFilters() {
  const types = unique(state.funds.map((f) => f.type).filter(Boolean)).sort();
  for (const t of types) {
    const o = document.createElement("option");
    o.value = t;
    o.textContent = t;
    els.fType.appendChild(o);
  }
  const companies = unique(state.funds.map((f) => f.company).filter(Boolean)).sort();
  for (const c of companies) {
    const o = document.createElement("option");
    o.value = c;
    o.textContent = c;
    els.fCompany.appendChild(o);
  }
}

function bindEvents() {
  for (const el of [els.fType, els.fCompany, els.fConfirmed, els.fSort]) {
    el.addEventListener("change", applyAndRender);
  }
  for (const el of [els.fFee, els.fRisk, els.fMin5y]) {
    el.addEventListener("input", debounce(applyAndRender, 150));
  }
  els.fReset.addEventListener("click", () => {
    els.fType.value = "";
    els.fCompany.value = "";
    els.fFee.value = "";
    els.fRisk.value = "";
    els.fMin5y.value = "";
    els.fConfirmed.value = "";
    els.fSort.value = "rank";
    applyAndRender();
  });
}

function applyAndRender() {
  state.filtered = filterFunds(state.funds);
  state.filtered = sortFunds(state.filtered, els.fSort.value);
  render(state.filtered);
  updateMeta();
}

function filterFunds(funds) {
  const t = els.fType.value;
  const c = els.fCompany.value;
  const fee = parseFloat(els.fFee.value);
  const risk = parseInt(els.fRisk.value, 10);
  const min5y = parseFloat(els.fMin5y.value);
  const conf = els.fConfirmed.value;

  return funds.filter((f) => {
    if (t && f.type !== t) return false;
    if (c && f.company !== c) return false;
    if (!Number.isNaN(fee) && f.fee != null && f.fee > fee) return false;
    if (!Number.isNaN(risk) && f.risk != null && f.risk > risk) return false;
    if (!Number.isNaN(min5y) && f.return5y != null && f.return5y < min5y) return false;
    if (conf && f.sfdrConfidence !== conf) return false;
    return true;
  });
}

function sortFunds(funds, mode) {
  const arr = funds.slice();
  switch (mode) {
    case "fee-asc":
      arr.sort((a, b) => nullLast(a.fee, b.fee));
      break;
    case "risk-asc":
      arr.sort((a, b) => nullLast(a.risk, b.risk));
      break;
    case "name-asc":
      arr.sort((a, b) => (a.name || "").localeCompare(b.name || "", "sv"));
      break;
    case "rank":
    default:
      // Rangordna efter 5y → 3y → 1y. Fonder med kort historik hamnar sist via separat bucket.
      arr.sort((a, b) => rankScore(b) - rankScore(a));
      break;
  }
  return arr;
}

function rankScore(f) {
  if (f.return5y != null) return 1e9 + f.return5y;
  if (f.return3y != null) return 1e6 + f.return3y;
  if (f.return1y != null) return 1e3 + f.return1y;
  return -1e9;
}

function nullLast(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return a - b;
}

function bucketOf(f) {
  if (f.return5y == null) return "short";
  return TYPE_BUCKET[f.type] || "mixed";
}

function render(funds) {
  const buckets = { equity: [], bond: [], mixed: [], short: [] };
  for (const f of funds) buckets[bucketOf(f)].push(f);

  for (const section of els.sections) {
    const grid = section.querySelector(".fund-grid");
    const empty = section.querySelector(".empty");
    const bucket = grid.dataset.bucket;
    grid.innerHTML = "";
    const list = buckets[bucket];

    if (!list.length) {
      empty.hidden = false;
      continue;
    }
    empty.hidden = true;

    for (const fund of list) {
      grid.appendChild(renderCard(fund));
    }
  }
}

function renderCard(f) {
  const node = els.tpl.content.cloneNode(true);
  const root = node.querySelector(".fund-card");

  root.querySelector(".fund-name").textContent = f.name || "Okänt namn";
  root.querySelector(".company").textContent = f.company || "—";
  root.querySelector(".isin").textContent = f.isin || "ISIN okänt";

  // SFDR badge
  const badge = root.querySelector(".sfdr-badge");
  if (f.sfdrArticle === 9 && f.sfdrConfidence === "confirmed") {
    badge.textContent = "Art. 9 ✓";
    badge.classList.add("confirmed");
  } else if (f.sfdrArticle === 9) {
    badge.textContent = "Art. 9 (kandidat)";
    badge.classList.add("candidate");
  } else if (f.sfdrArticle === 8) {
    badge.textContent = "Art. 8";
    badge.classList.add("candidate");
  } else {
    badge.textContent = "Status okänd";
    badge.classList.add("unknown");
  }

  // Returns
  setReturn(root.querySelector(".r5"), f.return5y, f.returnBasis);
  setReturn(root.querySelector(".r3"), f.return3y, f.returnBasis);
  setReturn(root.querySelector(".r1"), f.return1y, f.returnBasis);

  // Facts
  root.querySelector(".fee").textContent = f.fee != null ? `${f.fee.toFixed(2)} %` : "—";
  root.querySelector(".risk").textContent = f.risk != null ? `${f.risk} / 7` : "—";
  root.querySelector(".ftype").textContent = f.type || "—";

  // Reasons
  root.querySelector(".why-green span").textContent = f.darkGreenReason || "—";
  root.querySelector(".why-ethical span").textContent = f.ethicalReason || "—";

  // Action links
  const linksEl = root.querySelector(".links");
  if (f.links?.swedbank) {
    linksEl.appendChild(actionLink(f.links.swedbank, "Hos Swedbank", true));
  }
  if (f.links?.company) {
    linksEl.appendChild(actionLink(f.links.company, "Fondbolaget"));
  }
  if (f.links?.kid) {
    linksEl.appendChild(actionLink(f.links.kid, "Faktablad (KID)"));
  }

  // Sources
  const sourcesEl = root.querySelector(".sources");
  if (f.sources && Object.keys(f.sources).length) {
    for (const [key, url] of Object.entries(f.sources)) {
      if (!url) continue;
      const a = document.createElement("a");
      a.className = "source-chip";
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.title = url;
      const label = SOURCE_LABELS[key] || key;
      a.innerHTML = `<span class="key">${label}:</span>källa`;
      sourcesEl.appendChild(a);
    }
  } else {
    const span = document.createElement("span");
    span.className = "source-chip";
    span.textContent = "Inga källor angivna";
    sourcesEl.appendChild(span);
  }

  // Mini-projektlista — vilka projekt/mottagare den här fonden finansierar
  const miniWrap = root.querySelector(".mini-projects");
  renderMiniProjects(miniWrap, f);

  // Fetched date + notes
  root.querySelector(".fetched-at").textContent = f.fetchedAt || "okänt";
  if (f.notes) {
    const wrap = root.querySelector(".notes-wrap");
    wrap.hidden = false;
    wrap.querySelector(".notes").textContent = f.notes;
  }

  return node;
}

function renderMiniProjects(wrap, fund) {
  if (!wrap) return;
  if (!Array.isArray(state.projects) || !state.projects.length) {
    wrap.hidden = true;
    return;
  }
  const matches = state.projects
    .filter((p) => Array.isArray(p.funds) && p.funds.includes(fund.name))
    .sort((a, b) =>
      (a.organization || "").localeCompare(b.organization || "", "sv")
    );

  if (!matches.length) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;

  const MAX = 3;
  const visible = matches.slice(0, MAX);
  const overflow = matches.length - visible.length;

  const list = wrap.querySelector(".mini-projects-list");
  list.innerHTML = "";
  for (const p of visible) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "mini-project-link";
    a.href = `#project-${p.id}`;
    a.dataset.projectJump = p.id;
    a.title = p.organization || "";
    const org = document.createElement("span");
    org.className = "mp-org";
    org.textContent = p.organization || "—";
    a.appendChild(org);
    if (p.country || p.category) {
      const sub = document.createElement("span");
      sub.className = "mp-sub";
      sub.textContent = [p.country, p.category].filter(Boolean).join(" · ");
      a.appendChild(sub);
    }
    li.appendChild(a);
    list.appendChild(li);
  }

  const more = wrap.querySelector(".mini-projects-more");
  if (overflow > 0) {
    more.hidden = false;
    more.textContent = `+${overflow} till — visa hela tabellen ↓`;
    more.dataset.projectJump = "__all__";
    more.href = "#section-projects";
  } else {
    more.hidden = true;
    more.removeAttribute("data-project-jump");
  }
}

// Delegerad klickhanterare för mini-list-länkarna och "+N till"-länken.
// Vi tar över default-hash-navigeringen för att kunna lägga till offset
// och pulserande highlight-animation.
function bindProjectJumpHandler() {
  document.addEventListener("click", (ev) => {
    const link = ev.target.closest("[data-project-jump]");
    if (!link) return;
    const id = link.dataset.projectJump;
    if (!id) return;
    ev.preventDefault();
    if (id === "__all__") {
      jumpToTable();
    } else {
      jumpToProjectRow(id);
    }
  });
}

function jumpToTable() {
  const sec = document.getElementById("section-projects");
  if (!sec) return;
  const y = sec.getBoundingClientRect().top + window.pageYOffset - 80;
  window.scrollTo({ top: y, behavior: "smooth" });
}

function jumpToProjectRow(projectId) {
  const row = document.getElementById(`project-${projectId}`);
  if (!row) {
    jumpToTable();
    return;
  }
  // Räkna offset själva istället för scrollIntoView, så att eventuell sticky
  // header inte täcker raden och vi kan välja en behaglig lufthöjd.
  const rect = row.getBoundingClientRect();
  const targetY =
    rect.top + window.pageYOffset - Math.max(80, window.innerHeight / 3);
  window.scrollTo({ top: targetY, behavior: "smooth" });

  // Pulserande highlight: ta bort ev. tidigare klass och lägg på nytt så
  // att animationen restartar om man klickar på samma rad igen.
  row.classList.remove("row-highlight");
  // Force reflow för att restarta CSS-animationen.
  // eslint-disable-next-line no-unused-expressions
  row.offsetWidth;
  row.classList.add("row-highlight");
  // Rensa klassen när animationen är klar (~2 s).
  window.setTimeout(() => {
    row.classList.remove("row-highlight");
  }, 2200);
}

function setReturn(el, val, basis) {
  if (val == null) {
    el.textContent = "—";
    el.classList.add("na");
    return;
  }
  const sign = val > 0 ? "+" : "";
  el.textContent = `${sign}${val.toFixed(1)} %`;
  el.classList.add(val >= 0 ? "pos" : "neg");
  if (basis) {
    el.title = basis === "annualized" ? "Årlig snittavkastning" : "Total avkastning";
  }
}

function actionLink(url, label, primary = false) {
  const a = document.createElement("a");
  a.className = "action-link" + (primary ? " primary" : "");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = label;
  return a;
}

function updateMeta() {
  const total = state.funds.length;
  const shown = state.filtered.length;
  els.metaCount.textContent =
    shown === total ? `${total} fonder` : `${shown} av ${total} fonder`;

  if (state.meta?.lastUpdated) {
    els.metaUpdated.textContent = `Datakälla: data/funds.json · senast ${state.meta.lastUpdated}`;
  }
}

function setFooterDate() {
  const d = state.meta?.lastUpdated || new Date().toISOString().slice(0, 10);
  document.getElementById("footer-date").textContent = d;
}

function showLoadError(err) {
  document.querySelector("main").innerHTML = `
    <div style="padding:30px;border:1px solid #5a4416;background:#3a2d11;border-radius:10px;color:#e8d8a8">
      <strong>Kunde inte ladda fonddata.</strong>
      <p>Tekniskt fel: ${escapeHtml(String(err?.message || err))}</p>
      <p>Verifiera att <code>data/funds.json</code> finns och är giltig JSON. Vid lokal körning, starta en enkel http-server i projektroten.</p>
    </div>`;
}

// ---- Projekt-tabell: "Vad fonderna finansierar" ----

function renderProjects() {
  const tbody = document.querySelector("#projects-table tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  if (!state.projects.length) {
    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td colspan="7" class="empty-row">Inga projekt registrerade ännu.</td>';
    tbody.appendChild(tr);
    return;
  }

  // Sortera: humanfonds-donationer sist (dom har minst kvantitativ data),
  // i övrigt tyngst vikt först.
  const sorted = state.projects.slice().sort((a, b) => {
    const aDon = a.track === "Humanfond-donation" ? 1 : 0;
    const bDon = b.track === "Humanfond-donation" ? 1 : 0;
    if (aDon !== bDon) return aDon - bDon;
    const aw = topWeight(a);
    const bw = topWeight(b);
    return bw - aw;
  });

  for (const p of sorted) {
    tbody.appendChild(renderProjectRow(p));
  }
}

function topWeight(p) {
  if (!Array.isArray(p.weight) || !p.weight.length) return 0;
  return Math.max(...p.weight.map((w) => w.percent || 0));
}

function renderProjectRow(p) {
  const tr = document.createElement("tr");
  if (p.id) tr.id = `project-${p.id}`;

  // Organisation
  const tdOrg = document.createElement("td");
  tdOrg.className = "p-org";
  const orgStrong = document.createElement("strong");
  orgStrong.textContent = p.organization || "—";
  tdOrg.appendChild(orgStrong);
  if (p.country || p.category) {
    const sub = document.createElement("div");
    sub.className = "p-sub";
    sub.textContent = [p.country, p.category].filter(Boolean).join(" · ");
    tdOrg.appendChild(sub);
  }
  tr.appendChild(tdOrg);

  // Vad pengarna går till
  const tdDesc = document.createElement("td");
  tdDesc.className = "p-desc";
  tdDesc.textContent = p.description || "—";
  tr.appendChild(tdDesc);

  // Belopp / vikt
  const tdAmt = document.createElement("td");
  tdAmt.className = "p-amount num";
  tdAmt.innerHTML = formatAmount(p);
  tr.appendChild(tdAmt);

  // Datum
  const tdDate = document.createElement("td");
  tdDate.className = "p-date num";
  tdDate.textContent = p.date || "okänt";
  tr.appendChild(tdDate);

  // Fond
  const tdFunds = document.createElement("td");
  tdFunds.className = "p-funds";
  if (Array.isArray(p.funds) && p.funds.length) {
    tdFunds.innerHTML = p.funds.map((f) => `<div>${escapeHtml(f)}</div>`).join("");
  } else {
    tdFunds.textContent = "—";
  }
  tr.appendChild(tdFunds);

  // Spår
  const tdTrack = document.createElement("td");
  tdTrack.className = "p-track";
  const trackInfo = TRACK_LABELS[p.track] || { label: p.track || "—", className: "" };
  const badge = document.createElement("span");
  badge.className = "track-badge " + trackInfo.className;
  badge.textContent = trackInfo.label;
  tdTrack.appendChild(badge);
  tr.appendChild(tdTrack);

  // Länkar
  const tdLinks = document.createElement("td");
  tdLinks.className = "p-links";
  if (p.orgLink) {
    const a = document.createElement("a");
    a.href = p.orgLink;
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "action-link primary";
    // Om orgLinkLabel finns → visa det som synligt label, annars fallback "Hemsida ↗"
    a.textContent = p.orgLinkLabel ? `${p.orgLinkLabel} ↗` : "Hemsida ↗";
    a.title = p.orgLink;
    tdLinks.appendChild(a);
  }
  if (p.projectPeriod) {
    const period = document.createElement("div");
    period.className = "p-period";
    period.textContent = `Period: ${p.projectPeriod}`;
    tdLinks.appendChild(period);
  }
  if (p.sourceUrl) {
    const a = document.createElement("a");
    a.href = p.sourceUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "source-chip";
    a.title = p.sourceLabel || p.sourceUrl;
    a.innerHTML = `<span class="key">Källa:</span>${escapeHtml(shortHost(p.sourceUrl))}`;
    tdLinks.appendChild(a);
  }
  if (p.notes) {
    const note = document.createElement("div");
    note.className = "p-note";
    note.textContent = p.notes;
    tdLinks.appendChild(note);
  }
  tr.appendChild(tdLinks);

  return tr;
}

function formatAmount(p) {
  if (p.amount != null) {
    const unit = p.amountUnit || "";
    return `<strong>${escapeHtml(String(p.amount))} ${escapeHtml(unit)}</strong>`;
  }
  if (Array.isArray(p.weight) && p.weight.length) {
    return p.weight
      .map(
        (w) =>
          `<div><strong>${(w.percent ?? 0).toFixed(2)} %</strong> <span class="dim">${escapeHtml(shortFundName(w.fund))}</span></div>`
      )
      .join("");
  }
  return '<span class="dim">okänt</span>';
}

function shortFundName(name) {
  if (!name) return "";
  return name.replace(/^Swedbank Robur /, "").replace(/^Swedbank /, "");
}

function shortHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "länk";
  }
}

// Utilities
function unique(arr) { return Array.from(new Set(arr)); }
function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
