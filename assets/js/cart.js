/* Cart state. Kept in this browser only (localStorage) until checkout.
   Each line is one dish + its own note ("no onions", "less fat"…). The same dish with a
   different note is a separate line, so the kitchen sees exactly which bowl gets what. */
window.PhoSure = window.PhoSure || {};

PhoSure.cart = (function () {
  var KEY = "phosure.cart.v2";
  var state = { items: [], tip: 0.15 };
  try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && Array.isArray(s.items)) state = s; } catch (e) {}

  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function save() { persist(); document.dispatchEvent(new CustomEvent("cart:change")); }
  function item(id) { return PhoSure.menu.find(function (m) { return m.id === id; }); }
  function round(n) { return Math.round(n * 100) / 100; }
  function find(key) { return state.items.find(function (l) { return l.key === key; }); }
  var newKey = function () { return "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };

  return {
    // Adds one of a dish: bumps the existing line that has no note yet, otherwise starts a new line.
    add: function (id) {
      var l = state.items.find(function (x) { return x.id === id && !x.note; });
      if (l) l.qty += 1; else state.items.push({ key: newKey(), id: id, qty: 1, note: "" });
      save();
    },
    setQty: function (key, qty) {
      var l = find(key); if (!l) return;
      if (qty <= 0) state.items = state.items.filter(function (x) { return x.key !== key; }); else l.qty = Math.min(qty, 50);
      save();
    },
    // Saved without re-rendering so typing in the note box keeps focus.
    setNote: function (key, note) { var l = find(key); if (l) { l.note = String(note || "").slice(0, 160); persist(); } },
    clear: function () { state.items = []; save(); },
    setTip: function (p) { state.tip = p; save(); },
    get tip() { return state.tip; },
    lines: function () {
      return state.items.map(function (l) {
        var it = item(l.id);
        return it && !it.soldOut ? { key: l.key, id: l.id, item: it, qty: l.qty, note: l.note || "", total: round(it.price * l.qty) } : null;
      }).filter(Boolean);
    },
    count: function () { return this.lines().reduce(function (a, l) { return a + l.qty; }, 0); },
    totals: function () {
      var sub = round(this.lines().reduce(function (a, l) { return a + l.total; }, 0));
      var tax = round(sub * PhoSure.config.ordering.taxRate);
      var tip = round(sub * state.tip);
      return { subtotal: sub, tax: tax, tip: tip, total: round(sub + tax + tip) };
    }
  };
})();

PhoSure.money = function (n) { return "$" + n.toFixed(2); };

// Quick notes offered under each dish in the cart.
PhoSure.quickNotes = [
  { vi: "Không hành", en: "No onions" },
  { vi: "Không ngò", en: "No cilantro" },
  { vi: "Ít béo", en: "Less fat" },
  { vi: "Thêm cay", en: "Extra spicy" },
  { vi: "Không giá", en: "No bean sprouts" },
  { vi: "Nước để riêng", en: "Broth on the side" }
];
