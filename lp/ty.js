/* =========================================================================
   Nauči Dizajn · thank-you posle prijave na webinar (zajedničko za TY-A i TY-B)

   Stranica treba da ima:
     #wa-btn                    dugme za WhatsApp grupu
     #ref-link, #ref-copy       polje i dugme za referral link
     #ref-dash (opciono)        link na referral platformu

   Referral: /api/signup u Supabase-only modu (bez tagId -> bez Kit-a; Kit radi Make).
   Podaci {email,name,ref}: iz adrese (prijava.js ih šalje), pa sessionStorage "nd_signup".

   >>> NA SVAKOM NOVOM WEBINARU: WHATSAPP_URL (ako je nova grupa), datum na stranicama. <<<
   ========================================================================= */
(function () {
  // Grupa za webinar 13.12.2026 (Nikola 03.12).
  var WHATSAPP_URL = "https://chat.whatsapp.com/JlmN1rSa4t70Yc4SwxXaFX?mode=gi_t";
  var REF_API = "https://nauci-dizajnu-referral.vercel.app/api/signup";
  // Referral link vodi na stranicu na kojoj se osoba prijavila (A ili B), ne na /t/ podelu.
  // Svaka TY stranica zadaje svoju preko data-webinar na <script src="/lp/ty.js">.
  var REF_WEBINAR_URL = (document.currentScript && document.currentScript.getAttribute("data-webinar")) ||
    "https://www.naucidizajn.com/ai-dizajnira-ti-zaradjujes-webinar-a";
  var REF_FAIL = "Link stiže na tvoj email.";

  var wa = document.getElementById("wa-btn");
  if (wa) wa.href = WHATSAPP_URL;

  var input = document.getElementById("ref-link");
  var btn = document.getElementById("ref-copy");
  var dash = document.getElementById("ref-dash");
  if (!input || !btn) return;

  var params = new URLSearchParams(window.location.search);
  function fromParams(keys) {
    for (var i = 0; i < keys.length; i++) { var v = params.get(keys[i]); if (v && v.trim()) return v.trim(); }
    return "";
  }
  var s = {};
  try { s = JSON.parse(sessionStorage.getItem("nd_signup") || "{}") || {}; } catch (e) {}
  var storedRef = "";
  try { storedRef = sessionStorage.getItem("nd_ref") || ""; } catch (e) {}

  var email = fromParams(["email", "Email"]) || s.email || "";
  var name = fromParams(["name", "Name"]) || s.name || "";
  var ref = fromParams(["ref", "Ref"]) || s.ref || storedRef;

  function fail() { input.value = REF_FAIL; btn.disabled = true; }
  if (!email) { fail(); return; }

  fetch(REF_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email, name: name, ref: ref, webinarUrl: REF_WEBINAR_URL })
  })
    .then(function (res) { if (!res.ok) throw new Error("status " + res.status); return res.json(); })
    .then(function (data) {
      if (!data || !data.shareUrl) throw new Error("no shareUrl");
      // referral saobraćaj se prati kao source=referral (razlikuje se od plaćenih reklama)
      var sep = data.shareUrl.indexOf("?") > -1 ? "&" : "?";
      input.value = data.shareUrl + sep + "source=referral&specificsource=referral_thank_you";
      btn.disabled = false;
      // l=a/b: dashboard i tamo pravi link na stranicu prijave (A ili B)
      if (dash && data.dashboardUrl) {
        var lp = /-b$/.test(REF_WEBINAR_URL) ? "b" : "a";
        dash.href = data.dashboardUrl + (data.dashboardUrl.indexOf("?") > -1 ? "&" : "?") + "l=" + lp;
      }
    })
    .catch(function (err) {
      try { console.error("[nd-ref] signup failed", err); } catch (_) {}
      fail();
    });

  btn.addEventListener("click", function () {
    if (btn.disabled) return;
    var val = input.value, label = btn.textContent;
    function done() { btn.textContent = "Kopirano"; setTimeout(function () { btn.textContent = label; }, 1500); }
    function legacy() { input.select(); try { document.execCommand("copy"); } catch (_) {} done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(done).catch(legacy);
    else legacy();
  });
})();
