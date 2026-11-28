/* "Our story" poster carousel: one real photo plus menu posters built from the dish photos.
   Names and prices come from the live menu, so admin price changes show up here too.
   Swipe/drag, arrows, dots, keyboard; autoplays only while on screen and never with reduced motion. */
(function () {
  var P = window.PhoSure;
  var t = function (k) { return P.i18n.t(k); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var IMG = "assets/img/";

  Object.assign(P.strings.en, {
    "pc.label": "Posters", "pc.prev": "Previous poster", "pc.next": "Next poster", "pc.goto": "Poster {n}",
    "pc.see": "See these dishes", "pc.sold": "Sold out",
    "pc.photoCap": "Fresh from our kitchen",
    "pc.pho": "Pho", "pc.phoD": "Beef & chicken pho, herbs on the side",
    "pc.noodle": "Noodle soups", "pc.noodleD": "Southern & Hue-style bowls",
    "pc.rice": "Rice plates", "pc.riceD": "Grilled pork, broken rice & more",
    "pc.starters": "Starters", "pc.startersD": "Made for sharing",
    "pc.comfort": "Comfort plates", "pc.comfortD": "Slow-cooked stews & fried rice"
  });
  Object.assign(P.strings.vi, {
    "pc.label": "Poster", "pc.prev": "Poster trước", "pc.next": "Poster sau", "pc.goto": "Poster {n}",
    "pc.see": "Xem các món này", "pc.sold": "Tạm hết",
    "pc.photoCap": "Món ngon từ bếp nhà",
    "pc.pho": "Phở", "pc.phoD": "Phở bò & phở gà, kèm rau thơm",
    "pc.noodle": "Món nước", "pc.noodleD": "Hủ tiếu, bún bò & bánh canh",
    "pc.rice": "Cơm", "pc.riceD": "Cơm tấm, sườn nướng & gà rô ti",
    "pc.starters": "Khai vị", "pc.startersD": "Gọi chung cho cả bàn",
    "pc.comfort": "Món đậm đà", "pc.comfortD": "Bò kho, cà ri & cơm chiên"
  });

  var POSTERS = [
    { photo: "table-spread.jpg" },
    { key: "pho", cat: "pho", hero: "pho-dac-biet", dishes: ["pho-dac-biet", "pho-tai-nam-bo-vien", "pho-ga"], steam: true },
    { key: "noodle", cat: "hu-tieu", hero: "hu-tieu-nam-vang", dishes: ["bun-bo-hue", "hu-tieu-nam-vang", "banh-canh-gio-heo"], steam: true },
    { key: "rice", cat: "com", hero: "com-tam-dac-biet", dishes: ["com-tam-dac-biet", "com-tam-suon-cha-trung", "com-dui-ga"] },
    { key: "starters", cat: "appetizers", hero: "goi-cuon", dishes: ["goi-cuon", "cha-gio", "canh-ga"] },
    { key: "comfort", cat: "other", hero: "bo-kho", dishes: ["bo-kho", "ca-ri-ga", "com-chien"], steam: true }
  ];

  var root, track, dots, idx = 0, timer = null, visible = false, hovering = false;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dish = function (id) { return P.menu.find(function (m) { return m.id === id; }); };
  var money = function (n) { return "$" + n.toFixed(2); };

  function slideHTML(p, i) {
    if (p.photo) {
      return '<div class="pc-slide pc-photo" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " / " + POSTERS.length + '">' +
        '<img src="' + IMG + p.photo + '" alt="Spring rolls, egg rolls, chicken wings, chicken curry and beef stew on a wooden table" draggable="false">' +
        "</div>";
    }
    var hero = dish(p.hero) || {};
    var rows = p.dishes.map(dish).filter(Boolean).map(function (m, k) {
      return '<li style="--k:' + k + '"' + (m.no ? "" : ' class="no-num"') + ">" + (m.no ? '<span class="pc-no">' + String(m.no).padStart(2, "0") + "</span>" : "") +
        '<span class="pc-name"><strong>' + esc(m.name) + "</strong><small>" + esc(m.en) + "</small></span>" +
        '<span class="pc-dots-leader" aria-hidden="true"></span><span class="pc-price">' + (m.soldOut ? esc(t("pc.sold")) : money(m.price)) + "</span></li>";
    }).join("");
    return '<div class="pc-slide pc-poster pc-' + p.key + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " / " + POSTERS.length + ": " + esc(t("pc." + p.key)) + '">' +
      '<div class="pc-glow" aria-hidden="true"></div>' +
      '<p class="pc-brand">Pho Sure and Cafe</p>' +
      '<h3 class="pc-title">' + esc(t("pc." + p.key)) + "</h3>" +
      '<p class="pc-sub">' + esc(t("pc." + p.key + "D")) + "</p>" +
      '<div class="pc-hero"><span class="pc-ring" aria-hidden="true"></span>' +
        '<img src="' + IMG + p.hero + '.jpg" srcset="' + IMG + p.hero + ".jpg 480w, " + IMG + p.hero + '-lg.jpg 1000w" sizes="(min-width: 900px) 300px, 60vw" alt="' + esc(hero.name || "") + '" draggable="false">' +
        (p.steam ? '<svg class="pc-steam" viewBox="0 0 80 60" aria-hidden="true"><path d="M24 58c-6-10 6-14 0-26S30 12 24 2"/><path d="M40 58c-6-10 6-14 0-26S46 12 40 2"/><path d="M56 58c-6-10 6-14 0-26S62 12 56 2"/></svg>' : "") +
      "</div>" +
      '<ul class="pc-list">' + rows + "</ul>" +
      '<a class="pc-cta" href="#menu" data-filter-link="' + p.cat + '">' + esc(t("pc.see")) + " →</a></div>";
  }

  function render() {
    root = $("#posters"); if (!root) return;
    track = $(".pc-track", root); dots = $(".pc-dots", root);
    track.innerHTML = POSTERS.map(slideHTML).join("");
    dots.innerHTML = POSTERS.map(function (_, i) {
      return '<button type="button" class="pc-dot" data-pc="' + i + '" aria-label="' + esc(t("pc.goto").replace("{n}", i + 1)) + '"></button>';
    }).join("");
    $(".pc-prev", root).setAttribute("aria-label", t("pc.prev"));
    $(".pc-next", root).setAttribute("aria-label", t("pc.next"));
    root.setAttribute("aria-label", t("pc.label"));
    go(idx, true);
  }

  function go(i, instant) {
    var n = POSTERS.length; idx = (i + n) % n;
    track.style.transition = instant ? "none" : "";
    track.style.transform = "translate3d(" + (-idx * 100) + "%,0,0)";
    track.querySelectorAll(".pc-slide").forEach(function (s, k) {
      s.classList.toggle("is-active", k === idx);
      s.setAttribute("aria-hidden", String(k !== idx));
      s.querySelectorAll("a").forEach(function (a) { a.tabIndex = k === idx ? 0 : -1; });
    });
    dots.querySelectorAll(".pc-dot").forEach(function (d, k) { d.setAttribute("aria-current", String(k === idx)); });
    if (instant) { track.offsetWidth; track.style.transition = ""; }
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (reduce || !visible || hovering || dragging) return;
    timer = setTimeout(function () { go(idx + 1); }, 5500);
  }

  /* drag / swipe */
  var justDragged = false, dragging = false, startX = 0, startY = 0, dx = 0, startT = 0, axis = null, pid = null;
  function down(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest(".pc-nav,.pc-dot,.pc-cta")) return;
    dragging = true; axis = null; startX = e.clientX; startY = e.clientY; dx = 0; startT = Date.now(); pid = e.pointerId;
    clearTimeout(timer);
  }
  function move(e) {
    if (!dragging || e.pointerId !== pid) return;
    var mx = e.clientX - startX, my = e.clientY - startY;
    if (!axis) { if (Math.abs(mx) < 6 && Math.abs(my) < 6) return; axis = Math.abs(mx) > Math.abs(my) ? "x" : "y"; if (axis === "x") { root.setPointerCapture(pid); root.classList.add("dragging"); } }
    if (axis !== "x") return;
    e.preventDefault();
    dx = mx;
    var w = root.clientWidth, edge = (idx === 0 && dx > 0) || (idx === POSTERS.length - 1 && dx < 0) ? 0.35 : 1;
    track.style.transition = "none";
    track.style.transform = "translate3d(calc(" + (-idx * 100) + "% + " + (dx * edge) + "px),0,0)";
  }
  function up() {
    if (!dragging) return;
    dragging = false; root.classList.remove("dragging");
    if (axis === "x") {
      var w = root.clientWidth, v = Math.abs(dx) / Math.max(1, Date.now() - startT);
      track.style.transition = "";
      if (Math.abs(dx) > w * 0.18 || (v > 0.5 && Math.abs(dx) > 20)) {
        var next = idx + (dx < 0 ? 1 : -1);
        go(Math.max(0, Math.min(POSTERS.length - 1, next)));
      } else go(idx);
      // a drag should not also count as a click on a link inside the poster
      justDragged = true; setTimeout(function () { justDragged = false; }, 60);
    } else schedule();
    axis = null;
  }

  function init() {
    root = $("#posters"); if (!root) return;
    render();
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move, { passive: false });
    root.addEventListener("pointerup", up); root.addEventListener("pointercancel", up);
    root.addEventListener("click", function (e) { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    root.addEventListener("click", function (e) {
      var b = e.target.closest(".pc-prev,.pc-next,.pc-dot"); if (!b) return;
      if (b.classList.contains("pc-prev")) go(idx - 1);
      else if (b.classList.contains("pc-next")) go(idx + 1);
      else go(+b.dataset.pc);
    });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
    });
    root.addEventListener("mouseenter", function () { hovering = true; clearTimeout(timer); });
    root.addEventListener("mouseleave", function () { hovering = false; schedule(); });
    root.addEventListener("focusin", function () { hovering = true; clearTimeout(timer); });
    root.addEventListener("focusout", function () { hovering = false; schedule(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; schedule(); }, { threshold: 0.4 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(timer); else schedule(); });
    ["lang:change", "menu:change"].forEach(function (ev) { document.addEventListener(ev, render); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
