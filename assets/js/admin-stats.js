/* Admin: revenue statistics (admin only) and order history (admin: any range + CSV; staff: today).
   Charts are plain SVG/HTML, no library. All days and hours are counted in the restaurant's time zone. */
(function () {
  var P = window.PhoSure, B = P.backend, C = P.config;
  var t = function (k, v) { return P.i18n.t(k, v); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  Object.assign(P.strings.en, {
    "adm.tStats": "Revenue", "adm.tHistory": "Order history",
    "st.title": "Revenue", "st.d": "Only admins can see this page. Days and hours follow San Antonio time.",
    "st.r7": "7 days", "st.r30": "30 days", "st.r90": "90 days", "st.r365": "12 months", "st.refresh": "Refresh",
    "st.sales": "Food sales", "st.salesHint": "Before tax and tip", "st.orders": "Orders", "st.aov": "Average order", "st.items": "Dishes sold",
    "st.vsPrev": "vs previous {n}", "st.noPrev": "No earlier data",
    "st.byDay": "Food sales by day", "st.byMonth": "Food sales by month", "st.top": "Best-selling dishes", "st.topD": "By food sales in this period",
    "st.byHour": "Busiest hours", "st.byHourD": "Number of orders by time of day", "st.byWeekday": "Orders by day of week",
    "st.money": "Money in", "st.mSales": "Food sales", "st.mTax": "Sales tax collected", "st.mTip": "Tips", "st.mTotal": "Total charged",
    "st.table": "Show as table", "st.colDate": "Date", "st.colOrders": "Orders", "st.colSales": "Food sales",
    "st.empty": "No orders in this period yet.", "st.capped": "Showing the latest {n} orders only.",
    "st.sample": "Add sample data", "st.sampleClear": "Remove sample data", "st.sampleNote": "Demo only: fills this browser with made-up orders so you can see the charts.",
    "st.qty": "{n} sold", "st.ordersN": "{n} orders",
    "hi.title": "Order history", "hi.today": "Today", "hi.search": "Search name, phone or order #", "hi.export": "Download CSV",
    "hi.more": "Load more", "hi.count": "{n} order(s) · {m} food sales", "hi.colTime": "Time", "hi.colOrder": "Order", "hi.colCustomer": "Customer",
    "hi.colItems": "Dishes", "hi.colTotal": "Total", "hi.colStatus": "Status", "hi.staffNote": "Staff see today's orders. Admins can see the full history.",
    "os.new": "New", "os.paid": "Paid", "os.awaiting_payment": "Awaiting payment", "os.canceled": "Canceled", "os.done": "Picked up",
    "wd.0": "Sun", "wd.1": "Mon", "wd.2": "Tue", "wd.3": "Wed", "wd.4": "Thu", "wd.5": "Fri", "wd.6": "Sat"
  });
  Object.assign(P.strings.vi, {
    "adm.tStats": "Doanh thu", "adm.tHistory": "Lịch sử đơn",
    "st.title": "Doanh thu", "st.d": "Chỉ quản trị xem được trang này. Ngày giờ tính theo giờ San Antonio.",
    "st.r7": "7 ngày", "st.r30": "30 ngày", "st.r90": "90 ngày", "st.r365": "12 tháng", "st.refresh": "Làm mới",
    "st.sales": "Tiền món", "st.salesHint": "Chưa gồm thuế và tip", "st.orders": "Số đơn", "st.aov": "Trung bình mỗi đơn", "st.items": "Số món đã bán",
    "st.vsPrev": "so với {n} trước đó", "st.noPrev": "Chưa có dữ liệu kỳ trước",
    "st.byDay": "Tiền món theo ngày", "st.byMonth": "Tiền món theo tháng", "st.top": "Món bán chạy", "st.topD": "Xếp theo tiền món trong kỳ",
    "st.byHour": "Giờ đông khách", "st.byHourD": "Số đơn theo giờ trong ngày", "st.byWeekday": "Số đơn theo thứ",
    "st.money": "Tổng thu", "st.mSales": "Tiền món", "st.mTax": "Thuế đã thu", "st.mTip": "Tip", "st.mTotal": "Tổng khách trả",
    "st.table": "Xem dạng bảng", "st.colDate": "Ngày", "st.colOrders": "Số đơn", "st.colSales": "Tiền món",
    "st.empty": "Chưa có đơn nào trong khoảng này.", "st.capped": "Chỉ tính {n} đơn gần nhất.",
    "st.sample": "Tạo dữ liệu mẫu", "st.sampleClear": "Xóa dữ liệu mẫu", "st.sampleNote": "Chỉ có ở bản demo: tạo đơn giả trong trình duyệt này để xem thử biểu đồ.",
    "st.qty": "{n} phần", "st.ordersN": "{n} đơn",
    "hi.title": "Lịch sử đơn", "hi.today": "Hôm nay", "hi.search": "Tìm tên, số điện thoại hoặc mã đơn", "hi.export": "Tải file CSV",
    "hi.more": "Tải thêm", "hi.count": "{n} đơn · tiền món {m}", "hi.colTime": "Thời gian", "hi.colOrder": "Mã đơn", "hi.colCustomer": "Khách",
    "hi.colItems": "Món", "hi.colTotal": "Tổng", "hi.colStatus": "Trạng thái", "hi.staffNote": "Nhân viên xem được đơn hôm nay. Quản trị xem được toàn bộ lịch sử.",
    "os.new": "Mới", "os.paid": "Đã thanh toán", "os.awaiting_payment": "Chờ thanh toán", "os.canceled": "Đã hủy", "os.done": "Đã lấy món",
    "wd.0": "CN", "wd.1": "T2", "wd.2": "T3", "wd.3": "T4", "wd.4": "T5", "wd.5": "T6", "wd.6": "T7"
  });

  /* ---------------------------------------------------------------- dates */
  var TZ = C.timezone || "America/Chicago";
  var partsFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" });
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function parts(d) {
    var o = {}; partsFmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { day: o.year + "-" + o.month + "-" + o.day, month: o.year + "-" + o.month, hour: +o.hour % 24, wd: WD[o.weekday] };
  }
  // Calendar math on "YYYY-MM-DD" keys in UTC, so daylight-saving changes never skip or repeat a day.
  function addDays(key, n) { var a = key.split("-"); var d = new Date(Date.UTC(+a[0], +a[1] - 1, +a[2] + n)); return d.toISOString().slice(0, 10); }
  function keyToUTC(key) { var a = key.split("-"); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])); }
  function locale() { return P.i18n.lang === "vi" ? "vi-VN" : "en-US"; }
  function dayLabel(key, long) { return keyToUTC(key).toLocaleDateString(locale(), long ? { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" } : { timeZone: "UTC", month: "numeric", day: "numeric" }); }
  function monthLabel(key) { return keyToUTC(key + "-01").toLocaleDateString(locale(), { timeZone: "UTC", month: "short", year: "2-digit" }); }
  function timeLabel(d) { return d.toLocaleString(locale(), { timeZone: TZ, month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" }); }

  /* --------------------------------------------------------------- money */
  var cur = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var cur0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  function money(n) { return cur.format(n || 0); }
  function moneyShort(n) { return n >= 10000 ? "$" + (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, "") + "K" : cur0.format(n); }
  function num(n) { return new Intl.NumberFormat("en-US").format(n); }

  // Orders that count as sales. Unpaid card orders and canceled orders are left out.
  function counts(o) { return o.status !== "canceled" && o.status !== "awaiting_payment"; }

  /* --------------------------------------------------------------- data */
  var CAP = 5000, cache = {};
  function fetchSince(from) {
    var k = from.toISOString();
    if (cache[k]) return Promise.resolve(cache[k]);
    var all = [];
    function page(after) {
      return B.queryOrders({ from: from, limit: 500, after: after }).then(function (r) {
        all = all.concat(r.items);
        if (r.cursor && all.length < CAP) return page(r.cursor);
        return { items: all, capped: !!r.cursor };
      });
    }
    return page(null).then(function (res) { cache[k] = res; return res; });
  }

  function summarize(orders, keys) {
    var inRange = {}; keys.forEach(function (k) { inRange[k] = true; });
    var s = { sales: 0, tax: 0, tip: 0, total: 0, orders: 0, items: 0, byKey: {}, byHour: [], byWd: [0, 0, 0, 0, 0, 0, 0], dishes: {} };
    for (var h = 0; h < 24; h++) s.byHour.push(0);
    orders.forEach(function (o) {
      if (!counts(o)) return;
      var p = parts(o.at);
      if (!inRange[p.day]) return;
      var tt = o.totals || {};
      s.orders++; s.sales += tt.subtotal || 0; s.tax += tt.tax || 0; s.tip += tt.tip || 0; s.total += tt.total || 0;
      var b = s.byKey[p.day] || (s.byKey[p.day] = { sales: 0, orders: 0 }); b.sales += tt.subtotal || 0; b.orders++;
      s.byHour[p.hour]++; s.byWd[p.wd]++;
      (o.lines || []).forEach(function (l) {
        s.items += l.qty || 0;
        var d = s.dishes[l.id] || (s.dishes[l.id] = { name: l.name, qty: 0, sales: 0 }); d.qty += l.qty || 0; d.sales += (l.qty || 0) * (l.price || 0);
      });
    });
    return s;
  }

  /* -------------------------------------------------------------- charts */
  function niceMax(v) {
    if (v <= 0) return 4;
    var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
    var step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return step * p;
  }

  // Single-series column chart. data: [{ label, value, tip }]
  function columns(host, data, opt) {
    opt = opt || {};
    var W = Math.max(260, host.clientWidth || 600), H = opt.height || 220;
    var L = 46, R = 8, T = 18, Bm = 26, iw = W - L - R, ih = H - T - Bm;
    var max = Math.max.apply(null, data.map(function (d) { return d.value; }).concat([0]));
    var top = niceMax(max), ticks = 4, fmt = opt.fmt || num;
    if (!opt.money) { // whole-number steps for counts: 0, 10, 20, 30, 40
      var raw = Math.max(1, max / ticks), pw = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / pw;
      top = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pw * ticks;
    }
    var band = iw / Math.max(1, data.length), bw = Math.max(2, Math.min(24, band - 2));
    var every = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(iw / (opt.labelW || 44)))));
    var y = function (v) { return T + ih - (v / top) * ih; };
    var g = ['<svg class="ch-svg" viewBox="0 0 ' + W + " " + H + '" width="100%" height="' + H + '" role="img" aria-label="' + esc(opt.title || "") + '">'];
    for (var i = 0; i <= ticks; i++) {
      var v = top * i / ticks, yy = Math.round(y(v)) + 0.5;
      g.push('<line class="ch-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/>');
      g.push('<text class="ch-tick" x="' + (L - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc(opt.money ? moneyShort(v) : num(Math.round(v * 10) / 10)) + "</text>");
    }
    var maxI = -1; data.forEach(function (d, k) { if (d.value > 0 && (maxI < 0 || d.value > data[maxI].value)) maxI = k; });
    data.forEach(function (d, k) {
      var cx = L + band * k + band / 2, x = cx - bw / 2, y0 = T + ih, y1 = y(d.value), h = y0 - y1, r = Math.min(4, bw / 2, h);
      if (h > 0.5) g.push('<path class="ch-bar" data-i="' + k + '" d="M' + x + "," + y0 + "V" + (y1 + r) + "Q" + x + "," + y1 + " " + (x + r) + "," + y1 + "H" + (x + bw - r) + "Q" + (x + bw) + "," + y1 + " " + (x + bw) + "," + (y1 + r) + "V" + y0 + 'Z"/>');
      if (k % every === 0) g.push('<text class="ch-tick" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(d.label) + "</text>");
      if (k === maxI) g.push('<text class="ch-val" x="' + cx + '" y="' + (y1 - 6) + '" text-anchor="' + (k > data.length - 3 ? "end" : k < 2 ? "start" : "middle") + '">' + esc(fmt(d.value)) + "</text>");
      g.push('<rect class="ch-hit" data-i="' + k + '" x="' + (L + band * k) + '" y="' + T + '" width="' + band + '" height="' + ih + '"/>');
    });
    g.push('<line class="ch-axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ih + 0.5) + '" y2="' + (T + ih + 0.5) + '"/></svg>');
    host.innerHTML = g.join("") + '<div class="ch-tip" hidden></div>';
    var tip = $(".ch-tip", host), svg = $("svg", host);
    function show(e) {
      var hit = e.target.closest && e.target.closest(".ch-hit");
      host.querySelectorAll(".ch-bar.on").forEach(function (b) { b.classList.remove("on"); });
      if (!hit) { tip.hidden = true; return; }
      var k = +hit.dataset.i, d = data[k], bar = host.querySelector('.ch-bar[data-i="' + k + '"]');
      if (bar) bar.classList.add("on");
      tip.innerHTML = d.tip; tip.hidden = false;
      var scale = svg.getBoundingClientRect().width / W, cx = (L + band * k + band / 2) * scale;
      var tw = tip.offsetWidth, hw = host.clientWidth;
      tip.style.left = Math.max(0, Math.min(hw - tw, cx - tw / 2)) + "px";
      tip.style.top = Math.max(0, (y(d.value) * scale) - tip.offsetHeight - 10) + "px";
    }
    svg.addEventListener("pointermove", show);
    svg.addEventListener("pointerdown", show);
    svg.addEventListener("pointerleave", function () { tip.hidden = true; host.querySelectorAll(".ch-bar.on").forEach(function (b) { b.classList.remove("on"); }); });
  }

  // Horizontal bars, values labeled at the tip.
  function hbars(rows, fmt, sub) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat([1]));
    return '<ol class="hb">' + rows.map(function (r) {
      return '<li><span class="hb-name">' + esc(r.label) + '</span><span class="hb-val">' + esc(fmt(r.value)) + (sub ? ' <small>· ' + esc(sub(r)) + "</small>" : "") + "</span>" +
        '<span class="hb-track"><span class="hb-bar" style="width:' + (r.value / max * 100).toFixed(1) + '%"></span></span></li>';
    }).join("") + "</ol>";
  }

  /* --------------------------------------------------------------- stats */
  var range = "30", lastStats = null;
  function tile(label, value, prev, hint, fmt, n) {
    var delta = "";
    if (prev > 0) {
      var pct = (value - prev) / prev * 100, up = pct >= 0;
      delta = '<span class="kpi-delta ' + (up ? "up" : "down") + '">' + (up ? "▲ " : "▼ ") + Math.abs(pct).toFixed(0) + "% " + esc(t("st.vsPrev", { n: n })) + "</span>";
    } else delta = '<span class="kpi-delta">' + esc(t("st.noPrev")) + "</span>";
    return '<div class="kpi"><span class="kpi-label">' + esc(label) + '</span><strong class="kpi-value">' + esc(fmt(value)) + "</strong>" + (hint ? '<span class="kpi-hint">' + esc(hint) + "</span>" : "") + delta + "</div>";
  }

  function renderStats(body) {
    var demo = B.state.mode === "demo";
    body.innerHTML =
      '<section class="adm-card"><div class="adm-head"><div><h3>' + t("st.title") + '</h3><p class="muted">' + t("st.d") + "</p></div>" +
      '<div class="seg" role="group">' + ["7", "30", "90", "365"].map(function (r) {
        return '<button type="button" class="seg-btn" data-range="' + r + '" aria-pressed="' + (r === range) + '">' + t("st.r" + r) + "</button>";
      }).join("") + '<button type="button" class="seg-btn" data-stats-refresh>' + t("st.refresh") + "</button></div></div>" +
      (demo ? '<div class="sample-row"><span class="muted">' + t("st.sampleNote") + '</span><button type="button" class="btn btn-ghost-dark" data-sample="add">' + t("st.sample") + '</button><button type="button" class="btn btn-ghost-dark" data-sample="clear">' + t("st.sampleClear") + "</button></div>" : "") +
      '</section><div id="stats-out" class="muted">' + t("adm.loading") + "</div>";
    var n = +range, today = parts(new Date()).day;
    var keys = []; for (var i = n - 1; i >= 0; i--) keys.push(addDays(today, -i));
    var prevKeys = []; for (var j = 2 * n - 1; j >= n; j--) prevKeys.push(addDays(today, -j));
    fetchSince(keyToUTC(prevKeys[0])).then(function (res) {
      lastStats = { res: res, keys: keys, prevKeys: prevKeys };
      drawStats();
    }).catch(function (er) { var o = $("#stats-out"); if (o) o.textContent = (er && er.message) || String(er); });
  }

  function drawStats() {
    var out = $("#stats-out"); if (!out || !lastStats) return;
    var res = lastStats.res, keys = lastStats.keys, s = summarize(res.items, keys), p = summarize(res.items, lastStats.prevKeys);
    var periodName = t("st.r" + range);
    if (!s.orders) { out.className = ""; out.innerHTML = '<section class="adm-card"><p class="muted">' + t("st.empty") + "</p></section>"; return; }
    var monthly = keys.length > 90, series;
    if (monthly) {
      var m = {}, order = [];
      keys.forEach(function (k) { var mk = k.slice(0, 7); if (!m[mk]) { m[mk] = { sales: 0, orders: 0 }; order.push(mk); } var b = s.byKey[k]; if (b) { m[mk].sales += b.sales; m[mk].orders += b.orders; } });
      series = order.map(function (mk) { return { key: mk, label: monthLabel(mk), long: monthLabel(mk), sales: m[mk].sales, orders: m[mk].orders }; });
    } else {
      series = keys.map(function (k) { var b = s.byKey[k] || { sales: 0, orders: 0 }; return { key: k, label: dayLabel(k), long: dayLabel(k, true), sales: b.sales, orders: b.orders }; });
    }
    var top = Object.keys(s.dishes).map(function (id) { var d = s.dishes[id]; return { label: d.name, value: d.sales, qty: d.qty }; })
      .sort(function (a, b) { return b.value - a.value; }).slice(0, 10);
    var hours = [], h0 = 10, h1 = 21;
    s.byHour.forEach(function (c, h) { if (c && h < h0) h0 = h; if (c && h + 1 > h1) h1 = h + 1; });
    for (var h = h0; h < h1; h++) hours.push(h);
    var wdOrder = [1, 2, 3, 4, 5, 6, 0].filter(function (d) { return d !== 0 || s.byWd[0] > 0; });

    out.className = "stats";
    out.innerHTML =
      (res.capped ? '<p class="note">' + t("st.capped", { n: num(CAP) }) + "</p>" : "") +
      '<div class="kpis">' +
        tile(t("st.sales"), s.sales, p.sales, t("st.salesHint"), money, periodName) +
        tile(t("st.orders"), s.orders, p.orders, "", num, periodName) +
        tile(t("st.aov"), s.sales / s.orders, p.orders ? p.sales / p.orders : 0, t("st.salesHint"), money, periodName) +
        tile(t("st.items"), s.items, p.items, "", num, periodName) +
      "</div>" +
      '<section class="adm-card"><h3>' + t(monthly ? "st.byMonth" : "st.byDay") + '</h3><div class="ch" id="ch-days"></div>' +
        '<details class="ch-table"><summary>' + t("st.table") + '</summary><div class="table-wrap"><table class="adm-table"><thead><tr><th>' + t("st.colDate") + "</th><th>" + t("st.colOrders") + "</th><th>" + t("st.colSales") + "</th></tr></thead><tbody>" +
        series.slice().reverse().map(function (d) { return "<tr><td>" + esc(d.long) + '</td><td class="r">' + num(d.orders) + '</td><td class="r">' + money(d.sales) + "</td></tr>"; }).join("") +
        "</tbody></table></div></details></section>" +
      '<div class="stats-2">' +
        '<section class="adm-card"><h3>' + t("st.top") + '</h3><p class="muted">' + t("st.topD") + "</p>" + hbars(top, money, function (r) { return t("st.qty", { n: num(r.qty) }); }) + "</section>" +
        '<section class="adm-card"><h3>' + t("st.money") + '</h3><dl class="money-list">' +
          "<div><dt>" + t("st.mSales") + "</dt><dd>" + money(s.sales) + "</dd></div>" +
          "<div><dt>" + t("st.mTax") + "</dt><dd>" + money(s.tax) + "</dd></div>" +
          "<div><dt>" + t("st.mTip") + "</dt><dd>" + money(s.tip) + "</dd></div>" +
          '<div class="total"><dt>' + t("st.mTotal") + "</dt><dd>" + money(s.total) + "</dd></div></dl></section>" +
      "</div>" +
      '<div class="stats-2">' +
        '<section class="adm-card"><h3>' + t("st.byHour") + '</h3><p class="muted">' + t("st.byHourD") + '</p><div class="ch" id="ch-hours"></div></section>' +
        '<section class="adm-card"><h3>' + t("st.byWeekday") + '</h3><div class="ch" id="ch-wd"></div></section>' +
      "</div>";

    columns($("#ch-days"), series.map(function (d) {
      return { label: d.label, value: Math.round(d.sales * 100) / 100, tip: "<strong>" + esc(d.long) + "</strong><br>" + money(d.sales) + " · " + t("st.ordersN", { n: num(d.orders) }) };
    }), { money: true, fmt: moneyShort, labelW: monthly ? 54 : 46, title: t("st.byDay") });
    var hLabel = function (h) { var d = new Date(Date.UTC(2020, 0, 1, h)); return d.toLocaleTimeString(locale(), { timeZone: "UTC", hour: "numeric" }); };
    columns($("#ch-hours"), hours.map(function (h) {
      return { label: hLabel(h), value: s.byHour[h], tip: "<strong>" + esc(hLabel(h)) + "–" + esc(hLabel(h + 1)) + "</strong><br>" + t("st.ordersN", { n: num(s.byHour[h]) }) };
    }), { height: 190, labelW: 40, title: t("st.byHour") });
    columns($("#ch-wd"), wdOrder.map(function (d) {
      return { label: t("wd." + d), value: s.byWd[d], tip: "<strong>" + esc(t("wd." + d)) + "</strong><br>" + t("st.ordersN", { n: num(s.byWd[d]) }) };
    }), { height: 190, labelW: 30, title: t("st.byWeekday") });
  }

  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if ($("#stats-out.stats")) drawStats(); }, 200); });

  /* ------------------------------------------------------------- history */
  var hRange = "1", hItems = [], hCursor = null, hQuery = "";
  function statusBadge(s) { s = s || "new"; return '<span class="os os-' + esc(s) + '">' + esc(t("os." + s)) + "</span>"; }
  function linesText(o, vi) { return (o.lines || []).map(function (l) { var n = vi ? (l.noteVi || l.note) : l.note; return l.qty + "× " + l.name + (n ? " (" + n + ")" : ""); }).join("; "); }

  function renderHistory(body) {
    var admin = B.isAdmin;
    if (!admin) hRange = "1";
    var opts = admin ? ["1", "7", "30", "90", "all"] : ["1"];
    body.innerHTML = '<section class="adm-card"><div class="adm-head"><div><h3>' + t("hi.title") + "</h3>" + (admin ? "" : '<p class="muted">' + t("hi.staffNote") + "</p>") + "</div>" +
      (admin ? '<button type="button" class="btn btn-ghost-dark" id="hist-csv" disabled>' + t("hi.export") + "</button>" : "") + "</div>" +
      '<div class="hist-tools"><div class="seg" role="group">' + opts.map(function (r) {
        var lab = r === "1" ? t("hi.today") : r === "all" ? (P.i18n.lang === "vi" ? "Tất cả" : "All") : t("st.r" + r);
        return '<button type="button" class="seg-btn" data-hrange="' + r + '" aria-pressed="' + (r === hRange) + '">' + lab + "</button>";
      }).join("") + '</div><input type="search" id="hist-q" class="hist-q" placeholder="' + esc(t("hi.search")) + '" value="' + esc(hQuery) + '" aria-label="' + esc(t("hi.search")) + '"></div>' +
      '<p class="muted" id="hist-sum"></p><div id="hist-list" class="muted">' + t("adm.loading") + '</div><button type="button" class="btn btn-ghost-dark" id="hist-more" hidden>' + t("hi.more") + "</button></section>";
    hItems = []; hCursor = null; loadHistory();
  }
  function histFrom() {
    if (hRange === "all") return new Date(0);
    return keyToUTC(addDays(parts(new Date()).day, -(+hRange - 1)));
  }
  function loadHistory() {
    var from = histFrom(), btn = $("#hist-more"); if (btn) btn.disabled = true;
    B.queryOrders({ from: from, limit: 50, after: hCursor }).then(function (r) {
      var today = parts(new Date()).day, first = addDays(today, -(+hRange - 1));
      hItems = hItems.concat(r.items.filter(function (o) { return hRange === "all" || parts(o.at).day >= first; }));
      hCursor = r.cursor; drawHistory();
    }).catch(function (er) { var l = $("#hist-list"); if (l) l.textContent = (er && er.message) || String(er); });
  }
  function filtered() {
    var q = hQuery.trim().toLowerCase(), qd = q.replace(/\D/g, "");
    if (!q) return hItems;
    return hItems.filter(function (o) {
      var c = o.customer || {};
      return (c.name || "").toLowerCase().indexOf(q) > -1 || (o.ref || "").toLowerCase().indexOf(q.replace(/^#/, "")) > -1 ||
        (qd.length >= 3 && (c.phone || "").replace(/\D/g, "").indexOf(qd) > -1) || (o.email || "").toLowerCase().indexOf(q) > -1;
    });
  }
  function drawHistory() {
    var list = $("#hist-list"); if (!list) return;
    var rows = filtered(), sales = rows.reduce(function (a, o) { return a + (counts(o) ? ((o.totals && o.totals.subtotal) || 0) : 0); }, 0);
    $("#hist-sum").textContent = t("hi.count", { n: num(rows.length), m: money(sales) });
    var more = $("#hist-more"); more.hidden = !hCursor; more.disabled = false;
    var csv = $("#hist-csv"); if (csv) csv.disabled = !rows.length;
    if (!rows.length) { list.className = "muted"; list.textContent = t("adm.noOrders"); return; }
    list.className = "";
    list.innerHTML = '<div class="table-wrap"><table class="adm-table hist"><thead><tr><th>' + t("hi.colTime") + "</th><th>" + t("hi.colOrder") + "</th><th>" + t("hi.colCustomer") + "</th><th>" + t("hi.colItems") + '</th><th class="r">' + t("hi.colTotal") + "</th><th>" + t("hi.colStatus") + "</th></tr></thead><tbody>" +
      rows.map(function (o) {
        var c = o.customer || {};
        return '<tr><td class="nowrap">' + esc(timeLabel(o.at)) + '</td><td class="nowrap"><strong>#' + esc(o.ref) + "</strong></td><td>" + esc(c.name || "–") + '<br><small class="muted">' + esc(c.phone || "") + "</small></td>" +
          "<td>" + (o.lines || []).map(function (l) { var n = l.noteVi || l.note; return "<div>" + l.qty + "× " + esc(l.name) + (n ? ' <em class="line-note">' + esc(n) + "</em>" : "") + "</div>"; }).join("") +
          (o.notes ? '<small class="muted">' + esc(o.notes) + "</small>" : "") + "</td>" +
          '<td class="r nowrap">' + money(o.totals && o.totals.total) + "</td><td>" + statusBadge(o.status) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  function exportCSV() {
    var q = function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var head = ["date", "time", "order", "status", "name", "phone", "email", "pickup", "items", "notes", "subtotal", "tax", "tip", "total"];
    var rows = filtered().map(function (o) {
      var p = parts(o.at), c = o.customer || {}, tt = o.totals || {};
      var time = o.at.toLocaleTimeString("en-US", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
      return [p.day, time, o.ref, o.status || "new", c.name, c.phone, o.email, o.pickupLabel, linesText(o, true), o.notes, (tt.subtotal || 0).toFixed(2), (tt.tax || 0).toFixed(2), (tt.tip || 0).toFixed(2), (tt.total || 0).toFixed(2)].map(q).join(",");
    });
    var blob = new Blob(["﻿" + head.join(",") + "\n" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "pho-sure-orders-" + parts(new Date()).day + ".csv"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* -------------------------------------------------------------- events */
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-range],[data-stats-refresh],[data-sample],[data-hrange],#hist-more,#hist-csv");
    if (!el || !el.closest("#admin")) return;
    var body = $("#admin-body");
    if (el.dataset.range) { range = el.dataset.range; renderStats(body); }
    else if (el.hasAttribute("data-stats-refresh")) { cache = {}; renderStats(body); }
    else if (el.dataset.sample) {
      el.disabled = true;
      (el.dataset.sample === "add" ? B.seedSampleOrders(sampleOrders()) : B.clearSampleOrders()).then(function () { cache = {}; renderStats(body); });
    }
    else if (el.dataset.hrange) { hRange = el.dataset.hrange; renderHistory(body); }
    else if (el.id === "hist-more") loadHistory();
    else if (el.id === "hist-csv") exportCSV();
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "hist-q") { hQuery = e.target.value; drawHistory(); }
  });

  /* --------------------------------------------------- demo sample orders */
  function sampleOrders() {
    var names = ["Linh", "Mike", "Trang", "Carlos", "Ashley", "Minh", "David", "Hoa", "Jessica", "Tuan", "Maria", "Kevin"];
    var weight = { "pho-dac-biet": 9, "pho-tai": 6, "bun-bo-hue": 5, "com-tam": 5, "goi-cuon": 6, "cha-gio": 5, "hu-tieu": 4, "bun-thit-nuong": 5 };
    var menu = P.menu.filter(function (m) { return !m.soldOut; });
    var pool = []; menu.forEach(function (m) { for (var i = 0; i < (weight[m.id] || 2); i++) pool.push(m); });
    var hourW = [10, 11, 11, 11, 12, 12, 12, 12, 13, 13, 14, 15, 16, 17, 17, 18, 18, 18, 18, 19, 19, 20];
    var rnd = function (n) { return Math.floor(Math.random() * n); };
    var out = [], now = Date.now();
    for (var d = 0; d < 200; d++) {
      var day = new Date(now - d * 86400000), wd = parts(day).wd;
      if (wd === 0) continue; // closed Sundays
      var n = Math.round((6 + (wd >= 5 ? 6 : 0) + rnd(6)) * (1 - d / 500));
      for (var k = 0; k < n; k++) {
        var at = new Date(day);
        var hp = parts(at), shift = hourW[rnd(hourW.length)] - hp.hour;
        at = new Date(at.getTime() + shift * 3600000 + (rnd(60) - at.getMinutes()) * 60000);
        if (at.getTime() > now) continue;
        var lines = [], nl = 1 + rnd(3);
        for (var j = 0; j < nl; j++) { var m = pool[rnd(pool.length)]; lines.push({ id: m.id, name: m.name, qty: 1 + (Math.random() < .25 ? 1 : 0), price: m.price, note: Math.random() < .2 ? "Không hành" : "" }); }
        var sub = Math.round(lines.reduce(function (a, l) { return a + l.qty * l.price; }, 0) * 100) / 100;
        var tax = Math.round(sub * C.ordering.taxRate * 100) / 100, tip = Math.round(sub * [0, .1, .15, .2][rnd(4)] * 100) / 100;
        out.push({
          id: "PS-" + (at.getTime().toString(36).slice(-5) + k).toUpperCase(), sample: true, uid: "sample", status: Math.random() < .03 ? "canceled" : "paid",
          customer: { name: names[rnd(names.length)], phone: "210555" + String(1000 + rnd(9000)) }, pickupLabel: "ASAP", notes: "",
          lines: lines, totals: { subtotal: sub, tax: tax, tip: tip, total: Math.round((sub + tax + tip) * 100) / 100 }, createdAt: at.toISOString()
        });
      }
    }
    return out;
  }

  P.adminStats = { renderStats: renderStats, renderHistory: renderHistory };
})();
