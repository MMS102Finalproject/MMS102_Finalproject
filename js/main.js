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

  // 12. Studio Command Palette (Ctrl+K / Cmd+K)
  document.addEventListener("DOMContentLoaded", () => {
    const controls = document.querySelector(".site-header .header-controls");
    if (!controls) return;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "icon-btn cmd-trigger";
    trigger.id = "cmd-open-btn";
    trigger.setAttribute("aria-label", "Open quick search palette (Ctrl+K)");
    trigger.innerHTML = `<span>SEARCH</span><kbd class="cmd-kbd">Ctrl K</kbd>`;
    controls.insertBefore(trigger, controls.firstChild);

    const backdrop = document.createElement("div");
    backdrop.className = "cmd-backdrop";
    backdrop.id = "cmd-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Studio Command Palette");
    backdrop.innerHTML = `
      <div class="cmd-dialog">
        <div class="cmd-input-row">
          <span class="kicker" style="font-size:0.72rem;">⌘K</span>
          <input type="text" class="cmd-input" id="cmd-input" placeholder="Search projects, 3D models, video, audio, or actions..." autocomplete="off">
          <button type="button" class="icon-btn" id="cmd-close" style="height:30px;">ESC</button>
        </div>
        <div class="cmd-list" id="cmd-list" role="listbox"></div>
        <div class="cmd-foot">
          <span>↑↓ Navigate · Enter Open</span>
          <span>MMS102 Studio Index</span>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = document.getElementById("cmd-input");
    const list = document.getElementById("cmd-list");
    const closeBtn = document.getElementById("cmd-close");

    const ITEMS = [
      { title: "00 / Home — Kinetic Exhibition", sub: "Page · Main overview & highlights", href: "index.html", tags: "home index overview" },
      { title: "01 / Image Editing & Canvas 2D Lab", sub: "Page · 11 visual projects + Grading Lab", href: "images.html", tags: "images photos renders canvas lab" },
      { title: "02 / Video Editing & VFX", sub: "Page · 23 films, 3D/2D & concert visuals", href: "video.html", tags: "video vfx parkour drift concert ai keruen memory trailer" },
      { title: "03 / Audio Editing & Spectrum Visualizer", sub: "Page · 7 mixes & OBD engine acoustics", href: "audio.html", tags: "audio sound design engine sfx" },
      { title: "04 / Interactive 3D Graphics Viewer", sub: "Page · Three.js PBR models & Fusion 360", href: "3d.html", tags: "3d webgl threejs arrow bow saddle bird ball wall" },
      { title: "05 / Team Contributions & Archive", sub: "Page · Rashid Srazhadin & Zhaksybaiuly Assyl", href: "team.html", tags: "team contributions archive geoai" },
      { title: "Case Study: Interactive 360° Maya Dome", sub: "Rashid · Three.js 360° spherical panorama", href: "project-maya-renders.html", tags: "360 maya panorama dome" },
      { title: "Case Study: Ishtar Rosette Jewelry Ring", sub: "Rashid · 16 CAD renders & Figma deck", href: "project-jewelry.html", tags: "jewelry ring ishtar rosette" },
      { title: "Case Study: BrandBook Identity System", sub: "Rashid · 16 Illustrator spreads", href: "project-brandbook.html", tags: "brandbook illustrator identity" },
      { title: "Case Study: Character Design Look-Dev", sub: "Rashid · 6 Arnold studio passes", href: "project-character.html", tags: "character maya arnold" },
      { title: "Case Study: DFM Wave Portal", sub: "Rashid · 3D assembly & CNC nesting", href: "project-dfm.html", tags: "dfm cad nesting" },
      { title: "Case Study: Photoshop Concept Sketch", sub: "Rashid · Digital ink & value plate", href: "project-sketch.html", tags: "sketch photoshop drawing" },
      { title: "Assyl: 3D Cafe Diorama & Alley Photo", sub: "Zhaksybaiuly Assyl · Images showcase", href: "images.html", tags: "assyl cafe exterior topdown alley" },
      { title: "Assyl: Ball Scene & Fusion 360 Modular Wall", sub: "Zhaksybaiuly Assyl · 3D Graphics viewer", href: "3d.html", tags: "assyl ball modular wall fusion 360" },
      { title: "Assyl: KERUEN Travel App Motion Promo", sub: "Zhaksybaiuly Assyl · 29s motion promo video", href: "video.html", tags: "assyl keruen video promo app" },
      { title: "Assyl: MEMORY: Lost Memories — Game Trailer", sub: "Zhaksybaiuly Assyl · 1m 10s 2D game trailer", href: "video.html", tags: "assyl memory lost memories game trailer 2d" },
      { title: "Action: Toggle Dark / Light Theme", sub: "Interface · Dramatic radial iris switch", action: () => document.getElementById("theme-toggle")?.click(), tags: "theme dark light" },
      { title: "Action: Toggle Studio Motion FX", sub: "Accessibility · Enable or pause animations", action: () => document.getElementById("motion-toggle")?.click(), tags: "motion fx reduced" },
      { title: "Filter: Show All Team Works (ALL)", sub: "Portfolio Switcher · Rashid + Assyl", action: () => document.querySelector('.switcher-btn[data-portfolio="all"]')?.click(), tags: "all team filter" },
      { title: "Filter: Rashid Srazhadin Only (R.S)", sub: "Portfolio Switcher · Filter to R.S", action: () => document.querySelector('.switcher-btn[data-portfolio="rashid"]')?.click(), tags: "rashid filter" },
      { title: "Filter: Zhaksybaiuly Assyl Only (A.Z)", sub: "Portfolio Switcher · Filter to A.Z", action: () => document.querySelector('.switcher-btn[data-portfolio="assyl"]')?.click(), tags: "assyl filter" }
    ];

    let filtered = ITEMS;
    let selectedIdx = 0;

    function renderList() {
      if (!list) return;
      if (filtered.length === 0) {
        list.innerHTML = `<div class="cmd-empty">No matching works or commands found.</div>`;
        return;
      }
      list.innerHTML = filtered
        .map(
          (item, i) => `
          <button type="button" class="cmd-item ${i === selectedIdx ? "is-selected" : ""}" data-cmd-idx="${i}" role="option" aria-selected="${i === selectedIdx}">
            <span class="cmd-item-title">${item.title}</span>
            <span class="cmd-item-sub">${item.sub}</span>
          </button>`
        )
        .join("");

      list.querySelectorAll(".cmd-item").forEach((btn) => {
        btn.addEventListener("click", () => executeItem(Number(btn.dataset.cmdIdx)));
      });
    }

    function executeItem(idx) {
      const item = filtered[idx];
      if (!item) return;
      closePalette();
      if (item.action) {
        item.action();
      } else if (item.href) {
        window.location.href = item.href;
      }
    }

    function openPalette() {
      filtered = ITEMS;
      selectedIdx = 0;
      if (input) input.value = "";
      renderList();
      backdrop.classList.add("is-open");
      setTimeout(() => input?.focus(), 20);
    }

    function closePalette() {
      backdrop.classList.remove("is-open");
    }

    trigger.addEventListener("click", openPalette);
    closeBtn?.addEventListener("click", closePalette);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closePalette();
    });

    input?.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      filtered = q
        ? ITEMS.filter(
            (it) =>
              it.title.toLowerCase().includes(q) ||
              it.sub.toLowerCase().includes(q) ||
              it.tags.toLowerCase().includes(q)
          )
        : ITEMS;
      selectedIdx = 0;
      renderList();
    });

    input?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filtered.length) selectedIdx = (selectedIdx + 1) % filtered.length;
        renderList();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filtered.length) selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        renderList();
      } else if (e.key === "Enter") {
        e.preventDefault();
        executeItem(selectedIdx);
      } else if (e.key === "Escape") {
        closePalette();
      }
    });

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.classList.contains("is-open")) closePalette();
        else openPalette();
      } else if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
        closePalette();
      }
    });
  });

  // 13. Snellenberg Floating Cursor Preview for Editorial Index
  document.addEventListener("DOMContentLoaded", () => {
    const rows = document.querySelectorAll(".editorial-row[data-preview]");
    if (!rows.length || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const preview = document.createElement("div");
    preview.className = "cursor-preview-float";
    preview.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.alt = "";
    preview.appendChild(img);
    document.body.appendChild(preview);

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let active = false;
    let raf = null;

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      preview.style.left = `${cx}px`;
      preview.style.top = `${cy}px`;
      if (active) raf = requestAnimationFrame(tick);
      else raf = null;
    };

    rows.forEach((row) => {
      row.addEventListener("mouseenter", (e) => {
        if (isMotionReduced()) return;
        const src = row.dataset.preview;
        if (src) img.src = src;
        tx = e.clientX + 24;
        ty = e.clientY - 24;
        cx = tx;
        cy = ty;
        active = true;
        preview.classList.add("is-visible");
        if (!raf) raf = requestAnimationFrame(tick);
      });
      row.addEventListener("mousemove", (e) => {
        if (isMotionReduced()) return;
        tx = Math.min(window.innerWidth - 160, e.clientX + 165);
        ty = Math.max(110, Math.min(window.innerHeight - 110, e.clientY));
      });
      row.addEventListener("mouseleave", () => {
        active = false;
        preview.classList.remove("is-visible");
      });
    });
  });
