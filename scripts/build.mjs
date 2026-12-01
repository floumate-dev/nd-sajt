// Pravi vercel.json iz scripts/routing.mjs i ubacuje praćenje (GA, GTM, Meta, TikTok, Clarity, Hotjar…)
// u Nikoline stranice. Pokretanje iz foldera projekta: `node scripts/build.mjs`.
// Ako Nikola pošalje nov zip: zameni fajlove, pa ponovo pokreni ovo (praćenje se ubacuje između oznaka).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EXTERNAL_WILDCARDS, HOME, HOME_PREFIX, KEEP, KEEP_PREFIX, WEBFLOW_ORIGIN, WEBFLOW_REDIRECTS } from "./routing.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.naucidizajn.com";

// --- provere: ništa sa liste „ostaje" ne sme na redirect ---
const keepHit = (p) => KEEP.includes(p) || KEEP_PREFIX.some((k) => p.startsWith(k));
const bad = HOME.filter(keepHit);
if (bad.length) throw new Error(`Na listi HOME su stranice koje moraju da ostanu: ${bad.join(", ")}`);
const dupHome = HOME.filter((p, i) => HOME.indexOf(p) !== i);
if (dupHome.length) throw new Error(`Duplikati u HOME: ${dupHome.join(", ")}`);
const webflowSources = new Set(WEBFLOW_REDIRECTS.map(([s]) => s));
const clash = HOME.filter((p) => webflowSources.has(p));
if (clash.length) throw new Error(`Isto i u HOME i u Webflow redirect-ima: ${clash.join(", ")}`);

// --- redirect-i ---
const homeSet = new Set(HOME);
const toFinal = (dest) => (homeSet.has(dest) ? "/" : dest); // bez dvostrukog skoka (stara → kurs → /)
const redirects = [
  ...EXTERNAL_WILDCARDS.map(([source, destination]) => ({ source, destination, permanent: false })),
  ...WEBFLOW_REDIRECTS.map(([source, destination]) => ({ source, destination: toFinal(destination), statusCode: 301 })),
  ...HOME.map((source) => ({ source, destination: "/", statusCode: 301 })),
  ...HOME_PREFIX.map((p) => ({ source: `${p}:path*`, destination: "/", statusCode: 301 })),
];

const vercel = {
  $schema: "https://openapi.vercel.sh/vercel.json",
  cleanUrls: true,
  // /stranica/ → /stranica ovde, inače bi Webflow vratio redirect sa webflow.io adresom
  trailingSlash: false,
  headers: [
    { source: "/assets/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/(styles|main)\\.(css|js)", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] },
    { source: "/nadji-dizajnera/(.*)\\.(css|js)", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] },
  ],
  redirects,
  // sve što nije Nikolin fajl ni redirect: sa Webflow-a, adresa ostaje naucidizajn.com/...
  rewrites: [{ source: "/:path*", destination: `${WEBFLOW_ORIGIN}/:path*` }],
};
fs.writeFileSync(path.join(root, "vercel.json"), JSON.stringify(vercel, null, 2) + "\n");

// --- praćenje i og:image u Nikolinim stranicama ---
const tracking = fs.readFileSync(path.join(root, "scripts/tracking-head.html"), "utf8").trim();
const GTM_BODY =
  '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WP745VW" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>';
const HEAD_OPEN = "<!-- ND-TRACKING:HEAD -->";
const HEAD_CLOSE = "<!-- /ND-TRACKING:HEAD -->";
const BODY_OPEN = "<!-- ND-TRACKING:BODY -->";
const BODY_CLOSE = "<!-- /ND-TRACKING:BODY -->";
const strip = (html, a, b) => html.replace(new RegExp(`\\s*${a}[\\s\\S]*?${b}`, "g"), "");

const pages = [
  { file: "index.html", url: `${SITE}/` },
  { file: "nadji-dizajnera/index.html", url: `${SITE}/nadji-dizajnera` },
];
for (const p of pages) {
  const f = path.join(root, p.file);
  let html = fs.readFileSync(f, "utf8");
  html = strip(strip(html, HEAD_OPEN, HEAD_CLOSE), BODY_OPEN, BODY_CLOSE);
  html = html.replace("</head>", `${HEAD_OPEN}\n${tracking}\n${HEAD_CLOSE}\n</head>`);
  html = html.replace(/<body([^>]*)>/, (m) => `${m}\n${BODY_OPEN}\n${GTM_BODY}\n${BODY_CLOSE}`);
  // og:image mora biti puna adresa (Facebook/WhatsApp ne čitaju relativnu)
  html = html.replace(/(<meta property="og:image" content=")(?!https?:)\/?([^"]+)"/, `$1${SITE}/$2"`);
  if (!/property="og:image"/.test(html)) html = html.replace("</head>", `<meta property="og:image" content="${SITE}/og-image.jpg">\n</head>`);
  fs.writeFileSync(f, html);
}

console.log(`vercel.json: ${redirects.length} redirect-a (${HOME.length + HOME_PREFIX.length} na /, ${WEBFLOW_REDIRECTS.length} Webflow, ${EXTERNAL_WILDCARDS.length} /t /go), ostalo → ${WEBFLOW_ORIGIN}`);
console.log(`praćenje ubačeno u: ${pages.map((p) => p.file).join(", ")}`);
