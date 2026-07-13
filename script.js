/* ═══════ BADAL PRODUCTION — motion system ═══════ */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* split headlines into per-letter spans, keeping each word unbreakable */
document.querySelectorAll("[data-split]").forEach((el) => {
  const text = el.textContent;
  el.textContent = "";
  el.setAttribute("aria-label", text);
  text.split(" ").forEach((word, i, words) => {
    const wordEl = document.createElement("span");
    wordEl.className = "word";
    [...word].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "char";
      s.textContent = ch;
      s.setAttribute("aria-hidden", "true");
      wordEl.appendChild(s);
    });
    el.appendChild(wordEl);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
  });
});

if (reduceMotion) {
  document.body.classList.add("no-motion");
  document.getElementById("preloader").remove();
} else {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    });
  });

  /* ── preloader: cloud-gathering wipe ── */
  const intro = gsap.timeline({
    onComplete: () => document.getElementById("preloader").remove(),
  });
  intro
    .to(".pre-title", { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power3.inOut" }, 0.3)
    .to(".pre-sub", { opacity: 1, duration: 0.3 })
    .to(".preloader", { yPercent: -100, duration: 0.8, ease: "power4.inOut", delay: 0.3 })
    .to(".hero-title .char", { y: 0, duration: 0.9, stagger: 0.06, ease: "power4.out" }, "-=0.45")
    .to(".hero .reveal, .hero-tagline", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" }, "-=0.6");

  /* ── ambient bokeh drift ── */
  gsap.to(".o1", { x: 40, y: 30, duration: 14, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".o2", { x: -30, y: 40, duration: 18, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".o3", { x: 25, y: -35, duration: 16, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".o4", { x: -35, y: -20, duration: 12, repeat: -1, yoyo: true, ease: "sine.inOut" });

  /* ── generic reveals on scroll ── */
  document.querySelectorAll(".reveal").forEach((el) => {
    if (el.closest(".hero")) return;
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  document.querySelectorAll(".section-title[data-split], .contact-title[data-split]").forEach((el) => {
    gsap.to(el.querySelectorAll(".char"), {
      y: 0, duration: 0.7, stagger: 0.015, ease: "power4.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  /* bento items pop in */
  gsap.utils.toArray(".bento-item").forEach((el, i) => {
    gsap.from(el, {
      opacity: 0, y: 24, duration: 0.7, delay: (i % 4) * 0.05, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 92%" },
    });
  });

  /* service cards stagger */
  gsap.utils.toArray(".service-card").forEach((el, i) => {
    gsap.from(el, {
      opacity: 0, y: 18, duration: 0.6, delay: (i % 5) * 0.06, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 94%" },
    });
  });
}

/* ── film cards: hover to play ── */
document.querySelectorAll(".film-card").forEach((card) => {
  const video = card.querySelector("video");
  const start = () => { video.play().catch(() => {}); card.classList.add("is-playing"); };
  const stop = () => { video.pause(); card.classList.remove("is-playing"); };
  card.addEventListener("mouseenter", start);
  card.addEventListener("mouseleave", stop);
  card.addEventListener("click", () => {
    card.classList.contains("is-playing") ? stop() : start();
  });
});
