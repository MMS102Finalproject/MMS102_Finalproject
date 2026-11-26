/**
 * MMS102 Multimedia Portfolio — Shared UI, Navigation, Theme, Reduced Motion & Micro-interactions
 */
(() => {
  const html = document.documentElement;
  const THEME_KEY = "mms102_theme";
  const MOTION_KEY = "mms102_motion";

  // 1. Restore saved theme & motion preference
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    html.setAttribute("data-theme", savedTheme);
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const savedMotion = localStorage.getItem(MOTION_KEY);
  if (savedMotion === "reduced" || (!savedMotion && prefersReduced)) {
    html.setAttribute("data-motion", "reduced");
  }

  function isMotionReduced() {
    return (
      html.getAttribute("data-motion") === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Theme Toggle
    const themeBtn = document.getElementById("theme-toggle");
    const syncThemeBtn = () => {
      if (!themeBtn) return;
      const isLight = html.getAttribute("data-theme") === "light";
      themeBtn.setAttribute("aria-pressed", String(isLight));
      themeBtn.textContent = isLight ? "DARK" : "LIGHT";
      themeBtn.title = isLight ? "Switch to dark studio theme" : "Switch to light paper theme";
    };
    syncThemeBtn();
    themeBtn?.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
      html.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      syncThemeBtn();
    });

    // Motion Toggle
    const motionBtn = document.getElementById("motion-toggle");
    const syncMotionBtn = () => {
      if (!motionBtn) return;
      const reduced = html.getAttribute("data-motion") === "reduced";
      motionBtn.setAttribute("aria-pressed", String(reduced));
      motionBtn.textContent = reduced ? "MOTION: OFF" : "MOTION: ON";
    };
    syncMotionBtn();
    motionBtn?.addEventListener("click", () => {
      const reduced = html.getAttribute("data-motion") === "reduced";
      if (reduced) {
        html.removeAttribute("data-motion");
        localStorage.setItem(MOTION_KEY, "full");
      } else {
        html.setAttribute("data-motion", "reduced");
        localStorage.setItem(MOTION_KEY, "reduced");
      }
      syncMotionBtn();
    });

    // Mobile Drawer Toggle
    const menuToggle = document.getElementById("menu-toggle");
    const primaryNav = document.getElementById("primary-nav");
    if (menuToggle && primaryNav) {
      menuToggle.addEventListener("click", () => {
        const open = primaryNav.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.textContent = open ? "CLOSE" : "MENU";
      });
      primaryNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          primaryNav.classList.remove("is-open");
          menuToggle.setAttribute("aria-expanded", "false");
          menuToggle.textContent = "MENU";
        });
      });
    }

    // Scroll Reveal Observer
    const reveals = document.querySelectorAll(".reveal");
    if (reveals.length > 0) {
      if (isMotionReduced() || !("IntersectionObserver" in window)) {
        reveals.forEach((el) => el.classList.add("is-visible"));
      } else {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
        );
        reveals.forEach((el) => observer.observe(el));
      }
    }

    // Custom Cursor Ring (Desktop fine pointer)
    const cursorRing = document.getElementById("cursor-ring");
    if (cursorRing && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let cx = -100;
      let cy = -100;
      window.addEventListener(
        "mousemove",
        (e) => {
          if (isMotionReduced()) {
            cursorRing.classList.remove("is-visible");
            return;
          }
          cx = e.clientX;
          cy = e.clientY;
          cursorRing.style.left = `${cx}px`;
          cursorRing.style.top = `${cy}px`;
          cursorRing.classList.add("is-visible");
        },
        { passive: true }
      );
      document.addEventListener("mouseleave", () => cursorRing.classList.remove("is-visible"));

      document.querySelectorAll("a, button, .work-media-btn, .portal-card").forEach((el) => {
        el.addEventListener("mouseenter", () => cursorRing.classList.add("is-hovering"));
        el.addEventListener("mouseleave", () => cursorRing.classList.remove("is-hovering"));
      });
    }

    // Subtle Magnetic Buttons
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        if (isMotionReduced()) return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });

    // Multi-page Curtain Transition
    const curtain = document.getElementById("page-curtain");
    if (curtain) {
      document.querySelectorAll("a[href]").forEach((link) => {
        const href = link.getAttribute("href");
        if (
          !href ||
          href.startsWith("#") ||
          href.startsWith("http") ||
          href.startsWith("mailto:") ||
          link.hasAttribute("target")
        ) {
          return;
        }
        link.addEventListener("click", (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || isMotionReduced()) return;
          e.preventDefault();
          curtain.classList.add("is-active");
          setTimeout(() => {
            window.location.href = href;
          }, 260);
        });
      });
    }

    // Protocol check for file://
    if (window.location.protocol === "file:") {
      document.querySelectorAll(".protocol-warning").forEach((el) => el.classList.add("is-shown"));
    }
  });
})();
