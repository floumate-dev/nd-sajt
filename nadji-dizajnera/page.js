(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* nav */
  const nav = $("#nav"), topbar = $("#topbar");
  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > 20);
    nav.style.top = Math.max(0, (topbar ? topbar.offsetHeight : 0) - window.scrollY) + "px";
  };
  window.addEventListener("resize", onScroll);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* FAQ */
  $$(".faq-item").forEach((item) => {
    const q = $(".faq-q", item), a = $(".faq-a", item);
    q.addEventListener("click", () => {
      const open = item.classList.toggle("open");
      if (window.gsap && !reduce) gsap.to(a, { height: open ? "auto" : 0, duration: 0.45, ease: "power3.out" });
      else a.style.height = open ? "auto" : "0";
    });
  });

  /* budget visualization: inbox of applications */
  const LV = [[300, 7, 0, 0], [500, 32, 8, 0], [750, 80, 29, 1], [1000, 140, 57, 3]]; // budget, beginners, mid, advanced (approx.)
  const names = ["Marko","Ana","Stefan","Milica","Luka","Jelena","Nemanja","Teodora","Vuk","Katarina","Petar","Sara","Filip","Mina","Ognjen","Tamara","Đorđe","Ivana","Maja","Dušan","Jovana","Lazar","Nina"];
  const cols = ["#7A6D54","#4E5C7A","#74547A","#797A54","#3D403C","#AD9A78","#7689B2","#9C73A2"];
  const thumbs = { n: "radial-gradient(circle at 35% 30%,#fff 0 6%,#DBFF00 22%,#3D403C 70%)", s: "linear-gradient(135deg,#b9d6ea,#7689B2)", p: "#E0DAC8" };
  const labels = { n: "Napredni", s: "Srednji", p: "Početnik" };
  let lastStep = -1;
  const lerp = (a, b, t) => a + (b - a) * t;
  const render = (budget) => {
    let i = 0; while (i < LV.length - 2 && budget > LV[i + 1][0]) i++;
    const [b0, p0, s0, n0] = LV[i], [b1, p1, s1, n1] = LV[i + 1];
    const t = Math.min(1, Math.max(0, (budget - b0) / (b1 - b0)));
    const total = Math.round(lerp(p0 + s0 + n0, p1 + s1 + n1, t));
    const step = LV.reduce((acc, l, k) => (budget >= l[0] - 1 ? k : acc), 0);
    $("#bAmount").textContent = budget >= 995 ? "1.000" : String(Math.round(budget / 10) * 10);
    $("#bApps").textContent = total;
    $("#bFill").style.width = ((budget - 300) / 700) * 100 + "%";
    $("#bFoot").textContent = total > 5 ? `+ još ${total - 5} prijava` : "";
    if (step === lastStep) return;
    lastStep = step;
    const [, p, sm, n] = LV[step];
    const rows = [];
    for (let k = 0; k < n; k++) rows.push("n");
    for (let k = 0; k < sm && rows.length < 5; k++) rows.push("s");
    for (let k = 0; k < p && rows.length < 5; k++) rows.push("p");
    $("#bRows").innerHTML = rows.map((c, k) => {
      const nm = names[(k * 5 + step * 3) % names.length];
      return `<div class="ib-row ${c}" style="animation-delay:${k * 60}ms"><div class="av" style="background:${cols[k % cols.length]}">${nm[0]}</div><div><strong>${nm}</strong><small>Rešenje poslato</small></div><span class="lv ${c}">${labels[c]}</span><div class="thumb" style="background:${thumbs[c]}"></div></div>`;
    }).join("");
  };

  if (!window.gsap || reduce) { render(1000); return; }
  render(300);

  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -80 }); }
    }));
  }

  /* hero */
  const h1 = $("[data-split]");
  const splitNode = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span"); w.className = "split-word";
          const i = document.createElement("span"); i.textContent = part; w.appendChild(i); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) splitNode(n);
    });
  };
  splitNode(h1);
  gsap.timeline({ defaults: { ease: "power4.out" } })
    .from(".split-word > span", { y: 40, opacity: 0, duration: 1, stagger: 0.06 })
    .from(".hero [data-fade]:not(.pill)", { y: 24, opacity: 0, duration: 0.9, stagger: 0.12 }, "-=0.7");

  /* reveals */
  $$("[data-reveal]").forEach((el) => gsap.from(el, { y: 48, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
  const groups = new Map();
  $$("[data-stagger]").forEach((el) => { const p = el.parentElement; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(el); });
  // CSS transition na transform (hover) kvari GSAP: posle refresh-a kartice ostanu 60px niže. Gasimo je dok traje ulaz.
  groups.forEach((els, p) => { els.forEach((e) => { e.style.transition = "none"; });
    gsap.from(els, { y: 60, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", clearProps: "transform,transition", scrollTrigger: { trigger: p, start: "top 85%" } }); });
  gsap.from("[data-cmp]", { y: 24, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".cmp", start: "top 75%" } });

  /* budget grows with scroll */
  const state = { b: 300 };
  gsap.to(state, { b: 1000, ease: "none", onUpdate: () => render(state.b),
    scrollTrigger: { trigger: window.innerWidth < 960 ? "#budgetViz" : "#budzet", start: "center center", end: "+=650", scrub: 0.4, pin: true, anticipatePin: 1 } });

  /* guarantee story: first round dims, second round arrives, one gets picked */
  const gtl = gsap.timeline({ scrollTrigger: { trigger: "#guarViz", start: "top 75%" } });
  gtl.from("#guarViz .gx-step:first-child", { y: 30, opacity: 0, duration: 0.6, ease: "power3.out" })
     .from("#guarViz .gx-no", { scale: 0, rotate: -20, duration: 0.4, ease: "back.out(2)" }, "+=0.3")
     .from("#guarViz .gx-arrow", { y: -10, opacity: 0, duration: 0.4 }, "+=0.1")
     .from("#guarViz .gx-step:last-child", { y: 30, opacity: 0, duration: 0.6, ease: "power3.out" })
     .from("#guarViz .r2 .gx-card", { y: 20, opacity: 0, duration: 0.4, stagger: 0.07 }, "-=0.3")
     .from("#guarViz .gx-card.pick span", { scale: 0, duration: 0.4, ease: "back.out(2)" });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
