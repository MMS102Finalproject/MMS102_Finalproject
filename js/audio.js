/**
 * MMS102 — Audio Catalog: Custom Accessible Player + Web Audio API & Canvas 2D Visualizer
 */
(() => {
  const canvas = document.getElementById("audio-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const nowPlayingLabel = document.getElementById("now-playing-label");
  const vizButtons = document.querySelectorAll("[data-viz-mode]");
  const filterBtns = document.querySelectorAll(".filter-pill[data-filter]");
  const cards = Array.from(document.querySelectorAll("#audio-list .track-card"));

  let vizMode = "bars";
  let audioCtx = null;
  let analyser = null;
  let activeAudio = null;
  let activeCard = null;
  let rafId = null;
  const connectedElements = new WeakSet();

  function isReduced() {
    return (
      document.documentElement.getAttribute("data-motion") === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function ensureWebAudio(audioEl) {
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;
        audioCtx = new AudioContextClass();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.82;
        analyser.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      if (!connectedElements.has(audioEl)) {
        const src = audioCtx.createMediaElementSource(audioEl);
        src.connect(analyser);
        connectedElements.add(audioEl);
      }
      return true;
    } catch {
      return false;
    }
  }

  function drawIdleCanvas() {
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#08080b";
    ctx.fillRect(0, 0, w, h);

    const bars = 64;
    const gap = w / bars;
    ctx.fillStyle = "rgba(212, 255, 42, 0.28)";
    for (let i = 0; i < bars; i++) {
      const barH = 14 + Math.sin(i * 0.35) * 8;
      ctx.fillRect(i * gap + 2, h / 2 - barH / 2, Math.max(2, gap - 4), barH);
    }
  }

  function drawVisualizer() {
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#08080b";
    ctx.fillRect(0, 0, w, h);

    if (!activeAudio || activeAudio.paused) {
      drawIdleCanvas();
      rafId = null;
      return;
    }

    if (isReduced()) {
      ctx.fillStyle = "#d4ff2a";
      ctx.font = "600 14px 'JetBrains Mono', monospace";
      ctx.fillText("PLAYING (REDUCED MOTION MODE — STATIC METER)", 24, h / 2);
      rafId = null;
      return;
    }

    const bufferLength = analyser ? analyser.frequencyBinCount : 64;
    const data = new Uint8Array(bufferLength);

    if (analyser && vizMode === "wave") {
      analyser.getByteTimeDomainData(data);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#d4ff2a";
      ctx.beginPath();
      const sliceWidth = w / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = data[i] / 128.0;
        const y = (v * h) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.stroke();
    } else if (analyser && vizMode === "radial") {
      analyser.getByteFrequencyData(data);
      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.22;
      const count = 72;
      for (let i = 0; i < count; i++) {
        const val = data[i % bufferLength] / 255;
        const angle = (i / count) * Math.PI * 2;
        const r2 = baseR + val * 85;
        ctx.strokeStyle = i % 3 === 0 ? "#d4ff2a" : "rgba(243, 241, 236, 0.72)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * baseR, cy + Math.sin(angle) * baseR);
        ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
        ctx.stroke();
      }
    } else {
      if (analyser) {
        analyser.getByteFrequencyData(data);
      } else {
        for (let i = 0; i < bufferLength; i++) data[i] = 90 + Math.sin(performance.now() * 0.01 + i) * 60;
      }
      const bars = 64;
      const step = w / bars;
      for (let i = 0; i < bars; i++) {
        const val = data[i % bufferLength] / 255;
        const barH = Math.max(6, val * (h - 36));
        ctx.fillStyle = val > 0.68 ? "#d4ff2a" : "rgba(243, 241, 236, 0.78)";
        ctx.fillRect(i * step + 2, h - barH - 16, Math.max(3, step - 5), barH);
      }
    }

    rafId = requestAnimationFrame(drawVisualizer);
  }

  // Visualizer mode toggle
  vizButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      vizMode = btn.dataset.vizMode || "bars";
      vizButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
    });
  });

  const audioStage = document.getElementById("audio-stage");
  const stageToggleBtn = document.getElementById("stage-audio-toggle");

  function syncStageBtn() {
    if (!stageToggleBtn || !activeAudio) return;
    stageToggleBtn.style.display = "inline-flex";
    stageToggleBtn.textContent = activeAudio.paused ? "PLAY" : "PAUSE";
  }

  stageToggleBtn?.addEventListener("click", () => {
    if (!activeCard) return;
    const cardBtn = activeCard.querySelector(".track-play");
    cardBtn?.click();
  });

  // Track controls
  cards.forEach((card) => {
    const audio = card.querySelector("audio");
    const playBtn = card.querySelector(".track-play");
    const seek = card.querySelector(".track-seek");
    const timeEl = card.querySelector(".track-time");
    const muteBtn = card.querySelector(".track-mute");
    const titleEl = card.querySelector(".work-title");
    if (!audio || !playBtn || !seek || !timeEl || !muteBtn) return;

    const updateTime = () => {
      const cur = audio.currentTime || 0;
      const dur = audio.duration || 0;
      timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      if (dur > 0) {
        seek.value = String(Math.round((cur / dur) * 100));
      }
    };

    audio.addEventListener("loadedmetadata", updateTime);
    audio.addEventListener("timeupdate", updateTime);

    audio.addEventListener("ended", () => {
      playBtn.textContent = "PLAY";
      card.classList.remove("is-playing");
      syncStageBtn();
      drawIdleCanvas();
    });

    playBtn.addEventListener("click", () => {
      // Pause any other playing track
      cards.forEach((otherCard) => {
        const otherAudio = otherCard.querySelector("audio");
        const otherBtn = otherCard.querySelector(".track-play");
        if (otherAudio && otherAudio !== audio && !otherAudio.paused) {
          otherAudio.pause();
          if (otherBtn) otherBtn.textContent = "PLAY";
          otherCard.classList.remove("is-playing");
        }
      });

      if (audio.paused) {
        ensureWebAudio(audio);
        audio.play().then(() => {
          activeAudio = audio;
          activeCard = card;
          playBtn.textContent = "PAUSE";
          card.classList.add("is-playing");
          syncStageBtn();
          if (nowPlayingLabel && titleEl) {
            nowPlayingLabel.textContent = `Now Playing: ${titleEl.textContent}`;
          }
          if (audioStage) {
            audioStage.scrollIntoView({ behavior: isReduced() ? "auto" : "smooth", block: "start" });
            if (!isReduced()) {
              audioStage.classList.remove("stage-flash");
              void audioStage.offsetWidth;
              audioStage.classList.add("stage-flash");
            }
          }
          if (!rafId) rafId = requestAnimationFrame(drawVisualizer);
        }).catch(() => {
          if (nowPlayingLabel) {
            nowPlayingLabel.textContent = "Playback blocked — click Play again to start audio.";
          }
        });
      } else {
        audio.pause();
        playBtn.textContent = "PLAY";
        card.classList.remove("is-playing");
        syncStageBtn();
      }
    });

    seek.addEventListener("input", () => {
      if (audio.duration) {
        audio.currentTime = (Number(seek.value) / 100) * audio.duration;
      }
    });

    muteBtn.addEventListener("click", () => {
      audio.muted = !audio.muted;
      muteBtn.textContent = audio.muted ? "UNMUTE" : "MUTE";
      muteBtn.setAttribute("aria-pressed", String(audio.muted));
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
      });
    });
  });

  drawIdleCanvas();
})();

