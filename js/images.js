/**
 * MMS102 — Image Gallery: Category Filtering, Fullscreen Lightbox & Canvas 2D Before/After Grade Lab
 */
(() => {
  // 1. Category Filter
  const filterBtns = document.querySelectorAll(".filter-pill[data-filter]");
  const cards = document.querySelectorAll("#image-gallery .work-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      cards.forEach((card) => {
        const cardCat = card.dataset.category;
        const show = cat === "all" || cardCat === "all" || cardCat === cat;
        card.style.display = show ? "" : "none";
      });
    });
  });

  // 2. Fullscreen Aspect-Preserving Lightbox
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");
  const lbDesc = document.getElementById("lightbox-desc");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const triggers = Array.from(document.querySelectorAll("[data-lightbox-src]"));

  let currentIndex = 0;
  let lastFocused = null;

  function openLightbox(index) {
    if (!lightbox || triggers.length === 0) return;
    currentIndex = (index + triggers.length) % triggers.length;
    const item = triggers[currentIndex];
    const imgEl = item.querySelector("img");
    lbImg.src = item.dataset.lightboxSrc;
    lbImg.alt = imgEl ? imgEl.alt : item.dataset.lightboxTitle || "Artwork preview";
    lbTitle.textContent = item.dataset.lightboxTitle || "Preview";
    lbDesc.textContent = item.dataset.lightboxDesc || "";
    lastFocused = document.activeElement;
    lightbox.hidden = false;
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lbClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  triggers.forEach((btn, idx) => {
    btn.addEventListener("click", () => openLightbox(idx));
  });

  lbClose?.addEventListener("click", closeLightbox);
  lbPrev?.addEventListener("click", () => openLightbox(currentIndex - 1));
  lbNext?.addEventListener("click", () => openLightbox(currentIndex + 1));

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lightbox-stage")) {
      closeLightbox();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") openLightbox(currentIndex + 1);
  });

  // 3. Interactive Canvas 2D Before/After & Color Grading Lab
  const canvas = document.getElementById("grade-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const sourceSelect = document.getElementById("lab-source");
  const splitInput = document.getElementById("lab-split");
  const brightInput = document.getElementById("lab-brightness");
  const contrastInput = document.getElementById("lab-contrast");
  const satInput = document.getElementById("lab-saturate");
  const tintInput = document.getElementById("lab-tint");
  const resetBtn = document.getElementById("lab-reset");

  const valSplit = document.getElementById("val-split");
  const valBright = document.getElementById("val-brightness");
  const valContrast = document.getElementById("val-contrast");
  const valSat = document.getElementById("val-saturate");
  const valTint = document.getElementById("val-tint");

  const img = new Image();
  let isDragging = false;

  function renderLab() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#09090c";
    ctx.fillRect(0, 0, w, h);

    if (!img.complete || !img.naturalWidth) return;

    // Fit image preserving aspect ratio
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;

    const splitPct = Number(splitInput.value);
    const splitX = (w * splitPct) / 100;

    valSplit.textContent = `${splitPct}%`;
    valBright.textContent = `${brightInput.value}%`;
    valContrast.textContent = `${contrastInput.value}%`;
    valSat.textContent = `${satInput.value}%`;
    valTint.textContent = `${tintInput.value}%`;

    // Left side: Original
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    ctx.filter = "none";
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    // Right side: Canvas 2D Graded
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();
    ctx.filter = `brightness(${brightInput.value}%) contrast(${contrastInput.value}%) saturate(${satInput.value}%)`;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = "none";

    const tintAlpha = Number(tintInput.value) / 100;
    if (tintAlpha > 0) {
      ctx.fillStyle = `rgba(212, 255, 42, ${tintAlpha * 0.45})`;
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillRect(dx, dy, dw, dh);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();

    // Divider line & handle
    ctx.strokeStyle = "#d4ff2a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();

    ctx.fillStyle = "#d4ff2a";
    ctx.beginPath();
    ctx.arc(splitX, h / 2, 12, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = "600 12px 'JetBrains Mono', monospace";
    ctx.fillStyle = "rgba(11,11,13,0.78)";
    ctx.fillRect(14, 14, 86, 26);
    ctx.fillRect(w - 110, 14, 96, 26);
    ctx.fillStyle = "#f3f1ec";
    ctx.fillText("ORIGINAL", 24, 31);
    ctx.fillStyle = "#d4ff2a";
    ctx.fillText("2D GRADED", w - 98, 31);
  }

  function loadSource(src) {
    img.onload = renderLab;
    img.src = src;
  }

  function updateSplitFromPointer(clientX) {
    const rect = canvas.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    splitInput.value = String(pct);
    renderLab();
  }

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    canvas.setPointerCapture(e.pointerId);
    updateSplitFromPointer(e.clientX);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (isDragging) updateSplitFromPointer(e.clientX);
  });
  canvas.addEventListener("pointerup", () => {
    isDragging = false;
  });

  [splitInput, brightInput, contrastInput, satInput, tintInput].forEach((el) => {
    el.addEventListener("input", renderLab);
  });

  sourceSelect.addEventListener("change", () => loadSource(sourceSelect.value));

  resetBtn.addEventListener("click", () => {
    splitInput.value = "50";
    brightInput.value = "100";
    contrastInput.value = "118";
    satInput.value = "112";
    tintInput.value = "12";
    renderLab();
  });

  loadSource(sourceSelect.value);
})();

// Promote selected artwork into Canvas 2D Lab + smooth scroll
(() => {
  const stage = document.getElementById("image-stage");
  const sourceSelect = document.getElementById("lab-source");
  if (!stage || !sourceSelect) return;

  document.querySelectorAll("[data-lab-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sourceSelect.value = btn.dataset.labSrc;
      sourceSelect.dispatchEvent(new Event("change"));
      const reduced =
        document.documentElement.getAttribute("data-motion") === "reduced" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      stage.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      if (!reduced) {
        stage.classList.remove("stage-flash");
        void stage.offsetWidth;
        stage.classList.add("stage-flash");
      }
    });
  });
})();
