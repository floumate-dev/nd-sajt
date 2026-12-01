// Lokalna proba: služi ovaj folder kao Vercel (vercel.json redirects/rewrites, cleanUrls, trailingSlash:false, 404.html).
// Pokretanje: node scripts/dev-server.mjs [port]   (podrazumevano 4321)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
const port = Number(process.argv[2] || 4321);
const ignored = fs.readFileSync(path.join(root, ".vercelignore"), "utf8").split(/\r?\n/).filter(Boolean);
const TYPES = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", avif: "image/avif", gif: "image/gif", ico: "image/x-icon", otf: "font/otf", ttf: "font/ttf", woff: "font/woff", woff2: "font/woff2", xml: "application/xml", txt: "text/plain", mp4: "video/mp4" };

// "/a/:path*" → regex; vraća funkciju koja daje parametre ili null
const compile = (src) => {
  const keys = [];
  const re = new RegExp("^" + src.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\/:(\w+)\\\*/g, (_, k) => (keys.push(k), "(?:/(.*))?")).replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "$");
  return (p) => { const m = p.match(re); return m && Object.fromEntries(keys.map((k, i) => [k, m[i + 1] || ""])); };
};
const fill = (dest, params) => dest.replace(/:(\w+)\*?/g, (_, k) => params[k] ?? "");
const redirects = (cfg.redirects || []).map((r) => ({ ...r, match: compile(r.source) }));
const rewrites = (cfg.rewrites || []).map((r) => ({ ...r, match: compile(r.source) }));

const findFile = (p) => {
  const rel = decodeURIComponent(p).replace(/^\/+/, "");
  if (ignored.some((i) => rel === i || rel.startsWith(i + "/"))) return null;
  for (const c of [rel, rel + ".html", path.posix.join(rel, "index.html")]) {
    const f = path.join(root, c);
    if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
};
const send = (res, status, file) => {
  res.writeHead(status, { "content-type": TYPES[path.extname(file).slice(1).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
};

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let p = url.pathname;
  const go = (status, loc) => { res.writeHead(status, { location: loc + (url.search || "") }); res.end(); };
  if (p.length > 1 && p.endsWith("/")) return go(308, p.replace(/\/+$/, ""));
  if (cfg.cleanUrls && /\.html$/.test(p)) return go(308, p.replace(/(\/index)?\.html$/, "") || "/");
  for (const r of redirects) {
    const m = r.match(p);
    if (m) return go(r.statusCode || (r.permanent === false ? 307 : 308), fill(r.destination, m));
  }
  let f = findFile(p);
  if (!f) for (const r of rewrites) { const m = r.match(p); if (m) { f = findFile(fill(r.destination, m)); break; } }
  if (f) return send(res, 200, f);
  send(res, 404, path.join(root, "404.html"));
}).listen(port, () => console.log(`nd-sajt lokalno: http://localhost:${port}`));
