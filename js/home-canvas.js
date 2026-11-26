/**
 * MMS102 — Home Hero Interactive Canvas 2D Vector & Particle Field
 * Responds subtly to cursor position and respects reduced-motion settings.
 */
(() => {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  const pointer = { x: -9999, y: -9999, active: false };

  function isReduced() {
    return (
      document.documentElement.getAttribute("data-motion") === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getColors() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    return {
      dot: isLight ? "rgba(15, 15, 18, 0.16)" : "rgba(243, 241, 236, 0.16)",
      accent: isLight ? "rgba(110, 145, 0, 0.72)" : "rgba(212, 255, 42, 0.72)"
    };
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    const colors = getColors();
    const spacing = width < 640 ? 44 : 38;
    const t = time * 0.0008;

    for (let y = spacing * 0.5; y < height; y += spacing) {
      for (let x = spacing * 0.5; x < width; x += spacing) {
        const dx = pointer.x - x;
        const dy = pointer.y - y;
        const dist = Math.hypot(dx, dy);
        const maxDist = 170;

        let angle = Math.sin(x * 0.012 + t) * Math.cos(y * 0.012 - t) * Math.PI;
        let len = 5;
        let color = colors.dot;

        if (pointer.active && dist < maxDist) {
          const strength = 1 - dist / maxDist;
          angle = Math.atan2(dy, dx);
          len = 6 + strength * 14;
          color = colors.accent;
        }

        const x2 = x + Math.cos(angle) * len;
        const y2 = y + Math.sin(angle) * len;

        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
  }

  function loop(time) {
    draw(time);
    if (!isReduced()) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  window.addEventListener("resize", () => {
    resize();
    draw(performance.now());
  });

  window.addEventListener(
    "mousemove",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      if (isReduced()) draw(0);
    },
    { passive: true }
  );

  window.addEventListener("mouseleave", () => {
    pointer.active = false;
  });

  const motionBtn = document.getElementById("motion-toggle");
  motionBtn?.addEventListener("click", () => {
    setTimeout(() => {
      if (!isReduced() && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    }, 20);
  });

  resize();
  if (isReduced()) {
    draw(0);
  } else {
    rafId = requestAnimationFrame(loop);
  }
})();
