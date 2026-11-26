/**
 * MMS102 — Video Gallery: Category Filtering & Single-Active Playback Management
 */
(() => {
  const filterBtns = document.querySelectorAll(".filter-pill[data-filter]");
  const cards = document.querySelectorAll("#video-gallery .work-card");
  const videos = Array.from(document.querySelectorAll("#video-gallery video"));

  // Pause other videos when one starts playing
  videos.forEach((vid) => {
    vid.addEventListener("play", () => {
      videos.forEach((other) => {
        if (other !== vid && !other.paused) {
          other.pause();
        }
      });
    });
  });

  // Category filter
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
        if (!show) {
          const v = card.querySelector("video");
          if (v && !v.paused) v.pause();
        }
      });
    });
  });
})();
