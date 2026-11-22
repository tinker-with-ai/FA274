// Fairy's Organic storefront: catalogue, cart, checkout and the WhatsApp order text.
// Products and the WhatsApp number live in products.js.

const CART_KEY = "fairys-organic-cart";

const money = (n) => "₹" + n.toLocaleString("en-IN");
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = (s) => String(s).replace(/\r\n?/g, "\n").trim();

// cart = { productId: { qty, note } }; kept in localStorage so a refresh does not lose it.
let cart = (() => {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch { return {}; }
})();
const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* private mode: cart just won't persist */ } };

const cartLines = () =>
  Object.entries(cart)
    .map(([id, c]) => ({ p: byId(id), qty: c.qty, note: c.note || "" }))
    .filter((l) => l.p && l.qty > 0);
const cartTotal = (lines) => lines.reduce((sum, l) => sum + l.p.price * l.qty, 0);

function orderId(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `FO${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

// The WhatsApp / .txt message. Compact on purpose: one line per product (rate x quantity = amount),
// one line for the total, no blank lines inside a section. Asterisks make bold in WhatsApp.
const RULE = "━━━━━━━━━━━━━━";
function buildOrderText(lines, customer, id, when) {
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const items = lines.map((l, i) =>
    `${i + 1}. ${l.p.name} — ${money(l.p.price)} × ${l.qty} = *${money(l.p.price * l.qty)}*` + (l.note ? ` (Choice: ${clean(l.note)})` : ""));
  return [
    "🌿 *FAIRY'S ORGANIC* · New Order",
    `Order ID: ${id} · ${when}`,
    RULE,
    "🛍️ *PRODUCTS ORDERED*",
    ...items,
    RULE,
    `💰 *TOTAL:* ${count} ${count === 1 ? "item" : "items"} = *${money(cartTotal(lines))}*`,
    RULE,
    "📍 *DELIVERING ADDRESS*",
    `*Name:* ${clean(customer.name)}`,
    `*Mobile:* ${clean(customer.phone)}`,
    `*Address:* ${clean(customer.address)}`,
    `*Pincode:* ${clean(customer.pincode)}`,
    RULE,
    "📝 *SPECIAL NOTES*",
    clean(customer.notes || "") || "None",
    RULE,
    "Please confirm my order and share the payment details. 🙏",
  ].join("\n");
}

/* ---------- Rendering (browser only) ---------- */

let activeCat = "all";
let revealer;
const $ = (id) => document.getElementById(id);
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

const mediaHTML = (p) => p.image
  ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" width="800" height="800" loading="lazy">`
  : `<svg viewBox="0 0 24 24" aria-hidden="true">${CATEGORY_ICONS[p.category] || CATEGORY_ICONS.other}</svg>`;

function actionsHTML(id) {
  const p = byId(id);
  const c = cart[id];
  const control = c
    ? `<div class="stepper" role="group" aria-label="Quantity of ${esc(p.name)}">
         <button type="button" data-step="-1" data-id="${id}" aria-label="Remove one">−</button>
         <span>${c.qty}</span>
         <button type="button" data-step="1" data-id="${id}" aria-label="Add one">+</button>
       </div>`
    : `<button type="button" class="btn-add" data-add="${id}" aria-label="Add ${esc(p.name)} to cart">${PLUS}</button>`;
  return `<span class="price">${money(p.price)}</span>${control}`;
}

function tileHTML(p, i) {
  return `<article class="tile reveal" style="--accent:${p.accent};--i:${i % 6}">
    <div class="tile-media">
      <button type="button" class="tile-open" data-open="${p.id}" aria-label="View details of ${esc(p.name)}">${mediaHTML(p)}</button>
      ${p.badge ? `<span class="tile-badge">${esc(p.badge)}</span>` : ""}
      <div class="tile-benefits" aria-hidden="true">
        <h4>Benefits</h4>
        <ul>${p.benefits.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="tile-text">
      <h3 class="tile-name">${esc(p.name)}</h3>
      <p class="tile-blurb">${esc(p.blurb)}</p>
    </div>
    <div class="tile-foot" data-act="${p.id}">${actionsHTML(p.id)}</div>
  </article>`;
}

function comboHTML(p) {
  return `<li class="combo">
    <div class="combo-info">
      <button type="button" class="combo-name" data-open="${p.id}">${esc(p.name)}</button>
      <p class="combo-includes">${esc(p.includes ? "Includes: " + p.includes : p.blurb)}</p>
      ${p.save ? `<span class="save">Save up to ₹${p.save}</span>` : ""}
    </div>
    <div class="combo-foot" data-act="${p.id}">${actionsHTML(p.id)}</div>
  </li>`;
}

const singles = () => PRODUCTS.filter((p) => p.category !== "combo");

const countIn = (id) => (id === "all" ? singles().length : PRODUCTS.filter((p) => p.category === id).length);
const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

// Round category pictures: tap one to filter the shop; the last one jumps to the combos.
function renderCats() {
  const circle = (c) => `<span class="cat-ring"><img src="${esc(c.img)}" alt="" width="200" height="200" loading="lazy"></span><span class="cat-label">${c.label}</span>`;
  $("cats").innerHTML = CATEGORIES.map((c) =>
    `<button type="button" class="cat" data-cat="${c.id}" aria-pressed="${c.id === activeCat}">${circle(c)}</button>`).join("")
    + `<a class="cat" href="#combos">${circle(COMBO_CATEGORY)}</a>`;
}

// Slide-in menu: same categories as rows, with a small round photo and a count.
function renderMenu() {
  $("menu-list").innerHTML = CATEGORIES.map((c, i) =>
    `<li><button type="button" class="menu-row" data-cat="${c.id}" style="--i:${i}">
       <span class="menu-thumb"><img src="${esc(c.img)}" alt="" width="96" height="96" loading="lazy"></span>
       <span class="menu-label">${c.id === "all" ? "All products" : c.label}</span>
       <small class="count">${countIn(c.id)}</small>${CHEV}</button></li>`).join("");
  $("menu-save").textContent = "Save up to ₹" + Math.max(...PRODUCTS.map((p) => p.save || 0));
}

// Pick a category, redraw the shop and bring the round pictures to the top of the screen.
function chooseCategory(id) {
  activeCat = id;
  renderCats();
  renderGrid();
  $("cats").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderGrid() {
  $("grid").innerHTML = singles().filter((p) => activeCat === "all" || p.category === activeCat).map(tileHTML).join("");
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => (revealer ? revealer.observe(el) : el.classList.add("in")));
}

const renderCombos = () => { $("combo-list").innerHTML = PRODUCTS.filter((p) => p.category === "combo").map(comboHTML).join(""); };

// Update only the add/stepper controls so keyboard focus is not lost on re-render.
function renderActions(id) {
  document.querySelectorAll(`[data-act="${id}"]`).forEach((el) => { el.innerHTML = actionsHTML(id); });
}

function lineHTML({ p, qty, note }) {
  return `<li class="line">
    <div class="line-thumb">${mediaHTML(p)}</div>
    <div>
      <p class="line-name">${esc(p.name)}</p>
      <p class="line-unit">${money(p.price)} each</p>
    </div>
    <div class="line-side">
      <p class="line-total">${money(p.price * qty)}</p>
      <div class="stepper">
        <button type="button" data-step="-1" data-id="${p.id}" aria-label="Remove one ${esc(p.name)}">−</button>
        <span>${qty}</span>
        <button type="button" data-step="1" data-id="${p.id}" aria-label="Add one ${esc(p.name)}">+</button>
      </div>
      <button type="button" class="link" data-remove="${p.id}">Remove</button>
    </div>
    ${p.needNote ? `<label class="line-note">${esc(p.needNote)}<input type="text" maxlength="120" data-note="${p.id}" value="${esc(note)}"></label>` : ""}
  </li>`;
}

function renderCart() {
  const lines = cartLines();
  const count = lines.reduce((s, l) => s + l.qty, 0);
  $("badge").textContent = count;
  $("badge").hidden = count === 0;
  $("cart-empty").hidden = lines.length > 0;
  $("checkout").hidden = lines.length === 0;
  $("lines").innerHTML = lines.map(lineHTML).join("");
  $("total").textContent = money(cartTotal(lines));
}

function setQty(id, qty) {
  if (qty <= 0) delete cart[id];
  else cart[id] = { qty: Math.min(qty, 99), note: cart[id]?.note || "" };
  saveCart();
  renderActions(id);
  renderCart();
}

// A dot in the product's colour flies from the add button to the cart button.
function flyToCart(from, color) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector("dialog[open]")) return;
  const to = $("cart-btn").getBoundingClientRect();
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const dot = document.createElement("span");
  dot.className = "fly";
  dot.style.cssText = `left:${from.left + from.width / 2 - 9}px;top:${from.top + from.height / 2 - 9}px;background:${color}`;
  document.body.append(dot);
  dot.animate(
    [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 60}px) scale(1.2)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: .5 }],
    { duration: 750, easing: "cubic-bezier(.4,0,.2,1)" },
  ).onfinish = () => {
    dot.remove();
    $("badge").animate([{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" });
  };
}

function openDetail(id) {
  const p = byId(id);
  $("detail-media").className = "detail-media" + (p.category === "combo" ? " combo" : "");
  $("detail-media").innerHTML = mediaHTML(p);
  $("detail-name").textContent = p.name;
  $("detail-price").textContent = money(p.price);
  $("detail-details").textContent = p.details || p.blurb;
  $("detail-benefits").innerHTML = (p.benefits || []).map((b) => `<li>${esc(b)}</li>`).join("");
  $("detail-includes").textContent = p.includes ? "Includes: " + p.includes : "";
  const tag = p.badge || (p.save ? `Save up to ₹${p.save}` : "");
  $("detail-badge").textContent = tag;
  $("detail-badge").hidden = !tag;
  $("detail-actions").dataset.act = id;
  $("detail-actions").innerHTML = actionsHTML(id);
  $("detail").showModal();
}

/* ---------- Checkout actions ---------- */

const setStatus = (msg) => { $("status").textContent = msg; };

// Validates the form and builds the order text; returns null if anything is missing.
function readyOrder() {
  const form = $("checkout");
  const lines = cartLines();
  if (!lines.length || !form.reportValidity()) return null;
  const customer = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)]));
  const now = new Date();
  const id = orderId(now);
  const when = now.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  return { id, text: buildOrderText(lines, customer, id, when) };
}

