// Nikolini webinar landing-zi (zip) -> /zaradi-sa-claude-2027-ceo-plan-a i -b (do 05.12: /ai-dizajnira-ti-zaradjujes-webinar-a i -b), sa pravom prijavom.
// Pokretanje: node scripts/landing-ab.mjs scripts/landing-src/A-landing-forma.html scripts/landing-src/B-netlify.html
// (originali iz Nikolinih zip-ova, 02.12.2026, sačuvani u scripts/landing-src)
//   A = "nauci-dizajn-landing-forma" (forma u popupu: ime, email, telefon, saglasnost; pitanje skinuto 05.12); slike u lp/a/
//   B = "nauci-dizajn-netlify" (2 forme na stranici: ime, email);                               slike u lp/b/
// Slike iz zip-a ručno kopirati u lp/a/ (assets/*) i lp/b/ (images/*). Prijava: lp/prijava.js.
// Posle ovoga: node scripts/build.mjs (ubacuje praćenje u obe stranice).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [srcA, srcB] = process.argv.slice(2);
if (!srcA || !srcB) throw new Error("node scripts/landing-ab.mjs <A index.html> <B index.html>");

function must(html, from, to, label) {
  if (!html.includes(from)) throw new Error(`Nije nađeno (${label}): ${from.slice(0, 80)}`);
  return html.split(from).join(to);
}

