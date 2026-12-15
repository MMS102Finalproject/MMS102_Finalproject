/**
 * MMS102 Multimedia Portfolio — Shared UI, Portfolio Switcher,
 * Dramatic Theme Iris Transition, Kinetic Page Shutter, Motion Toast & Micro-interactions
 */
(() => {
  const html = document.documentElement;
  const THEME_KEY = "mms102_theme";
  const MOTION_KEY = "mms102_motion";
  const AUTHOR_KEY = "mms102_author_filter";

  const PAGE_LABELS = {
    "index.html": { idx: "00 / HOME", title: "KINETIC EXHIBITION" },
    "images.html": { idx: "01 / IMAGES", title: "STILLS & RENDERS" },
    "video.html": { idx: "02 / VIDEO", title: "VFX & MOTION" },
    "audio.html": { idx: "03 / AUDIO", title: "SOUND & SYNTH" },
    "3d.html": { idx: "04 / 3D GRAPHICS", title: "WEBGL PBR VIEWER" },
    "team.html": { idx: "05 / TEAM", title: "CONTRIBUTIONS" },
    "project-character.html": { idx: "CASE STUDY 01", title: "CHARACTER LOOK-DEV" },
    "project-dfm.html": { idx: "CASE STUDY 02", title: "DFM WAVE PORTAL" },
    "project-jewelry.html": { idx: "CASE STUDY 03", title: "ISHTAR ROSETTE RING" },
    "project-sketch.html": { idx: "CASE STUDY 04", title: "PHOTOSHOP SKETCH" },
    "project-brandbook.html": { idx: "CASE STUDY 05", title: "IDENTITY BRANDBOOK" },
    "project-maya-renders.html": { idx: "CASE STUDY 06", title: "MAYA RENDERS & 360°" }
  };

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

  function showStudioToast(title, message) {
    let toast = document.getElementById("studio-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "studio-toast";
      toast.className = "studio-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<strong>${title}</strong><span>${message}</span>`;
    toast.classList.add("is-shown");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("is-shown");
    }, 2800);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // 2. Dramatic Radial Iris Theme Toggle
    const themeBtn = document.getElementById("theme-toggle");
    const syncThemeBtn = () => {
      if (!themeBtn) return;
      const isLight = html.getAttribute("data-theme") === "light";
      themeBtn.setAttribute("aria-pressed", String(isLight));
      themeBtn.textContent = isLight ? "DARK" : "LIGHT";
      themeBtn.title = isLight ? "Switch to Obsidian Dark theme" : "Switch to Swiss Paper Light theme";
    };
    syncThemeBtn();

    themeBtn?.addEventListener("click", (e) => {
      const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
      const rect = themeBtn.getBoundingClientRect();
      const tx = e.clientX || rect.left + rect.width / 2;
      const ty = e.clientY || rect.top + rect.height / 2;
      html.style.setProperty("--tx", `${tx}px`);
      html.style.setProperty("--ty", `${ty}px`);

      const applyTheme = () => {
        html.setAttribute("data-theme", next);
        localStorage.setItem(THEME_KEY, next);
        syncThemeBtn();
      };

      if (!isMotionReduced() && typeof document.startViewTransition === "function") {
        document.startViewTransition(applyTheme);
      } else {
        if (!isMotionReduced()) {
          let fb = document.getElementById("theme-iris-fallback");
          if (!fb) {
            fb = document.createElement("div");
            fb.id = "theme-iris-fallback";
            fb.className = "theme-iris-fallback";
            document.body.appendChild(fb);
          }
          fb.classList.remove("is-animating");
          void fb.offsetWidth;
          fb.classList.add("is-animating");
        }
        applyTheme();
      }
      showStudioToast(
        `Theme: ${next.toUpperCase()}`,
        next === "light" ? "Swiss Paper editorial mode active." : "Obsidian Studio dark mode active."
      );
    });

    // 3. Motion Toggle with Visual Equalizer + Clear Feedback Toast
    const motionBtn = document.getElementById("motion-toggle");
    const syncMotionBtn = () => {
      if (!motionBtn) return;
      const reduced = html.getAttribute("data-motion") === "reduced";
      motionBtn.setAttribute("aria-pressed", String(reduced));
      motionBtn.innerHTML = `<span class="motion-bars" aria-hidden="true"><span></span><span></span><span></span></span><span>${
        reduced ? "FX: OFF" : "FX: ON"
      }</span>`;
      motionBtn.title = reduced
        ? "Animations paused (Click to enable Canvas 2D, cursor ring & transitions)"
        : "Animations active (Click to pause motion effects)";
    };
    syncMotionBtn();

    motionBtn?.addEventListener("click", () => {
      const reduced = html.getAttribute("data-motion") === "reduced";
      if (reduced) {
        html.removeAttribute("data-motion");
        localStorage.setItem(MOTION_KEY, "full");
        showStudioToast(
          "Studio FX: Enabled",
          "Canvas 2D vector field, cursor ring, magnetic buttons & shutter transitions active."
        );
      } else {
        html.setAttribute("data-motion", "reduced");
        localStorage.setItem(MOTION_KEY, "reduced");
        showStudioToast(
          "Studio FX: Paused",
          "Reduced-motion mode: Canvas animations, marquee, cursor ring & transitions paused."
        );
      }
      syncMotionBtn();
    });

    // 4. Top-Left Portfolio Switcher (ALL | R.S | A.Z)
    const switcherBtns = document.querySelectorAll(".switcher-btn[data-portfolio]");
    const filterBanner = document.getElementById("portfolio-filter-banner");

    function applyAuthorFilter(author, announce = false) {
      localStorage.setItem(AUTHOR_KEY, author);
      switcherBtns.forEach((b) => {
        const active = b.dataset.portfolio === author;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      const authoredCards = document.querySelectorAll("[data-author]");
      authoredCards.forEach((card) => {
        const cardAuthor = card.dataset.author;
        const visible = author === "all" || cardAuthor === author;
        card.style.display = visible ? "" : "none";
      });

      if (filterBanner) {
        if (author === "all") {
          filterBanner.classList.remove("is-shown");
        } else {
          const name = author === "rashid" ? "Rashid Srazhadin (R.S)" : "Zhaksybaiuly Assyl (A.Z)";
          filterBanner.innerHTML = `<span>Viewing portfolio: <strong>${name}</strong></span><button type="button" class="switcher-btn is-active" id="reset-author-filter">Show All</button>`;
          filterBanner.classList.add("is-shown");
          document.getElementById("reset-author-filter")?.addEventListener("click", () => {
            applyAuthorFilter("all", true);
          });
        }
      }

      if (announce) {
        const label =
          author === "all"
            ? "Showing full team portfolio (R.S + A.Z)"
            : author === "rashid"
            ? "Filtered to Rashid Srazhadin's works"
            : "Filtered to Zhaksybaiuly Assyl's portfolio";
        showStudioToast("Portfolio View", label);
      }
    }

    const savedAuthor = localStorage.getItem(AUTHOR_KEY) || "all";
    applyAuthorFilter(savedAuthor, false);

    switcherBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyAuthorFilter(btn.dataset.portfolio || "all", true);
      });
    });

    // 5. Mobile Drawer Toggle with Focus Trap, Inert Sync & Breakpoint Cleanup
    const siteHeader = document.querySelector(".site-header");
    const menuToggle = document.getElementById("menu-toggle");
    const primaryNav = document.getElementById("primary-nav");

    const syncHeaderHeight = () => {
      if (siteHeader) {
        html.style.setProperty("--header-h", `${Math.round(siteHeader.getBoundingClientRect().height)}px`);
      }
    };
    syncHeaderHeight();
    window.addEventListener("resize", syncHeaderHeight, { passive: true });

    if (menuToggle && primaryNav) {
      const mobileMq = window.matchMedia("(max-width: 1024px)");
      const navLinks = Array.from(primaryNav.querySelectorAll("a[href]"));
      let lastDrawerTrigger = null;

      const syncNavInertState = () => {
        const isMobile = mobileMq.matches;
        const isOpen = primaryNav.classList.contains("is-open");
        if (!isMobile) {
          primaryNav.classList.remove("is-open");
          primaryNav.removeAttribute("aria-hidden");
          primaryNav.inert = false;
          menuToggle.setAttribute("aria-expanded", "false");
          menuToggle.textContent = "MENU";
          document.body.style.overflow = "";
        } else {
          primaryNav.setAttribute("aria-hidden", String(!isOpen));
          primaryNav.inert = !isOpen;
        }
      };

      const closeMenu = (restoreFocus = false) => {
        primaryNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "MENU";
        document.body.style.overflow = "";
        syncNavInertState();
        if (restoreFocus && lastDrawerTrigger && typeof lastDrawerTrigger.focus === "function") {
          lastDrawerTrigger.focus();
        }
        lastDrawerTrigger = null;
      };

      const openMenu = () => {
        syncHeaderHeight();
        lastDrawerTrigger = document.activeElement;
        primaryNav.classList.add("is-open");
        primaryNav.setAttribute("aria-hidden", "false");
        primaryNav.inert = false;
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.textContent = "CLOSE";
        document.body.style.overflow = "hidden";
        if (navLinks[0]) {
          requestAnimationFrame(() => navLinks[0].focus());
        }
      };

      menuToggle.addEventListener("click", () => {
        const isOpen = primaryNav.classList.contains("is-open");
        if (isOpen) {
          closeMenu(false);
        } else {
          openMenu();
        }
      });

      navLinks.forEach((link) => {
        link.addEventListener("click", () => closeMenu(false));
      });

      window.addEventListener("keydown", (e) => {
        if (!primaryNav.classList.contains("is-open")) return;
        if (e.key === "Escape") {
          e.preventDefault();
          closeMenu(true);
          return;
        }
        if (e.key === "Tab" && navLinks.length > 0) {
          const focusRing = [menuToggle, ...navLinks];
          const idx = focusRing.indexOf(document.activeElement);
          if (e.shiftKey) {
            if (idx <= 0) {
              e.preventDefault();
              focusRing[focusRing.length - 1].focus();
            }
          } else if (idx === -1 || idx === focusRing.length - 1) {
            e.preventDefault();
            focusRing[0].focus();
          }
        }
      });

      if (typeof mobileMq.addEventListener === "function") {
        mobileMq.addEventListener("change", syncNavInertState);
      }
      syncNavInertState();
    }

    // 6. Scroll Reveal Observer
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

    // 7. Custom Cursor Ring (Desktop fine pointer)
    const cursorRing = document.getElementById("cursor-ring");
    if (cursorRing && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      window.addEventListener(
        "mousemove",
        (e) => {
          if (isMotionReduced()) {
            cursorRing.classList.remove("is-visible");
            return;
          }
          cursorRing.style.left = `${e.clientX}px`;
          cursorRing.style.top = `${e.clientY}px`;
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

    // 8. Subtle Magnetic Buttons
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

    // 9. Multi-page Studio Shutter Transition with Target Section & Progress Loader
    const curtain = document.getElementById("page-curtain");
    if (curtain) {
      curtain.innerHTML = `
        <span class="curtain-kicker" id="curtain-kicker">LOADING</span>
        <div class="curtain-title" id="curtain-title">MMS102 STUDIO</div>
        <div class="curtain-progress-wrap">
          <div class="curtain-bar-track"><div class="curtain-bar-fill" id="curtain-fill"></div></div>
          <div class="curtain-pct" id="curtain-pct">00%</div>
        </div>
      `;

      const kickerEl = document.getElementById("curtain-kicker");
      const titleEl = document.getElementById("curtain-title");
      const fillEl = document.getElementById("curtain-fill");
      const pctEl = document.getElementById("curtain-pct");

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
          const cleanName = href.split("/").pop().split("?")[0];
          const info = PAGE_LABELS[cleanName] || { idx: "NAVIGATING", title: cleanName.toUpperCase() };
          if (kickerEl) kickerEl.textContent = info.idx;
          if (titleEl) titleEl.textContent = info.title;
          if (fillEl) fillEl.style.width = "100%";
          if (pctEl) pctEl.textContent = "100%";
          curtain.classList.add("is-active");
          setTimeout(() => {
            window.location.href = href;
          }, 340);
        });
      });
    }

    // 10. Protocol check for file://
    if (window.location.protocol === "file:") {
      document.querySelectorAll(".protocol-warning").forEach((el) => el.classList.add("is-shown"));
    }
  });
})();

  // 11. Studio Freight / Snellenberg GPU Scroll Progress Hairline & Top Pill
  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header");
    if (!header) return;

    const progressLine = document.createElement("div");
    progressLine.className = "scroll-progress-line";
    progressLine.setAttribute("aria-hidden", "true");
    header.appendChild(progressLine);

    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "scroll-top-pill";
    topBtn.setAttribute("aria-label", "Scroll back to top");
    topBtn.innerHTML = `<span>↑ TOP</span><span class="stp-pct">00%</span>`;
    document.body.appendChild(topBtn);

    const pctSpan = topBtn.querySelector(".stp-pct");
    let ticking = false;

    const updateScrollUI = () => {
      ticking = false;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressLine.style.transform = `scaleX(${ratio.toFixed(4)})`;
      if (pctSpan) {
        const pct = Math.round(ratio * 100);
        pctSpan.textContent = `${pct < 10 ? "0" : ""}${pct}%`;
      }
      topBtn.classList.toggle("is-visible", window.scrollY > 260);
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateScrollUI);
        }
      },
      { passive: true }
    );

    topBtn.addEventListener("click", () => {
      const reduced =
        document.documentElement.getAttribute("data-motion") === "reduced" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });

    updateScrollUI();
  });
