// Builds src/content/crossroads.json: land as a dot field on an azimuthal
// equidistant projection centred on Fatih, İstanbul (distance from the centre
// is true great-circle distance), plus reference cities with their distances.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { geoAzimuthalEquidistant, geoContains, geoDistance } from "d3-geo";
import { feature } from "topojson-client";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const topo = JSON.parse(await readFile(path.join(root, "node_modules/world-atlas/land-50m.json"), "utf8"));
const land = feature(topo, topo.objects.land);

const CENTER = [28.9497, 41.0186]; // Fatih, İstanbul (lon, lat)
const EARTH_KM = 6371.0088;
const RADIUS_KM = 6000;
const STEP_KM = 70;

// Projection with scale 1 → output units are radians of arc; multiply by EARTH_KM for km.
const proj = geoAzimuthalEquidistant().rotate([-CENTER[0], -CENTER[1]]).scale(1).translate([0, 0]).clipAngle(179.9);

const points = [];
for (let y = -RADIUS_KM; y <= RADIUS_KM; y += STEP_KM) {
  for (let x = -RADIUS_KM; x <= RADIUS_KM; x += STEP_KM) {
    const r = Math.hypot(x, y);
    if (r > RADIUS_KM) continue;
    const lonlat = proj.invert([x / EARTH_KM, y / EARTH_KM]);
    if (lonlat && geoContains(land, lonlat)) points.push(Math.round(x), Math.round(-y)); // north = +y
  }
}

const CITIES = [
  ["london", "London", "Londra", -0.1276, 51.5072],
  ["rotterdam", "Rotterdam", "Rotterdam", 4.4777, 51.9244],
  ["berlin", "Berlin", "Berlin", 13.405, 52.52],
  ["milan", "Milan", "Milano", 9.19, 45.4642],
  ["moscow", "Moscow", "Moskova", 37.6173, 55.7558],
  ["baku", "Baku", "Bakü", 49.8671, 40.4093],
  ["tashkent", "Tashkent", "Taşkent", 69.2401, 41.2995],
  ["tehran", "Tehran", "Tahran", 51.389, 35.6892],
  ["baghdad", "Baghdad", "Bağdat", 44.3661, 33.3152],
  ["riyadh", "Riyadh", "Riyad", 46.6753, 24.7136],
  ["dubai", "Dubai", "Dubai", 55.2708, 25.2048],
  ["cairo", "Cairo", "Kahire", 31.2357, 30.0444],
  ["algiers", "Algiers", "Cezayir", 3.0588, 36.7538],
  ["lagos", "Lagos", "Lagos", 3.3792, 6.5244],
  ["nairobi", "Nairobi", "Nairobi", 36.8219, -1.2921],
];
const cities = CITIES.map(([id, en, tr, lon, lat]) => {
  const [px, py] = proj([lon, lat]);
  return { id, en, tr, x: Math.round(px * EARTH_KM), y: Math.round(-py * EARTH_KM), km: Math.round(geoDistance(CENTER, [lon, lat]) * EARTH_KM) };
});

await writeFile(path.join(root, "src/content/crossroads.json"), JSON.stringify({ radiusKm: RADIUS_KM, stepKm: STEP_KM, points, cities }));
console.log(`land dots: ${points.length / 2}`);
for (const c of cities) console.log(c.en.padEnd(10), c.km, "km");