/* ---------------- A ---------------- */
let a = fs.readFileSync(srcA, "utf8").replace(/\r\n/g, "\n");
a = a.replace(/(src|href)="assets\//g, '$1="/lp/a/').replace(/url\((['"]?)assets\//g, "url($1/lp/a/");
// datum: 6.12. -> 20.12. (zip je pravljen za 6.12.; webinar pomeren sa 13.12 na 20.12, Nikola 13.12)
a = a.replace(/(^|[^\d.])6\.12\./g, "$120.12.");
a = must(a, "Date.UTC(2026, 11, 6, 18, 0, 0)", "Date.UTC(2026, 11, 20, 18, 0, 0)", "odbrojavanje");
a = a.replace("Sunday 6.12.2026", "Sunday 20.12.2026");
// tajmer: sekunde + osvežavanje svake sekunde (inače izgleda kao da stoji)
{
  const re = /(<div style="display:flex;flex-direction:column;gap:(\d+)px"><span class="h1" style="font-size:(\d+)px;line-height:1;color:#DBFF00"><span data-cd="m">00<\/span><\/span><span class="note">min<\/span><\/div>)/g;
  const n = (a.match(re) || []).length;
  if (n !== 2) throw new Error(`A: očekivana 2 velika tajmera, ima ${n}`);
  a = a.replace(
    re,
    (all, block, gap, fs) =>
      `${block}\n<span class="h1" style="font-size:${fs}px;line-height:1;color:#3D403C">:</span>\n` +
      `<div style="display:flex;flex-direction:column;gap:${gap}px"><span class="h1" style="font-size:${fs}px;line-height:1;color:#DBFF00"><span data-cd="s">00</span></span><span class="note">sek</span></div>`,
  );
  a = must(a, `var v = { short: pad(d) + 'd ' + pad(h) + 'h ' + pad(m) + 'm', mob: pad(d) + 'd ' + pad(h) + 'h', d: pad(d), h: pad(h), m: pad(m) };`,
    `var sec = s % 60;\n    var v = { short: pad(d) + 'd ' + pad(h) + 'h ' + pad(m) + 'm ' + pad(sec) + 's', mob: pad(d) + 'd ' + pad(h) + 'h ' + pad(m) + 'm ' + pad(sec) + 's', d: pad(d), h: pad(h), m: pad(m), s: pad(sec) };`, "tajmer v");
  a = must(a, "tick(); setInterval(tick, 15000);", "tick(); setInterval(tick, 1000);", "tajmer interval");
  // cifre iste širine da se tekst ne trese; mobilni veliki tajmer manji da 4 polja stanu
  a = must(a, "</head>", "<style>[data-cd]{font-variant-numeric:tabular-nums}@media (max-width:959px){.vM [data-cd-aria]{gap:8px!important}.vM [data-cd-aria] .h1{font-size:46px!important}}</style>\n</head>", "tajmer stil");
}
// desktop verzija ima datum rečima: "nedelja, 6. decembar"
a = a.replace(/(^|[^\d])6\. (decemb)/gi, "$120. $2");
// tema webinara 13.12 (Danilo 03.12): naslov, title, og:title
a = must(a, '<h1 class="h1" style="font-size:76px">Napravi sajt uz<br>AI za 2 dana.<br>Naplati ga <span class="em">500€.</span></h1>',
  '<h1 class="h1" style="font-size:76px">Zaradi od Claude<br>u 2027. - <span class="em">ceo plan</span></h1>', "naslov desktop");
a = must(a, '<h1 class="h1">Napravi sajt uz AI za 2 dana.<br>Naplati ga <span class="em">500€.</span></h1>',
  '<h1 class="h1">Zaradi od Claude u 2027. - <span class="em">ceo plan</span></h1>', "naslov mobilni");
a = must(a, "<title>Besplatan trening uživo: sajt uz AI za 2 dana · Nauči Dizajn</title>", "<title>Zaradi od Claude u 2027. - ceo plan · Besplatan trening uživo · Nauči Dizajn</title>", "title");
a = must(a, '<meta property="og:title" content="Napravi sajt uz AI za 2 dana. Naplati ga 500€.">', '<meta property="og:title" content="Zaradi od Claude u 2027. - ceo plan">', "og:title");
// Nikolin Loom 05.12: podnaslov kao na B, novi naslovi sekcija pobeda i „nije za svakoga" (desktop + mobilni)
a = must(a, "Na treningu uživo ti pokazujem kako uz AI praviš sajtove bez kodiranja i kako da nađeš prvog klijenta već ovog meseca.",
  'Gledaš kako ljudi zarađuju sa <span style="white-space:nowrap">AI-jem</span>, a ne znaš odakle da kreneš? Za 45 minuta ti pokazujem tačan put, od prvog sajta do prve uplate, sa samo 3 sata dnevno.', "A podnaslov");
a = must(a, 'Prošli su isti put.<br>Evo koliko se <span class="em">isplatilo</span>.',
  'Oni su došli sa prethodnog webinara.<br>Evo gde su <span class="em">par meseci kasnije</span>.', "A pobede naslov");
a = must(a, "Da budemo iskreni, ovaj webinar", "Iskreno, ovaj webinar", "A nije za svakoga");
// Nikola 05.12: bez polja „Šta te najviše zanima? (opciono)" u popup formi
a = must(a, '<div style="display:flex;flex-direction:column;gap:8px"><label class="mf-lab" for="mf-q">Šta te najviše zanima? <span style="color:#B8BAB2;font-weight:400">(opciono)</span></label><textarea class="mf-in" id="mf-q" rows="2" placeholder="npr. kako da nađem prvog klijenta" style="height:76px;padding:14px 16px;line-height:1.35;resize:none;font-family:Raptor,sans-serif"></textarea></div>\n', "", "A polje pitanje");
if (a.includes("mf-q")) throw new Error("A: ostalo polje mf-q");
// popup: kad je forma viša od ekrana (otvorena lista država), kartica raste i skroluje se, ne seče se
a = must(a, "</head>", "<style>.mf{align-items:flex-start}.mf-d{flex-shrink:0;margin:auto 0}</style>\n</head>", "popup visina");
// podsetnik ide preko WhatsApp-a (GHL), ne Viber-a
a = must(a, "Viber podsetnik", "WhatsApp podsetnik", "Viber");
// pravni linkovi: na sajtu su /privacy-policy i /terms-conditions
a = must(a, 'href="/politika-privatnosti"', 'href="/privacy-policy"', "politika");
a = must(a, 'href="/uslovi-koriscenja"', 'href="/terms-conditions"', "uslovi");
// email: stroga provera kao na Claude opt-in-u (format + predlog ispravke gmial -> gmail)
a = must(a, String.raw`Email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('mf-email')),`, "Email: !emailChk(),", "email provera");
// telefon: zastave + pozivni (pretraga, zemlja po IP-u) umesto 4 opcije; email proveri i na izlazu iz polja
a = must(
  a,
  "  document.getElementById('mf-submit').addEventListener('click', function(){",
  `  var emailChk = NDPrijava.emailUI(document.getElementById('mf-email'), document.getElementById('mf-email-e'), function(on){
    var el = document.getElementById('mf-email'); el.classList.toggle('bad', on); el.setAttribute('aria-invalid', on ? 'true' : 'false');
  });
  var telIn = document.getElementById('mf-tel');
  NDPrijava.phonePicker({ select: document.querySelector('.mf select'), input: telIn, row: telIn.parentNode,
    theme: { bg: '#232421', border: '#3D403C', text: '#FFFFFF', muted: '#B8BAB2', accent: '#DBFF00', radius: '8px', height: '56px', font: '400 17px/1 Raptor,sans-serif' } });
  document.getElementById('mf-submit').addEventListener('click', function(){`,
  "picker",
);
// poruka za greške sa servera (AEvent) ispod dugmeta
a = must(
  a,
  '<button type="button" class="mf-go" style="margin-top:4px" id="mf-submit">',
  '<span class="mf-err" hidden id="mf-api-e" role="alert"></span>\n<button type="button" class="mf-go" style="margin-top:4px" id="mf-submit">',
  "dugme",
);
// A/B: klik na dugme koje otvara formu
a = must(a, "function open(e){ if (e) e.preventDefault();", "function open(e){ if (e) e.preventDefault(); if (window.NDPrijava) NDPrijava.abKlik();", "open");
// slanje: umesto TODO -> NDPrijava.submit
const todoStart = a.indexOf("    // TODO before launch");
const todoEnd = a.indexOf("box.querySelector('[data-close-form]').focus();", todoStart);
if (todoStart < 0 || todoEnd < 0) throw new Error("A: TODO blok nije nađen");
const endLine = a.indexOf("\n", todoEnd) + 1;
a =
  a.slice(0, todoStart) +
  `    var btn = document.getElementById('mf-submit'), apiErr = document.getElementById('mf-api-e'), label = btn.innerHTML;
    apiErr.hidden = true;
    btn.disabled = true; btn.style.opacity = '0.75'; btn.firstChild.nodeValue = 'Prijavljujem… ';
    var dial = (document.querySelector('.mf select') || {}).value || '+381';
    NDPrijava.submit({ name: val('mf-ime'), email: val('mf-email'), dialCode: dial, phone: val('mf-tel') }).then(function(r){
      if (r.ok) return; // dugme ostaje „Prijavljujem…", prijava.js odmah vodi na TY-A
      btn.disabled = false; btn.style.opacity = ''; btn.innerHTML = label;
      if (r.field === 'email') { emailChk(); document.getElementById('mf-email').focus(); return; }
      if (r.field === 'name') setErr('Name', true);
      if (r.message) { apiErr.textContent = r.message; apiErr.hidden = false; }
    });
` +
  a.slice(endLine);
a = must(a, "<script>\n(function(){\n  // countdown", '<script src="/lp/prijava.js" data-ty="/ai-dizajnira-ti-zaradjujes-thank-you-a"></script>\n<script>\n(function(){\n  // countdown', "skripta");
if (/6\.12/.test(a.replace(/13\.12/g, ""))) throw new Error("A: ostao datum 6.12");
if (/(^|[^\d])6\. decemb/i.test(a)) throw new Error("A: ostao datum 6. decembar");
fs.writeFileSync(path.join(root, "zaradi-sa-claude-2027-ceo-plan-a.html"), a);

/* ---------------- B ---------------- */
let b = fs.readFileSync(srcB, "utf8").replace(/\r\n/g, "\n");
b = b.replace(/(src|href)="images\//g, '$1="/lp/b/').replace(/'images\//g, "'/lp/b/").replace(/url\((['"]?)images\//g, "url($1/lp/b/");
// tema webinara 13.12 (Danilo 03.12)
b = must(b, 'Napravi sajt uz AI i <span style="color: #D7FF3C">nađi <span style="white-space: nowrap">prvog klijenta</span></span>, za 30 dana</h1>',
  'Zaradi od Claude u 2027. - <span style="color: #D7FF3C">ceo plan</span></h1>', "B naslov");
b = b.replace(/<title>[^<]*<\/title>/,"<title>Zaradi od Claude u 2027. - ceo plan | Nauči dizajn</title>");
// meta description isti kao na A (Danilo 09.12.2026)
b = b.replace("</title>", "</title>\n<meta name=\"description\" content=\"Besplatan trening uživo sa Nikolom Tripkovićem, nedelja 20.12. u 19h na Zoomu. Kako da uz AI napraviš sajt za 2 dana i naplatiš ga 500€.\">");
// Nikolin Loom 05.12: logo na sredini, slika u hero-u najviše pola širine (na višim ekranima bila 70%),
// bez „CEO Nauči dizajna" u „Ko te uči"
b = must(b, '<div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px">\n<img src="/lp/b/logo.png"',
  '<div style="display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 12px">\n<img src="/lp/b/logo.png"', "B logo");
b = must(b, "flex: 0 1 clamp(380px, calc((min(100svh, 1400px) - 150px) / 1.08), 900px)",
  "flex: 0 1 clamp(380px, min(calc((min(100svh, 1400px) - 150px) / 1.08), calc(50% - 20px)), 900px)", "B hero slika");
b = must(b, "Nikola Tripković,<br>CEO Nauči dizajna</h2>", "Nikola Tripković</h2>", "B ko te uči");
// telefon (za WhatsApp podsetnik) ispod imena i emaila, u obe forme; zastave + pozivni dodaje NDPrijava.phonePicker
{
  const re = /(<label style="flex: 1 1 200px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #BDBDBD">Email<input type="email" placeholder="tvoj@email.com" style="height: (\d+)px;[^"]*"><\/label>)/g;
  const n = (b.match(re) || []).length;
  if (n !== 2) throw new Error(`B: očekivana 2 email polja, ima ${n}`);
  b = b.replace(re, (all, lbl, h) => `${lbl}
<div style="flex: 1 1 100%; min-width: 0; margin-bottom: 6px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #BDBDBD"><span>Telefon <span style="color: #8A8A8A">(za WhatsApp podsetnik)</span></span><div style="display: flex; gap: 8px"><select aria-label="Pozivni broj"></select><input type="tel" inputmode="tel" autocomplete="tel-national" placeholder="60 1234567" aria-label="Broj telefona" style="flex: 1 1 0; width: 0; min-width: 0; height: ${h}px; border-radius: 12px; border: 1px solid #333; background: #0B0B0B; color: #fff; padding: 0 16px; font-size: 17px; font-family: inherit"></div></div>`);
}
// lista država u formi: preko dugmeta ispod, ne gura sadržaj
b = must(b, "</head>", "<style>.nd form .ndp-cc-panel{position:absolute;left:0;right:0;top:100%;z-index:40;margin-top:8px;box-shadow:0 18px 40px rgba(0,0,0,.55)}</style>\n</head>", "B lista država");
// slike ispod prvog ekrana: lazy + async dekodiranje (manje zastajkivanja pri skrolu); logo i hero ostaju odmah
{
  const before = (b.match(/<img loading="lazy"/g) || []).length;
  b = b.replace(/<img (?![^>]*(?:logo\.png|nikola-hero\.jpg))/g, '<img loading="lazy" decoding="async" ');
  const n = (b.match(/<img loading="lazy"/g) || []).length - before;
  if (n !== 5) throw new Error(`B: očekivano 5 slika za lazy, ima ${n}`);
}
const forms =(b.match(/<form/g) || []).length;
if (forms !== 2) throw new Error(`B: očekivane 2 forme, ima ${forms}`);
// svaka forma: ime, email, dugme -> NDPrijava.submit; poruka ispod forme
b = b.replace("</body>", `<script src="/lp/prijava.js" data-ty="/ai-dizajnira-ti-zaradjujes-thank-you-b"></script>
<script>
(function(){
  // A/B „otvorili formu" na B (forma je već na stranici): klik na dugme koje vodi do forme (#prijava)
  // ILI ulazak u bilo koje polje forme (Danilo 05.12); slanje forme se i dalje broji (send). Jednom po osobi.
  document.querySelectorAll('a[href="#prijava"]').forEach(function(x){ x.addEventListener('click', function(){ NDPrijava.abKlik(); }); });
  document.querySelectorAll('form').forEach(function(f){
    f.addEventListener('focusin', function(){ NDPrijava.abKlik(); });
    f.addEventListener('pointerdown', function(){ NDPrijava.abKlik(); });
  });
  document.querySelectorAll('form').forEach(function(form){
    var inputs = form.querySelectorAll('input'), ime = inputs[0], email = inputs[1];
    var tel = form.querySelector('input[type="tel"]'), sel = form.querySelector('select');
    var btn = [].slice.call(form.querySelectorAll('button')).pop();
    if (!ime || !email || !btn || !tel || !sel) return;
    NDPrijava.phonePicker({ select: sel, input: tel, row: tel.parentNode,
      theme: { bg: '#0B0B0B', border: '#333333', text: '#FFFFFF', muted: '#8A8A8A', accent: '#D7FF3C', radius: '12px', height: tel.style.height, font: '500 16px/1 Manrope,sans-serif' } });
    // dugme sa zastavom iste visine kao polje (stil pickera je zajednički za obe forme, pa visina ide direktno)
    var ccBtn = form.querySelector('.ndp-cc-btn');
    if (ccBtn) ccBtn.style.height = tel.style.height;
    // lista država ide preko dugmeta (ne širi formu)
    tel.parentNode.parentNode.style.position = 'relative';
    tel.addEventListener('input', function(){ bad(tel, false); msg.hidden = true; });
    ime.autocomplete = 'name'; ime.required = true; email.autocomplete = 'email'; email.required = true;
    email.type = 'email'; email.setAttribute('inputmode', 'email'); email.setAttribute('autocapitalize', 'off'); email.setAttribute('spellcheck', 'false');
    function note(){
      var p = document.createElement('p');
      p.setAttribute('role', 'alert'); p.hidden = true;
      p.style.cssText = 'flex-basis:100%;width:100%;margin:2px 4px 0;font:600 14px/1.4 Manrope,sans-serif;color:#FF8A80;text-align:left';
      form.appendChild(p);
      return p;
    }
    var emailMsg = note(), msg = note();
    function bad(el, on){ el.style.outline = on ? '2px solid #FF8A80' : ''; }
    // email: stroga provera kao na Claude opt-in-u, na izlazu iz polja i pri slanju
    var emailChk = NDPrijava.emailUI(email, emailMsg, function(on){ bad(email, on); });
    ime.addEventListener('input', function(){ bad(ime, false); msg.hidden = true; });
    email.addEventListener('input', function(){ msg.hidden = true; });
    function send(e){
      if (e) e.preventDefault();
      if (btn.disabled) return;
      NDPrijava.abKlik();
      msg.hidden = true; bad(ime, false);
      if (ime.value.trim().length < 2) { bad(ime, true); msg.textContent = 'Upiši ime.'; msg.hidden = false; ime.focus(); return; }
      if (!emailChk()) { email.focus(); return; }
      if (tel.value.replace(/\\D/g, '').length < 6) { bad(tel, true); msg.textContent = 'Upiši broj telefona.'; msg.hidden = false; tel.focus(); return; }
      var label = btn.textContent;
      btn.disabled = true; btn.style.opacity = '0.75'; btn.textContent = 'Prijavljujem…';
      NDPrijava.submit({ name: ime.value, email: email.value, dialCode: sel.value, phone: tel.value }).then(function(r){
        if (r.ok) { btn.textContent = 'Mesto rezervisano ✓'; return; }
        btn.disabled = false; btn.style.opacity = ''; btn.textContent = label;
        if (r.field === 'email') { emailChk(); email.focus(); return; }
        if (r.field === 'name') { bad(ime, true); ime.focus(); }
        if (r.message) { msg.textContent = r.message; msg.hidden = false; }
      });
    }
    btn.addEventListener('click', send);
    form.addEventListener('submit', send);
  });
})();
</script>
</body>`);
fs.writeFileSync(path.join(root, "zaradi-sa-claude-2027-ceo-plan-b.html"), b);

console.log("A i B napravljene. Sledeće: node scripts/build.mjs");
