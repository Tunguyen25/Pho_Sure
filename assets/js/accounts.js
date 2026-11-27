/* Account modal (sign up with email verification, sign in, reset) and the Admin panel. */
(function () {
  var P = window.PhoSure, B = P.backend;
  var t = function (k, v) { return P.i18n.t(k, v); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ROLES = ["customer", "staff", "admin"];

  function errMsg(e) {
    var c = (e && (e.code || e.message)) || "";
    if (/email-already-in-use/.test(c)) return t("err.inUse");
    if (/weak-password/.test(c)) return t("err.weak");
    if (/invalid-email/.test(c)) return t("err.email");
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return t("err.cred");
    if (/too-many-requests/.test(c)) return t("err.many");
    if (/permission-denied|insufficient/.test(c)) return t("err.perm");
    return t("err.generic");
  }

  /* =========================== account modal =========================== */
  var modal, view = "signin", lastFocus;

  function open(v) {
    modal = modal || $("#acct-modal");
    lastFocus = document.activeElement;
    view = v || (B.state.user ? (B.state.user.verified ? "profile" : "verify") : "signin");
    render(); modal.hidden = false; document.body.style.overflow = "hidden";
    setTimeout(function () { var f = modal.querySelector("input, .btn"); if (f) f.focus(); }, 60);
  }
  function close() { if (!modal) return; modal.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }

  function field(id, label, type, extra) {
    return '<label class="field"><span>' + label + '</span><input id="' + id + '" type="' + (type || "text") + '" ' + (extra || "") + "></label>";
  }

  function render() {
    var u = B.state.user, h = "";
    if (view === "signin") {
      h = '<h2 id="acct-title">' + t("acct.signinT") + '</h2><p class="modal-sub">' + t("acct.signinD") + "</p>" +
        '<form id="f-signin" class="modal-form" novalidate>' +
        field("si-email", t("acct.email"), "email", 'autocomplete="email" required') +
        field("si-pw", t("acct.pw"), "password", 'autocomplete="current-password" required') +
        '<p class="form-error" id="acct-err" role="alert" hidden></p>' +
        '<button class="btn btn-gold btn-block" type="submit">' + t("acct.signin") + "</button></form>" +
        '<div class="modal-links"><button type="button" class="link" data-view="forgot">' + t("acct.forgot") + '</button>' +
        '<span>' + t("acct.noAcct") + ' <button type="button" class="link strong" data-view="signup">' + t("acct.create") + "</button></span></div>";
    } else if (view === "signup") {
      h = '<h2 id="acct-title">' + t("acct.signupT") + '</h2><p class="modal-sub">' + t("acct.signupD") + "</p>" +
        '<form id="f-signup" class="modal-form" novalidate>' +
        field("su-name", t("acct.name"), "text", 'autocomplete="name" required') +
        field("su-email", t("acct.email"), "email", 'autocomplete="email" required') +
        field("su-pw", t("acct.pwNew"), "password", 'autocomplete="new-password" minlength="8" required') +
        field("su-pw2", t("acct.pw2"), "password", 'autocomplete="new-password" required') +
        '<p class="form-error" id="acct-err" role="alert" hidden></p>' +
        '<button class="btn btn-gold btn-block" type="submit">' + t("acct.create") + "</button></form>" +
        '<div class="modal-links"><span>' + t("acct.haveAcct") + ' <button type="button" class="link strong" data-view="signin">' + t("acct.signin") + "</button></span></div>";
    } else if (view === "forgot") {
      h = '<h2 id="acct-title">' + t("acct.forgotT") + '</h2><p class="modal-sub">' + t("acct.forgotD") + "</p>" +
        '<form id="f-forgot" class="modal-form" novalidate>' + field("fg-email", t("acct.email"), "email", 'autocomplete="email" required') +
        '<p class="form-error" id="acct-err" role="alert" hidden></p><p class="form-ok" id="acct-ok" hidden></p>' +
        '<button class="btn btn-gold btn-block" type="submit">' + t("acct.sendLink") + "</button></form>" +
        '<div class="modal-links"><button type="button" class="link" data-view="signin">← ' + t("acct.backSignin") + "</button></div>";
    } else if (view === "verify" && u) {
      h = '<div class="verify-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="6" y="11" width="36" height="26" rx="4"/><path d="M7 13l17 13 17-13"/></svg></div>' +
        '<h2 id="acct-title">' + t("acct.verifyT") + '</h2><p class="modal-sub">' + t("acct.verifyD", { e: esc(u.email) }) + "</p>" +
        '<p class="form-error" id="acct-err" role="alert" hidden></p><p class="form-ok" id="acct-ok" hidden></p>' +
        '<div class="modal-form"><button type="button" class="btn btn-gold btn-block" data-act="checkVerified">' + t("acct.verified") + "</button>" +
        (B.state.mode === "demo" ? '<button type="button" class="btn btn-ghost-dark btn-block" data-act="simulate">' + t("acct.simulate") + "</button>" : "") +
        '<button type="button" class="link" data-act="resend">' + t("acct.resend") + '</button></div>' +
        '<div class="modal-links"><button type="button" class="link" data-act="signout">' + t("acct.signout") + "</button></div>";
    } else if (u) {
      var initial = (u.name || u.email || "?").trim().charAt(0).toUpperCase();
      h = '<div class="profile-head"><span class="avatar">' + esc(initial) + '</span><div><h2 id="acct-title">' + esc(u.name || t("acct.hello")) + '</h2><p class="modal-sub">' + esc(u.email) + "</p></div></div>" +
        '<div class="role-row"><span>' + t("acct.role") + '</span><span class="role-badge role-' + B.state.role + '">' + t("role." + (B.state.role || "customer")) + "</span></div>" +
        '<div class="modal-form">' +
        (B.isStaff ? '<button type="button" class="btn btn-gold btn-block" data-act="admin">' + t(B.isAdmin ? "acct.adminOpen" : "acct.ordersOpen") + "</button>" : "") +
        (B.state.settings.orderingEnabled ? '<a class="btn btn-ghost-dark btn-block" href="#menu" data-close-acct>' + t("cta.menu") + "</a>" : '<p class="note">' + t("acct.orderingOff") + "</p>") +
        '<button type="button" class="link" data-act="signout">' + t("acct.signout") + "</button></div>";
    }
    $("#acct-view").innerHTML = h;
  }

  function showErr(msg) { var e = $("#acct-err"); if (e) { e.textContent = msg; e.hidden = false; } }
  function showOk(msg) { var e = $("#acct-ok"); if (e) { e.textContent = msg; e.hidden = false; } }
  function busy(form, on) { var b = form && form.querySelector("[type=submit]"); if (b) { b.disabled = on; } }

  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f.closest || !f.closest("#acct-modal")) return;
    e.preventDefault(); $("#acct-err").hidden = true;
    var v = function (id) { return ($("#" + id) || {}).value || ""; };
    if (f.id === "f-signin") {
      if (!v("si-email") || !v("si-pw")) return showErr(t("err.fill"));
      busy(f, true);
      B.signIn(v("si-email"), v("si-pw")).then(function () { view = B.state.user && !B.state.user.verified ? "verify" : "profile"; render(); P.toast && P.toast(t("acct.welcome")); })
        .catch(function (er) { showErr(errMsg(er)); }).then(function () { busy(f, false); });
    } else if (f.id === "f-signup") {
      if (!v("su-name").trim() || !v("su-email")) return showErr(t("err.fill"));
      if (v("su-pw").length < 8) return showErr(t("err.weak"));
      if (v("su-pw") !== v("su-pw2")) return showErr(t("err.match"));
      busy(f, true);
      B.signUp(v("su-name").trim(), v("su-email"), v("su-pw")).then(function () { view = "verify"; render(); })
        .catch(function (er) { showErr(errMsg(er)); }).then(function () { busy(f, false); });
    } else if (f.id === "f-forgot") {
      if (!v("fg-email")) return showErr(t("err.fill"));
      busy(f, true);
      B.resetPassword(v("fg-email")).then(function () { showOk(t("acct.linkSent")); })
        .catch(function (er) { showErr(errMsg(er)); }).then(function () { busy(f, false); });
    }
  });

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-view],[data-act],[data-close-acct],#acct-btn,[data-need-login]");
    if (!el) { if (e.target.id === "acct-modal") close(); return; }
    if (el.id === "acct-btn") return open();
    if (el.hasAttribute("data-need-login")) return open(B.state.user ? "verify" : "signin");
    if (el.hasAttribute("data-close-acct")) return close();
    if (el.dataset.view) { view = el.dataset.view; render(); var i = modal.querySelector("input"); if (i) i.focus(); return; }
    var a = el.dataset.act;
    if (a === "signout") B.signOut().then(function () { close(); });
    if (a === "admin") { close(); openAdmin(); }
    if (a === "resend") B.resendVerification().then(function () { showOk(t("acct.resent")); }).catch(function (er) { showErr(errMsg(er)); });
    if (a === "simulate") B.simulateVerify().then(function () { view = "profile"; render(); });
    if (a === "checkVerified") B.refreshUser().then(function () {
      if (B.state.user.verified) { view = "profile"; render(); P.toast && P.toast(t("acct.verifiedOk")); } else showErr(t("acct.notYet"));
    }).catch(function (er) { showErr(errMsg(er)); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (modal && !modal.hidden) close(); else if (adm && !adm.hidden) closeAdmin();
  });

  function updateHeader() {
    var btn = $("#acct-btn"); if (!btn) return;
    btn.hidden = B.state.mode === "none";
    var u = B.state.user;
    $("#acct-label").textContent = u ? (u.name || u.email).split(" ")[0] : t("acct.signin");
    btn.classList.toggle("signed-in", !!u);
    $("#demo-bar").hidden = B.state.mode !== "demo";
  }

  /* ============================== admin =============================== */
  var adm, tab = "stats", dirty = {};

  function tabs() {
    var list = [];
    if (B.isAdmin) list.push(["stats", t("adm.tStats")]);
    if (B.isStaff) list.push(["orders", t(B.isAdmin ? "adm.tHistory" : "adm.tOrders")]);
    if (B.isAdmin) list.push(["menu", t("adm.tMenu")], ["ordering", t("adm.tOrdering")], ["users", t("adm.tUsers")]);
    return list;
  }
  function openAdmin() {
    if (!B.isStaff) return;
    adm = adm || $("#admin");
    if (!tabs().some(function (x) { return x[0] === tab; })) tab = tabs()[0][0];
    adm.hidden = false; document.body.style.overflow = "hidden"; renderAdmin();
  }
  function closeAdmin() { adm.hidden = true; document.body.style.overflow = ""; }

  function renderAdmin() {
    if (!adm || adm.hidden) return;
    if (!B.isStaff) { closeAdmin(); return; }
    $("#admin-tabs").innerHTML = tabs().map(function (x) {
      return '<button type="button" role="tab" class="tab" data-atab="' + x[0] + '" aria-selected="' + (x[0] === tab) + '">' + x[1] + "</button>";
    }).join("");
    var body = $("#admin-body");
    if (tab === "ordering") {
      var on = B.state.settings.orderingEnabled;
      body.innerHTML = '<section class="adm-card"><div class="switch-row"><div><h3>' + t("adm.orderT") + '</h3><p class="muted">' + t("adm.orderD") + "</p></div>" +
        '<button type="button" class="switch" role="switch" id="order-switch" aria-checked="' + on + '"><span></span></button></div>' +
        '<p class="status-line ' + (on ? "on" : "off") + '">' + t(on ? "adm.orderOn" : "adm.orderOff") + "</p></section>" +
        '<section class="adm-card"><h3>' + t("adm.howT") + '</h3><ul class="muted adm-list"><li>' + t("adm.how1") + "</li><li>" + t("adm.how2") + "</li><li>" + t("adm.how3") + "</li></ul></section>";
    } else if (tab === "menu") {
      body.innerHTML = '<section class="adm-card"><div class="adm-head"><div><h3>' + t("adm.menuT") + '</h3><p class="muted">' + t("adm.menuD") + '</p></div>' +
        '<button type="button" class="btn btn-gold" id="save-menu" disabled>' + t("adm.save") + "</button></div>" +
        '<div class="table-wrap"><table class="adm-table"><thead><tr><th>#</th><th>' + t("adm.colDish") + "</th><th>" + t("adm.colPrice") + "</th><th>" + t("adm.colAvail") + "</th></tr></thead><tbody>" +
        P.categories.map(function (c) {
          var items = P.menu.filter(function (m) { return m.cat === c.id; });
          if (!items.length) return "";
          return '<tr class="cat-row"><td colspan="4">' + esc(c.vi) + " · " + esc(c.en) + "</td></tr>" + items.map(function (m) {
            return '<tr data-id="' + m.id + '"><td class="num">' + (m.no ? String(m.no).padStart(2, "0") : "–") + '</td><td><strong>' + esc(m.name) + '</strong><br><small class="muted">' + esc(m.en) + "</small></td>" +
              '<td><label class="price-input"><span>$</span><input type="number" step="0.05" min="0" inputmode="decimal" id="price-' + m.id + '" value="' + m.price.toFixed(2) + '" aria-label="' + esc(m.name) + '"></label></td>' +
              '<td><label class="chk"><input type="checkbox" id="avail-' + m.id + '"' + (m.soldOut ? "" : " checked") + "><span>" + t("adm.avail") + "</span></label></td></tr>";
          }).join("");
        }).join("") + "</tbody></table></div></section>";
      dirty = {};
    } else if (tab === "users") {
      body.innerHTML = '<section class="adm-card"><h3>' + t("adm.usersT") + '</h3><p class="muted">' + t("adm.usersD") + '</p><div id="users-list" class="muted">' + t("adm.loading") + "</div></section>";
      B.listUsers().then(function (us) {
        $("#users-list").outerHTML = '<div class="table-wrap"><table class="adm-table"><thead><tr><th>' + t("acct.name") + "</th><th>Email</th><th>" + t("acct.role") + "</th></tr></thead><tbody>" +
          us.map(function (u) {
            var self = B.state.user && u.uid === B.state.user.uid;
            return "<tr><td>" + esc(u.name || "–") + (self ? ' <small class="muted">(' + t("adm.you") + ")</small>" : "") + "</td><td>" + esc(u.email) + "</td><td>" +
              '<select class="role-select" data-uid="' + u.uid + '" aria-label="' + esc(u.email) + '"' + (self ? " disabled" : "") + ">" +
              ROLES.map(function (r) { return '<option value="' + r + '"' + (r === u.role ? " selected" : "") + ">" + t("role." + r) + "</option>"; }).join("") + "</select></td></tr>";
          }).join("") + "</tbody></table></div>";
      }).catch(function (er) { $("#users-list").textContent = errMsg(er); });
    } else if (tab === "stats") {
      P.adminStats.renderStats(body);
    } else if (tab === "orders" && P.adminStats) {
      P.adminStats.renderHistory(body);
    } else if (tab === "orders") {
      body.innerHTML = '<section class="adm-card"><h3>' + t("adm.ordersT") + '</h3><div id="orders-list" class="muted">' + t("adm.loading") + "</div></section>";
      B.listOrders().then(function (os) {
        $("#orders-list").outerHTML = os.length ? '<ul class="orders">' + os.map(function (o) {
          var when = o.createdAt && o.createdAt.toDate ? o.createdAt.toDate() : new Date(o.createdAt || Date.now());
          return '<li class="order"><div class="order-top"><strong>#' + esc(o.id) + "</strong><span>" + esc(o.customer && o.customer.name) + " · " + esc(o.customer && o.customer.phone) + '</span><span class="muted">' + when.toLocaleString() + "</span></div>" +
            '<div class="muted">' + t("co.time") + ": " + esc(o.pickupLabel || "") + (o.notes ? " · " + esc(o.notes) : "") + "</div>" +
            "<ul class=\"order-lines\">" + (o.lines || []).map(function (l) { return "<li>" + l.qty + "× " + esc(l.name) + (l.note ? ' <em class="line-note">' + esc(l.noteVi || l.note) + "</em>" : "") + "</li>"; }).join("") + "</ul>" +
            (o.notes ? '<p class="muted">' + esc(o.notes) + "</p>" : "") + '<div><strong>' + P.money((o.totals && o.totals.total) || 0) + "</strong></div></li>";
        }).join("") + "</ul>" : '<p class="muted">' + t("adm.noOrders") + "</p>";
      }).catch(function (er) { $("#orders-list").textContent = errMsg(er); });
    }
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-atab],#admin-close,#order-switch,#save-menu");
    if (!el) return;
    if (el.id === "admin-close") return closeAdmin();
    if (el.dataset.atab) { tab = el.dataset.atab; return renderAdmin(); }
    if (el.id === "order-switch") {
      var next = el.getAttribute("aria-checked") !== "true";
      el.setAttribute("aria-checked", String(next)); el.disabled = true;
      B.setOrdering(next).then(function () { P.toast && P.toast(t(next ? "adm.orderOn" : "adm.orderOff")); })
        .catch(function (er) { el.setAttribute("aria-checked", String(!next)); P.toast && P.toast(errMsg(er)); })
        .then(function () { el.disabled = false; renderAdmin(); });
    }
    if (el.id === "save-menu") {
      var items = Object.keys(dirty).map(function (id) {
        var price = parseFloat($("#price-" + id).value);
        return { id: id, data: { price: Math.round(price * 100) / 100, soldOut: !$("#avail-" + id).checked } };
      }).filter(function (x) { return !isNaN(x.data.price) && x.data.price >= 0; });
      el.disabled = true; el.textContent = "…";
      B.saveMenu(items).then(function () { dirty = {}; P.toast && P.toast(t("adm.saved", { n: items.length })); })
        .catch(function (er) { P.toast && P.toast(errMsg(er)); })
        .then(function () { el.textContent = t("adm.save"); el.disabled = Object.keys(dirty).length === 0; });
    }
  });
  document.addEventListener("input", function (e) {
    var row = e.target.closest && e.target.closest("#admin tr[data-id]");
    if (row) { dirty[row.dataset.id] = true; row.classList.add("dirty"); $("#save-menu").disabled = false; }
  });
  document.addEventListener("change", function (e) {
    var row = e.target.closest && e.target.closest("#admin tr[data-id]");
    if (row) { dirty[row.dataset.id] = true; row.classList.add("dirty"); $("#save-menu").disabled = false; }
    var sel = e.target.closest && e.target.closest(".role-select");
    if (sel) {
      sel.disabled = true;
      B.setRole(sel.dataset.uid, sel.value).then(function () { P.toast && P.toast(t("adm.roleSaved")); })
        .catch(function (er) { P.toast && P.toast(errMsg(er)); renderAdmin(); }).then(function () { sel.disabled = false; });
    }
  });

  document.addEventListener("auth:change", function () {
    updateHeader();
    if (modal && !modal.hidden && view !== "signup" && view !== "forgot") {
      view = B.state.user ? (B.state.user.verified ? "profile" : "verify") : (view === "profile" || view === "verify" ? "signin" : view); render();
    }
    renderAdmin();
  });
  document.addEventListener("settings:change", function () { if (tab === "ordering") renderAdmin(); });
  document.addEventListener("lang:change", function () { updateHeader(); if (modal && !modal.hidden) render(); renderAdmin(); });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", updateHeader); else updateHeader();
  P.accountUI = { open: open, close: close, updateHeader: updateHeader };
  P.adminUI = { open: openAdmin };
})();
