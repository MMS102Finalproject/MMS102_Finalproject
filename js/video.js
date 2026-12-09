/**
 * MMS102 — Custom Studio Video Controls, Self-Contained Info Overlay,
 * Top-Stage Swap + Smooth Auto-Scroll & Category Filtering
 */
(() => {
  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const isReduced = () =>
    document.documentElement.getAttribute("data-motion") === "reduced" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const gallery = document.getElementById("video-gallery");
  const allVideos = Array.from(document.querySelectorAll("video"));

  function triggerFlash(el) {
    if (!el || isReduced()) return;
    el.classList.remove("stage-flash");
    void el.offsetWidth;
    el.classList.add("stage-flash");
  }

  function promoteVideoCard(card) {
    if (!gallery || !card || !card.classList.contains("span-6")) return;
    const currentHero = gallery.querySelector(".work-card.span-12:not(.reserved-card)");
    if (!currentHero || currentHero === card) return;

    // Preserve playback state across DOM move
    const vid = card.querySelector("video");
    const wasPlaying = vid && !vid.paused;
    const savedTime = vid ? vid.currentTime : 0;

    // Swap DOM positions using a temporary marker
    const placeholder = document.createElement("div");
    gallery.insertBefore(placeholder, currentHero);
    gallery.insertBefore(currentHero, card);
    gallery.insertBefore(card, placeholder);
    placeholder.remove();

    // Swap grid span classes so played card becomes the large featured player
    currentHero.classList.remove("span-12");
    currentHero.classList.add("span-6");
    card.classList.remove("span-6");
    card.classList.add("span-12");

    // Restore playback if DOM move paused it in some browsers
    if (vid && wasPlaying && vid.paused) {
      vid.currentTime = savedTime;
      vid.play().catch(() => {});
    }

    card.scrollIntoView({ behavior: isReduced() ? "auto" : "smooth", block: "start" });
    triggerFlash(card);
  }

  allVideos.forEach((vid) => {
    const mediaWrap = vid.closest(".work-media-wrap");
    const card = vid.closest(".work-card");
    if (!mediaWrap) return;

    // Replace native controls with custom studio controls
    vid.removeAttribute("controls");
    mediaWrap.classList.add("studio-video-wrap");

    // Create .sv-stage container for video + play overlay + inside-frame info drawer
    const stage = document.createElement("div");
    stage.className = "sv-stage";
    mediaWrap.insertBefore(stage, vid);
    stage.appendChild(vid);

    // Center Play Overlay
    const overlay = document.createElement("button");
    overlay.type = "button";
    overlay.className = "studio-play-overlay";
    overlay.setAttribute("aria-label", "Play video");
    overlay.innerHTML = `<span class="studio-play-pill">▶ PLAY</span>`;
    stage.appendChild(overlay);

    // Move .video-drawer inside .sv-stage so it stays strictly inside this card's video frame
    const drawer = card ? card.querySelector(".video-drawer") : null;
    if (drawer) {
      stage.appendChild(drawer);
    }

    // Custom Control Bar
    const bar = document.createElement("div");
    bar.className = "studio-video-bar";
    bar.innerHTML = `
      <button type="button" class="sv-btn sv-play" aria-label="Play or pause">PLAY</button>
      <input type="range" class="sv-scrubber" min="0" max="1000" value="0" aria-label="Seek video">
      <span class="sv-time">0:00 / 0:00</span>
      <button type="button" class="sv-btn sv-mute" aria-label="Mute or unmute">MUTE</button>
      <button type="button" class="sv-btn sv-fs" aria-label="Toggle fullscreen">⛶</button>
    `;
    mediaWrap.appendChild(bar);

    const playBtn = bar.querySelector(".sv-play");
    const scrubber = bar.querySelector(".sv-scrubber");
    const timeEl = bar.querySelector(".sv-time");
    const muteBtn = bar.querySelector(".sv-mute");
    const fsBtn = bar.querySelector(".sv-fs");

    const syncUI = () => {
      const playing = !vid.paused && !vid.ended;
      playBtn.textContent = playing ? "PAUSE" : "PLAY";
      overlay.classList.toggle("is-hidden", playing);
      if (card) card.classList.toggle("is-playing", playing);
      const cur = vid.currentTime || 0;
      const dur = vid.duration || 0;
      timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      if (dur > 0) {
        scrubber.value = String(Math.round((cur / dur) * 1000));
      }
    };

    const togglePlay = () => {
      if (vid.paused || vid.ended) {
        allVideos.forEach((other) => {
          if (other !== vid && !other.paused) other.pause();
        });
        vid.play().then(() => {
          if (card) promoteVideoCard(card);
        }).catch(() => {});
      } else {
        vid.pause();
      }
    };

    overlay.addEventListener("click", togglePlay);
    vid.addEventListener("click", togglePlay);
    playBtn.addEventListener("click", togglePlay);

    vid.addEventListener("loadedmetadata", syncUI);
    vid.addEventListener("timeupdate", syncUI);
    vid.addEventListener("play", syncUI);
    vid.addEventListener("pause", syncUI);
    vid.addEventListener("ended", syncUI);

    scrubber.addEventListener("input", () => {
      if (vid.duration) {
        vid.currentTime = (Number(scrubber.value) / 1000) * vid.duration;
      }
    });

    muteBtn.addEventListener("click", () => {
      vid.muted = !vid.muted;
      muteBtn.textContent = vid.muted ? "UNMUTE" : "MUTE";
    });

    fsBtn.addEventListener("click", () => {
      const target = mediaWrap;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (target.requestFullscreen) {
        target.requestFullscreen().catch(() => vid.requestFullscreen?.());
      } else if (vid.webkitEnterFullscreen) {
        vid.webkitEnterFullscreen();
      }
    });

    syncUI();
  });

  // Info Drawer Toggle Buttons
  document.querySelectorAll(".info-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".video-card-compact");
      if (!card) return;
      const open = card.classList.toggle("is-info-open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "INFO −" : "INFO +";
    });
  });

  // Category Filter
  const filterBtns = document.querySelectorAll(".filter-pill[data-filter]");
  const cards = document.querySelectorAll("#video-gallery .work-card");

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
