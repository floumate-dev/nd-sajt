// Stranica za klijente (/nadji-dizajnera) za Webflow (Danilo 28.11.2026), isto kao webflow-export.mjs za Home.
// Razlika: /nadji-dizajnera NIJE na Nikolinom Vercel-u (404), pa page.css ide u Head kod, a page.js u kod pred </body>.
// styles.css, font i logo se i dalje učitavaju sa Nikolinog Vercel-a (BASE).
// Praćenje (GTM, Meta…) NE ide ovde, Webflow ga već ubacuje na celom sajtu.
// Pravi i englesku verziju (en/find-a-designer, nastaje iz scripts/en-klijenti.mjs); page.css je zajednički.
// Pokretanje: node scripts/webflow-export-klijenti.mjs → webflow/<out>/ + kopiraj.html
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://nauci-dizajn-vercel.vercel.app";
const LIMIT = 50_000;
const PAGES = [
  { src: "nadji-dizajnera", out: "nadji-dizajnera", slug: "nadji-dizajnera", label: "/nadji-dizajnera", lang: null },
  { src: "en/find-a-designer", out: "en-find-a-designer", slug: "find-a-designer", label: "/en/find-a-designer", lang: "en",
    // engleski uvodni pasus je duži: širi blok da stane u 2 reda (Danilo 28.11)
    extraCss: ".nd-hero .lead{max-width:800px;text-wrap:balance}" },
];
const cssFile = path.join(root, "nadji-dizajnera", "page.css");

