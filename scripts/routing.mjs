// Raspored adresa za naucidizajn.com posle prebacivanja domena na Vercel (24.11.2026).
// Iz ovoga se pravi vercel.json: `node scripts/build.mjs`.
//
//  1. Nikolin nov sajt (fajlovi u ovom folderu) ima prednost: /, /nadji-dizajnera, /assets/...
//  2. HOME: stare stranice kurseva/webinara/treninga → / (Nikola: „sve Webflow i web design kurs stranice")
//  3. WEBFLOW_REDIRECTS: postojećih 67 Webflow 301 redirect-a + /t i /go, prepisani tačno (pročitano sa
//     nauci-dizajn.webflow.io 24.11). MORAJU biti ovde: Webflow ih vraća sa webflow.io adresom.
//  4. Sve ostalo se tiho uzima sa Webflow-a (nauci-dizajn.webflow.io), adresa ostaje naucidizajn.com/...
//
// Danilo 24.11: stranice sa liste „ostaje" (webinar levak, Claude, web-projekat, uplata, mentorstvo, pozivi,
// Skool, pravne, checkout, /go /t) NIKAD ne idu na redirect. Lista „pitaj Nikolu" ostaje na Webflow-u dok
// Nikola ne odluči.

export const WEBFLOW_ORIGIN = "https://nauci-dizajn.webflow.io";

/** Nikad ne preusmeravati (provera u build.mjs: nijedna od ovih ne sme biti u HOME). */
export const KEEP = [
  "/ai-dizajnira-ti-zaradjujes-webinar", "/ai-dizajnira-ti-zaradjujes-webinar-a", "/ai-dizajnira-ti-zaradjujes-webinar-b",
  "/ai-dizajnira-ti-zaradjujes-thank-you", "/ai-dizajnira-ti-zaradjujes-webinar-replay", "/ai-dizajnira-ti-zaradjujes-webinar-ponuda",
  "/claude-besplatan-video", "/claude-besplatan-video-ty", "/claude", "/claude-ty",
  "/web-projekat", "/web-projekat-b", "/web-projekat-hvala",
  "/ai-uplatnica", "/uplata-primljena", "/ai-web-design", "/checkout/ai-web-design", "/ai-web-designer-waitlist", "/ai-web-designer-waitlist-thank-you",
  "/mentorstvo", "/individualno-mentorstvo", "/individualno-mentorstvo-thank-you", "/prijava-za-individualno", "/individualno-prijava", "/grupno-mentorstvo",
  "/consultations", "/consultations-ana", "/zakazan-poziv", "/zakazan-poziv-ana", "/consultations-auto", "/consultations-aleksandar", "/consultations-lazar", "/consultations-iclosed",
  "/onboarding", "/2-days-trial", "/project-price-calculator",
  "/terms-conditions", "/privacy-policy", "/reklamacije",
  "/preorder-checkout", "/portfolio-preorder", "/portfolio-vip",
  // pitaj Nikolu — ostaje dok ne odluči
  "/blog", "/wall-of-love", "/kursevi", "/instant-klijenti", "/quiz", "/giveaway-maj-2026", "/giveaway-jun-2026",
  "/licni-brend-webinar", "/licni-brend-prijava", "/besplatan-cas-dizajna-aplikacija", "/besplatan-cas-logo-dizajna", "/order-bumps",
];
/** Prefiksi koji ostaju (CMS kolekcije, blog). */
export const KEEP_PREFIX = ["/checkout/", "/rate-checkout/", "/mentorship-checkouts/", "/blog/", "/blogs/", "/testimonials/", "/go/", "/t/"];

/** Stare stranice → nova početna. Konzervativno: prodajne/landing stranice kurseva, stari webinari, treninzi, testovi. */
export const HOME = [
  // kursevi
  "/web-design-kurs", "/ui-ux-kurs", "/webflow-kurs", "/after-effects-kurs", "/illustrator-i-logo-dizajn", "/besplatan-figma-kurs",
  "/webflow-mini-kurs", "/capcut", "/premiere-pro-kurs", "/premiere-pro", "/photoshop-kurs", "/biznis-engleski-kurs", "/web-karijera",
  "/ui-ux-kurs-b", "/ui-ux-kurs-tiktok", "/kurs-licnog-brenda---waitlist", "/portolio-lp", "/home-action", "/new-year-home", "/web-design-kurs-rodjendan",
  "/webflow-kurs-black-friday-2024", "/ui-ux-kurs-black-friday", "/kurs-dizajna-aplikacija-black-friday",
  // stari webinari i konsultacije za webinare
  "/webinar-od-nule-do-prvog-dizajn-klijenta", "/webflow-webinar-jul-2024", "/webflow-webinar-jul-2025", "/webflow-webinar-postajem-webflow-developer",
  "/web-design-webinar", "/webflow-webinar-besplatna-konsultacija", "/web-dizajn-webinar-besplatna-konsultacija", "/webflow-webinar-konsultacija",
  "/webinar-uiux-septembar-2025", "/webinar-web-design-novembar-2025", "/webinar-webflow-novembar-2025", "/webinar-uiux-april-2026",
  "/uiux-webinar-april-2026", "/portfolio-webinar", "/live-event-3", "/2026", "/dan-otvorenih-vrata-april-2026", "/upwork-competition", "/sdr-leads",
  "/webinar-a", "/webinar-b",
  // treninzi i kvizovi
  "/ui-ux-trening-prijava", "/web-design-trening-prijava", "/webflow-trening-prijava", "/logo-design-trening-prijava",
  "/ui-ux-trening", "/web-design-trening", "/webflow-trening", "/logo-design-trening",
  "/ui-ux-kviz-rezultat", "/web-design-kviz-rezultat", "/webflow-kviz-rezultat", "/logo-design-kviz-rezultat", "/jednominutni-kviz",
  "/webflow-free-mini-kurs", "/uiux-zadaci-za-vezbanje", "/win-your-money-back",
  // izazov i testovi
  "/web-design-izazov", "/web-design-izazov-test", "/web-design-izazov-zakazi-poziv",
  "/ui-ux-kurs-pretplata-test-jun-2026-native", "/ui-ux-kurs-pretplata-test-jun-2026-embed", "/ui-ux-kurs-pretplata-test-jun-2026-native1",
  "/components", "/untitled", "/test-a", "/test-b",
];
/** Prefiksi → / (test stranice). */
export const HOME_PREFIX = ["/arsa/"];

/** Postojeći Webflow 301 (stara → nova), tačno kako ih Webflow vraća; relativne putanje. */
export const WEBFLOW_REDIRECTS = [
  ["/ai-dizajnira-ti-zaradjujes-webinar", "/ai-dizajnira-ti-zaradjujes-webinar-a"],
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
