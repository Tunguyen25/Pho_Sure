/* Pho Sure and Cafe: site settings.
   Edit this file to update business info without touching the layout code. */
window.PhoSure = window.PhoSure || {};

PhoSure.config = {
  name: "Pho Sure and Cafe",
  address: {
    street: "8822 Huebner Rd",
    city: "San Antonio",
    region: "TX",
    zip: "78245",
    country: "US"
  },
  timezone: "America/Chicago",

  // Phone number, e.g. "(210) 555-0123". null hides the phone row.
  phone: null,

  // Before the grand opening the site shows an "Opening soon" badge instead of "Open now".
  // After opening day, set status to "open".
  opening: {
    status: "soon",
    label: { en: "Grand opening mid–late December 2026", vi: "Khai trương giữa – cuối tháng 12/2026" }
  },

  // Thin announcement bar above the header. The text comes from "opening" above:
  // while status is "soon" it shows the grand-opening label, after that "Now open".
  // newOwner: set to true on the day the new owner takes over to add "Under new ownership".
  announcement: {
    show: true,
    newOwner: false,
    newOwnerText: { en: "Under new ownership", vi: "Chủ mới tiếp quản" }
  },

  // Public address of the site, used for link previews and Google. Change it if you add your own domain.
  siteUrl: "https://tunguyen25.github.io/Pho_Sure/",

  // Opening hours. 0 = Sunday ... 6 = Saturday, 24h "HH:MM", null = closed.
  hours: {
    0: null,
    1: ["10:30", "20:30"],
    2: ["10:30", "20:30"],
    3: ["10:30", "20:30"],
    4: ["10:30", "20:30"],
    5: ["10:30", "20:30"],
    6: ["10:30", "20:30"]
  },

  // Menu prices are managed in Google Sheets (tab "Menu").
  // Sheet: https://docs.google.com/spreadsheets/d/1yQUoU6UwA5NRKXcdiRINlzrnAWmX-fMZ9ylCS1aiOdQ/edit
  // TODO(owner): File > Share > Publish to web > tab "Menu" > CSV, then paste that link here.
  // While this is null (or the sheet can't be reached) the site uses menu-data.js as-is.
  menuSheetCsvUrl: null,

  social: {
    facebook: "https://www.facebook.com/profile.php?id=61596758137946",
    instagram: "https://www.instagram.com/pho.sure.and.cafe/"
  },

  // google = the restaurant's own Google Maps place (shared from Google Maps > Share).
  maps: {
    google: "https://maps.app.goo.gl/cKZJBUig3tqNmCFE6",
    geo: { lat: 29.5237098, lng: -98.5989577 },
    apple: "https://maps.apple.com/?ll=29.5237098,-98.5989577&q=Pho%20Sure%20and%20Cafe",
    embed: "https://www.google.com/maps?q=29.5237098,-98.5989577&z=17&output=embed"
  },

  ordering: {
    // Default only. Once accounts are connected (firebase below), the admin turns ordering
    // on/off from the Admin panel and that switch wins over this value.
    enabled: false,          // false = no cart, no "Order" buttons anywhere on the site
    mode: "pickup",          // "pickup" now; "delivery" can be added later
    taxRate: 0.0825,         // San Antonio combined sales tax on prepared food
    tipOptions: [0, 0.10, 0.15, 0.20],
    prepMinutes: 20          // earliest pickup = now + prepMinutes
  },

  // Accounts, roles and admin panel (Firebase, free Spark plan). Paste the web app config
  // from Firebase console > Project settings > Your apps. null = accounts are off.
  // Add "?demo=1" to the site URL to try the whole account/admin flow with data kept in your browser only.
  firebase: {
    apiKey: "AIzaSyCeAFuQ4zCfQ4XxRMASvt5RFi9axTxdyP8",
    authDomain: "pho-sure-11170.firebaseapp.com",
    projectId: "pho-sure-11170",
    storageBucket: "pho-sure-11170.firebasestorage.app",
    messagingSenderId: "196837204664",
    appId: "1:196837204664:web:c5dc301f9433c73b46ca4d"
  },

  payments: {
    // "demo"   = no money moves; the order is confirmed on screen only (current state)
    // "stripe" = redirects to Stripe Checkout through your serverless endpoint (see /api)
    // "square" = Square Web Payments SDK (stub in payments.js)
    provider: "demo",
    allowPayAtPickup: true,
    stripe: { endpoint: "/api/create-checkout-session" },
    square: { applicationId: "", locationId: "" }
  }
};
