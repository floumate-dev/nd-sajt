// Zamrznuta kopija Webflow stranica koje ostaju (routing.mjs FROZEN + 404).
// Skida OBJAVLJENI HTML sa živog naucidizajn.com (samo čitanje) i pravi statične fajlove u ovom folderu:
//   /ai-uplatnica → ai-uplatnica.html, /checkout/ai-web-design → checkout/ai-web-design.html, /404 → 404.html
// Uz to:
//   - slike, CSS, JS, fontovi i Lottie sa Webflow CDN-a → wf/ (da rade i kad se Webflow ugasi)
//   - Webflow forme: ništa se ne šalje Webflow-u, forma radi kao uspešno poslata (redirect / poruka kao sada);
//     skripte koje same šalju na Make rade kao i do sad (Danilo 01.12)
//   - Turnstile (Webflow zaštita formi) isključen, jer bez Webflow-a ne može da prođe
//   - iClosed plutajuće dugme izbačeno (Nikola 01.12); ugrađeni iClosed kalendari ostaju
//   - sitemap.xml
// !!! NE POKRETATI posle 03.12.2026: naucidizajn.com je sada na Vercel-u, skripta bi skinula naše stranice umesto Webflow-a.
//     (Pokretano pred prebacivanje domena da pokupi poslednje izmene iz Webflow-a.)
if (!process.env.ND_FREEZE_FORCE) { console.error("freeze.mjs je zaključan (domen je na Vercel-u od 03.12.2026). ND_FREEZE_FORCE=1 samo ako znaš zašto."); process.exit(1); }
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FROZEN, NIKOLA, NOT_FOUND, SITE, frozenFile } from "./routing.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WF_DIR = "wf";
const WF_HOSTS = /https?:\/\/(?:cdn\.prod\.website-files\.com|d3e54v103j8qbb\.cloudfront\.net|uploads-ssl\.webflow\.com|assets\.website-files\.com|assets-global\.website-files\.com|global-uploads\.webflow\.com)[^"'\s)<>,&\\]*/g;
const LEFTOVER = /website-files\.com|d3e54v103j8qbb\.cloudfront\.net|uploads-ssl\.webflow\.com|global-uploads\.webflow\.com/;
const IC_WIDGET = "fVlka4riywwo";

const FORM_STUB =
  "<script>/* ND: Webflow forme posle gašenja Webflow-a: ne šalju ništa Webflow-u, ponašaju se kao uspešno poslate (redirect/poruka kao do sada). Make skripte na stranici rade nezavisno. */" +
  "(function($){if(!$||!$.ajax)return;var o=$.ajax;$.ajax=function(u,s){var url=typeof u==='string'?u:(u&&u.url)||'';" +
  "if(/webflow\\.com\\/api\\/v1\\/form\\//.test(url)){return $.Deferred().resolve({code:200}).promise();}return o.apply(this,arguments);};})(window.jQuery);</script>";

const today = new Date().toISOString().slice(0, 10);
const assetMap = new Map(); // pun URL → /wf/ime
let downloaded = 0, cached = 0;

function localName(url) {
  const u = new URL(url);
  const base = decodeURIComponent(u.pathname.split("/").pop() || "fajl")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(-80) || "fajl";
  const hash = crypto.createHash("md5").update(u.origin + u.pathname).digest("hex").slice(0, 8);
  return `${hash}-${base}`;
}

async function fetchOk(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { redirect: "manual", headers: { "user-agent": "nd-freeze/1.0" } });
      if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
      return r;
    } catch (e) {
      if (i >= tries) throw new Error(`${url}: ${e.message}`);
      await new Promise((res) => setTimeout(res, 800 * i));
    }
  }
}

