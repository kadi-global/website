// Post-export step for the static GitHub Pages preview. Writes out/index.html: On the server build the
// locale proxy answers "/"; a static host cannot, so this page picks the language
// the same way (NEXT_LOCALE cookie, then the browser languages) and redirects.
import { copyFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const base = process.env.PAGES_BASE_PATH ?? "/website"; // "" at a custom domain's root
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Kadi Global</title>
<noscript><meta http-equiv="refresh" content="0; url=${base}/en/"></noscript>
<script>
(function () {
  var m = document.cookie.match(/(?:^|; )NEXT_LOCALE=(en|tr)/);
  var loc = m ? m[1] : "en";
  if (!m) {
    var langs = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < langs.length; i++) {
      var l = String(langs[i]).toLowerCase();
      if (l.indexOf("tr") === 0) { loc = "tr"; break; }
      if (l.indexOf("en") === 0) { loc = "en"; break; }
    }
  }
  location.replace("${base}/" + loc + "/" + location.search + location.hash);
})();
</script>
</head>
<body>
<p><a href="${base}/en/">English</a> · <a href="${base}/tr/" lang="tr">Türkçe</a></p>
</body>
</html>
`;
writeFileSync("out/index.html", html);
writeFileSync("out/.nojekyll", "");
if (process.env.PAGES_CNAME) writeFileSync("out/CNAME", `${process.env.PAGES_CNAME}\n`);
console.log("wrote out/index.html");

// The export nests segment prefetch data (`__next.$d$locale/company/__PAGE__.txt`) while
// the client asks for the flat name (`__next.$d$locale.company.__PAGE__.txt`). A Node
// server maps one to the other; a static host cannot, so write the flat copies too.
let flat = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (name.startsWith("__next.")) flatten(dir, full);
    else walk(full);
  }
}
function flatten(pageDir, segDir) {
  for (const name of readdirSync(segDir)) {
    const full = join(segDir, name);
    if (statSync(full).isDirectory()) flatten(pageDir, full);
    else {
      copyFileSync(full, join(pageDir, relative(pageDir, full).split(sep).join(".")));
      flat++;
    }
  }
}
walk("out");
console.log(`flattened ${flat} prefetch files`);
