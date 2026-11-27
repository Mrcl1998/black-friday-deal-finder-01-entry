// Views: the deal board and the deal detail page. Hash routing, no network:
// every deal, price and verdict comes from data.js in this folder.

import { deals, CHECKED_LABEL } from "./data.js";
import { pctOff, saved, money, verdict, verdictWhy } from "./main.js";

const app = document.getElementById("app");

const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();

let state = { q: "", category: "All", store: "All", minOff: 0, sort: "pct" };

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function card(d) {
  const v = verdict(d);
  const per = d.monthly ? "/mo" : "";
  return `<a class="card" href="#/deal/${d.id}">
    <div class="meta"><span>${esc(d.store)}</span><span>${esc(d.category)}</span></div>
    <h2>${esc(d.title)}</h2>
    <div class="price"><span class="now">${money(d.price)}${per}</span><span class="was">${money(d.was)}${per}</span><span class="off">−${pctOff(d)}%</span></div>
    <span class="verdict ${v.key}">${esc(v.label)}</span>
    <p class="save">You save ${money(saved(d))}${d.monthly ? " a month" : ""} · checked ${esc(CHECKED_LABEL)}</p>
    <p class="evidence">${esc(d.evidence)}</p>
    <span class="cta">See the deal at ${esc(d.store)} →</span>
  </a>`;
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (pctOff(d) < state.minOff) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    pct: (a, b) => pctOff(b) - pctOff(a),
    save: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
  }[state.sort];
  return list.sort(by);
}

function renderList() {
  const list = filtered();
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const avgPct = Math.round(deals.reduce((s, d) => s + pctOff(d), 0) / deals.length);
  const steals = deals.filter((d) => pctOff(d) >= 50).length;
  app.innerHTML = `
    <h1>34 real Black Friday deals, checked today</h1>
    <p class="lede">Every price below was read at the named store on 27 Nov 2026 — sale price, usual price and check time included. The verdict on each deal is computed from the discount, so a 9% cut is labelled a modest cut, not a bargain.</p>
    <div class="stats">
      <div class="stat"><b>${deals.length}</b><span>verified deals</span></div>
      <div class="stat"><b>${avgPct}%</b><span>average discount</span></div>
      <div class="stat"><b>${money(totalSaved)}</b><span>total savings if you bought them all</span></div>
      <div class="stat"><b>${steals}</b><span>deals at 50% off or more</span></div>
    </div>
    <div class="controls">
      <input type="search" id="q" placeholder="Search deals — try “airpods”, “dyson”, “lego”…" value="${esc(state.q)}" aria-label="Search deals">
      <div class="chips" role="group" aria-label="Category">
        ${["All", ...CATEGORIES].map((c) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${state.category === c}">${esc(c)}</button>`).join("")}
      </div>
      <div class="row">
        <label>Store
          <select id="store">${["All", ...STORES].map((s) => `<option ${state.store === s ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
        </label>
        <label>At least
          <select id="minoff">
            <option value="0" ${state.minOff === 0 ? "selected" : ""}>any discount</option>
            <option value="20" ${state.minOff === 20 ? "selected" : ""}>20% off</option>
            <option value="30" ${state.minOff === 30 ? "selected" : ""}>30% off</option>
            <option value="50" ${state.minOff === 50 ? "selected" : ""}>50% off</option>
          </select>
        </label>
        <label>Sort by
          <select id="sort">
            <option value="pct" ${state.sort === "pct" ? "selected" : ""}>biggest % off</option>
            <option value="save" ${state.sort === "save" ? "selected" : ""}>biggest $ saving</option>
            <option value="price" ${state.sort === "price" ? "selected" : ""}>lowest price</option>
          </select>
        </label>
      </div>
    </div>
    <p class="count">Showing <b>${list.length}</b> of ${deals.length} deals · prices checked ${esc(CHECKED_LABEL)}</p>
    ${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty"><p>No deals match those filters. Try clearing the search or lowering the discount.</p></div>`}
    <section class="guide">
      <h2>Is this really a deal? How to read the verdicts</h2>
      <ul>
        <li><strong>Genuine steal (50%+ off):</strong> half price or better against the usual price. The safest buys on this board.</li>
        <li><strong>Strong deal (30–49% off):</strong> a real cut, worth buying if the item is on your list.</li>
        <li><strong>Good deal (20–29% off):</strong> decent, but only if you already wanted it.</li>
        <li><strong>Modest cut (under 20% off):</strong> a small saving — for example the Switch 2 bundle at 9% off. Do not let the red sticker do the deciding.</li>
      </ul>
      <p>Watch out for inflated "was" prices: some stores raise a price before a sale so the discount looks bigger. Every "was" price here is the store's usual price as the roundup or store showed it, and each deal names where it was read so you can check it yourself.</p>
    </section>`;

  document.getElementById("q").addEventListener("input", (e) => { state.q = e.target.value; renderList(); keepFocus(); });
  document.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => { state.category = b.dataset.cat; renderList(); }));
  document.getElementById("store").addEventListener("change", (e) => { state.store = e.target.value; renderList(); });
  document.getElementById("minoff").addEventListener("change", (e) => { state.minOff = Number(e.target.value); renderList(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; renderList(); });
}

function keepFocus() {
  const q = document.getElementById("q");
  if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}

function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) { renderList(); return; }
  const v = verdict(d);
  const per = d.monthly ? " per month" : "";
  app.innerHTML = `
    <article class="detail">
      <a class="back" href="#/">← All deals</a>
      <h1>${esc(d.title)}</h1>
      <p class="meta">${esc(d.store)} · ${esc(d.category)} · checked ${esc(CHECKED_LABEL)}</p>
      <div class="price"><span class="now">${money(d.price)}${per}</span><span class="was">${money(d.was)}${per}</span><span class="off">−${pctOff(d)}%</span></div>
      <p><span class="verdict ${v.key}">${esc(v.label)}</span></p>
      <table class="facts">
        <tr><th>Sale price</th><td>${money(d.price)}${per}</td></tr>
        <tr><th>Usual price</th><td>${money(d.was)}${per}</td></tr>
        <tr><th>You save</th><td>${money(saved(d))}${d.monthly ? " every month" : ""} (${pctOff(d)}% off)</td></tr>
        <tr><th>Store</th><td>${esc(d.store)}</td></tr>
        <tr><th>Checked</th><td>${esc(CHECKED_LABEL)}</td></tr>
        <tr><th>Where read</th><td>${esc(d.source)}</td></tr>
      </table>
      <a class="shop" href="${esc(d.url)}" target="_blank" rel="noopener">Check the price at ${esc(d.store)} ↗</a>
      <p class="note"><b>Is this really a deal?</b> ${esc(verdictWhy(d))} ${esc(d.evidence)}</p>
    </article>`;
}

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) renderDetail(m[1]);
  else renderList();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
