// Jednokratno: iz Webflow backup-a pravi scripts/stare-adrese.json = sve stare objavljene Webflow adrese
// koje NISU ni zamrznute ni Nikolin kod ni redirect, pa idu na / (Danilo 01.12.2026).
// Pokretanje: node scripts/stare-adrese-iz-backupa.mjs "<putanja>/nd-webflow-backup/2026-12-01"
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { FROZEN, NIKOLA, NOT_FOUND, OLD_PREFIXES, WEBFLOW_REDIRECTS } from "./routing.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const B = process.argv[2];
if (!B || !fs.existsSync(path.join(B, "stranice"))) throw new Error("Daj putanju do backup foldera (npr. .../nd-webflow-backup/2026-12-01)");

const found = new Set();
const add = (p) => { if (p && p.startsWith("/")) found.add(p.replace(/\/+$/, "") || "/"); };

// 1) sve stranice iz kopije živog sajta (ime fajla: a__b.html = /a/b)
for (const f of fs.readdirSync(path.join(B, "stranice"))) {
  if (!f.endsWith(".html") || f === "_home.html") continue;
  add("/" + f.slice(0, -5).replace(/__/g, "/"));
}
// 2) stari sitemap
for (const m of fs.readFileSync(path.join(B, "sitemap.xml"), "utf8").matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)) add(m[1] || "/");
// 3) Webflow projekat: objavljene stranice (bez nacrta, foldera, CMS šablona i utility stranica)
const proj = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(B, "webflow-json/webflow-projekat.json.gz"))));
const pages = Object.values(proj.site.pages);
const byId = Object.fromEntries(pages.map((p) => [p._id, p]));
for (const p of pages) {
  if (p.type === "folder" || p.draft || p.collectionId || p.utilKey || /^detail_/.test(p.slug)) continue;
  const parts = [p.slug];
  for (let q = p.parent; q && byId[q] && byId[q].type === "folder"; q = byId[q].parent) parts.unshift(byId[q].slug);
  add("/" + parts.join("/"));
}
// 4) CMS stavke (objavljene) kolekcija koje imaju svoje stranice
const cms = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(B, "webflow-json/webflow-cms.json.gz"))));
const withPages = new Set(["blogs", "blog-tags", "mentors-information", "courses", "legal-page", "checkout", "web-career-works", "career", "testimonials", "rate-checkout", "mentorship-checkouts", "karijera-checkouts", "web-karijera-checkouts"]);
for (const [col, items] of Object.entries(cms.live)) {
  if (!withPages.has(col)) continue;
  for (const it of items) if (it.slug && !it._archived && !it._draft) add(`/${col}/${it.slug}`);
}

// 5) stara lista HOME iz routing.mjs od 24.11 (neke su već 404, ali mogu biti u starim linkovima)
for (const p of [
  "/web-design-kurs", "/ui-ux-kurs", "/webflow-kurs", "/after-effects-kurs", "/illustrator-i-logo-dizajn", "/besplatan-figma-kurs",
  "/webflow-mini-kurs", "/capcut", "/premiere-pro-kurs", "/premiere-pro", "/photoshop-kurs", "/biznis-engleski-kurs", "/web-karijera",
  "/ui-ux-kurs-b", "/ui-ux-kurs-tiktok", "/kurs-licnog-brenda---waitlist", "/portolio-lp", "/home-action", "/new-year-home", "/web-design-kurs-rodjendan",
  "/webflow-kurs-black-friday-2024", "/ui-ux-kurs-black-friday", "/kurs-dizajna-aplikacija-black-friday",
  "/webinar-od-nule-do-prvog-dizajn-klijenta", "/webflow-webinar-jul-2024", "/webflow-webinar-jul-2025", "/webflow-webinar-postajem-webflow-developer",
  "/web-design-webinar", "/webflow-webinar-besplatna-konsultacija", "/web-dizajn-webinar-besplatna-konsultacija", "/webflow-webinar-konsultacija",
  "/webinar-uiux-septembar-2025", "/webinar-web-design-novembar-2025", "/webinar-webflow-novembar-2025", "/webinar-uiux-april-2026",
  "/uiux-webinar-april-2026", "/portfolio-webinar", "/live-event-3", "/2026", "/dan-otvorenih-vrata-april-2026", "/upwork-competition", "/sdr-leads",
  "/webinar-a", "/webinar-b", "/ui-ux-trening-prijava", "/web-design-trening-prijava", "/webflow-trening-prijava", "/logo-design-trening-prijava",
  "/ui-ux-trening", "/web-design-trening", "/webflow-trening", "/logo-design-trening",
  "/ui-ux-kviz-rezultat", "/web-design-kviz-rezultat", "/webflow-kviz-rezultat", "/logo-design-kviz-rezultat", "/jednominutni-kviz",
  "/webflow-free-mini-kurs", "/uiux-zadaci-za-vezbanje", "/win-your-money-back", "/web-design-izazov", "/web-design-izazov-test",
  "/web-design-izazov-zakazi-poziv", "/components", "/untitled", "/test-a", "/test-b", "/kursevi", "/zakazan-poziv-pavle",
]) add(p);

// izbaci: početna, Nikolin kod, zamrznute, 404, izvori redirect-a, i ono što već pokriva prefiks
const skip = new Set(["/", ...Object.keys(NIKOLA), ...FROZEN, NOT_FOUND, "/home", "/401", ...WEBFLOW_REDIRECTS.map(([s]) => s)]);
const list = [...found].filter((p) => !skip.has(p) && !OLD_PREFIXES.some((x) => p.startsWith(x))).sort();
fs.writeFileSync(path.join(root, "scripts/stare-adrese.json"), JSON.stringify(list, null, 1) + "\n");
console.log(`stare adrese → /: ${list.length} (+ prefiksi: ${OLD_PREFIXES.join(" ")})`);
