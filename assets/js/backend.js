/* Accounts, roles, live menu/price overrides, site settings and orders.
   Two implementations with the same interface:
   - "firebase": real accounts (Firebase Auth with email verification) + Firestore data.
   - "demo":     everything kept in this browser's localStorage, for trying the UI (?demo=1 or preview).
   - "none":     no accounts; site uses config.js defaults only.

   Roles: "customer" (default for every new account), "staff" (can see orders), "admin" (everything).
   Only an admin can change someone's role; this is enforced by firestore.rules, not just the UI. */
window.PhoSure = window.PhoSure || {};

(function () {
  var P = window.PhoSure, C = P.config;
  var emit = function (name) { document.dispatchEvent(new CustomEvent(name)); };

  var state = {
    mode: "none",
    user: null,        // { uid, email, name, verified }
    role: null,        // "customer" | "staff" | "admin"
    settings: { orderingEnabled: !!C.ordering.enabled },
    overrides: {}      // menu id -> { price, soldOut, name, en, desc, cat, no, hidden }
  };

  function applyOverrides() {
    Object.keys(state.overrides).forEach(function (id) {
      var o = state.overrides[id], m = P.menu.find(function (x) { return x.id === id; });
      if (!m) {
        if (!o.name || typeof o.price !== "number" || !o.cat) return;
        m = { id: id, img: null, desc: { en: "", vi: "" } }; P.menu.push(m);
      }
      ["price", "soldOut", "name", "en", "cat", "no", "hidden"].forEach(function (k) { if (o[k] !== undefined) m[k] = o[k]; });
      if (o.desc) m.desc = Object.assign({}, m.desc, o.desc);
    });
  }
  P.applyMenuOverrides = applyOverrides;

  var demoFlag = window.PHO_SURE_PREVIEW || /[?&]demo=1\b/.test(location.search);
  var api = !C.firebase && demoFlag ? demoBackend() : C.firebase ? firebaseBackend() : noneBackend();

  api.state = state;
  Object.defineProperties(api, {
    isAdmin: { get: function () { return state.role === "admin"; } },
    isStaff: { get: function () { return state.role === "admin" || state.role === "staff"; } },
    canOrder: { get: function () { return !!state.settings.orderingEnabled && !!state.user && !!state.user.verified; } }
  });
  P.backend = api;

  // Same shape for orders from either backend: `at` is a Date, `ref` the short order number.
  function normOrder(o) {
    var c = o.createdAt, at = c && c.toDate ? c.toDate() : new Date(c || 0);
    return Object.assign({}, o, { at: at, ref: o.id });
  }

  /* ------------------------------------------------------------------ none */
  function noneBackend() {
    state.mode = "none";
    var no = function () { return Promise.reject(new Error("Accounts are not set up yet.")); };
    return { ready: Promise.resolve(), signUp: no, signIn: no, signOut: no, resetPassword: no, resendVerification: no,
      refreshUser: no, setOrdering: no, saveMenu: no, listUsers: no, setRole: no, placeOrder: no, listOrders: no, importMenu: no, queryOrders: no, seedSampleOrders: no, clearSampleOrders: no };
  }

  /* ------------------------------------------------------------------ demo */
  function demoBackend() {
    state.mode = "demo";
    var K = "phosure.demo.v1";
    var db = { users: {}, session: null, settings: { orderingEnabled: !!C.ordering.enabled }, menu: {}, orders: [] };
    try { var s = JSON.parse(localStorage.getItem(K) || "null"); if (s) db = Object.assign(db, s); } catch (e) {}
    var save = function () { try { localStorage.setItem(K, JSON.stringify(db)); } catch (e) {} };
    var wait = function (v) { return new Promise(function (r) { setTimeout(function () { r(v); }, 350); }); };
    var fail = function (code) { var e = new Error(code); e.code = code; return Promise.reject(e); };

    function syncState() {
      var u = db.session && db.users[db.session];
      state.user = u ? { uid: u.uid, email: u.email, name: u.name, verified: u.verified } : null;
      state.role = u ? u.role : null;
      state.settings = Object.assign({}, db.settings);
      state.overrides = db.menu;
      applyOverrides();
      emit("auth:change"); emit("settings:change"); emit("menu:change");
    }
    // Wait until every script has loaded so all listeners hear the first auth/settings events.
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncState); else setTimeout(syncState, 0);

    return {
      ready: Promise.resolve(),
      signUp: function (name, email, pw) {
        email = email.trim().toLowerCase();
        if (Object.values(db.users).some(function (u) { return u.email === email; })) return fail("auth/email-already-in-use");
        if (pw.length < 8) return fail("auth/weak-password");
        var uid = "u" + Date.now().toString(36);
        var first = Object.keys(db.users).length === 0;
        // Demo only: the very first account in this browser becomes admin so you can try the admin panel.
        db.users[uid] = { uid: uid, email: email, name: name, pw: pw, verified: false, role: first ? "admin" : "customer", createdAt: new Date().toISOString() };
        db.session = uid; save(); syncState(); return wait();
      },
      signIn: function (email, pw) {
        var u = Object.values(db.users).find(function (x) { return x.email === email.trim().toLowerCase(); });
        if (!u || u.pw !== pw) return fail("auth/invalid-credential");
        db.session = u.uid; save(); syncState(); return wait();
      },
      signOut: function () { db.session = null; save(); syncState(); return wait(); },
      resetPassword: function () { return wait(); },
      resendVerification: function () { return wait(); },
      // Demo stand-in for clicking the link in the verification email.
      simulateVerify: function () { var u = db.users[db.session]; if (u) { u.verified = true; save(); syncState(); } return wait(); },
      refreshUser: function () { syncState(); return wait(); },
      setOrdering: function (on) { db.settings.orderingEnabled = on; save(); syncState(); return wait(); },
      saveMenu: function (items) { items.forEach(function (it) { db.menu[it.id] = Object.assign({}, db.menu[it.id], it.data); }); save(); syncState(); return wait(); },
      importMenu: function () { P.menu.forEach(function (m) { db.menu[m.id] = { price: m.price, soldOut: !!m.soldOut }; }); save(); syncState(); return wait(); },
      listUsers: function () { return wait(Object.values(db.users).map(function (u) { return { uid: u.uid, email: u.email, name: u.name, role: u.role, verified: u.verified }; })); },
      setRole: function (uid, role) { if (state.role !== "admin") return fail("permission-denied"); db.users[uid].role = role; save(); syncState(); return wait(); },
      placeOrder: function (order) {
        var id = "PS-" + Date.now().toString(36).slice(-5).toUpperCase();
        db.orders.unshift(Object.assign({ id: id, uid: state.user.uid, status: "new" }, order)); db.orders = db.orders.slice(0, 3000); save();
        return wait({ status: "received", ref: id });
      },
      listOrders: function () { return wait(db.orders.slice(0, 50)); },
      // { from: Date, limit, after } -> { items: newest first, cursor }. Cursor = index into the filtered list.
      queryOrders: function (q) {
        var all = db.orders.map(normOrder).filter(function (o) { return o.at >= q.from; }).sort(function (a, b) { return b.at - a.at; });
        var start = q.after || 0, items = all.slice(start, start + (q.limit || 50));
        return wait({ items: items, cursor: start + items.length < all.length ? start + items.length : null });
      },
      seedSampleOrders: function (list) { db.orders = db.orders.filter(function (o) { return !o.sample; }).concat(list).slice(0, 3000); save(); return wait(); },
      clearSampleOrders: function () { db.orders = db.orders.filter(function (o) { return !o.sample; }); save(); return wait(); }
    };
  }

  /* -------------------------------------------------------------- firebase */
  function firebaseBackend() {
    state.mode = "firebase";
    var V = "10.12.2", base = "https://www.gstatic.com/firebasejs/" + V + "/";
    var load = function (src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); };
    var auth, fs, profileUnsub;

    var ready = load(base + "firebase-app-compat.js")
      .then(function () { return Promise.all([load(base + "firebase-auth-compat.js"), load(base + "firebase-firestore-compat.js")]); })
      .then(function () {
        firebase.initializeApp(C.firebase);
        auth = firebase.auth(); fs = firebase.firestore();
        auth.languageCode = (P.i18n && P.i18n.lang) || "en";

        fs.doc("settings/site").onSnapshot(function (d) {
          state.settings = Object.assign({ orderingEnabled: !!C.ordering.enabled }, d.exists ? d.data() : {});
          emit("settings:change");
        }, function (e) { console.warn("[PhoSure] settings", e); });

        // All price/availability changes live in ONE document (settings/menu.items) so a page view
        // costs 2 reads (settings/site + settings/menu) instead of one read per dish.
        fs.doc("settings/menu").onSnapshot(function (d) {
          state.overrides = (d.exists && d.data().items) || {}; applyOverrides(); emit("menu:change");
        }, function (e) { console.warn("[PhoSure] menu", e); });

        auth.onAuthStateChanged(function (u) {
          if (profileUnsub) { profileUnsub(); profileUnsub = null; }
          if (!u) { state.user = null; state.role = null; emit("auth:change"); return; }
          state.user = { uid: u.uid, email: u.email, name: u.displayName || "", verified: u.emailVerified };
          var ref = fs.doc("users/" + u.uid);
          profileUnsub = ref.onSnapshot(function (d) {
            if (!d.exists) {
              ref.set({ email: u.email, name: u.displayName || "", role: "customer", createdAt: firebase.firestore.FieldValue.serverTimestamp() });
              state.role = "customer";
            } else { state.role = d.data().role || "customer"; state.user.name = d.data().name || state.user.name; }
            emit("auth:change");
          });
        });
      })
      .catch(function (e) { console.error("[PhoSure] Firebase failed to load", e); state.mode = "none"; });

    var after = function (fn) { return function () { var a = arguments; return ready.then(function () { return fn.apply(null, a); }); }; };

    return {
      ready: ready,
      signUp: after(function (name, email, pw) {
        return auth.createUserWithEmailAndPassword(email.trim(), pw).then(function (c) {
          return c.user.updateProfile({ displayName: name }).then(function () {
            return fs.doc("users/" + c.user.uid).set({ email: c.user.email, name: name, role: "customer", createdAt: firebase.firestore.FieldValue.serverTimestamp() });
          }).then(function () { state.user.name = name; return c.user.sendEmailVerification({ url: location.origin + location.pathname }); });
        });
      }),
      signIn: after(function (email, pw) { return auth.signInWithEmailAndPassword(email.trim(), pw); }),
      signOut: after(function () { return auth.signOut(); }),
      resetPassword: after(function (email) { return auth.sendPasswordResetEmail(email.trim()); }),
      resendVerification: after(function () { return auth.currentUser.sendEmailVerification({ url: location.origin + location.pathname }); }),
      refreshUser: after(function () {
        return auth.currentUser.reload().then(function () {
          return auth.currentUser.getIdToken(true); // new token carries email_verified for the security rules
        }).then(function () { state.user.verified = auth.currentUser.emailVerified; emit("auth:change"); });
      }),
      setOrdering: after(function (on) { return fs.doc("settings/site").set({ orderingEnabled: on, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }); }),
      saveMenu: after(function (items) {
        var patch = {}; items.forEach(function (it) { patch[it.id] = it.data; });
        return fs.doc("settings/menu").set({ items: patch, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
      }),
      importMenu: after(function () {
        var patch = {}; P.menu.forEach(function (m) { patch[m.id] = { price: m.price, soldOut: !!m.soldOut }; });
        return fs.doc("settings/menu").set({ items: patch }, { merge: true });
      }),
      listUsers: after(function () {
        return fs.collection("users").orderBy("email").limit(200).get().then(function (s) {
          var out = []; s.forEach(function (d) { var x = d.data(); out.push({ uid: d.id, email: x.email, name: x.name, role: x.role || "customer" }); }); return out;
        });
      }),
      setRole: after(function (uid, role) { return fs.doc("users/" + uid).update({ role: role }); }),
      placeOrder: after(function (order) {
        var data = Object.assign({}, order, { uid: auth.currentUser.uid, email: auth.currentUser.email, status: "new", createdAt: firebase.firestore.FieldValue.serverTimestamp() });
        return fs.collection("orders").add(data).then(function (r) { return { status: "received", ref: r.id.slice(0, 6).toUpperCase() }; });
      }),
      queryOrders: after(function (q) {
        var ref = fs.collection("orders").where("createdAt", ">=", q.from).orderBy("createdAt", "desc");
        if (q.after) ref = ref.startAfter(q.after);
        var lim = q.limit || 50;
        return ref.limit(lim).get().then(function (s) {
          var items = []; s.forEach(function (d) { items.push(normOrder(Object.assign({ id: d.id.slice(0, 6).toUpperCase() }, d.data()))); });
          return { items: items, cursor: s.size === lim ? s.docs[s.docs.length - 1] : null };
        });
      }),
      seedSampleOrders: function () { return Promise.reject(new Error("demo only")); },
      clearSampleOrders: function () { return Promise.reject(new Error("demo only")); },
      listOrders: after(function () {
        return fs.collection("orders").orderBy("createdAt", "desc").limit(50).get().then(function (s) {
          var out = []; s.forEach(function (d) { out.push(Object.assign({ id: d.id.slice(0, 6).toUpperCase() }, d.data())); }); return out;
        });
      })
    };
  }
})();
