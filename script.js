/* ═══════ AK SHOOTS — motion system ═══════ */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* split display headlines into per-letter spans */
document.querySelectorAll("[data-split]").forEach((el) => {
  const text = el.textContent;
  el.textContent = "";
  el.setAttribute("aria-label", text);
  [...text].forEach((ch) => {
    const s = document.createElement("span");
    s.className = "char";
    s.textContent = ch === " " ? " " : ch;
    s.setAttribute("aria-hidden", "true");
    el.appendChild(s);
  });
});

if (reduceMotion) {
  document.body.classList.add("no-motion");
  document.getElementById("preloader").remove();
} else {
  gsap.registerPlugin(ScrollTrigger);

  /* ── smooth scroll ── */
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  /* anchor links through Lenis */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    });
  });

  /* ── preloader: frame counter, title wipe, lift ── */
  const preCount = document.getElementById("preCount");
  const counter = { v: 0 };
  const intro = gsap.timeline({
    onComplete: () => document.getElementById("preloader").remove(),
  });
  intro
    .to(counter, {
      v: 24, duration: 1.1, ease: "steps(24)",
      onUpdate: () => (preCount.textContent = "FR " + String(Math.round(counter.v)).padStart(2, "0")),
    })
    .to(".pre-title", { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "power3.inOut" }, "-=0.4")
    .to(".pre-sub", { opacity: 1, duration: 0.3 })
    .to(".preloader", { yPercent: -100, duration: 0.8, ease: "power4.inOut", delay: 0.3 })
    /* hero letters ride in as the curtain lifts */
    .to(".hero-title .char", { y: 0, duration: 0.9, stagger: 0.045, ease: "power4.out" }, "-=0.45")
    .to(".hero .reveal", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" }, "-=0.6");

  /* ── generic reveals on scroll ── */
  document.querySelectorAll(".reveal").forEach((el) => {
    if (el.closest(".hero")) return; // hero handled by intro
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  /* section-title letters */
  document.querySelectorAll(".section-title[data-split]").forEach((el) => {
    gsap.to(el.querySelectorAll(".char"), {
      y: 0, duration: 0.7, stagger: 0.02, ease: "power4.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  /* contact giant letters */
  gsap.to(".contact-title .char", {
    y: 0, duration: 0.9, stagger: 0.05, ease: "power4.out",
    scrollTrigger: { trigger: ".contact-title", start: "top 85%" },
  });

  /* image parallax inside clipped figures */
  document.querySelectorAll("[data-parallax]").forEach((img) => {
    gsap.fromTo(img, { yPercent: -10 }, {
      yPercent: 0, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  /* ── contact sheet: pinned horizontal scroll (desktop only) ── */
  ScrollTrigger.matchMedia({
    "(min-width: 821px) and (pointer: fine)": () => {
      const track = document.getElementById("stripTrack");
      const distance = () => track.scrollWidth - window.innerWidth;
      gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: {
          trigger: ".strip-section", pin: true, scrub: 1,
          start: "top top", end: () => "+=" + distance(),
          invalidateOnRefresh: true,
        },
      });
    },
  });

  /* ── HUD readouts follow sections ── */
  const hudMode = document.getElementById("hudMode");
  const hudExif = document.getElementById("hudExif");
  const hudFrame = document.getElementById("hudFrame");
  document.querySelectorAll("[data-hud]").forEach((sec) => {
    const apply = () => {
      hudMode.textContent = sec.dataset.hud;
      hudExif.textContent = sec.dataset.exif;
      hudFrame.textContent = "FR " + sec.dataset.frame + " / 07";
    };
    ScrollTrigger.create({
      trigger: sec, start: "top 50%", end: "bottom 50%",
      onEnter: apply, onEnterBack: apply,
    });
  });
}

/* ── film cards: hover to play (works with or without motion) ── */
document.querySelectorAll(".film-card").forEach((card) => {
  const video = card.querySelector("video");
  const start = () => { video.play().catch(() => {}); card.classList.add("is-playing"); };
  const stop = () => { video.pause(); card.classList.remove("is-playing"); };
  card.addEventListener("mouseenter", start);
  card.addEventListener("mouseleave", stop);
  /* touch: tap toggles */
  card.addEventListener("click", () => {
    card.classList.contains("is-playing") ? stop() : start();
  });
});

/* ── custom viewfinder cursor (fine pointers only) ── */
if (window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
  const cursor = document.getElementById("cursor");
  const label = document.getElementById("cursorLabel");
  const setX = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const setY = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
  window.addEventListener("mousemove", (e) => { setX(e.clientX); setY(e.clientY); });
  document.querySelectorAll("[data-cursor]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      label.textContent = el.dataset.cursor === "play" ? "ROLL" : "VIEW";
      cursor.classList.add("is-active");
    });
    el.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
  });
}
