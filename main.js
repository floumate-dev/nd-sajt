(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById("lightbox");
  if (lb) {
    const lbImg = lb.querySelector("img");
    document.querySelectorAll(".win-shot").forEach((b) => b.addEventListener("click", () => {
      lbImg.src = b.dataset.full; lbImg.alt = b.querySelector("img").alt; lb.hidden = false;
    }));
    lb.addEventListener("click", (e) => { if (e.target !== lbImg) lb.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.hidden = true; });
  }

  /* ---------- Nav state ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Case carousel ---------- */


  /* ---------- FAQ ---------- */
  $$(".faq-item").forEach((item) => {
    const q = $(".faq-q", item), a = $(".faq-a", item);
    q.addEventListener("click", () => {
      const open = item.classList.toggle("open");
      if (window.gsap && !reduce) gsap.to(a, { height: open ? "auto" : 0, duration: 0.45, ease: "power3.out" });
      else a.style.height = open ? "auto" : "0";
    });
  });

  /* ---------- Feature tabs ---------- */
  const tabs = $$(".tab"), ind = $("#tabInd"), cards = $$(".fcard");
  const moveInd = (t) => { ind.style.width = t.offsetWidth + "px"; ind.style.transform = `translateX(${t.offsetLeft}px)`; };
  ind.style.transition = "transform .45s cubic-bezier(.22,1,.36,1), width .45s cubic-bezier(.22,1,.36,1)";
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.toggle("active", x === t));
    moveInd(t);
    const cat = t.dataset.tab;
    cards.forEach((c) => c.classList.toggle("hidden", c.dataset.cat !== cat));
    const shown = cards.filter((c) => c.dataset.cat === cat);
    if (window.gsap && !reduce) gsap.fromTo(shown, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out" });
  }));
  const placeInd = () => moveInd($(".tab.active"));
  window.addEventListener("resize", placeInd);
  document.fonts.ready.then(placeInd);
  placeInd();

  if (!window.gsap || reduce) {
    $$("[data-count]").forEach((el) => (el.textContent = Number(el.dataset.count).toLocaleString("de-DE")));
    return;
  }

  /* ---------- Lenis + ScrollTrigger ---------- */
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

  /* ---------- Hero split headline ---------- */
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
  const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });
  heroTl
    .from(".hero .social", { y: 20, opacity: 0, duration: 0.8 })
    .from(".split-word > span", { y: 40, opacity: 0, duration: 1, stagger: 0.06 }, "-=0.5")
    .from(".hero [data-fade]:not(.social)", { y: 24, opacity: 0, duration: 0.9, stagger: 0.12 }, "-=0.7")
    .from("#vsl", { y: 80, opacity: 0, scale: 0.96, duration: 1.3 }, "-=0.8");

  gsap.to("#vsl", { scale: 1.04, ease: "none", scrollTrigger: { trigger: "#vsl", start: "top 80%", end: "bottom top", scrub: true } });

  /* ---------- Generic reveals ---------- */
  $$("[data-reveal]").forEach((el) => {
    gsap.from(el, { y: 48, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  const groups = new Map();
  $$("[data-stagger]").forEach((el) => {
    if (el.classList.contains("fear")) return;
    const p = el.parentElement;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(el);
  });
  groups.forEach((els, parent) => {
    gsap.from(els, { y: 60, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: parent, start: "top 85%" } });
  });

  /* ---------- Branch line draw ---------- */
  $$(".branch").forEach((p) => {
    const len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(p, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".branch-svg", start: "top 85%", end: "top 45%", scrub: true } });
  });

  /* ---------- Parallax columns (briefovi + wall) ---------- */
  $$("[data-speed]").forEach((col) => {
    const s = Number(col.dataset.speed);
    gsap.fromTo(col, { y: s }, { y: -s * 1.6, ease: "none", scrollTrigger: { trigger: col.closest("section"), start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- Floating job card ---------- */
  $$("[data-float]").forEach((el) => {
    const d = Number(el.dataset.float || 0);
    gsap.fromTo(el, { y: 40 + d * 30 }, { y: -40 - d * 30, ease: "none", scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- NEO rows ---------- */
  gsap.from("[data-neo]", { x: 30, opacity: 0, duration: 0.7, stagger: 0.18, ease: "power3.out", scrollTrigger: { trigger: ".neo-console", start: "top 75%" } });

  /* ---------- Counters ---------- */
  $$("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count), o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("de-DE")) });
  });

  /* ---------- Problem highlight ---------- */
  gsap.from(".problem-close .hl", { backgroundSize: "0% 100%", ease: "power3.out", duration: 1, scrollTrigger: { trigger: ".problem-close", start: "top 80%" } });

  /* ---------- Stacked fear cards (pinned) ---------- */
  const problem = $(".problem");
  if (problem) {
    problem.classList.add("is-stacking");
    const fears = $$(".fear", problem);
    const close = $(".problem-close", problem);
    const rots = [-2, 1.5, -1, 2, -1.5, 1];
    gsap.set(fears, { y: () => window.innerHeight, rotate: (i) => rots[i] * 2 });
    gsap.set(fears[0], { y: 0, rotate: rots[0] });
    gsap.set(close, { opacity: 0, y: 30 });
    const tl = gsap.timeline({ defaults: { ease: "power2.out" },
      scrollTrigger: { trigger: problem, start: "center center", end: () => "+=" + window.innerHeight * 3.2, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true } });
    fears.forEach((card, i) => {
      if (i === 0) return;
      tl.to(card, { y: 0, rotate: rots[i], duration: 1 }, i);
      fears.slice(0, i).forEach((prev, j) => {
        const depth = i - j;
        tl.to(prev, { scale: 1 - depth * 0.045, y: -depth * 18, duration: 1 }, i);
      });
    });
    tl.to(close, { opacity: 1, y: 0, duration: 0.8 }, fears.length);
    tl.to({}, { duration: 0.4 });
  }

  /* ---------- Comparison rows ---------- */
  gsap.from("[data-cmp]", { y: 24, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".cmp", start: "top 75%" } });
  gsap.from(".cmp-cell.new .mk", { scale: 0, duration: 0.5, stagger: 0.08, delay: 0.3, ease: "back.out(2)", scrollTrigger: { trigger: ".cmp", start: "top 75%" } });


  /* ---------- ROI numbers ---------- */
  gsap.from(".roi2 .r-item, .roi2 .r-op", { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".roi2", start: "top 75%" } });

  /* ---------- Value stack rows ---------- */
  gsap.from(".stack-list li", { x: -20, opacity: 0, duration: 0.6, stagger: 0.05, ease: "power3.out", scrollTrigger: { trigger: ".stack-list", start: "top 80%" } });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
