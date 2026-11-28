/* Small site-wide extras: announcement bar, mobile quick-action bar, and the
   structured data Google reads (restaurant, hours, menu with live prices). */
(function () {
  var P = window.PhoSure, C = P.config;
  var t = function (k) { return P.i18n.t(k); };
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var lang = function (o) { return o ? (o[P.i18n.lang] || o.en) : ""; };

  Object.assign(P.strings.en, { "ann.open": "Now open", "ann.hours": "Mon–Sat 10:30 AM – 8:30 PM", "ann.dir": "Get directions", "ann.close": "Close announcement", "mb.dir": "Directions", "mb.menu": "Menu", "mb.label": "Quick actions" });
  Object.assign(P.strings.vi, { "ann.open": "Đang mở cửa", "ann.hours": "Thứ 2–Thứ 7, 10:30 – 20:30", "ann.dir": "Chỉ đường", "ann.close": "Đóng thông báo", "mb.dir": "Chỉ đường", "mb.menu": "Thực đơn", "mb.label": "Thao tác nhanh" });

  /* ---------- announcement bar ---------- */
  var ANN_KEY = "phosure.ann.closed";
  function annText() {
    var A = C.announcement || {}, parts = [];
    if (A.newOwner) parts.push(lang(A.newOwnerText));
    parts.push(C.opening && C.opening.status === "soon" ? lang(C.opening.label) : t("ann.open") + " · " + t("ann.hours"));
    return parts.join(" · ");
  }
  function renderAnn() {
    var el = $("#announce"), A = C.announcement || {}; if (!el) return;
    var txt = annText(), closed = null;
    try { closed = localStorage.getItem(ANN_KEY); } catch (e) {}
    el.hidden = !A.show || closed === txt;
    document.body.classList.toggle("has-ann", !el.hidden);
    el.innerHTML = '<div class="wrap announce-inner"><span class="announce-dot" aria-hidden="true"></span><p>' + esc(txt) + "</p>" +
      '<a href="' + esc(C.maps.google) + '" target="_blank" rel="noopener">' + esc(t("ann.dir")) + " →</a>" +
      '<button type="button" class="announce-x" aria-label="' + esc(t("ann.close")) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    el.querySelector(".announce-x").onclick = function () { try { localStorage.setItem(ANN_KEY, txt); } catch (e) {} el.hidden = true; document.body.classList.remove("has-ann"); };
  }

  /* ---------- mobile quick-action bar ---------- */
  function renderBar() {
    var bar = $("#mbar"); if (!bar) return;
    bar.setAttribute("aria-label", t("mb.label"));
    bar.innerHTML =
      '<a class="mbar-btn" href="' + esc(C.maps.google) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>' + esc(t("mb.dir")) + "</a>" +
      '<a class="mbar-btn primary" href="#menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 7c0-1.5 1-2 1-3.5M13 7c0-1.5 1-2 1-3.5"/><path d="M8 20h8"/></svg>' + esc(t("mb.menu")) + "</a>";
  }
  function watchBar() {
    var bar = $("#mbar"); if (!bar) return;
    var tick = function () { bar.classList.toggle("show", window.scrollY > 320); };
    window.addEventListener("scroll", tick, { passive: true }); window.addEventListener("resize", tick); tick();
  }

  /* ---------- structured data for Google ---------- */
  function ldData() {
    var url = C.siteUrl || location.href.split("#")[0], days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var hours = [];
    Object.keys(C.hours).forEach(function (d) { var h = C.hours[d]; if (h) hours.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days[+d], opens: h[0], closes: h[1] }); });
    var sections = P.categories.map(function (c) {
      var items = P.menu.filter(function (m) { return m.cat === c.id && !m.hidden; });
      if (!items.length) return null;
      return { "@type": "MenuSection", name: c.en, hasMenuItem: items.map(function (m) {
        return { "@type": "MenuItem", name: m.name, description: m.en + (m.desc && m.desc.en ? ". " + m.desc.en : ""),
          image: m.img ? url + "assets/img/" + m.img + "-lg.webp" : undefined,
          offers: { "@type": "Offer", price: m.price.toFixed(2), priceCurrency: "USD", availability: "https://schema.org/" + (m.soldOut ? "OutOfStock" : "InStock") } };
      }) };
    }).filter(Boolean);
    var a = C.address, social = C.social || {};
    return {
      "@context": "https://schema.org", "@type": "Restaurant", "@id": url + "#restaurant",
      name: C.name, url: url, image: [url + "assets/img/og.jpg"], servesCuisine: ["Vietnamese", "Pho"], priceRange: "$$",
      address: { "@type": "PostalAddress", streetAddress: a.street, addressLocality: a.city, addressRegion: a.region, postalCode: a.zip, addressCountry: a.country },
      telephone: C.phone || undefined, hasMap: C.maps.google,
      geo: C.maps.geo ? { "@type": "GeoCoordinates", latitude: C.maps.geo.lat, longitude: C.maps.geo.lng } : undefined, openingHoursSpecification: hours,
      sameAs: [social.facebook, social.instagram].filter(Boolean), acceptsReservations: false,
      hasMenu: { "@type": "Menu", name: "Menu", url: url + "#menu", hasMenuSection: sections }
    };
  }
  P.ldData = ldData;
  function renderLd() {
    var s = document.getElementById("ld-restaurant");
    if (!s) { s = document.createElement("script"); s.type = "application/ld+json"; s.id = "ld-restaurant"; document.head.appendChild(s); }
    s.textContent = JSON.stringify(ldData());
  }

  function init() {
    renderAnn(); renderBar(); watchBar(); renderLd();
    document.addEventListener("lang:change", function () { renderAnn(); renderBar(); });
    document.addEventListener("settings:change", renderAnn);
    document.addEventListener("menu:change", renderLd);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
