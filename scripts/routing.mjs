// Raspored adresa za naucidizajn.com posle prelaska sa Webflow-a na Vercel (konačan plan 01.12.2026).
// Iz ovoga se pravi vercel.json (`node scripts/build.mjs`) i zamrznute stranice (`node scripts/freeze.mjs`).
//
//  1. NIKOLA: Nikolin kod iz ovog foldera: /, /nadji-dizajnera, /find-a-designer (fajl en/find-a-designer).
//  2. FROZEN: stranice koje ostaju, kao zamrznuta kopija objavljenog Webflow HTML-a (freeze.mjs).
//  3. WEBFLOW_REDIRECTS: postojećih 67 Webflow 301 redirect-a, prepisani tačno (provereno uživo 01.12).
//  4. EXTERNAL_WILDCARDS: /t i /go idu na dashboard (A/B testovi i /go linkovi).
//  5. Sve ostale stare Webflow adrese (scripts/stare-adrese.json + OLD_PREFIXES) → / (Danilo 01.12).
//  6. Sve nepoznato → 404 (zamrznuta Webflow 404 stranica).
//
// Danilo: stranice iz FROZEN (webinar levak, Claude, web-projekat, uplate, mentorstvo/pozivi, pravne,
// checkout ai-web-design i mentorski-program, /go /t) NIKAD ne idu na redirect. build.mjs to proverava.

export const SITE = "https://www.naucidizajn.com";

/** Nikolin kod (fajlovi u ovom folderu). Ključ = adresa, vrednost = fajl. */
export const NIKOLA = {
  "/": "index.html",
  "/nadji-dizajnera": "nadji-dizajnera/index.html",
  "/find-a-designer": "en/find-a-designer/index.html",
  // webinar landing A i B (Nikolin dizajn, prijava lp/prijava.js; pravi ih scripts/landing-ab.mjs) od 03.12.2026
  // adrese od 05.12.2026 (tema „Zaradi od Claude u 2027"); stare -a/-b idu ovde preko WEBFLOW_REDIRECTS
  "/zaradi-sa-claude-2027-ceo-plan-a": "zaradi-sa-claude-2027-ceo-plan-a.html",
  "/zaradi-sa-claude-2027-ceo-plan-b": "zaradi-sa-claude-2027-ceo-plan-b.html",
  // thank-you posle A i B (svaka u dizajnu svoje stranice, zajednički kod lp/ty.js) od 03.12.2026
  "/ai-dizajnira-ti-zaradjujes-thank-you-a": "ai-dizajnira-ti-zaradjujes-thank-you-a.html",
  "/ai-dizajnira-ti-zaradjujes-thank-you-b": "ai-dizajnira-ti-zaradjujes-thank-you-b.html",
};

/** Zamrznute Webflow stranice (adresa na sajtu). 404 je posebna: postaje 404.html. */
export const FROZEN = [
  // webinar levak
  "/ai-dizajnira-ti-zaradjujes-thank-you",
  "/ai-dizajnira-ti-zaradjujes-webinar-replay", "/ai-dizajnira-ti-zaradjujes-webinar-ponuda",
  // Claude opt-in
  "/claude-besplatan-video", "/claude-besplatan-video-ty",
  // AI Web Design, uplate
  "/ai-web-design", "/checkout/ai-web-design", "/ai-web-designer-waitlist", "/ai-web-designer-waitlist-thank-you", "/2-days-trial",
  "/ai-uplatnica", "/uplata-primljena", "/thank-you",
  // web projekat (SR + EN) i kalkulator
  "/web-projekat", "/web-projekat-b", "/web-projekat-hvala", "/web-project", "/web-project-b", "/web-project-thank-you",
  "/project-price-calculator",
  // mentorstvo i pozivi
  "/mentorstvo", "/checkout/mentorski-program", "/individualno-mentorstvo", "/individualno-mentorstvo-thank-you",
  "/prijava-za-individualno", "/individualno-prijava", "/grupno-mentorstvo", "/individualno-giveaway-poklon", "/no-1-1",
  "/consultations", "/consultations-ana", "/consultations-aleksandar", "/consultations-lazar", "/consultations-dusan",
  "/consultations-auto", "/consultations-iclosed",
  "/zakazan-poziv", "/zakazan-poziv-ana", "/zakazan-poziv-aleksandar", "/zakazan-poziv-lazar", "/zakazan-poziv-dusan",
  "/onboarding",
  // pravne
  "/terms-conditions", "/privacy-policy", "/reklamacije",
  // A/B alat (dashboard /t/ probe)
  "/ab-proba-a", "/ab-proba-b",
];
export const NOT_FOUND = "/404";

