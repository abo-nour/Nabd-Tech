/**
 * =========================================================================
 * نبض تك — منطق المتجر، السلة، الطلب عبر واتساب، قسم التطبيقات، وإدارة المالك
 * =========================================================================
 */
(function () {
  "use strict";

  const STORAGE_DATA_KEY = "nabd_tech_site_data_v1";
  const STORAGE_CART_KEY = "nabd_tech_cart_v1";

  // Clone helper
  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  // Load site data (localStorage override -> default js/data.js)
  function loadSiteData() {
    try {
      const saved = localStorage.getItem(STORAGE_DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.settings && Array.isArray(parsed.products)) {
          return parsed;
        }
      }
    } catch (_) {
      // ignore corrupted storage
    }
    return clone(window.SITE_DATA);
  }

  function loadCart() {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  let siteData = loadSiteData();
  let cart = loadCart();

  let state = {
    productCategory: "all",
    productSearch: "",
    productSort: "featured",
    appCategory: "all",
    selectedZoneId: siteData.deliveryZones[0]?.id || "beirut",
    selectedPaymentMethod: (siteData.paymentMethods && siteData.paymentMethods[0]?.id) || "cod",
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    customerNotes: "",
    ownerTab: "settings"
  };

  // DOM Elements
  const $ = (sel) => document.querySelector(sel);
  const backdrop = $("#backdrop");
  const cartDrawer = $("#cartDrawer");
  const productModal = $("#productModal");
  const appModal = $("#appModal");
  const ownerModal = $("#ownerModal");
  const toastEl = $("#toast");

  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(amount) {
    const num = Number(amount) || 0;
    const formatted = Number.isInteger(num) ? String(num) : num.toFixed(2);
    return `${siteData.settings.currencySymbol}${formatted}`;
  }

  function cleanWaNumber(num) {
    return String(num || "").replace(/[^\d]/g, "");
  }

  function hasWhatsapp() {
    return cleanWaNumber(siteData.settings.whatsappNumber).length >= 7;
  }

  function buildWaUrl(text) {
    const phone = cleanWaNumber(siteData.settings.whatsappNumber);
    const encoded = encodeURIComponent(text);
    return phone ? `https://wa.me/${phone}?text=${encoded}` : "";
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch (_) {}
  }

  function saveSiteData() {
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(siteData));
    } catch (_) {}
  }

  // Sync branding & settings into static DOM
  function renderBranding() {
    const s = siteData.settings;
    const waActive = hasWhatsapp();
    document.title = `${s.brandName} | متجر التقنية والأدوات الذكية وتطبيقات مفيدة`;
    $("#headerBrandName").textContent = s.brandName;
    $("#headerBrandTag").textContent = s.tagline;
    $("#footerBrandName").textContent = s.brandName;
    $("#footerCopyName").textContent = s.brandName;

    const topStrip = $("#topStrip");
    if (waActive) {
      topStrip.innerHTML = `الدفع بالدولار ($): <strong>نقداً عند الاستلام · محفظة إيفو (Evo) · فيزا</strong> · توصيل مجاني فوق <strong id="stripFreeShip">${money(s.freeDeliveryThreshold)}</strong>`;
    } else {
      topStrip.innerHTML = `نسخة الإطلاق الأولي · تصفّح التطبيقات والأدوات — <strong>سيتم تفعيل الطلب المباشر عبر واتساب قريباً</strong>`;
    }

    $("#ratesFreeNote").textContent = `توصيل مجاني لأي طلبية بقيمة ${money(s.freeDeliveryThreshold)} أو أكثر!`;
    $("#currentYear").textContent = new Date().getFullYear();

    const directWaBtn = $("#directWaBtn");
    const floatWaBtn = $("#floatWaBtn");
    const footerWaLink = $("#footerWaLink");

    if (waActive) {
      const askUrl = buildWaUrl(`مرحباً ${s.brandName}، عندي استفسار عن المنتجات والتوصيل.`);
      directWaBtn.href = askUrl;
      directWaBtn.style.opacity = "";
      directWaBtn.setAttribute("target", "_blank");
      directWaBtn.innerHTML = `
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
        اسألنا على واتساب قبل الطلب
      `;
      floatWaBtn.href = askUrl;
      floatWaBtn.style.display = "grid";
      footerWaLink.href = askUrl;
      footerWaLink.setAttribute("dir", "ltr");
      footerWaLink.textContent = s.whatsappDisplay || `+${cleanWaNumber(s.whatsappNumber)}`;
    } else {
      directWaBtn.removeAttribute("href");
      directWaBtn.removeAttribute("target");
      directWaBtn.style.opacity = "0.78";
      directWaBtn.innerHTML = `خدمة الطلب عبر واتساب — قيد التفعيل قريباً`;
      floatWaBtn.style.display = "none";
      footerWaLink.removeAttribute("href");
      footerWaLink.removeAttribute("target");
      footerWaLink.removeAttribute("dir");
      footerWaLink.textContent = "قريباً (قيد التجهيز)";
    }
  }

  // Delivery Rates Table
  function renderDeliveryRates() {
    const tbody = $("#deliveryRatesBody");
    tbody.innerHTML = siteData.deliveryZones
      .map(
        (z) => `
        <tr>
          <td>${escapeHtml(z.label)}</td>
          <td style="color: var(--ink-muted); font-size: 0.85rem;">${escapeHtml(z.eta)}</td>
          <td class="rate-price">${money(z.fee)}</td>
        </tr>
      `
      )
      .join("");
  }

  // Product Categories
  function renderProductCategories() {
    const wrap = $("#productCategories");
    wrap.innerHTML = siteData.productCategories
      .map(
        (c) => `
        <button
          type="button"
          class="tab-btn ${state.productCategory === c.id ? "active" : ""}"
          data-cat="${escapeHtml(c.id)}"
          role="tab"
          aria-selected="${state.productCategory === c.id}"
        >
          ${escapeHtml(c.label)}
        </button>
      `
      )
      .join("");
  }

  // Filtered & Sorted Products
  function getFilteredProducts() {
    const q = state.productSearch.trim().toLowerCase();
    let list = siteData.products.filter((p) => {
      const catOk = state.productCategory === "all" || p.category === state.productCategory;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (state.productSort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (state.productSort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (state.productSort === "new") {
      list.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    } else {
      list.sort((a, b) => (b.popularScore || 0) - (a.popularScore || 0));
    }

    return list;
  }

  function formatProductCount(n) {
    if (n === 0) return "لا توجد منتجات";
    if (n === 1) return "منتج واحد";
    if (n === 2) return "منتجان";
    if (n >= 3 && n <= 10) return `${n} منتجات`;
    return `${n} منتجاً`;
  }

  function renderProducts() {
    const grid = $("#productsGrid");
    const items = getFilteredProducts();
    $("#productsCountLabel").textContent = formatProductCount(items.length);

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <p style="margin: 0 0 10px; font-weight: 700; color: var(--ink);">ما لقينا منتج مطابق لبحثك</p>
          <button type="button" class="btn btn-outline btn-sm" id="clearFiltersBtn">عرض كل المنتجات</button>
        </div>
      `;
      const clearBtn = $("#clearFiltersBtn");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          state.productCategory = "all";
          state.productSearch = "";
          $("#productSearch").value = "";
          renderProductCategories();
          renderProducts();
        });
      }
      return;
    }

    grid.innerHTML = items
      .map(
        (p) => `
        <article class="product-card">
          <div class="product-thumb" data-open-product="${escapeHtml(p.id)}">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />
            ${
              p.badge
                ? `<span class="product-badge ${escapeHtml(p.badgeType || "")}">${escapeHtml(p.badge)}</span>`
                : ""
            }
          </div>
          <div class="product-body">
            <span class="product-cat">${escapeHtml(p.categoryLabel)}</span>
            <h3 class="product-title" data-open-product="${escapeHtml(p.id)}">${escapeHtml(p.title)}</h3>
            <p class="product-summary">${escapeHtml(p.summary)}</p>
            <div class="product-footer">
              <div class="price-block">
                <span class="price-current">${money(p.price)}</span>
                ${p.oldPrice ? `<span class="price-old">${money(p.oldPrice)}</span>` : ""}
              </div>
              <button type="button" class="add-btn" data-add-cart="${escapeHtml(p.id)}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                أضف للسلة
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  // Apps Section
  function renderAppCategories() {
    const wrap = $("#appCategories");
    wrap.innerHTML = siteData.appCategories
      .map(
        (c) => `
        <button
          type="button"
          class="tab-btn ${state.appCategory === c.id ? "active" : ""}"
          data-app-cat="${escapeHtml(c.id)}"
          role="tab"
          aria-selected="${state.appCategory === c.id}"
        >
          ${escapeHtml(c.label)}
        </button>
      `
      )
      .join("");
  }

  function renderApps() {
    const grid = $("#appsGrid");
    const items = siteData.apps.filter(
      (a) => state.appCategory === "all" || a.category === state.appCategory
    );

    grid.innerHTML = items
      .map(
        (a) => `
        <article class="app-card">
          <div class="app-head">
            <div class="app-icon" style="background: ${escapeHtml(a.color || "#0f766e")};" aria-hidden="true">
              ${escapeHtml(a.initials || "AP")}
            </div>
            <div class="app-meta">
              <span class="app-tag">${escapeHtml(a.categoryLabel)}</span>
              <h3 class="app-name">${escapeHtml(a.name)}</h3>
            </div>
          </div>
          <p class="app-desc">${escapeHtml(a.description)}</p>
          <div class="app-foot">
            <span>${escapeHtml(a.platform)}</span>
            <button type="button" class="btn btn-outline btn-sm" data-open-app="${escapeHtml(a.id)}">
              عرض الشرح والرابط
            </button>
          </div>
        </article>
      `
      )
      .join("");
  }

  // Cart Calculations & Rendering
  function getCartTotals() {
    const subtotal = cart.reduce((sum, item) => {
      const prod = siteData.products.find((p) => p.id === item.id);
      return prod ? sum + prod.price * item.qty : sum;
    }, 0);
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const zone =
      siteData.deliveryZones.find((z) => z.id === state.selectedZoneId) ||
      siteData.deliveryZones[0];
    const threshold = Number(siteData.settings.freeDeliveryThreshold) || 0;
    const isFree = subtotal > 0 && threshold > 0 && subtotal >= threshold;
    const deliveryFee = subtotal === 0 ? 0 : isFree ? 0 : zone.fee;
    const grandTotal = subtotal + deliveryFee;
    return { subtotal, totalCount, zone, isFree, deliveryFee, grandTotal, threshold };
  }

  function updateCartBadge() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    $("#cartCount").textContent = String(count);
  }

  function addToCart(productId, qty = 1) {
    const prod = siteData.products.find((p) => p.id === productId);
    if (!prod) return;
    const existing = cart.find((i) => i.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id: productId, qty });
    }
    saveCart();
    updateCartBadge();
    renderCartDrawer();
    showToast(`تمت إضافة "${prod.title}" إلى السلة`);
  }

  function updateCartQty(productId, delta) {
    const idx = cart.findIndex((i) => i.id === productId);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart();
    updateCartBadge();
    renderCartDrawer();
  }

  function getPaymentMethods() {
    if (Array.isArray(siteData.paymentMethods) && siteData.paymentMethods.length > 0) {
      return siteData.paymentMethods;
    }
    return [
      {
        id: "cod",
        label: "نقداً عند الاستلام ($)",
        shortLabel: "نقداً عند الاستلام",
        note: "بتدفع المبلغ نقداً بالدولار للمندوب بعد فحص الطلبية."
      },
      {
        id: "evo",
        label: "محفظة إيفو (Evo)",
        shortLabel: "محفظة إيفو",
        note: "عند تأكيد الطلب عبر واتساب منبعتلك تفاصيل التحويل عبر محفظة إيفو."
      },
      {
        id: "visa",
        label: "بطاقة فيزا (Visa)",
        shortLabel: "بطاقة فيزا",
        note: "لا نطلب بيانات بطاقتك هنا لحمايتك. مننسّق رابط دفع آمن أو ماكينة POS عند الاستلام حسب التوفر."
      }
    ];
  }

  function getSelectedPayment() {
    const methods = getPaymentMethods();
    return methods.find((m) => m.id === state.selectedPaymentMethod) || methods[0];
  }

  function buildOrderMessage() {
    const { subtotal, zone, isFree, deliveryFee, grandTotal } = getCartTotals();
    const payment = getSelectedPayment();
    const lines = [
      `مرحباً ${siteData.settings.brandName}، أود تأكيد الطلب التالي:`,
      "",
      "المنتجات:"
    ];

    cart.forEach((item) => {
      const prod = siteData.products.find((p) => p.id === item.id);
      if (prod) {
        lines.push(`• ${prod.title} × ${item.qty} = ${money(prod.price * item.qty)}`);
      }
    });

    lines.push("");
    lines.push(`المجموع الفرعي: ${money(subtotal)}`);
    lines.push(`منطقة التوصيل: ${zone.label}`);
    lines.push(`كلفة التوصيل: ${isFree ? "مجاني" : money(deliveryFee)}`);
    lines.push(`طريقة الدفع: ${payment.label}`);
    lines.push(`الإجمالي بالدولار: ${money(grandTotal)}`);
    lines.push("");
    lines.push(`الاسم: ${state.customerName || "—"}`);
    lines.push(`رقم الهاتف: ${state.customerPhone || "—"}`);
    lines.push(`العنوان بالتفصيل: ${state.customerAddress || "—"}`);
    if (state.customerNotes.trim()) {
      lines.push(`ملاحظات: ${state.customerNotes.trim()}`);
    }
    return lines.join("\n");
  }

  function renderCartDrawer() {
    const body = $("#cartBody");
    const foot = $("#cartFoot");

    // Clean orphaned items
    cart = cart.filter((i) => siteData.products.some((p) => p.id === i.id));
    updateCartBadge();

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="cart-empty">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" style="margin: 0 auto 12px; opacity: 0.45;">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p style="margin: 0 0 6px; font-weight: 700; color: var(--ink);">سلتك فاضية حالياً</p>
          <p style="margin: 0 0 16px; font-size: 0.88rem;">أضف المنتجات اللي بدك ياها لتبدأ الطلب.</p>
          <button type="button" class="btn btn-primary btn-sm" id="shopFromEmpty">تصفّح المنتجات</button>
        </div>
      `;
      foot.innerHTML = "";
      const shopBtn = $("#shopFromEmpty");
      if (shopBtn) {
        shopBtn.addEventListener("click", () => {
          closeAllOverlays();
          document.getElementById("store").scrollIntoView({ behavior: "smooth" });
        });
      }
      return;
    }

    const { subtotal, zone, isFree, deliveryFee, grandTotal, threshold } = getCartTotals();
    const remaining = Math.max(0, threshold - subtotal);
    const paymentMethods = getPaymentMethods();
    const selectedPayment = getSelectedPayment();

    const itemsHtml = cart
      .map((item) => {
        const prod = siteData.products.find((p) => p.id === item.id);
        return `
          <div class="cart-item">
            <img src="${escapeHtml(prod.image)}" alt="${escapeHtml(prod.title)}" />
            <div>
              <h4 class="cart-item-title">${escapeHtml(prod.title)}</h4>
              <div class="cart-item-price">${money(prod.price * item.qty)}</div>
              <div class="qty-control">
                <button type="button" class="qty-btn" data-qty-minus="${escapeHtml(prod.id)}" aria-label="إنقاص الكمية">−</button>
                <span style="min-width: 18px; text-align: center; font-weight: 700; font-size: 0.88rem;">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-plus="${escapeHtml(prod.id)}" aria-label="زيادة الكمية">+</button>
              </div>
            </div>
            <button type="button" class="remove-btn" data-remove-item="${escapeHtml(prod.id)}">حذف</button>
          </div>
        `;
      })
      .join("");

    const zoneOptions = siteData.deliveryZones
      .map(
        (z) =>
          `<option value="${escapeHtml(z.id)}" ${z.id === zone.id ? "selected" : ""}>${escapeHtml(z.label)} (${money(z.fee)})</option>`
      )
      .join("");

    const paymentOptionsHtml = paymentMethods
      .map(
        (m) => `
        <label class="payment-opt ${m.id === selectedPayment.id ? "active" : ""}">
          <input
            type="radio"
            name="paymentMethod"
            value="${escapeHtml(m.id)}"
            ${m.id === selectedPayment.id ? "checked" : ""}
          />
          <span>${escapeHtml(m.label)}</span>
        </label>
      `
      )
      .join("");

    body.innerHTML = `
      ${
        threshold > 0
          ? isFree
            ? `<div class="free-ship-note">حصلت على توصيل مجاني لطلبك!</div>`
            : `<div class="free-ship-note">أضف منتجات بقيمة ${money(remaining)} لتحصل على توصيل مجاني</div>`
          : ""
      }
      <div>${itemsHtml}</div>

      <div class="checkout-form">
        <div style="font-weight: 800; font-size: 0.92rem;">بيانات التوصيل والدفع ($)</div>
        <div>
          <span class="form-label">طريقة الدفع</span>
          <div class="payment-options" role="radiogroup" aria-label="طريقة الدفع">
            ${paymentOptionsHtml}
          </div>
          <div class="payment-note">${escapeHtml(selectedPayment.note)}</div>
        </div>
        <div>
          <label class="form-label" for="zoneSelect">منطقة التوصيل</label>
          <select id="zoneSelect" class="select">${zoneOptions}</select>
        </div>
        <div class="form-row">
          <div>
            <label class="form-label" for="custName">الاسم الكامل *</label>
            <input type="text" id="custName" class="input" placeholder="مثال: أحمد خليل" value="${escapeHtml(state.customerName)}" />
          </div>
          <div>
            <label class="form-label" for="custPhone">رقم الهاتف / واتساب *</label>
            <input type="tel" id="custPhone" class="input" placeholder="70 123 456" value="${escapeHtml(state.customerPhone)}" dir="ltr" />
          </div>
        </div>
        <div>
          <label class="form-label" for="custAddress">العنوان / البلدة / أقرب معلم *</label>
          <input type="text" id="custAddress" class="input" placeholder="المنطقة، الشارع، الطابق..." value="${escapeHtml(state.customerAddress)}" />
        </div>
        <div>
          <label class="form-label" for="custNotes">ملاحظة إضافية (اختياري)</label>
          <input type="text" id="custNotes" class="input" placeholder="أفضل وقت للتسليم..." value="${escapeHtml(state.customerNotes)}" />
        </div>
      </div>
    `;

    foot.innerHTML = `
      <div class="totals-row">
        <span>المجموع الفرعي</span>
        <strong>${money(subtotal)}</strong>
      </div>
      <div class="totals-row">
        <span>التوصيل (${escapeHtml(zone.label.split(" ")[0])})</span>
        <strong>${isFree ? "مجاني" : money(deliveryFee)}</strong>
      </div>
      <div class="totals-row grand">
        <span>الإجمالي (${escapeHtml(selectedPayment.shortLabel)})</span>
        <span>${money(grandTotal)}</span>
      </div>
      ${
        hasWhatsapp()
          ? `<button type="button" class="btn btn-whatsapp btn-block" id="submitWaOrder">
               أكمل الطلب عبر واتساب
             </button>`
          : `<button type="button" class="btn btn-primary btn-block" id="submitWaOrder">
               الطلب عبر واتساب قريباً — انسخ طلبك
             </button>`
      }
      <button type="button" class="btn btn-outline btn-sm btn-block" id="copyOrderBtn">
        نسخ تفاصيل الطلب
      </button>
    `;

    // Bind live checkout inputs
    body.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        state.selectedPaymentMethod = e.target.value;
        renderCartDrawer();
      });
    });
    $("#zoneSelect").addEventListener("change", (e) => {
      state.selectedZoneId = e.target.value;
      renderCartDrawer();
    });
    $("#custName").addEventListener("input", (e) => (state.customerName = e.target.value));
    $("#custPhone").addEventListener("input", (e) => (state.customerPhone = e.target.value));
    $("#custAddress").addEventListener("input", (e) => (state.customerAddress = e.target.value));
    $("#custNotes").addEventListener("input", (e) => (state.customerNotes = e.target.value));

    $("#submitWaOrder").addEventListener("click", async () => {
      if (!hasWhatsapp()) {
        const msg = buildOrderMessage();
        try {
          await navigator.clipboard.writeText(msg);
          showToast("خدمة واتساب قيد التفعيل قريباً — تم نسخ تفاصيل طلبك!");
        } catch (_) {
          showToast("خدمة الطلب عبر واتساب ستُفعَّل قريباً");
        }
        return;
      }
      if (!state.customerName.trim() || !state.customerPhone.trim() || !state.customerAddress.trim()) {
        showToast("يرجى تعبئة الاسم، رقم الهاتف، والعنوان قبل إرسال الطلب");
        return;
      }
      const msg = buildOrderMessage();
      window.open(buildWaUrl(msg), "_blank", "noopener,noreferrer");
      showToast("تم تجهيز رسالة الطلب لفتح واتساب");
    });

    $("#copyOrderBtn").addEventListener("click", async () => {
      const msg = buildOrderMessage();
      try {
        await navigator.clipboard.writeText(msg);
        showToast("تم نسخ تفاصيل الطلب بنجاح");
      } catch (_) {
        showToast("تعذّر النسخ التلقائي — يمكنك استخدام زر واتساب");
      }
    });
  }

  // Overlays helper
  function openOverlay(el) {
    closeAllOverlays();
    backdrop.classList.add("open");
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAllOverlays() {
    backdrop.classList.remove("open");
    [cartDrawer, productModal, appModal, ownerModal].forEach((el) => {
      el.classList.remove("open");
      el.setAttribute("aria-hidden", "true");
    });
    document.body.style.overflow = "";
  }

  // Product Detail Modal
  function openProductModal(id) {
    const p = siteData.products.find((item) => item.id === id);
    if (!p) return;
    $("#productModalBody").innerHTML = `
      <div class="modal-product-grid">
        <div class="modal-product-img">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" />
        </div>
        <div class="modal-content">
          <span class="product-cat">${escapeHtml(p.categoryLabel)}</span>
          <h2 id="modalProductTitle">${escapeHtml(p.title)}</h2>
          <div class="price-block" style="margin: 10px 0 14px;">
            <span class="price-current" style="font-size: 1.5rem;">${money(p.price)}</span>
            ${p.oldPrice ? `<span class="price-old" style="font-size: 1rem;">${money(p.oldPrice)}</span>` : ""}
          </div>
          <div class="cod-pill">نقدي ($) · إيفو (Evo) · فيزا · ${escapeHtml(p.warranty || "فحص قبل الدفع")}</div>
          <p style="margin: 0 0 10px; color: var(--ink-secondary); font-size: 0.95rem;">${escapeHtml(p.summary)}</p>
          <ul class="spec-list">
            ${(p.specs || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
          </ul>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="btn btn-primary" id="modalAddBtn" style="flex: 1;">أضف إلى السلة</button>
            ${
              hasWhatsapp()
                ? `<a href="${escapeHtml(buildWaUrl(`مرحباً، أريد الاستفسار عن: ${p.title} (${money(p.price)})`))}" class="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">اسأل واتساب</a>`
                : ""
            }
          </div>
        </div>
      </div>
    `;
    $("#modalAddBtn").addEventListener("click", () => {
      addToCart(p.id, 1);
      openOverlay(cartDrawer);
    });
    openOverlay(productModal);
  }

  // App Guide Modal
  function openAppModal(id) {
    const a = siteData.apps.find((item) => item.id === id);
    if (!a) return;
    $("#appModalBody").innerHTML = `
      <div class="app-head" style="margin-bottom: 14px;">
        <div class="app-icon" style="background: ${escapeHtml(a.color || "#0f766e")};">${escapeHtml(a.initials || "AP")}</div>
        <div>
          <span class="app-tag">${escapeHtml(a.categoryLabel)} · ${escapeHtml(a.platform)}</span>
          <h2 id="modalAppTitle" style="margin: 2px 0 0; font-size: 1.2rem;">${escapeHtml(a.name)}</h2>
        </div>
      </div>
      <p style="margin: 0 0 12px; color: var(--ink-secondary);">${escapeHtml(a.description)}</p>
      <h3 style="margin: 16px 0 8px; font-size: 1rem;">خطوات الاستخدام السريعة:</h3>
      <ol class="spec-list" style="margin-top: 0;">
        ${(a.steps || []).map((st) => `<li>${escapeHtml(st)}</li>`).join("")}
      </ol>
      <a href="${escapeHtml(a.url)}" class="btn btn-primary btn-block" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(a.ctaLabel || "الانتقال للرابط الرسمي")}
      </a>
    `;
    openOverlay(appModal);
  }

  // Owner Management Panel
  function renderOwnerTab() {
    document.querySelectorAll("[data-owner-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.ownerTab === state.ownerTab);
    });

    const container = $("#ownerTabContent");

    if (state.ownerTab === "settings") {
      const s = siteData.settings;
      container.innerHTML = `
        <form id="ownerSettingsForm" style="display: grid; gap: 12px;">
          <div class="form-row">
            <div>
              <label class="form-label" for="setBrand">اسم المتجر</label>
              <input id="setBrand" class="input" value="${escapeHtml(s.brandName)}" required />
            </div>
            <div>
              <label class="form-label" for="setFree">حد التوصيل المجاني ($)</label>
              <input id="setFree" type="number" min="0" class="input" value="${escapeHtml(s.freeDeliveryThreshold)}" required />
            </div>
          </div>
          <div>
            <label class="form-label" for="setTag">الوصف المختصر تحت الاسم</label>
            <input id="setTag" class="input" value="${escapeHtml(s.tagline)}" />
          </div>
          <div class="form-row">
            <div>
              <label class="form-label" for="setWa">رقم واتساب (دولي بدون +)</label>
              <input id="setWa" class="input" value="${escapeHtml(s.whatsappNumber)}" dir="ltr" placeholder="96170123456" required />
            </div>
            <div>
              <label class="form-label" for="setWaDisp">الرقم للعرض للزوار</label>
              <input id="setWaDisp" class="input" value="${escapeHtml(s.whatsappDisplay)}" dir="ltr" placeholder="+961 70 123 456" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">حفظ الإعدادات للمعاينة</button>
        </form>
      `;

      $("#ownerSettingsForm").addEventListener("submit", (e) => {
        e.preventDefault();
        siteData.settings.brandName = $("#setBrand").value.trim() || "نبض تك";
        siteData.settings.tagline = $("#setTag").value.trim();
        siteData.settings.whatsappNumber = cleanWaNumber($("#setWa").value);
        siteData.settings.whatsappDisplay = $("#setWaDisp").value.trim();
        siteData.settings.freeDeliveryThreshold = Number($("#setFree").value) || 0;
        saveSiteData();
        renderBranding();
        renderCartDrawer();
        showToast("تم تحديث إعدادات المتجر بنجاح");
      });
    } else if (state.ownerTab === "add-product") {
      const catOptions = siteData.productCategories
        .filter((c) => c.id !== "all")
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`)
        .join("");

      container.innerHTML = `
        <form id="ownerAddProductForm" style="display: grid; gap: 12px;">
          <div class="form-row">
            <div>
              <label class="form-label" for="newProdTitle">اسم المنتج *</label>
              <input id="newProdTitle" class="input" placeholder="مثال: ضوء LED قابل للشحن" required />
            </div>
            <div>
              <label class="form-label" for="newProdCat">القسم</label>
              <select id="newProdCat" class="select">${catOptions}</select>
            </div>
          </div>
          <div class="form-row">
            <div>
              <label class="form-label" for="newProdPrice">السعر بالدولار ($) *</label>
              <input id="newProdPrice" type="number" step="0.5" min="1" class="input" placeholder="18" required />
            </div>
            <div>
              <label class="form-label" for="newProdOldPrice">السعر قبل الخصم (اختياري)</label>
              <input id="newProdOldPrice" type="number" step="0.5" min="1" class="input" placeholder="24" />
            </div>
          </div>
          <div>
            <label class="form-label" for="newProdSummary">وصف مختصر *</label>
            <input id="newProdSummary" class="input" placeholder="ميزة المنتج الرئيسية بجملة قصيرة..." required />
          </div>
          <div>
            <label class="form-label" for="newProdImg">رابط صورة المنتج (أو اتركه افتراضي)</label>
            <input id="newProdImg" class="input" placeholder="images/product_mini_ups.jpg أو رابط https://" dir="ltr" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">إضافة المنتج للمتجر</button>
        </form>
      `;

      $("#ownerAddProductForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const catId = $("#newProdCat").value;
        const catObj = siteData.productCategories.find((c) => c.id === catId);
        const price = Number($("#newProdPrice").value);
        const oldVal = Number($("#newProdOldPrice").value);
        const newProd = {
          id: "prod-" + Date.now(),
          title: $("#newProdTitle").value.trim(),
          category: catId,
          categoryLabel: catObj ? catObj.label : "منتجات",
          price,
          oldPrice: oldVal > price ? oldVal : null,
          badge: "جديد",
          badgeType: "new",
          image: $("#newProdImg").value.trim() || "images/product_powerbank.jpg",
          summary: $("#newProdSummary").value.trim(),
          specs: ["متوفر للتوصيل لكافة المناطق", "الدفع نقداً بالدولار عند الاستلام"],
          warranty: "فحص قبل الدفع + استبدال 48 ساعة",
          popularScore: 99,
          isNew: true
        };
        siteData.products.unshift(newProd);
        saveSiteData();
        renderProducts();
        e.target.reset();
        showToast("تمت إضافة المنتج الجديد للمتجر!");
      });
    } else if (state.ownerTab === "add-app") {
      const catOptions = siteData.appCategories
        .filter((c) => c.id !== "all")
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`)
        .join("");

      container.innerHTML = `
        <form id="ownerAddAppForm" style="display: grid; gap: 12px;">
          <div class="form-row">
            <div>
              <label class="form-label" for="newAppName">اسم التطبيق أو الشرح *</label>
              <input id="newAppName" class="input" placeholder="مثال: Canva — تصميم بوسترات" required />
            </div>
            <div>
              <label class="form-label" for="newAppCat">التصنيف</label>
              <select id="newAppCat" class="select">${catOptions}</select>
            </div>
          </div>
          <div class="form-row">
            <div>
              <label class="form-label" for="newAppPlatform">المنصات</label>
              <input id="newAppPlatform" class="input" placeholder="أندرويد · آيفون · ويب" />
            </div>
            <div>
              <label class="form-label" for="newAppUrl">الرابط الرسمي *</label>
              <input id="newAppUrl" type="url" class="input" placeholder="https://..." dir="ltr" required />
            </div>
          </div>
          <div>
            <label class="form-label" for="newAppDesc">وصف مختصر *</label>
            <input id="newAppDesc" class="input" placeholder="ليش تنصح بهذا التطبيق؟" required />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">إضافة لقسم التطبيقات</button>
        </form>
      `;

      $("#ownerAddAppForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const catId = $("#newAppCat").value;
        const catObj = siteData.appCategories.find((c) => c.id === catId);
        const name = $("#newAppName").value.trim();
        siteData.apps.unshift({
          id: "app-" + Date.now(),
          name,
          category: catId,
          categoryLabel: catObj ? catObj.label : "تطبيقات",
          platform: $("#newAppPlatform").value.trim() || "أندرويد · آيفون",
          color: "#0f766e",
          initials: name.slice(0, 2).toUpperCase(),
          description: $("#newAppDesc").value.trim(),
          steps: ["افتح الرابط الرسمي لتحميل التطبيق بأمان."],
          url: $("#newAppUrl").value.trim(),
          ctaLabel: "الانتقال للرابط الرسمي"
        });
        saveSiteData();
        renderApps();
        e.target.reset();
        showToast("تمت إضافة التطبيق بنجاح!");
      });
    }
  }

  function exportDataFile() {
    const fileContent =
      `// ملف بيانات متجر ${siteData.settings.brandName} — جاهز للاستبدال في js/data.js\n` +
      `window.SITE_DATA = ${JSON.stringify(siteData, null, 2)};\n`;
    const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("تم تنزيل ملف data.js المحدّث");
  }

  // Event Listeners (Delegation)
  function bindEvents() {
    // Mobile nav toggle
    const menuToggle = $("#menuToggle");
    const mainNav = $("#mainNav");
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.addEventListener("click", (e) => {
      if (e.target.classList.contains("nav-link")) {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });

    // Store filters
    $("#productCategories").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.productCategory = btn.dataset.cat;
      renderProductCategories();
      renderProducts();
    });

    $("#productSearch").addEventListener("input", (e) => {
      state.productSearch = e.target.value;
      renderProducts();
    });

    $("#productSort").addEventListener("change", (e) => {
      state.productSort = e.target.value;
      renderProducts();
    });

    // Product grid delegation
    $("#productsGrid").addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add-cart]");
      if (addBtn) {
        addToCart(addBtn.dataset.addCart, 1);
        return;
      }
      const openTrigger = e.target.closest("[data-open-product]");
      if (openTrigger) {
        openProductModal(openTrigger.dataset.openProduct);
      }
    });

    // Apps filters & modal delegation
    $("#appCategories").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-app-cat]");
      if (!btn) return;
      state.appCategory = btn.dataset.appCat;
      renderAppCategories();
      renderApps();
    });

    $("#appsGrid").addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-app]");
      if (openBtn) {
        openAppModal(openBtn.dataset.openApp);
      }
    });

    // Cart Drawer events
    $("#openCartBtn").addEventListener("click", () => {
      renderCartDrawer();
      openOverlay(cartDrawer);
    });
    $("#footerOpenCart").addEventListener("click", () => {
      renderCartDrawer();
      openOverlay(cartDrawer);
    });
    $("#closeCartBtn").addEventListener("click", closeAllOverlays);

    $("#cartBody").addEventListener("click", (e) => {
      const minus = e.target.closest("[data-qty-minus]");
      if (minus) return updateCartQty(minus.dataset.qtyMinus, -1);
      const plus = e.target.closest("[data-qty-plus]");
      if (plus) return updateCartQty(plus.dataset.qtyPlus, 1);
      const rem = e.target.closest("[data-remove-item]");
      if (rem) {
        cart = cart.filter((i) => i.id !== rem.dataset.removeItem);
        saveCart();
        updateCartBadge();
        renderCartDrawer();
      }
    });

    // Modals close
    $("#closeProductModal").addEventListener("click", closeAllOverlays);
    $("#closeAppModal").addEventListener("click", closeAllOverlays);
    $("#closeOwnerModal").addEventListener("click", closeAllOverlays);
    backdrop.addEventListener("click", closeAllOverlays);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllOverlays();
    });

    // Owner panel
    $("#openOwnerBtn").addEventListener("click", () => {
      renderOwnerTab();
      openOverlay(ownerModal);
    });
    document.querySelectorAll("[data-owner-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ownerTab = btn.dataset.ownerTab;
        renderOwnerTab();
      });
    });
    $("#exportDataBtn").addEventListener("click", exportDataFile);
    $("#resetDataBtn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_DATA_KEY);
      siteData = clone(window.SITE_DATA);
      renderBranding();
      renderDeliveryRates();
      renderProductCategories();
      renderProducts();
      renderAppCategories();
      renderApps();
      renderOwnerTab();
      showToast("تمت استعادة البيانات الأصلية");
    });

    // Friendly message when WhatsApp number is not activated yet
    $("#directWaBtn").addEventListener("click", (e) => {
      if (!hasWhatsapp()) {
        e.preventDefault();
        showToast("خدمة التواصل والطلب عبر واتساب قيد التفعيل قريباً");
      }
    });
    $("#footerWaLink").addEventListener("click", (e) => {
      if (!hasWhatsapp()) {
        e.preventDefault();
        showToast("سيتم إضافة رقم واتساب الرسمي قريباً");
      }
    });
  }

  // Init
  function init() {
    renderBranding();
    renderDeliveryRates();
    renderProductCategories();
    renderProducts();
    renderAppCategories();
    renderApps();
    updateCartBadge();
    bindEvents();
  }

  init();
})();
