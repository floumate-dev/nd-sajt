// Pravi vercel.json iz scripts/routing.mjs i ubacuje praćenje (GA, GTM, Meta, TikTok, Clarity, Hotjar…)
// u Nikoline stranice. Pokretanje iz foldera projekta: `node scripts/build.mjs`
// (posle `node scripts/freeze.mjs`, koji pravi zamrznute Webflow stranice).
// Ako Nikola pošalje nov zip: zameni fajlove, pa ponovo pokreni ovo (praćenje se ubacuje između oznaka).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AB_LINKS, EXTERNAL_WILDCARDS, EXTRA_REDIRECTS, FROZEN, NIKOLA, NOT_FOUND, OLD_PREFIXES, SITE, WEBFLOW_REDIRECTS, frozenFile } from "./routing.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OLD = JSON.parse(fs.readFileSync(path.join(root, "scripts/stare-adrese.json"), "utf8"));

// --- provere: ništa što ostaje ne sme na redirect ---
const served = new Set([...Object.keys(NIKOLA), ...FROZEN]);
const fail = (msg, list) => { if (list.length) throw new Error(`${msg}: ${list.join(", ")}`); };
fail("Nedostaje fajl za stranicu", [...FROZEN, NOT_FOUND].filter((p) => !fs.existsSync(path.join(root, frozenFile(p)))));
fail("Nedostaje Nikolin fajl", Object.values(NIKOLA).filter((f) => !fs.existsSync(path.join(root, f))));
const prefixHit = (p) => OLD_PREFIXES.some((x) => p.startsWith(x));
fail("Stranica koja ostaje je na listi za početnu", [...served].filter((p) => OLD.includes(p) || prefixHit(p)));
fail("Stranica koja ostaje je izvor Webflow redirect-a", WEBFLOW_REDIRECTS.map(([s]) => s).filter((s) => served.has(s)));
fail("Dodatni redirect ne vodi na stranicu koja postoji", EXTRA_REDIRECTS.map(([, d]) => d).filter((d) => !served.has(d)));
fail("Stranica koja ostaje je izvor dodatnog redirect-a", EXTRA_REDIRECTS.map(([s]) => s).filter((s) => served.has(s)));
fail("Stranica koja ostaje je A/B link", AB_LINKS.map(([s]) => s).filter((s) => served.has(s)));
fail("Duplikati u stare-adrese.json", OLD.filter((p, i) => OLD.indexOf(p) !== i));
fail("Isto i u stare-adrese.json i u Webflow redirect-ima", OLD.filter((p) => WEBFLOW_REDIRECTS.some(([s]) => s === p)));

// --- redirect-i ---
// Webflow redirect: pratimo lanac do kraja; ako krajnja stranica više ne postoji kod nas → početna (bez duplih skokova).
const wfMap = new Map(WEBFLOW_REDIRECTS);
const finalDest = (dest) => {
  for (let i = 0; i < 10 && wfMap.has(dest); i++) dest = wfMap.get(dest);
  return served.has(dest) ? dest : "/";
};
const redirects = [
  ...EXTERNAL_WILDCARDS.map(([source, destination]) => ({ source, destination, permanent: false })),
  ...AB_LINKS.map(([source, destination]) => ({ source, destination, permanent: false })),
  ...WEBFLOW_REDIRECTS.map(([source, destination]) => ({ source, destination: finalDest(destination), statusCode: 301 })),
  ...EXTRA_REDIRECTS.map(([source, destination]) => ({ source, destination, statusCode: 301 })),
  { source: "/home", destination: "/", statusCode: 301 },
  ...OLD.map((source) => ({ source, destination: "/", statusCode: 301 })),
  ...OLD_PREFIXES.map((p) => ({ source: `${p}:path*`, destination: "/", statusCode: 301 })),
];

const vercel = {
  $schema: "https://openapi.vercel.sh/vercel.json",
  cleanUrls: true,
  trailingSlash: false,
  headers: [
    { source: "/assets/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/wf/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    // fontove koriste i druge ND stranice (app.naucidizajn.com dashboard), a fontovi sa drugog domena traže CORS
    { source: "/wf/(.*)\\.(ttf|otf|woff|woff2)", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] },
    { source: "/assets/fonts/(.*)", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] },
    { source: "/(styles|main)\\.(css|js)", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] },
    { source: "/nadji-dizajnera/(.*)\\.(css|js)", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] },
  ],
  redirects,
  // Nikolina engleska stranica živi u en/find-a-designer/, a adresa ostaje /find-a-designer (kao na Webflow-u)
  // (destinacija bez index.html: sa cleanUrls Vercel ne nalazi „…/index.html" u rewrite-u, provereno na preview-u 01.12)
  rewrites: [{ source: "/find-a-designer", destination: "/en/find-a-designer" }],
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

const pages = Object.entries(NIKOLA).map(([p, file]) => ({ file, url: `${SITE}${p}` }));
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

const wfChanged = WEBFLOW_REDIRECTS.filter(([, d]) => finalDest(d) !== d).length;
console.log(`vercel.json: ${redirects.length} redirect-a`);
console.log(`  /t /go: ${EXTERNAL_WILDCARDS.length}, Webflow: ${WEBFLOW_REDIRECTS.length} (${wfChanged} skraćeno ili na / jer krajnja stranica ne postoji)`);
console.log(`  stare adrese na /: ${OLD.length} + /home + ${OLD_PREFIXES.length} prefiksa`);
console.log(`praćenje ubačeno u: ${pages.map((p) => p.file).join(", ")}`);
