/* =========================================================================
   Nauči Dizajn · prijava na webinar (zajedničko za landing A i B)

   Ista logika kao Webflow landing za 13.10 (naucidizajn-webinar/webflow/landing-13okt-EMBED-2.html),
   samo bez Webflow modala: stranica ima svoju formu i poziva NDPrijava.submit(...).

   Redosled pri slanju:
   1. Make webhook, step "prijava" (Kit, GHL, Sheets, Meta CAPI Lead, dashboard). Fire-and-forget.
   2. AEvent registracija (čeka se odgovor). Greška -> poruka na formi, osoba NIJE prijavljena.
   3. Ako postoji telefon: Make webhook, step "telefon" (GHL telefon + Sheets), isti event_id.
   4. Preusmeravanje na thank-you sa email/name/ref u adresi (referral widget).

   Hvata iz adrese: ?source ?specificsource ?utm_* (praćenje), ?r (referral), ?fbclid (Meta),
   ?ab=<slug>.<A|B> (A/B test: klik na dugme za prijavu -> dashboard).

   >>> NA SVAKOM NOVOM WEBINARU: WEBINAR_ID (i filter u Make-u), datum na stranicama. <<<
   ========================================================================= */
(function () {
  var WEBINAR_ID = "13.12"; // ide u Make kao "webinar"; filter u Make-u mora da ga propusti
  var MAKE_WEBHOOK = "https://hook.eu2.make.com/n0sdfhr9jf1drjk85bjfnmkb2fh0eeqg";
  var THANKYOU_URL = "/ai-dizajnira-ti-zaradjujes-thank-you";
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
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()); }
  var EMAIL_TYPOS = {
    "gmail.con": "gmail.com", "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com", "gmail.comm": "gmail.com",
    "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmal.com": "gmail.com", "gmali.com": "gmail.com", "gnail.com": "gmail.com", "gmaill.com": "gmail.com",
    "hotmai.com": "hotmail.com", "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com",
    "yahoo.con": "yahoo.com", "yahoo.como": "yahoo.com", "yaho.com": "yahoo.com",
    "outlok.com": "outlook.com", "outlook.con": "outlook.com", "icloud.con": "icloud.com", "icould.com": "icloud.com"
  };
  function emailFix(v) {
    v = String(v).trim().toLowerCase();
    var at = v.lastIndexOf("@");
    if (at < 1) return "";
    var dom = v.slice(at + 1), fixed = EMAIL_TYPOS[dom] || (/\.con$/.test(dom) ? dom.replace(/\.con$/, ".com") : "");
    return fixed ? v.slice(0, at + 1) + fixed : "";
  }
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
  function vokativ(raw) {
    if (!raw) return "";
    var nm = String(raw).trim().split(/\s+/)[0];
    if (!nm) return "";
    nm = nm.charAt(0).toLocaleUpperCase("sr") + nm.slice(1).toLocaleLowerCase("sr");
    var key = nm.toLocaleLowerCase("sr");
    if (VOK_DICT[key]) return VOK_DICT[key];
    var last = nm.slice(-1).toLowerCase();
    if ("aeiou".indexOf(last) !== -1 || "kgh".indexOf(last) !== -1 || last === "j") return nm;
    return nm + "e";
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
    if (!validEmail(email)) return Promise.resolve({ ok: false, field: "email", message: "Upiši ispravan email." });
    var fix = emailFix(email);
    if (fix) return Promise.resolve({ ok: false, field: "email", fix: fix, message: "Da li si mislio " + fix + "? Ispravili smo, klikni ponovo." });
    var phone = d.phone ? buildPhone(d.dialCode, d.phone) : "";

    busy = true;
    var sp = splitName(name), trk = getTrk(), ref = getRef();
    try { sessionStorage.setItem("nd_signup", JSON.stringify({ email: email, name: name, ref: ref, ts: Date.now() })); } catch (_) {}

    var base = {
      webinar: WEBINAR_ID, step: "prijava", name: name, first_name: sp.first, last_name: sp.last, vokativ: vokativ(sp.first),
      email: email, phone: "", ref: ref,
      event_id: newEventId(), event_time: Math.floor(Date.now() / 1000), event_source_url: window.location.href,
      client_user_agent: navigator.userAgent, fbc: getFbc(), fbp: getFbp()
    };
    for (var k in trk) if (Object.prototype.hasOwnProperty.call(trk, k)) base[k] = String(trk[k]);
    if (d.extra) for (var e in d.extra) if (Object.prototype.hasOwnProperty.call(d.extra, e) && d.extra[e]) base[e] = String(d.extra[e]).slice(0, 500);
    sendMake(base);

    return registerAEvent({ name: name, email: email, phone: phone, trk: trk, ref: ref }).then(function (r) {
      if (!r.ok) {
        busy = false;
        var msg = r.err ? (r.err.name === "AbortError" ? "Mreža je prespora. Pokušaj ponovo." : "Greška pri prijavi. Proveri vezu pa probaj ponovo.") : aeventError(r.body, r.status);
        return { ok: false, message: msg };
      }
      if (phone) {
        var mk = {};
        for (var kk in base) if (Object.prototype.hasOwnProperty.call(base, kk)) mk[kk] = base[kk];
        mk.step = "telefon";
        mk.phone = phone;
        sendMake(mk);
      }
      setTimeout(function () { goThankYou(email, name, ref); }, 600);
      return { ok: true };
    });
  }

  window.NDPrijava = { submit: submit, abKlik: abKlik, WEBINAR_ID: WEBINAR_ID };
})();
