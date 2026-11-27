// Example serverless function for Stripe Checkout (Netlify / Vercel). Not active yet.
// To turn on card payments:
//   1. Create a Stripe account, add STRIPE_SECRET_KEY as an environment variable on the host.
//   2. Rename this file to create-checkout-session.js (Vercel: /api, Netlify: /netlify/functions).
//   3. In assets/js/config.js set payments.provider = "stripe".
// Prices are re-checked on the server from the menu so nobody can change them in the browser.
const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Keep in sync with the Google Sheet (or fetch the published CSV here).
const PRICES = require("../menu-prices.json"); // { "pho-dac-biet": 16.5, ... }
const TAX = 0.0825;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const order = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const line_items = order.lines
    .filter((l) => PRICES[l.id] && l.qty > 0 && l.qty < 50)
    .map((l) => ({
      quantity: l.qty,
      price_data: { currency: "usd", unit_amount: Math.round(PRICES[l.id] * 100), product_data: { name: l.name } }
    }));
  const subtotal = line_items.reduce((a, l) => a + l.price_data.unit_amount * l.quantity, 0);
  line_items.push({ quantity: 1, price_data: { currency: "usd", unit_amount: Math.round(subtotal * TAX), product_data: { name: "Sales tax (8.25%)" } } });

  const origin = req.headers.origin || `https://${req.headers.host}`;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items,
    success_url: `${origin}/?paid=1`,
    cancel_url: `${origin}/#menu`,
    metadata: { name: order.customer.name, phone: order.customer.phone, pickup: order.pickupLabel, notes: (order.notes || "").slice(0, 400) }
  });
  res.status(200).json({ id: session.id, url: session.url });
};
