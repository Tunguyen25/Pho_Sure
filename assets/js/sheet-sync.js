/* Reads live prices and availability from the owner's Google Sheet (published as CSV).
   Columns: id, so_menu, danh_muc, ten_mon, ten_tieng_anh, gia_usd, con_ban, mo_ta_en, mo_ta_vi
   Falls back silently to menu-data.js if the sheet isn't configured or can't be reached. */
window.PhoSure = window.PhoSure || {};

PhoSure.sheetSync = (function () {
  function parseCSV(text) {
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function catIdFromName(name) {
    var n = (name || "").trim().toLowerCase();
    var hit = PhoSure.categories.find(function (c) { return c.vi.toLowerCase() === n || c.en.toLowerCase() === n || c.id === n; });
    if (hit) return hit.id;
    // New category typed in the sheet (e.g. "Cafe & Đồ uống"): create it on the fly.
    var id = n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";
    PhoSure.categories.push({ id: id, vi: name.trim(), en: name.trim() });
    return id;
  }

  function merge(rows) {
    var head = rows.shift().map(function (h) { return h.trim().toLowerCase(); });
    var col = function (r, k) { var i = head.indexOf(k); return i < 0 ? "" : (r[i] || "").trim(); };
    var byId = {};
    PhoSure.menu.forEach(function (m) { byId[m.id] = m; });
    var out = [];
    rows.forEach(function (r) {
      var id = col(r, "id");
      if (!id) return;
      var price = parseFloat(col(r, "gia_usd").replace(/[^0-9.]/g, ""));
      if (isNaN(price)) return;
      var base = byId[id] || { id: id, img: null, desc: {} };
      var avail = col(r, "con_ban").toUpperCase();
      var no = parseInt(col(r, "so_menu"), 10);
      out.push(Object.assign({}, base, {
        no: isNaN(no) ? null : no,
        cat: col(r, "danh_muc") ? catIdFromName(col(r, "danh_muc")) : base.cat,
        name: col(r, "ten_mon") || base.name,
        en: col(r, "ten_tieng_anh") || base.en,
        price: price,
        soldOut: avail === "FALSE" || avail === "0" || avail === "NO",
        desc: { en: col(r, "mo_ta_en") || (base.desc && base.desc.en) || "", vi: col(r, "mo_ta_vi") || (base.desc && base.desc.vi) || "" }
      }));
    });
    if (out.length) PhoSure.menu = out;
    return out.length;
  }

  function load() {
    var url = PhoSure.config.menuSheetCsvUrl;
    if (!url || window.PHO_SURE_PREVIEW) return Promise.resolve(0);
    var bust = (url.indexOf("?") > -1 ? "&" : "?") + "t=" + Math.floor(Date.now() / 300000); // refresh every 5 min
    return fetch(url + bust)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (txt) { return merge(parseCSV(txt)); })
      .catch(function (e) { console.warn("[PhoSure] menu sheet unavailable, using built-in menu", e); return 0; });
  }

  return { load: load, parseCSV: parseCSV };
})();
