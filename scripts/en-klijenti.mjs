// Engleska verzija stranice za klijente (US tržište), Danilo 28.11.2026.
// Pravi en/find-a-designer/{index.html,page.js} iz nadji-dizajnera/ zamenom tekstova (struktura, CSS i animacije ostaju isti).
// Ako Nikola promeni srpski tekst, skripta staje i kaže koji tekst više ne postoji, pa se prevod dopuni ovde.
// Pokretanje: node scripts/en-klijenti.mjs && node scripts/webflow-export-klijenti.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "nadji-dizajnera");
const out = path.join(root, "en", "find-a-designer");
fs.mkdirSync(out, { recursive: true });

/** Kuda vode dugmad: engleska BESPLATNA forma (web-projekat-forma/en.cjs). Plaćena je /en/web-project. */
const FORM_URL = "https://www.naucidizajn.com/en/web-project-b";

const apply = (text, pairs, name) => {
  for (const [from, to, count = 1] of pairs) {
    const n = text.split(from).length - 1;
    if (n !== count) throw new Error(`${name}: očekivano ${count}×, nađeno ${n}×: ${from}`);
    text = text.split(from).join(to);
  }
  return text;
};

const HTML = [
  ['<html lang="sr">', '<html lang="en">'],
  ["<title>Nađite dizajnera: 5 gotovih dizajna za 7 dana | Nauči Dizajn</title>", "<title>Find a designer: 5 finished designs in 7 days | Nauči Dizajn</title>"],
  ['content="Opišite kakav vam sajt treba. Desetine dizajnera rade rešenje, a mi vam za 7 dana šaljemo 5 najboljih. Sami birate budžet."', 'content="Tell us what kind of website you need. Dozens of designers create a design for you, and within 7 days we send you the 5 best. You set the budget."'],
  ['content="Ne birajte dizajnera. Birajte gotov dizajn."', 'content="Don\'t pick a designer. Pick a finished design."'],
  ['content="5 najboljih dizajna za vaš sajt za 7 dana. Sami birate budžet."', 'content="The 5 best designs for your website in 7 days. You set the budget."'],
  ["https://www.naucidizajn.com/web-projekat-b", FORM_URL, 3],
  // nav
  [">Kako funkcioniše</a>", ">How it works</a>"],
  [">Budžet</a>", ">Budget</a>"],
  [">Pitanja</a>", ">FAQ</a>"],
  [">Prijavite projekat</a>", ">Submit your project</a>"],
  // hero
  ["Za biznise kojima treba sajt", "For businesses that need a website"],
  ["Ne birajte dizajnera. Birajte <em>gotov dizajn</em>", "Don't pick a designer. Pick a <em>finished design</em>"],
  ["Opišite kakav vam sajt treba. Desetine dizajnera rade rešenje za vas, a mi vam za 7 dana šaljemo 5 najboljih. Sami birate budžet.", "Tell us what kind of website you need. Dozens of designers create a design for you, and within 7 days we send you the 5 best. You set the budget."],
  ['Prijavite projekat <span class="arr">', 'Submit your project <span class="arr">'],
  ["Besplatno za prvih 10 biznisa", "Free for the first 10 businesses", 2],
  ["Vaš osmeh,<br>naša briga.", "Your smile,<br>our care."],
  ['<span class="fc-btn">Zakažite</span>', '<span class="fc-btn">Book now</span>'],
  ["Prostor<br>koji traje.", "Spaces<br>that last."],
  ['<span class="fc-btn">Projekti</span>', '<span class="fc-btn">Projects</span>'],
  ["✓ Izabrano", "✓ Selected"],
  ["<b>Pekara Zrno</b>", "<b>Grain Bakery</b>"],
  ["Hleb kao<br>nekad.", "Baked<br>fresh daily."],
  ['<span class="fc-btn">Poručite</span>', '<span class="fc-btn">Order</span>'],
  ["Lepota bez<br>žurbe.", "Beauty,<br>unrushed."],
  ['<span class="fc-btn">Termini</span>', '<span class="fc-btn">Book</span>'],
  ["Jači<br>svaki dan.", "Stronger<br>every day."],
  ['<span class="fc-btn">Članarina</span>', '<span class="fc-btn">Join</span>'],
  // poređenje
  ["Zašto da rizikujete sa <em>jednim dizajnerom?</em>", "Why take a risk on <em>one designer?</em>"],
  ["Kad zaposlite jednog dizajnera, plaćate unapred i nadate se da će pogoditi vaš ukus. Ovde prvo vidite dizajn, pa tek onda odlučujete.", "When you hire a single designer, you pay upfront and hope they get your taste right. Here you see the design first, then decide."],
  [">Klasičan dizajner<", ">Traditional designer<"],
  [">Dizajn konkurs<", ">Design contest<"],
  ["<span>Kad vidite dizajn</span>", "<span>When you see the design</span>"],
  ["<span>Tek kad platite</span>", "<span>Only after you pay</span>"],
  ["<span>Pre nego što platite</span>", "<span>Before you pay</span>"],
  ["<span>Broj opcija</span>", "<span>Number of options</span>"],
  ["<span>Jedna</span>", "<span>One</span>"],
  ["<span>5 najboljih od desetine</span>", "<span>The 5 best out of dozens</span>"],
  ["<span>Vaš ukus</span>", "<span>Your taste</span>"],
  ["<span>Nadate se da će pogoditi</span>", "<span>You hope they get it right</span>"],
  ["<span>Birate ono što vam se sviđa</span>", "<span>You pick what you like</span>"],
  ["<span>Budžet</span>", "<span>Budget</span>"],
  ["<span>Određuje dizajner</span>", "<span>Set by the designer</span>"],
  ["<span>Određujete vi</span>", "<span>Set by you</span>"],
  ["<span>Provera kvaliteta</span>", "<span>Quality check</span>"],
  ["<span>Niko ne proverava</span>", "<span>Nobody checks</span>"],
  ["<span>Mentori biraju najbolje</span>", "<span>Mentors pick the best</span>"],
  ["<span>Ako vam se ne svidi</span>", "<span>If you don't like it</span>"],
  ["<span>Krećete ispočetka</span>", "<span>You start over</span>"],
  ["<span>Tražimo još rešenja</span>", "<span>We find more designs</span>"],
  // kako funkcioniše
  ["Od forme do gotovog dizajna za <em>7 dana</em>", "From form to finished design in <em>7 days</em>"],
  ["<label>Čime se bavite?<span>Stomatološka ordinacija</span></label>", "<label>What do you do?<span>Dental practice</span></label>"],
  ["<label>Budžet<span>500&nbsp;€</span></label>", "<label>Budget<span>$500</span></label>"],
  ["<label>Rok<span>Mesec dana</span></label>", "<label>Deadline<span>One month</span></label>"],
  ['<div class="mf-btn">Pošalji</div>', '<div class="mf-btn">Send</div>'],
  ["<h3>Popunite formu</h3><p>Za 5 minuta opišete biznis, kakav sajt vam treba, budžet i rok.</p>", "<h3>Fill out the form</h3><p>In 5 minutes you describe your business, the website you need, your budget and your deadline.</p>"],
  ["<span>Marko radi rešenje…</span>", "<span>Jake is designing…</span>"],
  ["<span>Ana radi rešenje…</span>", "<span>Emma is designing…</span>"],
  ["<span>Stefan radi rešenje…</span>", "<span>Ryan is designing…</span>"],
  ["+ još 24 dizajnera", "+ 24 more designers"],
  ["<h3>Dizajneri rade rešenja</h3><p>Vaš projekat ide u zajednicu od 200+ dizajnera, a svako zainteresovan radi svoj predlog.</p>", "<h3>Designers get to work</h3><p>Your project goes out to a community of 200+ designers, and everyone interested creates their own proposal.</p>"],
  ["<span>5 najboljih</span>", "<span>The 5 best</span>"],
  ["<h3>Dobijate 5 najboljih</h3><p>Mentori i ja pregledamo sva rešenja i za 7 dana vam šaljemo 5 najboljih.</p>", "<h3>You get the 5 best</h3><p>Our mentors and I review every submission and send you the 5 best within 7 days.</p>"],
  ["<b>Izabrali ste dizajn</b><small>Nastavljate sa dizajnerom</small>", "<b>You picked a design</b><small>You continue with the designer</small>"],
  ["<span>✓ Sajt u izradi</span>", "<span>✓ Website in progress</span>"],
  ["<h3>Birate i nastavljate</h3><p>Otkupite rešenje koje vam se sviđa i sa tim dizajnerom završite ceo sajt.</p>", "<h3>Pick one and move forward</h3><p>Buy the design you like and finish the whole website with that designer.</p>"],
  // budžet
  ["Vi birate budžet. Budžet bira <em>ko će raditi.</em>", "You set the budget. The budget decides <em>who works on it.</em>"],
  ["Sa manjim budžetom javljaju se uglavnom dizajneri koji su na početku. Što je veći budžet, to je više prijava i javljaju se sve bolji i iskusniji dizajneri. U oba slučaja vidite šta kupujete pre nego što platite.", "With a smaller budget, you'll mostly hear from designers who are just starting out. The bigger the budget, the more submissions you get and the more experienced the designers. Either way, you see what you're buying before you pay."],
  ['aria-label="Sa budžetom od 300&nbsp;€ okvirno 7 prijava, sa 1.000&nbsp;€ oko 200 prijava od kojih 3 napredna dizajnera"', 'aria-label="With a $300 budget roughly 7 submissions, with $1,000 around 200 submissions including 3 advanced designers"'],
  ['<small>Vaš budžet</small><b><span id="bAmount">300</span>&nbsp;€</b>', '<small>Your budget</small><b>$<span id="bAmount">300</span></b>'],
  ["<b>Prijave za: Sajt za ordinaciju</b>", "<b>Submissions for: Dental practice website</b>"],
  ['<span id="bApps">7</span> prijava</span>', '<span id="bApps">7</span> submissions</span>'],
  ["<span>300&nbsp;€</span><span>500&nbsp;€</span><span>750&nbsp;€</span><span>1.000&nbsp;€+</span>", "<span>$300</span><span>$500</span><span>$750</span><span>$1,000+</span>"],
  ["Minimalni budžet je 300&nbsp;€. Brojevi su okvirni.", "Minimum budget is $300. Numbers are approximate."],
  // garancija
  [">Naša garancija<", ">Our guarantee<"],
  ["Tražimo dok ne nađete <em>svoj ukus</em>", "We keep looking until you find <em>your style</em>"],
  ["Ne sviđa vam se nijedno od 5 rešenja? Šaljemo još. I tako dok ne kažete „to je to“.", "Don't like any of the 5 designs? We send more. And we keep going until you say “that's the one.”"],
  [">Prvih 5 rešenja<", ">First 5 designs<"],
  ["✕ Ništa mi se ne sviđa", "✕ I don't like any of them"],
  ["<span>Tražimo još</span>", "<span>We find more</span>"],
  [">Novih 5 rešenja<", ">5 new designs<"],
  ["<span>✓ Ovaj!</span>", "<span>✓ This one!</span>"],
  // dizajneri (sakrivena sekcija)
  ["200+ dizajnera iz <em>naše zajednice</em>", "200+ designers from <em>our community</em>"],
  ["Svi su prošli Nauči Dizajn edukaciju, a svako rešenje pre nego što stigne do vas pregledamo mentori i ja.", "All of them have completed the Nauči Dizajn training, and our mentors and I review every design before it reaches you."],
  ["<span>Primer sajta</span>", "<span>Sample website</span>", 6],
  // FAQ
  ["Česta <em>pitanja</em>", "Frequently asked <em>questions</em>"],
  ["Koliko košta objava projekta?", "How much does it cost to post a project?"],
  ["Za prvih 10 biznisa objava je besplatna. Dizajneru plaćate samo rešenje koje izaberete, u okviru budžeta koji ste sami odredili.", "Posting is free for the first 10 businesses. You only pay the designer for the design you choose, within the budget you set yourself."],
  ["Koliki je minimalni budžet?", "What's the minimum budget?"],
  ["300&nbsp;€. Što je budžet veći, to je više prijava i iskusnijih dizajnera.", "$300. The bigger the budget, the more submissions and the more experienced the designers."],
  ["Šta tačno otkupljujem?", "What exactly am I buying?"],
  ["Dizajn prve stranice i pravac koji vam se sviđa. Ostatak sajta završavate sa istim dizajnerom, dok ne budete zadovoljni. U formi birate da li vam treba samo dizajn ili dizajn i sajt spreman za objavu.", "The homepage design and a direction you like. You finish the rest of the website with the same designer, until you're happy. In the form you choose whether you need just the design, or the design plus a website ready to launch."],
  ["Šta ako mi se nijedno rešenje ne svidi?", "What if I don't like any of the designs?"],
  ["Tražimo još rešenja. Garantujemo da ćemo vam naći dizajnera po vašem ukusu.", "We find more. We guarantee we'll find you a designer who matches your taste."],
  ["Koliko sve traje?", "How long does it all take?"],
  ["5 najboljih rešenja dobijate za 7 dana. Rok za ceo sajt birate sami u formi.", "You get the 5 best designs within 7 days. You choose the deadline for the full website in the form."],
  ["Ko su dizajneri?", "Who are the designers?"],
  ["Dizajneri iz Nauči Dizajn zajednice, koji su prošli našu edukaciju. Mentori i ja pregledamo svako rešenje pre nego što stigne do vas.", "Designers from the Nauči Dizajn community who have completed our training. Our mentors and I review every design before it reaches you."],
  ["Da li radite i logo ili brending?", "Do you also do logos or branding?"],
  ["Ne. Ovde se rade samo dizajn i izrada sajtova.", "No. This is only for website design and development."],
  // final
  ["Opišite projekat danas. Za 7 dana <em>birate između 5 dizajna.</em>", "Describe your project today. In 7 days <em>you choose from 5 designs.</em>"],
  ['Prijavite projekat besplatno <span class="arr">', 'Submit your project for free <span class="arr">'],
];

