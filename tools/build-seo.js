// Writes the Google structured data (restaurant, hours, menu with prices) into index.html,
// so search engines see it without running JavaScript. The page also refreshes it live
// (assets/js/extras.js) when prices change in the admin panel.
// Run from the repo root after editing config.js or menu-data.js:  node tools/build-seo.js
const fs = require("fs"), vm = require("vm");
const ctx = { window: {}, document: { readyState: "loading", addEventListener() {}, querySelector() { return null; }, getElementById() { return null; } }, location: { href: "" } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["config.js", "menu-data.js", "i18n.js"]) vm.runInContext(fs.readFileSync("assets/js/" + f, "utf8"), ctx);
vm.runInContext(fs.readFileSync("assets/js/extras.js", "utf8"), ctx);
const json = JSON.stringify(ctx.PhoSure.ldData(), null, 1);
let html = fs.readFileSync("index.html", "utf8");
html = html.replace(/(<script type="application\/ld\+json" id="ld-restaurant">)[\s\S]*?(<\/script>)/, (_, a, b) => a + "\n" + json + "\n" + b);
fs.writeFileSync("index.html", html);
console.log("structured data written:", json.length, "chars");
