/* Payment providers. Pick one in config.payments.provider.
   Every provider takes the same order object and returns a Promise of
   { status: "paid" | "redirect" | "pay_at_pickup" | "demo", ref: string }. */
window.PhoSure = window.PhoSure || {};

PhoSure.payments = (function () {
  function ref() { return "PS-" + Date.now().toString(36).slice(-5).toUpperCase(); }

  var providers = {
    // No money moves. Used for the preview and until a real provider is connected.
    demo: {
      cardReady: false,
      checkout: function (order) {
        return new Promise(function (res) { setTimeout(function () { res({ status: "demo", ref: ref() }); }, 900); });
      }
    },

    // Stripe Checkout: your serverless function creates a session and returns { url }.
    // See api/create-checkout-session.example.js. Card data never touches this site.
    stripe: {
      cardReady: true,
      checkout: function (order) {
        return fetch(PhoSure.config.payments.stripe.endpoint, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order)
        }).then(function (r) { if (!r.ok) throw new Error("checkout " + r.status); return r.json(); })
          .then(function (d) { window.location.href = d.url; return { status: "redirect", ref: d.id }; });
      }
    },

    // Square Web Payments SDK: load https://web.squarecdn.com/v1/square.js, tokenize the card,
    // then POST the token to your backend which calls Square's CreatePayment.
    square: {
      cardReady: false,
      checkout: function () { return Promise.reject(new Error("Square is not connected yet")); }
    }
  };

  function current() { return providers[PhoSure.config.payments.provider] || providers.demo; }

  return {
    get cardReady() { return current().cardReady; },
    // Sends the order to the kitchen. Today: nothing to send to (demo). Later: POST to an order API,
    // a Google Apps Script web app, or a POS such as Square/Clover/Toast.
    submit: function (order) {
      if (order.payment === "pickup") {
        if (PhoSure.config.payments.provider === "demo") return providers.demo.checkout(order);
        return Promise.resolve({ status: "pay_at_pickup", ref: ref() });
      }
      return current().checkout(order);
    }
  };
})();