const JS = [
  ['["Marko","Ana","Stefan","Milica","Luka","Jelena","Nemanja","Teodora","Vuk","Katarina","Petar","Sara","Filip","Mina","Ognjen","Tamara","Đorđe","Ivana","Maja","Dušan","Jovana","Lazar","Nina"]', '["Jake","Emma","Ryan","Olivia","Liam","Sophia","Noah","Ava","Ethan","Mia","Lucas","Chloe","Mason","Grace","Logan","Lily","Owen","Ella","Zoe","Caleb","Hannah","Dylan","Nora"]'],
  ['{ n: "Napredni", s: "Srednji", p: "Početnik" }', '{ n: "Advanced", s: "Mid-level", p: "Beginner" }'],
  ['budget >= 995 ? "1.000"', 'budget >= 995 ? "1,000"'],
  ["`+ još ${total - 5} prijava`", "`+ ${total - 5} more submissions`"],
  ["<small>Rešenje poslato</small>", "<small>Design submitted</small>"],
];

const html = apply(fs.readFileSync(path.join(src, "index.html"), "utf8").replace(/\r/g, ""), HTML, "index.html");
const js = apply(fs.readFileSync(path.join(src, "page.js"), "utf8").replace(/\r/g, ""), JS, "page.js");

// provera da nije ostao srpski tekst (van praćenja i naziva brenda)
const visible = html
  .replace(/<!-- ND-TRACKING:(HEAD|BODY) -->[\s\S]*?<!-- \/ND-TRACKING:\1 -->/g, "")
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/Nauči Dizajn/g, "");
const left = [...new Set([...(visible + js.replace(/\/\*[\s\S]*?\*\//g, "")).matchAll(/[^\s<>"]*[čćšžđČĆŠŽĐ€][^\s<>"]*/g)].map((m) => m[0]))];
if (left.length) throw new Error(`Ostao srpski tekst ili €: ${left.join(" | ")}`);

fs.writeFileSync(path.join(out, "index.html"), html);
fs.writeFileSync(path.join(out, "page.js"), js);
console.log(`en/find-a-designer: index.html ${html.length} znakova, page.js ${js.length} znakova, dugmad → ${FORM_URL}`);