async function localize(url) {
  if (assetMap.has(url)) return assetMap.get(url);
  const name = localName(url);
  const rel = `/${WF_DIR}/${name}`;
  assetMap.set(url, rel);
  const file = path.join(root, WF_DIR, name);
  const isCss = /\.css(\?|$)/i.test(url);
  if (fs.existsSync(file) && !isCss) { cached++; return rel; }
  const r = await fetchOk(url);
  let buf = Buffer.from(await r.arrayBuffer());
  if (isCss) {
    // url(...) u CSS-u (fontovi, slike) takođe lokalno
    let css = buf.toString("utf8");
    const inner = [...new Set([...css.matchAll(WF_HOSTS)].map((m) => m[0]))];
    for (const iu of inner) css = css.split(iu).join(await localize(iu));
    buf = Buffer.from(css, "utf8");
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  downloaded++;
  return rel;
}

async function freezePage(p) {
  const r = await fetchOk(SITE + p);
  let html = await r.text();
  if (!/<html[^>]+data-wf-site=/.test(html)) throw new Error(`${p}: ne liči na Webflow stranicu`);

  // 1) iClosed plutajuće dugme napolje (Nikola 01.12); ugrađeni kalendari ostaju
  html = html.replace(/<!--\s*iClosed Lift Widget begin\s*-->[\s\S]*?<!--\s*iClosed Lift Widget end\s*-->/g, "");
  html = html.replace(new RegExp(`<script[^>]*data-cta-widget="${IC_WIDGET}"[^>]*>\\s*</script>`, "g"), "");

  // 2) Webflow fajlovi → wf/ (preconnect ka Webflow CDN-u više ne treba)
  html = html.replace(/<link\b[^>]*rel="(?:preconnect|dns-prefetch)"[^>]*>/g, (tag) => (LEFTOVER.test(tag) ? "" : tag));
  const urls = [...new Set([...html.matchAll(WF_HOSTS)].map((m) => m[0]))].sort((a, b) => b.length - a.length);
  for (const u of urls) await localize(u);
  // meta (og:image, twitter:image…) moraju imati punu adresu
  html = html.replace(/<meta\b[^>]*>/g, (tag) => {
    for (const u of urls) if (tag.includes(u)) tag = tag.split(u).join(SITE + assetMap.get(u));
    return tag;
  });
  for (const u of urls) html = html.split(u).join(assetMap.get(u));
  // integrity potpis ne važi za lokalne kopije (CSS je izmenjen: url() fontova/slika su sada lokalni)
  html = html.replace(/<(link|script)\b[^>]*\b(?:href|src)="\/wf\/[^"]*"[^>]*>/g, (tag) =>
    tag.replace(/\s+integrity="[^"]*"/, "").replace(/\s+crossorigin="[^"]*"/, ""));
  // Webflow-ov „Google tag gateway" (/lsfr…<siteId base64>/…) radi samo na Webflow serveru; GA4 i GTM se
  // na svakoj stranici već učitavaju standardno (googletagmanager.com), pa ovo samo izbacujemo.
  html = html.replace(/<script\b[^>]*src="\/[A-Za-z0-9]*NjExNGMwMjQ5ZWY0NWJjMjIzMmE0Nzg4\/[^"]*"[^>]*>\s*<\/script>/g, "");

  // 3) forme: bez Turnstile-a i bez slanja Webflow-u
  const hasWfForm = /<form\b[^>]*data-wf-page-id=/.test(html) || /class="[^"]*\bw-form\b/.test(html);
  html = html.replace(/\s+data-turnstile-sitekey="[^"]*"/g, "");
  if (hasWfForm) {
    const jq = html.match(/<script\b[^>]*src="[^"]*jquery[^"]*"[^>]*>\s*<\/script>/i);
    if (!jq) throw new Error(`${p}: ima Webflow formu, a nema jQuery skriptu`);
    html = html.replace(jq[0], jq[0] + FORM_STUB);
  }

  // 4) oznaka
  html = html.replace(/<head([^>]*)>/, `<head$1><!-- ND: zamrznuta kopija Webflow stranice ${p} (${today}), vidi nd-sajt/scripts/freeze.mjs -->`);

  // provere
  if (LEFTOVER.test(html)) {
    const m = html.match(new RegExp(`.{0,80}(${LEFTOVER.source}).{0,80}`));
    throw new Error(`${p}: ostala Webflow adresa: ${m && m[0]}`);
  }
  if (html.includes(IC_WIDGET)) throw new Error(`${p}: iClosed dugme nije izbačeno`);
  if (html.includes("NjExNGMwMjQ5ZWY0NWJjMjIzMmE0Nzg4/")) throw new Error(`${p}: ostao Webflow Google tag gateway`);
  if (!html.includes("googletagmanager.com/gtag/js?id=G-P2HN5BF7YY") || !html.includes("GTM-WP745VW")) throw new Error(`${p}: nema GA4/GTM`);
  // svaka lokalna skripta/stil mora postojati kao fajl
  for (const m of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="(\/[^"?#]+\.(?:js|css))[^"]*"/g)) {
    if (!fs.existsSync(path.join(root, decodeURIComponent(m[1])))) throw new Error(`${p}: lokalni fajl ne postoji: ${m[1]}`);
  }

  const out = path.join(root, frozenFile(p));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return { p, file: frozenFile(p), forms: hasWfForm, noindex: /<meta[^>]+name="robots"[^>]+noindex/i.test(html), assets: urls.length };
}

const results = [];
for (const p of [...FROZEN, NOT_FOUND]) {
  results.push(await freezePage(p));
  process.stdout.write(".");
}
console.log();

// obriši wf/ fajlove koje više niko ne koristi
const used = new Set([...assetMap.values()].map((v) => v.split("/").pop()));
let removed = 0;
for (const f of fs.readdirSync(path.join(root, WF_DIR))) if (!used.has(f)) { fs.unlinkSync(path.join(root, WF_DIR, f)); removed++; }

// sitemap: početna + stranice koje su i sada u Webflow sitemap-u (Webflow podešavanje „Include in sitemap"), bez noindex
const liveMap = new Set(
  [...(await (await fetchOk(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1].replace(/\/$/, "") || "/"),
);
const nikolaIdx = Object.entries(NIKOLA)
  .filter(([p, f]) => p === "/" || (liveMap.has(p) && !/<meta[^>]+name="robots"[^>]+noindex/i.test(fs.readFileSync(path.join(root, f), "utf8"))))
  .map(([p]) => p);
const inMap = [...nikolaIdx, ...results.filter((r) => r.p !== NOT_FOUND && !r.noindex && liveMap.has(r.p)).map((r) => r.p)];
fs.writeFileSync(
  path.join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    inMap.map((p) => `  <url><loc>${SITE}${p === "/" ? "/" : p}</loc></url>`).join("\n") + "\n</urlset>\n",
);

console.log(`zamrznuto: ${results.length} stranica (sa Webflow formom: ${results.filter((r) => r.forms).length})`);
console.log(`wf/: ${assetMap.size} fajlova (skinuto ${downloaded}, već postojalo ${cached}, obrisano nekorišćenih ${removed})`);
console.log(`sitemap.xml: ${inMap.length} adresa (noindex izostavljene: ${results.filter((r) => r.noindex).map((r) => r.p).join(" ") || "nema"})`);
