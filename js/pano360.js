/**
 * MMS102 — Interactive Three.js 360° Equirectangular Panorama Viewer
 * Renders assets/images/maya_360.jpg inside an inverted sphere with OrbitControls,
 * FOV wheel zoom, auto-pan toggle, camera reset, and fullscreen support.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const container = document.getElementById("pano360-container");
const loaderEl = document.getElementById("pano360-loader");
const rotateBtn = document.getElementById("pano-rotate");
const resetBtn = document.getElementById("pano-reset");
const fsBtn = document.getElementById("pano-fs");

if (container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(72, container.clientWidth / container.clientHeight, 0.1, 200);
  camera.position.set(0, 0, 0.1);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.rotateSpeed = -0.35;
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.7;

  const geometry = new THREE.SphereGeometry(60, 64, 40);
  geometry.scale(-1, 1, 1);

  const texLoader = new THREE.TextureLoader();
  texLoader.load(
    "assets/images/maya_360.jpg",
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const sphere = new THREE.Mesh(geometry, material);
      scene.add(sphere);
      if (loaderEl) loaderEl.classList.add("is-hidden");
    },
    undefined,
    () => {
      if (loaderEl) loaderEl.textContent = "Could not load 360° texture. Run via local HTTP server.";
    }
  );

  // Wheel FOV zoom
  container.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.04, 35, 100);
      camera.updateProjectionMatrix();
    },
    { passive: false }
  );

  rotateBtn?.addEventListener("click", () => {
    controls.autoRotate = !controls.autoRotate;
    rotateBtn.setAttribute("aria-pressed", String(controls.autoRotate));
    rotateBtn.textContent = controls.autoRotate ? "AUTO-PAN: ON" : "AUTO-PAN: OFF";
  });

  resetBtn?.addEventListener("click", () => {
    camera.fov = 72;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, 0.1);
    controls.target.set(0, 0, 0);
    controls.update();
  });

  function resizeViewer() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  fsBtn?.addEventListener("click", () => {
    const shell = container.closest(".viewer-shell") || container;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (shell.requestFullscreen) {
      shell.requestFullscreen().catch(() => {});
    }
  });

  document.addEventListener("fullscreenchange", () => {
    if (fsBtn) {
      fsBtn.textContent = document.fullscreenElement ? "✕ EXIT" : "⛶ FULLSCREEN";
    }
    requestAnimationFrame(resizeViewer);
  });

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resizeViewer).observe(container);
  }
  window.addEventListener("resize", resizeViewer);

  function animate() {
    requestAnimationFrame(animate);
    const reduced =
      document.documentElement.getAttribute("data-motion") === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) controls.autoRotate = false;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}
