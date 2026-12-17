// Site interactions: theme toggle, reveal-on-scroll, active nav (Task 9).
// IIFE — exposes nothing globally.
(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- 1. Theme toggle ---------------------------------------------------
  const toggle = document.getElementById("theme-toggle");

  const syncToggle = () => {
    if (!toggle) return;
    const dark = root.getAttribute("data-theme") === "dark";
    toggle.textContent = dark ? "◑" : "◐";
    toggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  };

  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        // storage unavailable (e.g. private mode) — the theme still applies
      }
      syncToggle();
    });
  }
  syncToggle();

  // --- 2. Reveal on scroll ------------------------------------------------
  // Skipped entirely under reduced motion: no .reveal classes are added, so
  // content is fully visible with no animation. Hero children are excluded so
  // the hero is visible immediately.
  if (!reduceMotion) {
    const revealTargets = Array.from(document.querySelectorAll(".section > *"))
      .filter((el) => !el.closest("#hero"));
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1 });
    for (const el of revealTargets) {
      el.classList.add("reveal");
      revealObserver.observe(el);
    }
  }

  // --- 3. Active nav ------------------------------------------------------
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio < 0.4) continue;
      const id = `#${entry.target.id}`;
      // Sections without a nav link (e.g. #education) leave the current
      // active link untouched.
      if (!navLinks.some((link) => link.getAttribute("href") === id)) continue;
      for (const link of navLinks) {
        link.classList.toggle("active", link.getAttribute("href") === id);
      }
    }
  }, { threshold: 0.4 });
  for (const section of sections) navObserver.observe(section);
})();