/** Prefiksi CMS kolekcija koje cele idu na / (i stavke koje ne znamo). /checkout/ NIJE ovde: 2 stavke ostaju. */
export const OLD_PREFIXES = [
  "/arsa/", "/blogs/", "/blog-tags/", "/testimonials/", "/rate-checkout/", "/mentorship-checkouts/", "/mentors-information/",
  "/web-career-works/", "/karijera-checkouts/", "/web-karijera-checkouts/", "/courses/", "/legal-page/", "/career/", "/blog/",
  "/closed-courses/", // skriveni linkovi u futeru starih Webflow stranica (Danilo 09.12.2026)
];

/** Dodatni 301 (Danilo 09.12.2026): engleske forme žive bez /en, a dugmad su ranije vodila na /en/... */
export const EXTRA_REDIRECTS = [
  ["/en/web-project-b", "/web-project-b"],
  ["/en/web-project", "/web-project"],
  ["/en/web-project-thank-you", "/web-project-thank-you"],
];

/** Postojeći Webflow 301 (stara → nova), tačno kako ih Webflow vraća; relativne putanje. */
export const WEBFLOW_REDIRECTS = [
  ["/ai-dizajnira-ti-zaradjujes-webinar", "/ai-dizajnira-ti-zaradjujes-webinar-a"],
  // 05.12.2026: landing A/B preimenovan; stari linkovi (reklame, mejlovi, referral) idu na novu adresu, parametri ostaju
  ["/ai-dizajnira-ti-zaradjujes-webinar-a", "/zaradi-sa-claude-2027-ceo-plan-a"],
  ["/ai-dizajnira-ti-zaradjujes-webinar-b", "/zaradi-sa-claude-2027-ceo-plan-b"],
  ["/claude-ty", "/claude-besplatan-video-ty"],
  ["/claude", "/claude-besplatan-video"],
  ["/ai-dizajnira-ti-zaradujes---webinar-jul-2026", "/ai-dizajnira-ti-zaradjujes-webinar"],
  ["/ai-dizajnira-ti-zaradjujes-webinar-jul-2026", "/ai-dizajnira-ti-zaradjujes-webinar"],
  ["/ai-dizajnira-ti-zaradjujes-webinar-septembar-2026", "/ai-dizajnira-ti-zaradjujes-webinar"],
  ["/2-days-trial-thank-you", "/ai-web-designer-waitlist-thank-you"],
  ["/price-calculator", "/project-price-calculator"],
  ["/ai-dizajnira-ti-zaradujes-thank-you", "/ai-dizajnira-ti-zaradjujes-thank-you"],
  ["/onboarding-form", "/onboarding"],
  ["/embed-stripe-checkout", "/order-bumps"],
  ["/ui-ux-kurs-pretplata-test-jun-2026-embed1", "/ui-ux-kurs-pretplata-test-jun-2026-native1"],
  ["/ui-ux-kurs-pretplata-test-jun-2026-embed-2", "/ui-ux-kurs-pretplata-test-jun-2026-embed"],
  ["/ui-ux-kurs-pretplata-test-jun-2026-b1", "/ui-ux-kurs-pretplata-test-jun-2026-embed1"],
  ["/ui-ux-kurs-pretplata-test-jun-2026-b", "/ui-ux-kurs-pretplata-test-jun-2026-embed"],
  ["/ui-ux-kurs-pretplata-test-jun-2026-a", "/ui-ux-kurs-pretplata-test-jun-2026-native"],
  ["/ui-ux-kurs-pretplata-test-jun-2026-pre-checkout", "/ui-ux-kurs-pretplata-test-jun-2026-b1"],
  ["/ui-ux-kurs-pretplata-test-jun-2026", "/ui-ux-kurs-pretplata-test-jun-2026-a"],
  ["/untitled-2", "/web-design-izazov"],
  ["/webflow-quiz-trening", "/webflow-trening"],
  ["/logo-design-quiz-thank-you", "/logo-design-trening"],
  ["/webflow-quiz-thank-you", "/webflow-quiz-trening"],
  ["/web-design-quiz-thank-you", "/web-design-trening"],
  ["/ui-ux-quiz-thank-you", "/ui-ux-trening"],
  ["/logo-design-quiz", "/logo-design-trening-prijava"],
  ["/webflow-quiz", "/webflow-trening-prijava"],
  ["/web-design-quiz", "/web-design-trening-prijava"],
  ["/ui-ux-quiz", "/ui-ux-trening-prijava"],
  ["/webinar-webflow-kakodo3000mesecno", "/webflow-webinar-besplatna-konsultacija"],
  ["/web-design-webinar-postajem-web-dizajner", "/webinar-webflow-kakodo3000mesecno"],
  ["/postajem-ui-ux-dizajner", "/webflow-webinar-konsultacija"],
  ["/webflow-webinar", "/webflow-webinar-jul-2025"],
  ["/licni-brend-kurs", "/instant-klijenti"],
  ["/webflow-mini-kurs-2-0", "/webflow-free-mini-kurs"],
  ["/old-home-4", "/new-year-home"],
  ["/webinar-ui-ux", "/webinar-od-nule-do-prvog-dizajn-klijenta"],
  ["/source-fajlovi-fgma-kurs", "/source-fajlovi-figma-kurs"],
  ["/capcut-kurs-black-friday-payment", "/capcut-kurs-black-friday-2024"],
  ["/logo-design-kurs-black-friday-payment", "/logo-design-kurs-black-friday-2024"],
  ["/webflow-kurs-black-friday-payment", "/webflow-kurs-black-friday-2024"],
  ["/ui-ux-kurs-black-friday-payment", "/ui-ux-kurs-black-friday-2024"],
  ["/web-design-kurs-black-friday-payment", "/web-design-kurs-black-friday-2024"],
  ["/webflow-webinar-postajem-web-dizajner", "/web-design-webinar-postajem-web-dizajner"],
  ["/mentroship-checkouts", "/mentorship-checkouts"],
  ["/ui-ux-webinar-postajem-webflow-developer", "/webflow-webinar-postajem-webflow-developer"],
  ["/ui-ux-webinar-gift", "/postajem-ui-ux-dizajner"],
  ["/illustrator", "/illustrator-i-logo-dizajn"],
  ["/mentorstvo-individualno-copy", "/webflo-kurs-pre-order-checkout"],
  ["/mentorstvo-individualno-checkout-copy", "/mentorstvo-individualno-6-meseci-checkout"],
  ["/webflo-kurs-pre-order-checkout", "/after-effects-kurs-pre-order-checkout"],
  ["/web-design", "/web-design-kurs"],
  ["/ui-ux-kurs-standard-checkout-copy", "/web-design-standard-checkout"],
  ["/shop", "/"],
  ["/mentorstvo-grupno", "/mentorstvo-grupno-checkout"],
  ["/kurs-dizajna-aplikacija", "/ui-ux-kurs"],
  ["/photoshop", "/photoshop-kurs"],
  ["/web-design-standard-checkout", "/web-design-kurs-standard-checkout"],
  ["/photoshop-kurs-checkout", "/photoshop-kurs-standard-checkout"],
  ["/photoshop-ui-ux-bundle", "/photoshop-ui-ux-bundle-checkout"],
  ["/ui-ux-kurs-standard-checkout-copy-2", "/after-effects-kurs-standard-checkout"],
  ["/koristi-photoshop-besplatno", "/blog/sve-isto-kao-photoshop-ali-besplatno"],
  ["/kurs-dizajna-aplikacija-2", "/ui-ux-kurs"],
  ["/mentorstvo-individualno", "/mentorstvo-individualno-checkout"],
  ["/photoshop-premier-pro-bundle", "/photoshop-premier-pro-bundle-checkout"],
  ["/naucidizajn.com/photoshop", "/photoshop-kurs"],
  ["/web-karijera-landing", "/web-karijera-leads"],
  ["/paid-ads", "/besplatan-figma-kurs"],
];

/** Wildcard Webflow redirect-i ka dashboard-u (A/B testovi i /go linkovi). */
export const EXTERNAL_WILDCARDS = [
  ["/t/:path*", "https://naucidizajn-dashboard.vercel.app/t/:path*"],
  ["/go/:path*", "https://naucidizajn-dashboard.vercel.app/go/:path*"],
];

/** Link za reklame koji deli posete na A i B: A/B test istog imena u dashboard-u (/ab). Dok testa nema → početna. */
export const AB_LINKS = [
  ["/zaradi-sa-claude-2027-ceo-plan", "https://naucidizajn-dashboard.vercel.app/t/zaradi-sa-claude-2027-ceo-plan"],
];

/** Fajl zamrznute stranice za adresu: /checkout/ai-web-design → checkout/ai-web-design.html */
export const frozenFile = (p) => (p === NOT_FOUND ? "404.html" : `${p.slice(1)}.html`);
