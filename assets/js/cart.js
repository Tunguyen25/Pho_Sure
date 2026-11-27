/* Cart state. Kept in this browser only (localStorage) until checkout. */
window.PhoSure = window.PhoSure || {};

PhoSure.cart = (function () {
  var KEY = "phosure.cart.v1";
  var state = { lines: {}, tip: 0.15 };
  try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.lines) state = s; } catch (e) {}

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("cart:change"));
  }
  function item(id) { return PhoSure.menu.find(function (m) { return m.id === id; }); }
  function round(n) { return Math.round(n * 100) / 100; }

  return {
    add: function (id, n) { state.lines[id] = (state.lines[id] || 0) + (n || 1); save(); },
    set: function (id, qty) { if (qty <= 0) delete state.lines[id]; else state.lines[id] = qty; save(); },
    clear: function () { state.lines = {}; save(); },
    setTip: function (p) { state.tip = p; save(); },
    get tip() { return state.tip; },
    lines: function () {
      return Object.keys(state.lines).map(function (id) {
        var it = item(id);
        return it && !it.soldOut ? { id: id, item: it, qty: state.lines[id], total: round(it.price * state.lines[id]) } : null;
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
