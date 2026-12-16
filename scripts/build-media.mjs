// Turns the Higgsfield originals in assets-src/out into web-ready files in public/media.
// - <name>.jpg      2400 px wide, the source for next/image (it serves AVIF/WebP from it)
// - <name>-poster.jpg 1600 px wide, the <video poster> shown before a loop starts
// - <name>.mp4      copied as is
// The generation prompt (from the .json sidecar) is written into each JPEG's EXIF
// ImageDescription so every shipping raster carries its provenance.
import { readdir, readFile, copyFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "assets-src", "out");
const dest = path.join(root, "public", "media");

const files = await readdir(src);
for (const f of files.filter((f) => f.endsWith(".png"))) {
  const name = f.replace(/\.png$/, "");
  const meta = JSON.parse(await readFile(path.join(src, `${f}.json`), "utf8"));
  const provenance = `Generated with ${meta.model} (${meta.params}). Prompt: ${meta.prompt}`.replace(/[^\x20-\x7E]/g, (c) => ({ "İ": "I", "ü": "u", "Ü": "U", "ö": "o", "ş": "s", "ç": "c", "ğ": "g", "ı": "i", "–": "-", "—": "-" }[c] ?? ""));
  const exif = { IFD0: { ImageDescription: provenance, Artist: "Kadi Global website (AI-generated illustration)" } };
  await sharp(path.join(src, f)).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).withExif(exif).toFile(path.join(dest, `${name}.jpg`));
  await sharp(path.join(src, f)).resize({ width: 1600 }).jpeg({ quality: 72, mozjpeg: true }).withExif(exif).toFile(path.join(dest, `${name}-poster.jpg`));
  console.log(`${name}.jpg`, (await stat(path.join(dest, `${name}.jpg`))).size);
}
for (const f of files.filter((f) => f.endsWith(".mp4"))) {
  await copyFile(path.join(src, f), path.join(dest, f));
  console.log(f, (await stat(path.join(dest, f))).size);
}
