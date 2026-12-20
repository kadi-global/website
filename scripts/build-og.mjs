// Builds the link-preview images (Open Graph, 1200×630) in public/og: the site's own photo
// with the Kadi Global sign panel (K tile + wordmark) in the middle, where square crops in
// chat apps still keep it. Category previews add their gate row. One file per language.
//
//   npm run og        (needs Google Chrome installed; fonts load from Google Fonts)
import { mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { categories } from "../src/content/categories.ts";
import { getDictionary } from "../src/i18n/dictionaries.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "og");
const K_PATH = "M24 20H40V80H24Z M36 50 56 20H76L56 50 76 80H56Z"; // same as LogoTile
const ARROW = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#FFD100" stroke-width="2.4" stroke-linecap="square"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

const css = `
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; background: #111; }
  .og { position: relative; width: 1200px; height: 630px; display: grid; place-items: center; }
  .bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .stack { position: relative; display: grid; justify-items: stretch; filter: drop-shadow(0 28px 40px rgb(17 17 17 / .5)); }
  .panel { display: flex; align-items: center; gap: 26px; padding: 30px 38px 30px 32px; background: #111;
    border-radius: 8px; box-shadow: inset 0 0 0 10px #111, inset 0 0 0 12px #FFD100; }
  .stack.has-gate .panel { border-radius: 8px 8px 0 0; }
  .text { display: grid; gap: 8px; }
  .word { font: 400 60px/1 Figtree, sans-serif; letter-spacing: -0.03em; color: #F4F1EC; white-space: nowrap; }
  .word b { font-weight: 800; }
  .desc { font: 500 19px/1 Figtree, sans-serif; color: #B4B1A8; white-space: nowrap; }
  .desc i { font-style: normal; margin: 0 .45em; font-weight: 700; }
  .gate { display: flex; align-items: center; gap: 18px; padding: 0 30px 22px 32px; background: #111; border-radius: 0 0 8px 8px; }
  .badge { display: grid; place-items: center; width: 56px; height: 56px; background: #FFD100; border-radius: 4px;
    font: 700 40px/1 "Barlow Semi Condensed", sans-serif; color: #111; }
  .name { flex: 1; font: 700 34px/1 "Barlow Semi Condensed", sans-serif; color: #F4F1EC; white-space: nowrap; }
  /* The K tile, resting as it does in the site header */
  .rig { --s: 100px; --d: 17px; width: var(--s); height: var(--s); perspective: 600px; flex: none; }
  .tile { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transform: rotateX(14deg) rotateY(-22deg); }
  .side { position: absolute; top: 0; left: 100%; width: var(--d); height: 100%; transform-origin: left; transform: rotateY(90deg);
    background: linear-gradient(90deg, #c9a100, #8c6f00); border-radius: 0 3px 3px 0; }
  .base { position: absolute; top: 100%; left: 0; width: 100%; height: var(--d); transform-origin: top; transform: rotateX(-90deg);
    background: linear-gradient(180deg, #b48f00, #6e5600); border-radius: 0 0 3px 3px; }
  .face { position: absolute; inset: 0; overflow: hidden; border-radius: 9px;
    background: linear-gradient(180deg, #ffd92e 0, #ffd100 50%, #f7c900 50%, #efc300 100%); }
  .face svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: #111; }
  .seam { position: absolute; left: 0; right: 0; top: 50%; height: 3px; transform: translateY(-50%); background: rgb(17 17 17 / .5); }
  .seam::before, .seam::after { content: ""; position: absolute; top: 50%; width: 6px; height: 15px; transform: translateY(-50%); background: #111; }
  .seam::before { left: 0; } .seam::after { right: 0; }
`;

function card({ photo, descriptor, gate }) {
  const desc = descriptor.map((d, i) => (i ? `<i>·</i>${d}` : d)).join("");
  const gateRow = gate
    ? `<div class="gate"><span class="badge">${gate.letter}</span><span class="name">${gate.name}</span>${ARROW}</div>`
    : "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@700&family=Figtree:wght@400;500;800&display=block&subset=latin-ext" rel="stylesheet">
<style>${css}</style></head><body>
<div class="og">
  <img class="bg" src="${pathToFileURL(photo).href}" alt="">
  <div class="stack${gate ? " has-gate" : ""}">
    <div class="panel">
      <div class="rig"><div class="tile"><div class="side"></div><div class="base"></div>
        <div class="face"><svg viewBox="0 0 100 100"><path d="${K_PATH}"/></svg><div class="seam"></div></div></div></div>
      <div class="text"><div class="word"><b>KADI</b> GLOBAL</div><div class="desc">${desc}</div></div>
    </div>
    ${gateRow}
  </div>
</div></body></html>`;
}

const jobs = [];
for (const locale of ["en", "tr"]) {
  const dict = getDictionary(locale);
  const upper = (t) => t.toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-GB");
  jobs.push({ file: `home-${locale}.jpg`, photo: "hero-hub.jpg", descriptor: dict.brand.descriptor });
  for (const c of categories) {
    jobs.push({
      file: `${c.slug}-${locale}.jpg`,
      photo: `${c.media}.jpg`,
      descriptor: dict.brand.descriptor,
      gate: { letter: c.gate, name: upper(c.name[locale]) },
    });
  }
}

await mkdir(out, { recursive: true });
const work = path.join(tmpdir(), `kadi-og-${process.pid}`);
await mkdir(work, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const job of jobs) {
  const html = path.join(work, `${job.file}.html`);
  await writeFile(html, card({ ...job, photo: path.join(root, "public", "media", job.photo) }));
  await page.goto(pathToFileURL(html).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: "png" });
  await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(out, job.file));
  console.log(job.file, (await readFile(path.join(out, job.file))).length);
}
await browser.close();
await rm(work, { recursive: true, force: true });
