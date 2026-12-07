/* =========================================================================
   Nauči Dizajn · prijava na webinar (zajedničko za landing A i B)

   Ista logika kao Webflow landing za 13.10 (naucidizajn-webinar/webflow/landing-13okt-EMBED-2.html),
   samo bez Webflow modala: stranica ima svoju formu i poziva NDPrijava.submit(...).

   Redosled pri slanju (od 03.12.2026 jedan poziv u Make; ranije dva: "prijava" pa "telefon"):
   1. AEvent registracija (čeka se odgovor). Greška -> poruka na formi, osoba NIJE prijavljena, Make se ne zove.
   2. Make webhook, step "prijava", SA telefonom i page_verzija (A/B): Kit, GHL, Sheets, Meta CAPI Lead, dashboard.
   3. Preusmeravanje na thank-you sa email/name/ref u adresi (referral widget).

   Hvata iz adrese: ?source ?specificsource ?utm_* (praćenje), ?r (referral), ?fbclid (Meta),
   ?ab=<slug>.<A|B> (A/B test: klik na dugme za prijavu -> dashboard).

   >>> NA SVAKOM NOVOM WEBINARU: WEBINAR_ID (i filter u Make-u), datum na stranicama. <<<
   ========================================================================= */
(function () {
  var WEBINAR_ID = "13.12"; // ide u Make kao "webinar"; filter u Make-u mora da ga propusti
  var MAKE_WEBHOOK = "https://hook.eu2.make.com/n0sdfhr9jf1drjk85bjfnmkb2fh0eeqg";
  // thank-you: data-ty na <script> tagu (A -> thank-you-a, B -> thank-you-b), inače stara zajednička
  var THANKYOU_URL = (document.currentScript && document.currentScript.getAttribute("data-ty")) || "/ai-dizajnira-ti-zaradjujes-thank-you";
  // A/B evidencija (GHL polje „Page Verzija" + Sheet kolona M): iz data-ty (-a / -b)
  var PAGE_VERZIJA = /-b$/.test(THANKYOU_URL) ? "B" : (/-a$/.test(THANKYOU_URL) ? "A" : "");
  var AB_KLIK_URL = "https://naucidizajn-dashboard.vercel.app/t/";
  var AEVENT = {
    WTL: "FLnvhOvvnBywf8g",
    SECRET: "UWKciZ4h9DKp92E",
    ENDPOINT: "https://42253777.aevent.online/api-registration"
  };

  /* ---------- 1. parametri iz adrese -> sessionStorage ---------- */
  var params = new URLSearchParams(window.location.search);
  try {
    var r = (params.get("r") || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    if (r.length >= 4) sessionStorage.setItem("nd_ref", r);
  } catch (e) {}
  try {
    var TRK_KEYS = ["source", "specificsource", "utm_source", "utm_medium", "utm_campaign"];
    var trk0 = {};
    for (var i = 0; i < TRK_KEYS.length; i++) {
      var v = (params.get(TRK_KEYS[i]) || "").trim().slice(0, 200);
      if (v) trk0[TRK_KEYS[i]] = v;
    }
    if (Object.keys(trk0).length) sessionStorage.setItem("nd_trk", JSON.stringify(trk0));
  } catch (e) {}
  try {
    if (!sessionStorage.getItem("nd_fbc")) {
      var fbclid = (params.get("fbclid") || "").trim();
      if (fbclid) sessionStorage.setItem("nd_fbc", "fb.1." + Date.now() + "." + fbclid);
    }
  } catch (e) {}

  function getRef() { try { return sessionStorage.getItem("nd_ref") || ""; } catch (e) { return ""; } }
  function getTrk() { try { return JSON.parse(sessionStorage.getItem("nd_trk") || "{}"); } catch (e) { return {}; } }
  function getFbc() { try { return sessionStorage.getItem("nd_fbc") || ""; } catch (e) { return ""; } }
  function getFbp() {
    try { var c = ("; " + document.cookie).split("; _fbp="); return c.length === 2 ? c.pop().split(";").shift() : ""; } catch (e) { return ""; }
  }
  function newEventId() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return "nd-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
  }
  function splitName(full) {
    full = (full || "").trim().replace(/\s+/g, " ");
    if (!full) return { first: "", last: "" };
    var p = full.split(" ");
    return p.length === 1 ? { first: p[0], last: "" } : { first: p[0], last: p.slice(1).join(" ") };
  }

  /* ---------- 2. A/B test: klik na dugme za prijavu ---------- */
  var abSent = false;
  function abKlik() {
    if (abSent) return;
    try {
      var ab = (params.get("ab") || "").trim();
      var m = ab.match(/^([a-z0-9][a-z0-9-]{0,59})\.(A|B)$/i);
      if (!m || !navigator.sendBeacon) return;
      var vid = "";
      try { vid = localStorage.getItem("nd_vid") || ""; } catch (_) {}
      if (!/^[A-Za-z0-9_-]{8,64}$/.test(vid)) {
        vid = Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
        try { localStorage.setItem("nd_vid", vid); } catch (_) {}
      }
      navigator.sendBeacon(AB_KLIK_URL + m[1].toLowerCase() + "/klik", JSON.stringify({ v: m[2].toUpperCase(), vid: vid }));
      abSent = true;
    } catch (_) {}
  }

  /* ---------- 3. provere ---------- */
  /* email: isto kao Claude opt-in (živo od 30.11.2026): strog format + predlog ispravke za česte
     greške u nazivu provajdera (gmial, yaho, gmail.con...). NE proverava da li domen postoji
     (Danilo 30.11: bolje da prođe loš nego da neko ne može da se prijavi). */
  function isEmail(s) { return /^[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(s); }
  var EM_BIG = ["gmail", "yahoo", "hotmail", "outlook", "icloud"], EM_OK = " mail email ymail cloud ", EM_COM = " co cm con cmo ocm om comm coom cim vom xom cpm ";
  /* tačno jedna greška u kucanju: slovo viška, slovo manje, pogrešno slovo ili dva zamenjena mesta */
  function near(a, b) {
    var la = a.length, lb = b.length, i = 0;
    if (a === b || Math.abs(la - lb) > 1) return false;
    while (i < la && a[i] === b[i]) i++;
    if (la === lb) return (i > 0 && a.slice(i + 1) === b.slice(i + 1)) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return la < lb ? a.slice(i) === b.slice(i + 1) : a.slice(i + 1) === b.slice(i);
  }
  function emailFix(v) {
    var d = v.slice(v.lastIndexOf("@") + 1).toLowerCase(), i = d.indexOf("."), lab = d.slice(0, i), rest = d.slice(i + 1), fix = "";
    function com(b) { return b === "gmail" || b === "icloud" || EM_COM.indexOf(" " + rest + " ") > -1 ? "com" : rest; }
    EM_BIG.forEach(function (b) {
      if (!fix && (lab === b || (EM_OK.indexOf(" " + lab + " ") < 0 && near(lab, b)))) fix = b + "." + com(b);
    });
    return fix && fix !== d ? v.slice(0, v.lastIndexOf("@") + 1) + fix : "";
  }
  /* { message, fix } ; message "" = email je u redu */
  function emailCheck(raw) {
    var v = String(raw || "").trim().toLowerCase();
    if (!v) return { message: "Upiši email.", fix: "" };
    if (!isEmail(v)) return { message: "Upiši ispravan email, npr. ime@gmail.com.", fix: "" };
    var fx = emailFix(v);
    return fx ? { message: "Proveri email. Da li je tačno " + fx + "?", fix: fx } : { message: "", fix: "" };
  }
  /* poruka ispod polja; predlog ispravke je dugme koje ga upisuje u polje */
  function showEmailMsg(input, errEl, res) {
    errEl.textContent = "";
    if (res.message) {
      var parts = res.fix ? res.message.split(res.fix) : [res.message];
      errEl.appendChild(document.createTextNode(parts[0]));
      if (parts.length === 2) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "ndp-fix"; b.textContent = res.fix;
        b.addEventListener("click", function (e) {
          e.preventDefault();
          input.value = res.fix; showEmailMsg(input, errEl, { message: "" }); input.focus();
        });
        errEl.appendChild(b);
        errEl.appendChild(document.createTextNode(parts[1]));
      }
    }
    errEl.hidden = !res.message;
    if (errEl.style.display === "none" && res.message) errEl.style.display = "";
  }
  /* veži proveru na polje: na izlazu iz polja i pri slanju; vraća funkciju check() -> true/false */
  function emailUI(input, errEl, onBad) {
    input.addEventListener("input", function () { showEmailMsg(input, errEl, { message: "" }); if (onBad) onBad(false); });
    input.addEventListener("blur", function () {
      if (!input.value.trim()) return;
      var r = emailCheck(input.value); showEmailMsg(input, errEl, r); if (onBad) onBad(!!r.message);
    });
    return function check() {
      var r = emailCheck(input.value); showEmailMsg(input, errEl, r); if (onBad) onBad(!!r.message);
      return !r.message;
    };
  }
  (function () {
    var st = document.createElement("style");
    st.textContent = ".ndp-fix{all:unset;cursor:pointer;font:inherit;color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px}";
    document.head.appendChild(st);
  })();
  /* telefon -> E.164. iPhone autofill ume da ubaci nevidljive znakove i ponovi pozivni broj. */
  function buildPhone(dialCode, raw) {
    var s = String(raw || "").replace(/[^\d+]/g, "");
    if (!s.replace(/\+/g, "")) return "";
    var lastPlus = s.lastIndexOf("+");
    if (lastPlus > -1) return "+" + s.slice(lastPlus + 1).replace(/\D/g, "");
    if (s.indexOf("00") === 0) return "+" + s.slice(2);
    var dc = String(dialCode || "+381").replace(/\D/g, "");
    if (s.indexOf(dc) === 0 && s.length >= dc.length + 8) return "+" + s;
    return "+" + dc + s.replace(/^0+/, "");
  }

  /* vokativ (srpski), isto kao na starom landing-u: jasni muški vokativi, ostalo nominativ */
  var VOK_DICT = {
    petar: "Petre", aleksandar: "Aleksandre", vuk: "Vuk", novak: "Novak", tarik: "Tarik", faruk: "Faruk",
    daniel: "Daniel", gabriel: "Gabriel", mihael: "Mihael", rafael: "Rafael", samuel: "Samuel", manuel: "Manuel", noel: "Noel",
    kevin: "Kevin", brajan: "Brajan", dilan: "Dilan", denis: "Denis",
    ines: "Ines", nives: "Nives", karmen: "Karmen", doris: "Doris", iris: "Iris", ingrid: "Ingrid",
    dolores: "Dolores", nikol: "Nikol", merjem: "Merjem"
  };
  var VOK_DICT_CYR = { "петар": "Петре", "александар": "Александре" };
  /* "" kad ime nije ime (mejl, korisničko ime, inicijal, ukrasna slova, mešano pismo, prezime na -ić):
     u mejlu se tada piše samo „Zdravo," bez imena */
  function vokativ(raw) {
    if (!raw) return "";
    var nm = String(raw).normalize ? String(raw).normalize("NFKC") : String(raw); // 𝙉𝙚𝙢𝙖𝙣𝙟𝙖, Ｓａ -> obična slova
    nm = nm.trim().split(/\s+/)[0];
    if (!nm) return "";
    var lat = /^[A-Za-zČĆŽŠĐčćžšđ]+(-[A-Za-zČĆŽŠĐčćžšđ]+)*$/.test(nm), cyr = /^[Ѐ-ӿ]+(-[Ѐ-ӿ]+)*$/.test(nm);
    if ((!lat && !cyr) || nm.length < 3) return "";
    nm = nm.split("-").map(function (p) { return p.charAt(0).toLocaleUpperCase("sr") + p.slice(1).toLocaleLowerCase("sr"); }).join("-");
    var key = nm.toLocaleLowerCase("sr");
    if (/(ić|ic|ich|ић)$/.test(key)) return "";
    if (cyr) {
      if (VOK_DICT_CYR[key]) return VOK_DICT_CYR[key];
      var lc = key.slice(-1);
      if ("аеиоукгхј".indexOf(lc) !== -1) return nm;
      return nm + "е"; // ćirilično е
    }
    if (VOK_DICT[key]) return VOK_DICT[key];
    var last = key.slice(-1);
    if ("aeiou".indexOf(last) !== -1 || "kgh".indexOf(last) !== -1 || last === "j") return nm;
    return nm + "e";
  }

  /* nadimak za obraćanje u mejlovima (Kit polje „nadimak"). SAMO imena sa spiska koji su odobrili
     Nikola/Danilo 07.12.2026; ništa se ne pogađa. Ime koje nije na spisku -> "" (mejl tada koristi vokativ).
     Ključ: malo, latinica, bez kvačica, đ -> dj (Dusan / Dušan / Душан -> dusan). */
  var NADIMCI = {
    aleksandar: "Aco", aleksa: "Aco", marko: "Mare", nikola: "Džoni", dragan: "Gagi", vladimir: "Vlado", vladan: "Vlado",
    nenad: "Nešo", nebojsa: "Nešo", petar: "Pero", lazar: "Lazo", djordje: "Đole", ognjen: "Ogi", zoran: "Zoki", darko: "Dare",
    vojislav: "Vojo", bojan: "Boki", dejan: "Deki", predrag: "Peđo", srdjan: "Srki", zarko: "Žare", bozidar: "Božo", dusan: "Dule",
    antonio: "Toni", branislav: "Bane", branko: "Bane", stevan: "Stevo", tomislav: "Tomo", vasilije: "Vaso", milan: "Miki",
    jovan: "Joco", filip: "Fićo", arsenije: "Arso", milivoje: "Mile", pavle: "Pajo", veljko: "Veljo", vukasin: "Vule",
    srboljub: "Srbo", strahinja: "Strale", vujadin: "Vujo", nemanja: "Neco", danilo: "Dačo",
    sladjana: "Slađo", natasa: "Nato", biljana: "Biljo", danijela: "Daco", daniela: "Daco", gordana: "Goco", ljiljana: "Ljiljo",
    suzana: "Suzi", tatjana: "Tanja", teodora: "Tea", radmila: "Rado", snezana: "Snežo", zorica: "Zoko", magdalena: "Magi",
    olivera: "Olja", viktorija: "Viki", marija: "Maki", aleksandra: "Aleks", jovana: "Joko", nikolina: "Nina"
  };
  var CYR_LAT = { "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "ђ": "đ", "е": "e", "ж": "ž", "з": "z", "и": "i", "ј": "j", "к": "k",
    "л": "l", "љ": "lj", "м": "m", "н": "n", "њ": "nj", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "ћ": "ć", "у": "u", "ф": "f",
    "х": "h", "ц": "c", "ч": "č", "џ": "dž", "ш": "š" };
  function latUCyr(s) {
    var out = s.toLowerCase().replace(/dž/g, "џ").replace(/lj/g, "љ").replace(/nj/g, "њ");
    var m = {}; for (var c in CYR_LAT) if (CYR_LAT[c].length === 1) m[CYR_LAT[c]] = c;
    out = out.split("").map(function (ch) { return m[ch] || ch; }).join("");
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  function nadimak(raw) {
    if (!vokativ(raw)) return ""; // isti uslov kao vokativ: mora da liči na pravo ime
    var nm = String(raw).normalize ? String(raw).normalize("NFKC") : String(raw);
    nm = nm.trim().split(/\s+/)[0].toLocaleLowerCase("sr");
    var cyr = /^[Ѐ-ӿ]/.test(nm);
    var key = nm.split("").map(function (ch) { return CYR_LAT[ch] || ch; }).join("")
      .replace(/đ/g, "dj").replace(/[čć]/g, "c").replace(/š/g, "s").replace(/ž/g, "z");
    var n = Object.prototype.hasOwnProperty.call(NADIMCI, key) ? NADIMCI[key] : "";
    return n && cyr ? latUCyr(n) : n;
  }

  function aeventError(body, status) {
    var msg = "";
    try { var j = JSON.parse(body); if (j && j.error) msg = String(j.error); } catch (e) { msg = body || ""; }
    var t = msg.toLowerCase();
    if (t.indexOf("invalid email") !== -1) return "Email nije validan. Proveri unos.";
    if (t.indexOf("webinar not found") !== -1 || t.indexOf("no upcoming") !== -1) return "Trenutno nema dostupnog termina. Probaj kasnije ili nas kontaktiraj.";
    if (t.indexOf("already registered") !== -1 || t.indexOf("duplicate") !== -1) return "Već si prijavljen sa ovim email-om. Proveri inbox (i Promotions/Spam).";
    if (t.indexOf("invalid phone") !== -1) return "Broj telefona nije validan. Proveri format.";
    if (t.indexOf("rate limit") !== -1 || status === 429) return "Previše pokušaja. Sačekaj minut pa probaj ponovo.";
    if (status === 0) return "Nema konekcije. Proveri internet pa probaj ponovo.";
    if (msg && msg.length < 200) return "Greška: " + msg;
    return "Došlo je do greške (" + status + "). Pokušaj ponovo.";
  }

  function sendMake(payload) {
    try {
      fetch(MAKE_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true })
        .catch(function () {});
    } catch (_) {}
  }

  function registerAEvent(d) {
    var body = new URLSearchParams();
    body.append("secret", AEVENT.SECRET);
    body.append("wtl", AEVENT.WTL);
    body.append("name", d.name);
    body.append("email", d.email);
    if (d.phone) body.append("phone", d.phone);
    for (var k in d.trk) if (Object.prototype.hasOwnProperty.call(d.trk, k)) body.append(k, String(d.trk[k]));
    if (d.ref) body.append("ref", d.ref);
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var tid = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    return fetch(AEVENT.ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) {
        if (tid) clearTimeout(tid);
        return res.text().then(function (b) { return { ok: res.ok, status: res.status, body: b }; });
      })
      .catch(function (err) {
        if (tid) clearTimeout(tid);
        return { ok: false, status: 0, body: "", err: err };
      });
  }

  function goThankYou(email, name, ref) {
    var q = new URLSearchParams();
    q.set("email", email);
    if (name) q.set("name", name);
    if (ref) q.set("ref", ref);
    window.location.href = THANKYOU_URL + "?" + q.toString();
  }

  /* ---------- 4. glavna funkcija ----------
     d = { name, email, dialCode?, phone?, extra? }
     Vraća Promise<{ ok:true }> (pa preusmerava) ili { ok:false, field?:"email", message } */
  var busy = false;
  function submit(d) {
    if (busy) return Promise.resolve({ ok: false, message: "" });
    var name = String(d.name || "").trim().replace(/\s+/g, " ");
    var email = String(d.email || "").trim().toLowerCase();
    if (!name) return Promise.resolve({ ok: false, field: "name", message: "Upiši ime." });
    var ec = emailCheck(email);
    if (ec.message) return Promise.resolve({ ok: false, field: "email", fix: ec.fix, message: ec.message });
    var phone = d.phone ? buildPhone(d.dialCode, d.phone) : "";

    busy = true;
    var sp = splitName(name), trk = getTrk(), ref = getRef();
    try { sessionStorage.setItem("nd_signup", JSON.stringify({ email: email, name: name, ref: ref, ts: Date.now() })); } catch (_) {}

    var base = {
      webinar: WEBINAR_ID, step: "prijava", name: name, first_name: sp.first, last_name: sp.last, vokativ: vokativ(sp.first), nadimak: nadimak(sp.first),
      email: email, phone: phone, ref: ref, page_verzija: PAGE_VERZIJA,
      event_id: newEventId(), event_time: Math.floor(Date.now() / 1000), event_source_url: window.location.href,
      client_user_agent: navigator.userAgent, fbc: getFbc(), fbp: getFbp()
    };
    for (var k in trk) if (Object.prototype.hasOwnProperty.call(trk, k)) base[k] = String(trk[k]);
    if (d.extra) for (var e in d.extra) if (Object.prototype.hasOwnProperty.call(d.extra, e) && d.extra[e]) base[e] = String(d.extra[e]).slice(0, 500);

    return registerAEvent({ name: name, email: email, phone: phone, trk: trk, ref: ref }).then(function (r) {
      if (!r.ok) {
        busy = false;
        var msg = r.err ? (r.err.name === "AbortError" ? "Mreža je prespora. Pokušaj ponovo." : "Greška pri prijavi. Proveri vezu pa probaj ponovo.") : aeventError(r.body, r.status);
        return { ok: false, message: msg };
      }
      sendMake(base);
      setTimeout(function () { goThankYou(email, name, ref); }, 600);
      return { ok: true };
    });
  }

  /* ---------- 5. izbor države za telefon (zastave, pretraga, geo-IP), kao na starom landing-u ----------
     select = postojeći <select> (sakriva se, ostaje izvor vrednosti), input = polje za broj.
     Dugme sa zastavom ide na mesto select-a; lista se otvara ispod reda sa poljima.
     theme = { bg, border, text, muted, accent, radius, height, font } */
  var COUNTRIES = {
    Balkan: [["+381", "RS", "Srbija"], ["+387", "BA", "Bosna i Hercegovina"], ["+385", "HR", "Hrvatska"], ["+382", "ME", "Crna Gora"],
      ["+386", "SI", "Slovenija"], ["+389", "MK", "Makedonija"], ["+355", "AL", "Albanija"]],
    Ostalo: [["+61", "AU", "Australija"], ["+43", "AT", "Austrija"], ["+32", "BE", "Belgija"], ["+55", "BR", "Brazil"], ["+359", "BG", "Bugarska"],
      ["+420", "CZ", "Češka"], ["+45", "DK", "Danska"], ["+20", "EG", "Egipat"], ["+63", "PH", "Filipini"], ["+358", "FI", "Finska"],
      ["+33", "FR", "Francuska"], ["+30", "GR", "Grčka"], ["+31", "NL", "Holandija"], ["+91", "IN", "Indija"], ["+62", "ID", "Indonezija"],
      ["+353", "IE", "Irska"], ["+39", "IT", "Italija"], ["+972", "IL", "Izrael"], ["+81", "JP", "Japan"], ["+27", "ZA", "Južnoafrička R."],
      ["+1", "CA", "Kanada"], ["+86", "CN", "Kina"], ["+36", "HU", "Mađarska"], ["+60", "MY", "Malezija"], ["+52", "MX", "Meksiko"],
      ["+49", "DE", "Nemačka"], ["+47", "NO", "Norveška"], ["+48", "PL", "Poljska"], ["+351", "PT", "Portugal"], ["+40", "RO", "Rumunija"],
      ["+7", "RU", "Rusija"], ["+1", "US", "SAD"], ["+966", "SA", "Saudijska Arabija"], ["+65", "SG", "Singapur"], ["+421", "SK", "Slovačka"],
      ["+34", "ES", "Španija"], ["+46", "SE", "Švedska"], ["+41", "CH", "Švajcarska"], ["+66", "TH", "Tajland"], ["+90", "TR", "Turska"],
      ["+971", "AE", "UAE"], ["+380", "UA", "Ukrajina"], ["+44", "GB", "Velika Britanija"], ["+84", "VN", "Vijetnam"]]
  };
  var PH = {
    HR: "91 1234567", RS: "60 1234567", BA: "61 234 567", ME: "67 123 456", SI: "31 234 567", MK: "70 123 456", AL: "66 123 4567",
    AU: "412 345 678", AT: "660 1234567", BE: "470 12 34 56", BR: "11 91234 5678", BG: "87 123 4567", CZ: "601 123 456", DK: "20 12 34 56",
    EG: "100 123 4567", PH: "905 123 4567", FI: "40 1234567", FR: "6 12 34 56 78", GR: "691 234 5678", IN: "81234 56789", ID: "812 3456 789",
    IE: "85 012 3456", IT: "312 345 6789", IL: "50 123 4567", JP: "90 1234 5678", ZA: "71 123 4567", CA: "506 234 5678", CN: "131 2345 6789",
    HU: "20 123 4567", MY: "12 345 6789", MX: "55 1234 5678", NL: "6 12345678", NO: "406 12 345", DE: "1512 3456789", PL: "512 345 678",
    PT: "912 345 678", RO: "712 345 678", RU: "912 345 6789", US: "201 555 0123", SA: "50 123 4567", SG: "8123 4567", SK: "912 123 456",
    ES: "612 34 56 78", SE: "70 123 45 67", CH: "78 123 45 67", TH: "81 234 5678", TR: "501 234 5678", AE: "50 123 4567", UA: "50 123 4567",
    GB: "7400 123456", VN: "912 345 678"
  };
  function flag(cc) {
    return '<img src="https://flagcdn.com/w40/' + cc.toLowerCase() + '.png" alt="" width="20" height="15" style="display:block;width:20px;height:15px;border-radius:2px;object-fit:cover;flex:0 0 auto">';
  }
  function phonePicker(o) {
    var sel = o.select, input = o.input, t = o.theme || {};
    var all = COUNTRIES.Balkan.concat(COUNTRIES.Ostalo), cur = "RS";
    sel.innerHTML = all.map(function (c) { return '<option value="' + c[0] + '" data-country="' + c[1] + '">' + c[2] + "</option>"; }).join("");
    sel.style.display = "none"; sel.setAttribute("aria-hidden", "true"); sel.tabIndex = -1;
    var css = document.createElement("style");
    css.textContent =
      ".ndp-cc-btn{flex:0 0 auto;display:flex;align-items:center;gap:8px;height:" + (t.height || "56px") + ";padding:0 12px 0 14px;box-sizing:border-box;" +
      "background:" + t.bg + ";border:1px solid " + t.border + ";border-radius:" + (t.radius || "8px") + ";color:" + t.text + ";font:" + (t.font || "400 16px/1 sans-serif") + ";cursor:pointer}" +
      ".ndp-cc-btn:focus-visible,.ndp-cc-btn[aria-expanded=true]{border-color:" + t.accent + ";outline:none}" +
      ".ndp-cc-caret{width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid " + t.accent + ";margin-left:2px;transition:transform .15s}" +
      ".ndp-cc-btn[aria-expanded=true] .ndp-cc-caret{transform:rotate(180deg)}" +
      ".ndp-cc-panel{display:none;margin-top:8px;border:1px solid " + t.border + ";border-radius:" + (t.radius || "8px") + ";background:" + t.bg + ";overflow:hidden}" +
      ".ndp-cc-panel.is-open{display:block}" +
      ".ndp-cc-search{width:100%;box-sizing:border-box;padding:12px 14px;border:none;border-bottom:1px solid " + t.border + ";background:transparent;color:" + t.text + ";font:" + (t.font || "400 16px/1 sans-serif") + ";font-size:16px;outline:none}" +
      ".ndp-cc-list{max-height:220px;overflow-y:auto;padding:4px 0}" +
      ".ndp-cc-group{padding:8px 14px 4px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:" + t.accent + "}" +
      ".ndp-cc-item{display:flex;align-items:center;gap:10px;width:100%;padding:9px 14px;background:transparent;border:none;color:" + t.text + ";font:inherit;font-size:15px;text-align:left;cursor:pointer}" +
      ".ndp-cc-item:hover,.ndp-cc-item:focus-visible,.ndp-cc-item.is-sel{background:rgba(219,255,0,.12);outline:none}" +
      ".ndp-cc-name{flex:1 1 auto}.ndp-cc-code{color:" + t.muted + "}";
    document.head.appendChild(css);

    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "ndp-cc-btn"; btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", "Pozivni broj");
    sel.parentNode.insertBefore(btn, sel);
    function items(g, list) {
      return '<div class="ndp-cc-group">' + g + "</div>" + list.map(function (c) {
        return '<button type="button" class="ndp-cc-item" data-country="' + c[1] + '" data-search="' + (c[2] + " " + c[0] + " " + c[1]).toLowerCase() + '">' +
          flag(c[1]) + '<span class="ndp-cc-name">' + c[2] + '</span><span class="ndp-cc-code">' + c[0] + "</span></button>";
      }).join("");
    }
    var panel = document.createElement("div");
    panel.className = "ndp-cc-panel";
    panel.innerHTML = '<input class="ndp-cc-search" type="text" placeholder="Pretraži državu" autocomplete="off" aria-label="Pretraži državu">' +
      '<div class="ndp-cc-list" role="listbox">' + items("Balkan", COUNTRIES.Balkan) + items("Ostalo", COUNTRIES.Ostalo) + "</div>";
    var row = o.row || sel.parentNode;
    row.parentNode.insertBefore(panel, row.nextSibling);
    var search = panel.querySelector(".ndp-cc-search"), list = panel.querySelector(".ndp-cc-list");

    function set(cc) {
      var opt = sel.querySelector('option[data-country="' + cc + '"]');
      if (!opt) return false;
      opt.selected = true; cur = cc;
      btn.innerHTML = flag(cc) + "<span>" + opt.value + '</span><span class="ndp-cc-caret" aria-hidden="true"></span>';
      input.placeholder = PH[cc] || input.placeholder;
      [].forEach.call(list.querySelectorAll(".ndp-cc-item"), function (b) { b.classList.toggle("is-sel", b.getAttribute("data-country") === cc); });
      return true;
    }
    function filter(q) {
      q = String(q || "").trim().toLowerCase();
      [].forEach.call(list.querySelectorAll(".ndp-cc-item"), function (b) { b.style.display = !q || b.getAttribute("data-search").indexOf(q) > -1 ? "" : "none"; });
      [].forEach.call(list.querySelectorAll(".ndp-cc-group"), function (g) { g.style.display = q ? "none" : ""; });
    }
    function open(on) {
      panel.classList.toggle("is-open", on);
      btn.setAttribute("aria-expanded", on ? "true" : "false");
      if (on) {
        search.value = ""; filter("");
        var s = list.querySelector(".is-sel"); list.scrollTop = 0;
        if (s) list.scrollTop = Math.max(0, s.getBoundingClientRect().top - list.getBoundingClientRect().top - 40);
        if (window.matchMedia && window.matchMedia("(hover:hover)").matches) search.focus();
      }
    }
    btn.addEventListener("click", function () { open(!panel.classList.contains("is-open")); });
    search.addEventListener("input", function () { filter(search.value); });
    list.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".ndp-cc-item") : null;
      if (!b) return;
      set(b.getAttribute("data-country")); open(false); input.focus();
    });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); open(false); btn.focus(); } });
    document.addEventListener("click", function (e) { if (panel.classList.contains("is-open") && !panel.contains(e.target) && !btn.contains(e.target)) open(false); });
    set("RS");
    /* zemlja po IP adresi (3 servisa redom, svaki najviše 2,5 s) */
    if (typeof fetch === "function") {
      var to = function () { return window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined; };
      var GEO = [
        function () { return fetch("https://get.geojs.io/v1/ip/country.json", { signal: to() }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.country; }); },
        function () { return fetch("https://ipwho.is/?fields=country_code", { signal: to() }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.country_code; }); },
        function () { return fetch("https://ipapi.co/country/", { signal: to() }).then(function (r) { return r.ok ? r.text() : null; }); }
      ];
      (function tryGeo(i) {
        if (i >= GEO.length) return;
        GEO[i]().then(function (c) { if (!(c && set(String(c).trim().toUpperCase()))) tryGeo(i + 1); }).catch(function () { tryGeo(i + 1); });
      })(0);
    }
    return { dialCode: function () { return sel.value; }, country: function () { return cur; } };
  }

  window.NDPrijava = { submit: submit, abKlik: abKlik, emailCheck: emailCheck, emailUI: emailUI, showEmailMsg: showEmailMsg, phonePicker: phonePicker, WEBINAR_ID: WEBINAR_ID };
})();