function sendWhatsApp(e) {
  e.preventDefault();
  const order = readyOrder();
  if (!order) return;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(order.text)}`, "_blank", "noopener");
  setStatus("Opening WhatsApp. Tap Send in the chat to place your order.");
}

function downloadOrder() {
  const order = readyOrder();
  if (!order) return;
  // BOM so Windows Notepad shows the rupee sign correctly; CRLF so Notepad shows line breaks.
  const url = URL.createObjectURL(new Blob(["﻿" + order.text.replace(/\n/g, "\r\n")], { type: "text/plain;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `FairysOrganic-${order.id}.txt` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setStatus("Saved. Open the file, copy it and paste it into our WhatsApp chat.");
}

async function copyOrder() {
  const order = readyOrder();
  if (!order) return;
  try {
    await navigator.clipboard.writeText(order.text);
    setStatus("Copied. Paste it into our WhatsApp chat.");
  } catch {
    setStatus("Could not copy automatically. Please use Save order as .txt instead.");
  }
}

function init() {
  if ("IntersectionObserver" in window) {
    revealer = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
  }
  renderCats();
  renderMenu();
  renderGrid();
  renderCombos();
  renderCart();

  // Soft ripple under the finger or cursor on buttons.
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn, .btn-add, .cart-btn, .cat, .menu-row, .menu-btn, .stepper button");
    if (!b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = b.classList.contains("cat") ? b.querySelector(".cat-ring") : b;
    const r = host.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    host.append(dot);
    setTimeout(() => dot.remove(), 700);
  });

  document.addEventListener("click", (e) => {
    const hit = (sel) => e.target.closest(sel);
    if (hit("[data-add]")) {
      const btn = hit("[data-add]");
      const from = btn.getBoundingClientRect();
      setQty(btn.dataset.add, 1);
      flyToCart(from, byId(btn.dataset.add).accent || "#5f9b3d");
    } else if (hit("[data-step]")) {
      const { id, step } = hit("[data-step]").dataset;
      setQty(id, (cart[id]?.qty || 0) + Number(step));
    } else if (hit("[data-remove]")) setQty(hit("[data-remove]").dataset.remove, 0);
    else if (hit("[data-open]")) openDetail(hit("[data-open]").dataset.open);
    else if (hit("[data-cat]")) {
      if (hit("#menu")) $("menu").close();
      chooseCategory(hit("[data-cat]").dataset.cat);
    } else if (hit("[data-goto]")) { activeCat = hit("[data-goto]").dataset.goto; renderCats(); renderGrid(); } // the link still scrolls to #shop
    else if (hit("[data-menu-link]")) {
      e.preventDefault();
      $("menu").close();
      document.querySelector(hit("[data-menu-link]").getAttribute("href")).scrollIntoView({ behavior: "smooth" });
    } else if (hit("[data-open-menu]")) $("menu").showModal();
    else if (hit("[data-open-cart]")) { setStatus(""); $("cart").showModal(); }
    else if (hit("[data-close]")) hit("dialog").close();
  });

  document.addEventListener("input", (e) => {
    const id = e.target.dataset?.note;
    if (id && cart[id]) { cart[id].note = e.target.value; saveCart(); }
  });

  // Click on the dimmed backdrop closes a dialog.
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

  $("checkout").addEventListener("submit", sendWhatsApp);
  $("download").addEventListener("click", downloadOrder);
  $("copy").addEventListener("click", copyOrder);
}

if (typeof document !== "undefined") init();