// Floating NOW PLAYING Mini-Dock on audio.html
(() => {
  const audioList = document.getElementById("audio-list");
  const audioStage = document.getElementById("audio-stage");
  if (!audioList) return;

  const dock = document.createElement("aside");
  dock.className = "audio-mini-dock";
  dock.id = "audio-mini-dock";
  dock.setAttribute("aria-label", "Now playing mini player");
  dock.innerHTML = `
    <button type="button" class="sv-btn sv-play" id="amd-toggle">PAUSE</button>
    <span class="amd-title" id="amd-title">No track</span>
    <input type="range" class="amd-seek" id="amd-seek" min="0" max="100" value="0" aria-label="Mini player seek">
    <span class="amd-time" id="amd-time">0:00 / 0:00</span>
    <button type="button" class="sv-btn" id="amd-up" title="Scroll to Spectrum Analyzer">↑ VIZ</button>
  `;
  document.body.appendChild(dock);

  const amdToggle = document.getElementById("amd-toggle");
  const amdTitle = document.getElementById("amd-title");
  const amdSeek = document.getElementById("amd-seek");
  const amdTime = document.getElementById("amd-time");
  const amdUp = document.getElementById("amd-up");

  const fmt = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  let currentAudio = null;
  let currentCard = null;

  audioList.querySelectorAll("audio").forEach((aud) => {
    const card = aud.closest(".track-card");
    const titleEl = card?.querySelector(".work-title");
    const syncDock = () => {
      if (currentAudio !== aud) return;
      const cur = aud.currentTime || 0;
      const dur = aud.duration || 0;
      amdTime.textContent = `${fmt(cur)} / ${fmt(dur)}`;
      if (dur > 0) amdSeek.value = String(Math.round((cur / dur) * 100));
      amdToggle.textContent = aud.paused ? "PLAY" : "PAUSE";
    };

    aud.addEventListener("play", () => {
      currentAudio = aud;
      currentCard = card;
      if (titleEl) {
        const clone = titleEl.cloneNode(true);
        clone.querySelectorAll(".sup-index").forEach((s) => s.remove());
        amdTitle.textContent = clone.textContent.trim();
      }
      dock.classList.add("is-shown");
      syncDock();
    });
    aud.addEventListener("pause", syncDock);
    aud.addEventListener("timeupdate", syncDock);
    aud.addEventListener("ended", () => {
      syncDock();
      dock.classList.remove("is-shown");
    });
  });

  amdToggle?.addEventListener("click", () => {
    currentCard?.querySelector(".track-play")?.click();
  });

  amdSeek?.addEventListener("input", () => {
    if (currentAudio && currentAudio.duration) {
      currentAudio.currentTime = (Number(amdSeek.value) / 100) * currentAudio.duration;
    }
  });

  amdUp?.addEventListener("click", () => {
    if (!audioStage) return;
    const reduced =
      document.documentElement.getAttribute("data-motion") === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    audioStage.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  });
})();
