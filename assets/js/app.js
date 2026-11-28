/* Page behavior: renders menu, signatures, gallery, hours; drives cart drawer, checkout, lightbox. */
(function () {
  var P = window.PhoSure, C = P.config, t = function (k, v) { return P.i18n.t(k, v); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = "assets/img/";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var imgFor = function (m) { return m.img ? IMG + m.img + ".webp" : IMG + "hero-pho.webp"; };
  // Dishes that also have a large original photo (name-lg.webp) for the zoom view.
  var HD = {"banh-canh-ga": 1, "banh-canh-gio-heo": 1, "bo-kho": 1, "bun-bo-hue": 1, "bun-thit-nuong": 1, "bun-tom-thit-nuong": 1, "ca-ri-ga": 1, "canh-ga": 1, "cha-gio": 1, "com-chien": 1, "com-dui-ga": 1, "com-suon": 1, "com-tam-dac-biet": 1, "com-tam-suon-cha-trung": 1, "goi-cuon": 1, "hu-tieu-ga": 1, "hu-tieu-my-tho": 1, "hu-tieu-nam-vang": 1, "pho-bo-vien": 1, "pho-dac-biet": 1, "pho-ga": 1, "pho-tai": 1, "pho-tai-nam-bo-vien": 1, "pho-tai-nam": 1};
  var zoomFor = function (m) { return m.img && HD[m.img] ? IMG + m.img + "-lg.webp" : imgFor(m); };
  var activeCat = "all";

  /* ---------- signatures ---------- */
  function renderSignatures() {
    var picks = ["pho-dac-biet", "bun-bo-hue", "com-tam-dac-biet"];
    $("#sig-grid").innerHTML = picks.map(function (id, i) {
      var m = P.menu.find(function (x) { return x.id === id; });
      if (!m) return "";
      return '<article class="sig reveal">' +
        '<div class="sig-img"><img src="' + zoomFor(m) + '" alt="' + esc(m.name) + '" loading="lazy"></div>' +
        '<span class="badge">' + t(m.tags && m.tags.indexOf("spicy") > -1 ? "sig.badgeSpicy" : "sig.badge") + "</span>" +
        "<h3>" + esc(m.name) + "</h3>" +
        '<p class="sig-en">' + esc(m.en) + "</p>" +
        '<p class="sig-desc">' + esc(m.desc[P.i18n.lang] || m.desc.en) + "</p>" +
        '<div class="sig-foot"><span class="sig-price">' + P.money(m.price) + "</span>" + addBtn(m) + "</div></article>";
    }).join("");
  }

  var B = P.backend;
  function orderingOn() { return !!B.state.settings.orderingEnabled; }
  // Accounts connected: must be signed in with a verified email. No accounts: anyone (demo cart).
  function mayOrder() { return orderingOn() && (B.state.mode === "none" || B.canOrder); }

  function addBtn(m) {
    if (!orderingOn()) return "";
    if (!m.soldOut && !mayOrder()) return '<button type="button" class="add-btn need-login" data-need-login>' + t(B.state.user ? "menu.verifyToOrder" : "menu.signinToOrder") + "</button>";
    if (m.soldOut) return '<button type="button" class="add-btn" disabled>' + t("menu.out") + "</button>";
    return '<button type="button" class="add-btn" data-add="' + m.id + '" aria-label="' + esc(t("menu.add") + " " + m.name) + '">+ ' + t("menu.add") + "</button>";
  }

  /* ---------- menu ---------- */
  function renderTabs() {
    var cats = [{ id: "all", vi: t("menu.all"), en: t("menu.all") }].concat(P.categories.filter(function (c) {
      return P.menu.some(function (m) { return m.cat === c.id; });
    }));
    $("#menu-tabs").innerHTML = cats.map(function (c) {
      var label = c.id === "all" ? c.vi : (P.i18n.lang === "vi" ? c.vi : c.en);
      return '<button type="button" role="tab" class="tab" id="tab-' + c.id + '" data-cat="' + c.id + '" aria-selected="' + (c.id === activeCat) + '">' + esc(label) + "</button>";
    }).join("");
  }

  // "2 cuốn / 2 rolls" -> "2 rolls" in English, "2 cuốn" in Vietnamese.
  function capText(c) { return typeof c === "string" ? c : (c[P.i18n.lang] || c.en); }
  function qtyText(q) { var p = String(q).split(" / "); return p.length > 1 ? (P.i18n.lang === "vi" ? p[0] : p[1]) : q; }

  function renderMenu() {
    var html = P.categories.map(function (c) {
      var items = P.menu.filter(function (m) { return m.cat === c.id && !m.hidden; });
      if (!items.length) return "";
      return '<section class="menu-group" data-group="' + c.id + '"' + (activeCat !== "all" && activeCat !== c.id ? " hidden" : "") + ">" +
        '<div class="group-head"><h3>' + esc(P.i18n.lang === "vi" ? c.vi : c.en) + "</h3>" + (P.i18n.lang === "vi" ? '<span class="group-en">' + esc(c.en) + "</span>" : "") + '<span class="rule"></span></div>' +
        '<div class="dish-grid">' + items.map(dishCard).join("") + "</div></section>";
    }).join("");
    $("#menu-groups").innerHTML = html;
  }

  var mdFor = function (m) { return m.img && HD[m.img] ? IMG + m.img + "-md.webp" : imgFor(m); };
  function dishCard(m) {
    var tags = [], c = P.categories.find(function (x) { return x.id === m.cat; }) || {};
    if (m.tags && m.tags.indexOf("signature") > -1) tags.push('<span class="tag">' + t("menu.signature") + "</span>");
    if (m.tags && m.tags.indexOf("spicy") > -1) tags.push('<span class="tag spicy">' + t("menu.spicy") + "</span>");
    if (m.soldOut) tags.push('<span class="tag out">' + t("menu.out") + "</span>");
    var zoom = ' data-zoom="' + zoomFor(m) + '" data-cap="' + esc(m.name) + '"';
    return '<article class="dish' + (m.soldOut ? " is-out" : "") + '">' +
      '<button type="button" class="dish-img"' + zoom + ' aria-label="' + esc(m.name) + '"><img src="' + mdFor(m) + '" alt="" loading="lazy" width="720" height="480"></button>' +
      (m.no ? '<span class="dish-no">' + String(m.no).padStart(2, "0") + "</span>" : "") +
      (tags.length ? '<div class="dish-tags">' + tags.join("") + "</div>" : "") +
      '<div class="dish-body">' +
        '<p class="dish-cat">' + esc(P.i18n.lang === "vi" ? c.vi : c.en) + "</p>" +
        "<h4>" + esc(m.name) + (m.qty ? ' <span class="dish-qty">(' + esc(qtyText(m.qty)) + ")</span>" : "") + "</h4>" +
        '<p class="dish-en">' + esc(m.en) + "</p>" +
        '<p class="dish-desc">' + esc(m.desc[P.i18n.lang] || m.desc.en) + "</p>" +
        '<div class="dish-foot"><span class="dish-price">' + P.money(m.price) + "</span>" +
          (addBtn(m) || '<button type="button" class="dish-go"' + zoom + ' aria-label="' + esc(t("menu.view") + " " + m.name) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></button>') +
        "</div>" +
      "</div></article>";
  }

  function selectCat(id, scroll) {
    activeCat = id;
    $$(".tab").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.cat === id)); });
    $$(".menu-group").forEach(function (g) {
      var show = id === "all" || g.dataset.group === id;
      g.hidden = !show;
      if (show) g.querySelectorAll(".dish").forEach(function (d, i) { d.style.animation = "none"; d.offsetHeight; d.style.animation = "rise .6s var(--ease) both " + (i * 50) + "ms"; });
    });
    if (scroll) $("#menu").scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- gallery ---------- */
  var gallery = [
    { src: "poster-cover.webp", cap: { en: "A hot bowl of pho, the true taste of Vietnam", vi: "Một tô phở nóng, trọn vị Việt" }, cls: "tall" },
    { src: "goi-cuon.webp", cap: "Gỏi Cuốn Tôm" },
    { src: "bun-bo-hue.webp", cap: "Bún Bò Huế" },
    { src: "menu-board.webp", cap: "Our full menu board", cls: "wide" },
    { src: "com-tam-dac-biet.webp", cap: "Cơm Tấm Đặc Biệt" },
    { src: "ca-ri-ga.webp", cap: "Cà Ri Gà" },
    { src: "poster-pho.webp", cap: { en: "Beef & chicken pho", vi: "Phở Bò & Gà" }, cls: "tall" },
    { src: "canh-ga.webp", cap: "Cánh Gà Chiên Nước Mắm" },
    { src: "bo-kho.webp", cap: "Bò Kho" },
    { src: "poster-hu-tieu.webp", cap: { en: "Hủ Tiếu & specialty noodle soups", vi: "Hủ Tiếu & Bún Đặc Biệt" }, cls: "tall" },
    { src: "cha-gio.webp", cap: "Chả Giò" },
    { src: "poster-com.webp", cap: { en: "Rice plates & vermicelli bowls", vi: "Cơm & Bún" }, cls: "tall" },
    { src: "pho-dac-biet.webp", cap: "Phở Đặc Biệt" },
    { src: "hu-tieu-my-tho.webp", cap: "Hủ Tiếu Mỹ Tho" },
    { src: "com-chien.webp", cap: "Cơm Chiên Dương Châu" }
  ];
  function renderGallery() {
    $("#gallery-grid").innerHTML = gallery.map(function (g, i) {
      return '<button type="button" class="g-item reveal ' + (g.cls || "") + '" data-gi="' + i + '" data-cap="' + esc(capText(g.cap)) + '" aria-label="' + esc(capText(g.cap)) + '"><img src="' + IMG + g.src + '" alt="" loading="lazy"></button>';
    }).join("");
  }

  /* ---------- lightbox ---------- */
  var lb = { list: [], i: 0, last: null };
  function openLb(list, i) {
    lb.list = list; lb.i = i; lb.last = document.activeElement;
    $("#lightbox").hidden = false; showLb(); $("#lb-close").focus();
    $("#lb-prev").hidden = $("#lb-next").hidden = list.length < 2;
  }
  // Every photo opens at the same comfortable size (small ones are scaled up, big ones fit the screen).
  function sizeLb() {
    var img = $("#lb-img"), nw = img.naturalWidth, nh = img.naturalHeight; if (!nw || !nh) return;
    var bw = Math.min(nw > nh ? 1000 : 760, window.innerWidth - (window.innerWidth < 600 ? 40 : 160)), bh = Math.min(760, window.innerHeight * 0.78);
    var k = Math.min(bw / nw, bh / nh, 1);
    img.style.width = Math.round(nw * k) + "px"; img.style.height = Math.round(nh * k) + "px";
  }
  function showLb() {
    var it = lb.list[lb.i], img = $("#lb-img");
    img.style.width = img.style.height = ""; img.onload = sizeLb;
    img.src = it.src; img.alt = it.cap; $("#lb-cap").textContent = it.cap;
    if (img.complete) sizeLb();
  }
  function stepLb(d) { lb.i = (lb.i + d + lb.list.length) % lb.list.length; showLb(); }
  function closeLb() { $("#lightbox").hidden = true; if (lb.last) lb.last.focus(); }

  /* ---------- hours / phone / map ---------- */
  function chicagoNow() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: C.timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  var toMin = function (s) { var a = s.split(":"); return +a[0] * 60 + +a[1]; };
  var fmt12 = function (s) { var m = toMin(s), h = Math.floor(m / 60), mm = m % 60; return ((h % 12) || 12) + (mm ? ":" + String(mm).padStart(2, "0") : "") + (h < 12 ? " am" : " pm"); };

  function renderInfo() {
    var hs = $("#hours-slot");
    if (!C.hours) hs.innerHTML = '<span class="pending">' + t("visit.hoursSoon") + "</span>";
    else {
      var now = chicagoNow(), today = C.hours[now.day];
      var open = today && now.mins >= toMin(today[0]) && now.mins < toMin(today[1]);
      var days = P.i18n.lang === "vi" ? ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      var order = [1, 2, 3, 4, 5, 6, 0];
      var soon = C.opening && C.opening.status === "soon";
      var pill = soon ? '<span class="open-pill soon">' + esc(C.opening.label[P.i18n.lang] || C.opening.label.en) + "</span>"
                      : '<span class="open-pill ' + (open ? "open" : "closed") + '">' + t(open ? "visit.open" : "visit.closed") + "</span>";
      hs.innerHTML = pill + '<div class="hours-table">' +
        order.map(function (d) { var h = C.hours[d]; var cls = d === now.day ? ' class="today"' : ""; return "<span" + cls + ">" + days[d] + "</span><span" + cls + ">" + (h ? fmt12(h[0]) + " – " + fmt12(h[1]) : t("visit.closedDay")) + "</span>"; }).join("") + "</div>";
    }
    $("#phone-slot").parentElement.hidden = !C.phone;
    var ob = $("#opening-badge");
    if (ob) { ob.hidden = !(C.opening && C.opening.status === "soon"); if (!ob.hidden) ob.querySelector("span").textContent = C.opening.label[P.i18n.lang] || C.opening.label.en; }
    $("#footer-hours").textContent = P.i18n.lang === "vi" ? "Thứ 2 – Thứ 7: 10:30 – 20:30 · Chủ nhật nghỉ" : "Mon – Sat 10:30 am – 8:30 pm · Closed Sunday";
    $("#phone-slot").innerHTML = C.phone ? '<a href="tel:' + C.phone.replace(/[^0-9+]/g, "") + '">' + esc(C.phone) + "</a>" : '<span class="pending">' + t("visit.phoneSoon") + "</span>";
  }

  function setupMap() {
    $("#dir-google").href = C.maps.google;
    $("#dir-apple").href = C.maps.apple;
    if (window.PHO_SURE_PREVIEW) return; // embedded maps can't load inside the preview frame
    var card = $("#map-card");
    var ifr = document.createElement("iframe");
    ifr.src = C.maps.embed; ifr.loading = "lazy"; ifr.title = "Map: Pho Sure and Cafe, 8822 Huebner Rd"; ifr.referrerPolicy = "no-referrer-when-downgrade";
    ifr.addEventListener("load", function () { var art = card.querySelector(".map-art"); if (art) art.remove(); card.classList.add("has-embed"); });
    card.prepend(ifr);
  }

  /* ---------- cart drawer ---------- */
  var drawer, scrim, lastFocus;
  function openCart() {
    if (!orderingOn()) return;
    if (!mayOrder()) { P.accountUI.open(); return; }
    lastFocus = document.activeElement;
    showStep("cart");
    scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add("show"); drawer.classList.add("open"); });
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(function () { $("#close-cart").focus(); }, 50);
  }
  function closeCart() {
    scrim.classList.remove("show"); drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(function () { scrim.hidden = true; }, 400);
    if (lastFocus) lastFocus.focus();
  }
  function showStep(s) {
    $("#step-cart").hidden = s !== "cart"; $("#step-checkout").hidden = s !== "checkout"; $("#step-done").hidden = s !== "done";
  }

  var openNotes = {};
  function noteParts(note) { return String(note || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean); }
  function chipLabel(q) { return P.i18n.lang === "vi" ? q.vi : q.en; }
  function chipOn(note, q) {
    var have = noteParts(note).map(function (s) { return s.toLowerCase(); });
    return have.indexOf(q.vi.toLowerCase()) > -1 || have.indexOf(q.en.toLowerCase()) > -1;
  }
  // Quick notes picked in English are also saved in Vietnamese for the kitchen.
  function kitchenNote(note) {
    return noteParts(note).map(function (s) {
      var q = P.quickNotes.find(function (x) { return x.en.toLowerCase() === s.toLowerCase(); });
      return q ? q.vi : s;
    }).join(", ");
  }
  function noteBlock(l) {
    if (!l.note && !openNotes[l.key]) {
      return '<div class="cl-note"><button type="button" class="note-toggle" data-open-note="' + l.key + '">+ ' + t("cart.addNote") + "</button></div>";
    }
    return '<div class="cl-note note-field"><label class="sr-only" for="note-' + l.key + '">' + t("cart.noteFor", { d: esc(l.item.name) }) + "</label>" +
      '<input id="note-' + l.key + '" data-note="' + l.key + '" maxlength="160" value="' + esc(l.note) + '" placeholder="' + esc(t("cart.notePh")) + '" autocomplete="off">' +
      '<div class="chips">' + P.quickNotes.map(function (q, i) {
        return '<button type="button" class="chip" data-chip="' + i + '" data-key="' + l.key + '" aria-pressed="' + chipOn(l.note, q) + '">' + esc(chipLabel(q)) + "</button>";
      }).join("") + "</div></div>";
  }

  function renderCart() {
    var lines = P.cart.lines(), n = P.cart.count(), tt = P.cart.totals();
    var cc = $("#cart-count"); cc.textContent = n; cc.hidden = n === 0;
    $("#cart-empty").hidden = lines.length > 0;
    $("#cart-summary").hidden = lines.length === 0;
    $("#cart-list").innerHTML = lines.map(function (l) {
      return '<li class="cart-line"><img src="' + imgFor(l.item) + '" alt="">' +
        '<div><div class="cl-name">' + (l.item.no ? String(l.item.no).padStart(2, "0") + " · " : "") + esc(l.item.name) + '</div><div class="cl-price">' + (l.qty > 1 ? l.qty + " × " + P.money(l.item.price) + " = " : "") + P.money(l.total) + "</div></div>" +
        '<div class="stepper"><button type="button" data-dec="' + l.key + '" aria-label="Remove one">−</button><span>' + l.qty + '</span><button type="button" data-inc="' + l.key + '" aria-label="Add one">+</button></div>' +
        noteBlock(l) + "</li>";
    }).join("");
    $("#tip-options").innerHTML = C.ordering.tipOptions.map(function (p) {
      return '<button type="button" data-tip="' + p + '" aria-pressed="' + (Math.abs(P.cart.tip - p) < 1e-6) + '">' + (p ? Math.round(p * 100) + "%" : "—") + "</button>";
    }).join("");
    $("#t-sub").textContent = P.money(tt.subtotal); $("#t-tax").textContent = P.money(tt.tax);
    $("#t-tip").textContent = P.money(tt.tip); $("#t-total").textContent = P.money(tt.total);
    $("#co-total").textContent = P.money(tt.total);
  }

  function pickupTimes() {
    var sel = $("#co-time"), prev = sel.value, now = new Date(), opts = [];
    opts.push('<option value="asap">' + t("co.asap", { m: C.ordering.prepMinutes }) + "</option>");
    var start = new Date(now.getTime() + (C.ordering.prepMinutes + 15) * 60000);
    start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);
    for (var i = 0; i < 12; i++) {
      var d = new Date(start.getTime() + i * 15 * 60000);
      var label = d.toLocaleTimeString(P.i18n.lang === "vi" ? "vi-VN" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: C.timezone });
      opts.push('<option value="' + d.toISOString() + '">' + label + "</option>");
    }
    sel.innerHTML = opts.join(""); if (prev) sel.value = prev; if (!sel.value) sel.value = "asap";
  }

  function setupPayOptions() {
    var card = $("#pay-card");
    card.disabled = !P.payments.cardReady;
    $("#card-note").textContent = t(P.payments.cardReady ? "co.cardReady" : "co.cardSoon");
    if (!P.payments.cardReady) $("#pay-pickup").checked = true;
    $("#pay-pickup").closest(".pay-opt").hidden = !C.payments.allowPayAtPickup;
  }

  function placeOrder(e) {
    e.preventDefault();
    var err = $("#co-error"); err.hidden = true;
    var name = $("#co-name"), phone = $("#co-phone");
    name.removeAttribute("aria-invalid"); phone.removeAttribute("aria-invalid");
    if (!name.value.trim()) { name.setAttribute("aria-invalid", "true"); err.textContent = t("co.errName"); err.hidden = false; name.focus(); return; }
    if (phone.value.replace(/\D/g, "").length < 10) { phone.setAttribute("aria-invalid", "true"); err.textContent = t("co.errPhone"); err.hidden = false; phone.focus(); return; }
    var payment = ($("input[name=pay]:checked") || {}).value || "pickup";
    var timeSel = $("#co-time");
    var order = {
      customer: { name: name.value.trim(), phone: phone.value.trim() },
      pickup: timeSel.value, pickupLabel: timeSel.options[timeSel.selectedIndex].text,
      notes: $("#co-notes").value.trim(), payment: payment,
      lines: P.cart.lines().map(function (l) { return { id: l.id, name: l.item.name, qty: l.qty, price: l.item.price, note: l.note.trim(), noteVi: kitchenNote(l.note) }; }),
      totals: P.cart.totals(), createdAt: new Date().toISOString()
    };
    var btn = $("#place-order"); btn.disabled = true; btn.textContent = "…";
    var send = B.state.mode !== "none" && payment === "pickup" ? B.placeOrder(order) : P.payments.submit(order);
    send.then(function (res) {
      $("#order-ref").textContent = "#" + res.ref;
      $("#done-msg").textContent = res.status === "demo" ? t("done.demo") : res.status === "received" ? t("done.received", { t: order.pickupLabel }) : t("done.pickup", { t: order.pickupLabel });
      $("#done-list").innerHTML = order.lines.map(function (l) { return "<li><span>" + l.qty + " × " + esc(l.name) + (l.note ? '<small class="line-note">' + esc(l.note) + "</small>" : "") + "</span><span>" + P.money(l.qty * l.price) + "</span></li>"; }).join("") +
        '<li class="total"><span>' + t("cart.total") + "</span><span>" + P.money(order.totals.total) + "</span></li>";
      showStep("done"); P.cart.clear();
    }).catch(function () {
      err.textContent = t("co.errPay"); err.hidden = false;
    }).then(function () { btn.disabled = false; btn.textContent = t("co.place"); });
  }

  function applyOrderingUI() {
    var on = orderingOn();
    $$("[data-order-ui]").forEach(function (el) { el.hidden = !on; });
    $$("[data-no-order-ui]").forEach(function (el) { el.hidden = on; });
    if ((!on || !mayOrder()) && drawer && drawer.classList.contains("open")) closeCart();
  }
  function prefill() {
    var u = B.state.user; if (!u) return;
    var n = $("#co-name"); if (n && !n.value && u.name) n.value = u.name;
  }

  /* ---------- toast ---------- */
  var toastTimer;
  P.toast = function (m) { toast(m); };
  function toast(msg) { var el = $("#toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200); }

  /* ---------- reveal: only hide things that start below the fold ---------- */
  function setupReveal() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove("pre"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el, i) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("pre"); el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el);
      }
    });
  }

  /* ---------- render all ---------- */
  function renderAll() { renderSignatures(); renderTabs(); renderMenu(); renderInfo(); renderCart(); pickupTimes(); setupPayOptions(); }

  function init() {
    drawer = $("#drawer"); scrim = $("#scrim");
    P.i18n.apply();
    renderAll(); renderGallery(); setupMap(); setupReveal();
    $("#year").textContent = new Date().getFullYear();

    applyOrderingUI();

    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-add],[data-inc],[data-dec],[data-open-note],[data-chip],[data-tip],[data-cat],[data-open-cart],[data-close-cart],[data-filter-link],[data-zoom],[data-gi],[data-lang]");
      if (!el) return;
      if (el.dataset.add) {
        P.cart.add(el.dataset.add);
        var m = P.menu.find(function (x) { return x.id === el.dataset.add; });
        el.classList.add("added"); el.textContent = "✓ " + t("menu.added");
        setTimeout(function () { el.classList.remove("added"); el.textContent = "+ " + t("menu.add"); }, 1400);
        var cb = $("#open-cart"); cb.classList.remove("bump"); cb.offsetWidth; cb.classList.add("bump");
        toast(m.name + " " + t("cart.addedToast"));
      } else if (el.dataset.inc || el.dataset.dec) {
        var k = el.dataset.inc || el.dataset.dec, ln = P.cart.lines().find(function (x) { return x.key === k; });
        if (ln) P.cart.setQty(k, ln.qty + (el.dataset.inc ? 1 : -1));
      } else if (el.dataset.openNote) {
        openNotes[el.dataset.openNote] = true; renderCart();
        var inp = document.getElementById("note-" + el.dataset.openNote); if (inp) inp.focus();
      } else if (el.dataset.chip) {
        var q = P.quickNotes[+el.dataset.chip], key = el.dataset.key;
        var cur = P.cart.lines().find(function (x) { return x.key === key; }); if (!q || !cur) return;
        var parts = noteParts(cur.note), on = chipOn(cur.note, q);
        parts = on ? parts.filter(function (s) { var v = s.toLowerCase(); return v !== q.vi.toLowerCase() && v !== q.en.toLowerCase(); }) : parts.concat(chipLabel(q));
        var val = parts.join(", ");
        P.cart.setNote(key, val);
        var box = document.getElementById("note-" + key); if (box) box.value = val;
        el.setAttribute("aria-pressed", String(!on));
      }
      else if (el.dataset.tip) P.cart.setTip(parseFloat(el.dataset.tip));
      else if (el.dataset.cat) selectCat(el.dataset.cat);
      else if (el.hasAttribute("data-open-cart")) openCart();
      else if (el.hasAttribute("data-close-cart")) closeCart();
      else if (el.dataset.filterLink) { e.preventDefault(); selectCat(el.dataset.filterLink, true); }
      else if (el.dataset.zoom) openLb([{ src: el.dataset.zoom, cap: el.dataset.cap }], 0);
      else if (el.dataset.gi) openLb(gallery.map(function (g) { return { src: IMG + g.src, cap: capText(g.cap) }; }), +el.dataset.gi);
      else if (el.dataset.lang) P.i18n.set(el.dataset.lang);
    });

    $("#open-cart").addEventListener("click", openCart);
    $("#close-cart").addEventListener("click", closeCart);
    scrim.addEventListener("click", closeCart);
    $("#to-checkout").addEventListener("click", function () { pickupTimes(); showStep("checkout"); $("#co-name").focus(); });
    $("#back-to-cart").addEventListener("click", function () { showStep("cart"); });
    $("#step-checkout").addEventListener("submit", placeOrder);
    $("#new-order").addEventListener("click", function () { showStep("cart"); });
    $("#lb-close").addEventListener("click", closeLb);
    $("#lb-prev").addEventListener("click", function () { stepLb(-1); });
    $("#lb-next").addEventListener("click", function () { stepLb(1); });
    $("#lightbox").addEventListener("click", function (e) { if (e.target.id === "lightbox") closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!$("#lightbox").hidden) { if (e.key === "Escape") closeLb(); if (e.key === "ArrowLeft") stepLb(-1); if (e.key === "ArrowRight") stepLb(1); return; }
      if (e.key === "Escape" && drawer.classList.contains("open")) closeCart();
    });

    document.addEventListener("cart:change", renderCart);
    $("#cart-list").addEventListener("input", function (e) {
      var key = e.target.dataset && e.target.dataset.note; if (!key) return;
      P.cart.setNote(key, e.target.value);
      $$('.chip[data-key="' + key + '"]').forEach(function (c) { c.setAttribute("aria-pressed", String(chipOn(e.target.value, P.quickNotes[+c.dataset.chip]))); });
    });
    document.addEventListener("lang:change", function () { renderAll(); renderGallery(); P.i18n.apply(); });
    ["auth:change", "settings:change", "menu:change"].forEach(function (ev) {
      document.addEventListener(ev, function () { renderAll(); applyOrderingUI(); prefill(); });
    });

    var header = $(".site-header");
    window.addEventListener("scroll", function () { header.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });
    window.addEventListener("resize", function () { if (!$("#lightbox").hidden) sizeLb(); });

    // Pull live prices from Google Sheets (if configured) and re-render.
    P.sheetSync.load().then(function (n) { if (n) { P.applyMenuOverrides(); renderAll(); } });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
