// Privremeno (Danilo 25.11.2026): Nikolina početna ide na Webflow Home dok ne uradimo pravu migraciju.
// Pravi kodove za Webflow iz index.html: Head kod stranice, 2 Embed bloka (limit 50.000 znakova po polju)
// i kod pred </body>. CSS, JS, slike i fontovi se učitavaju sa Nikolinog Vercel-a (BASE).
// Praćenje (GTM, Meta…) NE ide ovde, Webflow ga već ubacuje na celom sajtu.
// Pokretanje: node scripts/webflow-export.mjs  → folder webflow/ + webflow/kopiraj.html (dugmad za kopiranje)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://nauci-dizajn-vercel.vercel.app";
const LIMIT = 50_000;
const out = path.join(root, "webflow");
fs.mkdirSync(out, { recursive: true });

let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace(/<!-- ND-TRACKING:(HEAD|BODY) -->[\s\S]*?<!-- \/ND-TRACKING:\1 -->/g, "");
const cssVer = html.match(/styles\.css\?v=(\d+)/)?.[1] ?? "1";
const jsVer = html.match(/main\.js\?v=(\d+)/)?.[1] ?? "1";

let body = html.slice(html.indexOf(">", html.indexOf("<body")) + 1, html.indexOf("</body>"));
const scripts = [...body.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1]);
body = body.replace(/<script\b[\s\S]*?<\/script>/g, "");
if (/<script/i.test(body)) throw new Error("U telu je ostao <script>, proveri index.html");
body = body
  .replace(/<!--[\s\S]*?-->/g, "")
  // <main> ne sme da se seče između dva Embed bloka; CSS ga ne koristi, #top ostaje kao sidro
  .replace(/<main id="top">/, '<div id="top"></div>')
  .replace(/<\/main>/, "")
  .replace(/(["'(])assets\//g, `$1${BASE}/assets/`)
  .replace(/\n\s*\n+/g, "\n")
  .trim();
if (/["'(]assets\//.test(body)) throw new Error("Ostala relativna adresa assets/");

// sečenje na granici sekcije, što bliže polovini
const cut = (() => {
  const marks = [...body.matchAll(/\n<section\b/g)].map((m) => m.index);
  return marks.reduce((best, i) => (Math.abs(i - body.length / 2) < Math.abs(best - body.length / 2) ? i : best), marks[0]);
})();
const wrap = (s) => `<div class="ndx">\n${s.trim()}\n</div>`;
const embeds = [wrap(body.slice(0, cut)), wrap(body.slice(cut))];

// Webflow-ovi osnovni stilovi (h1–h6, p, ul, img, section…) bi pokvarili Nikolin izgled.
// Ovo ih vraća na podrazumevano pre Nikolinog CSS-a; Nikolin CSS dolazi posle i ima prednost.
const RESET_TAGS = "a,b,strong,em,small,sub,sup,mark,dfn,abbr,h1,h2,h3,h4,h5,h6,p,blockquote,ul,ol,li,figure,figcaption,label,img,video,audio,canvas,progress,button,input,select,textarea,optgroup,hr,pre,code,table,td,th,fieldset,legend,section,header,footer,nav,main,article,aside,details,summary";
const reset = [
  "html{height:auto;font-family:revert}",
  "body{margin:0;min-height:0;font-weight:normal;overscroll-behavior:auto}",
  `:where(.ndx) :is(${RESET_TAGS}){all:revert;box-sizing:border-box;margin:0;padding:0}`,
].join("\n");

const font = html.match(/<link rel="preload" href="(assets\/fonts\/[^"]+)"/)?.[1];
const head = [
  '<meta name="theme-color" content="#232421">',
  font ? `<link rel="preload" href="${BASE}/${font}" as="font" type="font/otf" crossorigin>` : "",
  `<style>\n${reset}\n</style>`,
  `<link rel="stylesheet" href="${BASE}/styles.css?v=${cssVer}">`,
].filter(Boolean).join("\n");

const footer = scripts.map((s) => `<script src="${s.startsWith("http") ? s : `${BASE}/${s.replace(/^\.?\//, "")}`}"></script>`).join("\n");

const meta = {
  title: html.match(/<title>([^<]*)<\/title>/)?.[1],
  description: html.match(/<meta name="description" content="([^"]*)"/)?.[1],
  ogTitle: html.match(/<meta property="og:title" content="([^"]*)"/)?.[1],
  ogDescription: html.match(/<meta property="og:description" content="([^"]*)"/)?.[1],
  ogImage: `${BASE}/og-image.jpg`,
};

const parts = [
  ["head", "Page Settings → Custom Code → Inside <head> tag", head],
  ["embed-1", "Embed blok 1 (gore)", embeds[0]],
  ["embed-2", "Embed blok 2 (ispod prvog)", embeds[1]],
  ["footer", "Page Settings → Custom Code → Before </body> tag", footer],
];
for (const [name, , code] of parts) {
  if (code.length > LIMIT) throw new Error(`${name}: ${code.length} znakova, Webflow dozvoljava ${LIMIT}`);
  fs.writeFileSync(path.join(out, `${name}.html`), code + "\n");
}
fs.writeFileSync(path.join(out, "page-settings.json"), JSON.stringify(meta, null, 2) + "\n");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rows = [
  ...parts.map(([name, where, code]) => ({ name, where, code })),
  { name: "title", where: "Page Settings → SEO Settings → Title Tag", code: meta.title },
  { name: "description", where: "Page Settings → SEO Settings → Meta Description", code: meta.description },
  { name: "og-title", where: "Page Settings → Open Graph → Title", code: meta.ogTitle },
  { name: "og-description", where: "Page Settings → Open Graph → Description", code: meta.ogDescription },
  { name: "og-image", where: "Page Settings → Open Graph → Image URL", code: meta.ogImage },
];
fs.writeFileSync(
  path.join(out, "kopiraj.html"),
  `<!doctype html><meta charset="utf-8"><title>Webflow kodovi - Home</title>
<style>body{font:15px system-ui;max-width:900px;margin:32px auto;padding:0 16px;background:#f6f5f1}section{background:#fff;border-radius:12px;padding:16px 20px;margin:14px 0}
h2{margin:0 0 4px;font-size:17px}p{margin:0 0 10px;color:#555}button{font:inherit;padding:8px 16px;border-radius:8px;border:0;background:#232421;color:#fff;cursor:pointer}
button.ok{background:#3a7d44}textarea{width:100%;height:70px;margin-top:10px;font:12px monospace}</style>
<h1>Webflow kodovi za Home</h1>
${rows.map((r, i) => `<section><h2>${i + 1}. ${esc(r.where)}</h2><p>${r.code.length.toLocaleString("sr")} znakova</p><button data-i="${i}">Kopiraj</button><textarea readonly id="t${i}">${esc(r.code)}</textarea></section>`).join("\n")}
<script>document.querySelectorAll("button").forEach(b=>b.onclick=async()=>{const t=document.getElementById("t"+b.dataset.i);try{await navigator.clipboard.writeText(t.value)}catch{t.select();document.execCommand("copy")}b.textContent="Kopirano ✓";b.className="ok"})</script>
`,
);

console.log(parts.map(([n, , c]) => `${n}: ${c.length} znakova`).join("\n"));
console.log("skripte:", scripts.join(", "));