for (const page of PAGES) {
const src = path.join(root, page.src);
const out = path.join(root, "webflow", page.out);
fs.mkdirSync(out, { recursive: true });

let html = fs.readFileSync(path.join(src, "index.html"), "utf8").replace(/\r/g, "");
html = html.replace(/<!-- ND-TRACKING:(HEAD|BODY) -->[\s\S]*?<!-- \/ND-TRACKING:\1 -->/g, "");
const cssVer = html.match(/styles\.css\?v=(\d+)/)?.[1] ?? "1";
const pageCss = fs.readFileSync(cssFile, "utf8").replace(/\r/g, "").trim();
const pageJs = fs.readFileSync(path.join(src, "page.js"), "utf8").replace(/\r/g, "").trim();
if (/<\/style/i.test(pageCss) || /<\/script/i.test(pageJs)) throw new Error("page.css/page.js sadrži zatvarajući tag");
if (/url\(/.test(pageCss)) throw new Error("page.css ima url(), proveri adrese");

let body = html.slice(html.indexOf(">", html.indexOf("<body")) + 1, html.indexOf("</body>"));
const scripts = [...body.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1]);
body = body.replace(/<script\b[\s\S]*?<\/script>/g, "");
if (/<script/i.test(body)) throw new Error("U telu je ostao <script>, proveri index.html");
body = body
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/(["'(])\/?assets\//g, `$1${BASE}/assets/`)
  .replace(/\n\s*\n+/g, "\n")
  .trim();
if (/["'(]\/?assets\//.test(body)) throw new Error("Ostala relativna adresa assets/");
const embed = `<div class="ndx">\n${body}\n</div>`;

// isti reset kao za Home: Webflow-ovi osnovni stilovi ne smeju da pokvare Nikolin izgled
const RESET_TAGS = "a,b,strong,em,small,sub,sup,mark,dfn,abbr,h1,h2,h3,h4,h5,h6,p,blockquote,ul,ol,li,figure,figcaption,label,img,video,audio,canvas,progress,button,input,select,textarea,optgroup,hr,pre,code,table,td,th,fieldset,legend,section,header,footer,nav,main,article,aside,details,summary";
const reset = [
  "html{height:auto;font-family:revert}",
  "body{margin:0;min-height:0;font-weight:normal;overscroll-behavior:auto}",
  `:where(.ndx) :is(${RESET_TAGS}){all:revert;box-sizing:border-box;margin:0;padding:0}`,
].join("\n");

const font = html.match(/<link rel="preload" href="\/?(assets\/fonts\/[^"]+)"/)?.[1];
const noindex = /<meta name="robots" content="noindex">/.test(html);
const head = [
  noindex ? '<meta name="robots" content="noindex">' : "",
  page.lang ? `<script>document.documentElement.lang="${page.lang}"</script>` : "",
  '<meta name="theme-color" content="#232421">',
  font ? `<link rel="preload" href="${BASE}/${font}" as="font" type="font/otf" crossorigin>` : "",
  `<style>\n${reset}\n</style>`,
  `<link rel="stylesheet" href="${BASE}/styles.css?v=${cssVer}">`,
  `<style>\n${pageCss}${page.extraCss ? "\n" + page.extraCss : ""}\n</style>`,
].filter(Boolean).join("\n");

const local = scripts.filter((s) => !s.startsWith("http"));
if (local.length !== 1 || !/page\.js/.test(local[0])) throw new Error(`Očekivan samo page.js, nađeno: ${local.join(", ")}`);
const footer = [...scripts.filter((s) => s.startsWith("http")).map((s) => `<script src="${s}"></script>`), `<script>\n${pageJs}\n</script>`].join("\n");

const meta = {
  slug: page.slug,
  title: html.match(/<title>([^<]*)<\/title>/)?.[1],
  description: html.match(/<meta name="description" content="([^"]*)"/)?.[1],
  ogTitle: html.match(/<meta property="og:title" content="([^"]*)"/)?.[1],
  ogDescription: html.match(/<meta property="og:description" content="([^"]*)"/)?.[1],
  ogImage: `${BASE}/og-image.jpg`,
};

const parts = [
  ["head", "Page Settings → Custom Code → Inside <head> tag", head],
  ["embed", "Embed blok (jedini element na stranici)", embed],
  ["footer", "Page Settings → Custom Code → Before </body> tag", footer],
];
for (const [name, , code] of parts) {
  if (code.length > LIMIT) throw new Error(`${name}: ${code.length} znakova, Webflow dozvoljava ${LIMIT}`);
  fs.writeFileSync(path.join(out, `${name}.html`), code + "\n");
}
fs.writeFileSync(path.join(out, "page-settings.json"), JSON.stringify(meta, null, 2) + "\n");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rows = [
  { where: "Page Settings → Slug", code: meta.slug },
  ...parts.map(([, where, code]) => ({ where, code })),
  { where: "Page Settings → SEO Settings → Title Tag", code: meta.title },
  { where: "Page Settings → SEO Settings → Meta Description", code: meta.description },
  { where: "Page Settings → Open Graph → Title", code: meta.ogTitle },
  { where: "Page Settings → Open Graph → Description", code: meta.ogDescription },
  { where: "Page Settings → Open Graph → Image URL", code: meta.ogImage },
];
fs.writeFileSync(
  path.join(out, "kopiraj.html"),
  `<!doctype html><meta charset="utf-8"><title>Webflow kodovi - ${esc(page.label)}</title>
<style>body{font:15px system-ui;max-width:900px;margin:32px auto;padding:0 16px;background:#f6f5f1}section{background:#fff;border-radius:12px;padding:16px 20px;margin:14px 0}
h2{margin:0 0 4px;font-size:17px}p{margin:0 0 10px;color:#555}button{font:inherit;padding:8px 16px;border-radius:8px;border:0;background:#232421;color:#fff;cursor:pointer}
button.ok{background:#3a7d44}textarea{width:100%;height:70px;margin-top:10px;font:12px monospace}</style>
<h1>Webflow kodovi za ${esc(page.label)}</h1>
${rows.map((r, i) => `<section><h2>${i + 1}. ${esc(r.where)}</h2><p>${r.code.length.toLocaleString("sr")} znakova</p><button data-i="${i}">Kopiraj</button><textarea readonly id="t${i}">${esc(r.code)}</textarea></section>`).join("\n")}
<script>document.querySelectorAll("button").forEach(b=>b.onclick=async()=>{const t=document.getElementById("t"+b.dataset.i);try{await navigator.clipboard.writeText(t.value)}catch{t.select();document.execCommand("copy")}b.textContent="Kopirano ✓";b.className="ok"})</script>
`,
);

console.log(page.label + "\n" + parts.map(([n, , c]) => `  ${n}: ${c.length} znakova`).join("\n"));
}
