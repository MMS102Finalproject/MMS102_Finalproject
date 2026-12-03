/**
 * MMS102 — Custom Studio Video Controls, Hover/Toggle Info Drawer & Category Filtering
 */
(() => {
  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const allVideos = Array.from(document.querySelectorAll("video"));

  allVideos.forEach((vid) => {
    const mediaWrap = vid.closest(".work-media-wrap");
    if (!mediaWrap) return;

    // Replace native controls with custom studio controls
    vid.removeAttribute("controls");
    mediaWrap.classList.add("studio-video-wrap");

    // Center Play Overlay
    const overlay = document.createElement("button");
    overlay.type = "button";
    overlay.className = "studio-play-overlay";
    overlay.setAttribute("aria-label", "Play video");
    overlay.innerHTML = `<span class="studio-play-pill">▶ PLAY</span>`;
    mediaWrap.appendChild(overlay);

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
        vid.play().catch(() => {});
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

  // Info Drawer Pin/Toggle Buttons (for mobile & keyboard users)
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
