/**
 * MMS102 — Interactive Three.js 3D Viewer
 * Supports OBJ + FBX models, PBR textures, OrbitControls (mouse/touch),
 * keyboard rotation/zoom, wireframe toggle, lighting presets, and camera reset.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

const container = document.getElementById("viewer-container");
const loaderEl = document.getElementById("viewer-loader");
const statsEl = document.getElementById("viewer-stats");
const modelButtons = document.querySelectorAll("[data-model]");
const rotateBtn = document.getElementById("v3d-rotate");
const animBtn = document.getElementById("v3d-anim");
const camBtn = document.getElementById("v3d-cam");
const shadeBtn = document.getElementById("v3d-shade");
const lightBtn = document.getElementById("v3d-light");
const resetBtn = document.getElementById("v3d-reset");

if (container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.05, 200);
  camera.position.set(2.6, 1.8, 3.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = true;
  controls.minDistance = 0.8;
  controls.maxDistance = 12;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.4;

  // Studio Lighting
  const hemiLight = new THREE.HemisphereLight(0xf6f6ff, 0x1a1a24, 1.1);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 6, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd4ff2a, 1.3);
  rimLight.position.set(-4, 3, -4);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0x88aaff, 0.8);
  fillLight.position.set(0, -2, 4);
  scene.add(fillLight);

  // Subtle Grid Floor
  const grid = new THREE.GridHelper(8, 24, 0x444452, 0x22222a);
  grid.position.y = -0.9;
  scene.add(grid);

  const loadingManager = new THREE.LoadingManager();
  loadingManager.setURLModifier((url) => {
    if (/wood_solid_14-l\.png/i.test(url)) {
      return "assets/models/ball/wood_solid_14-l.png";
    }
    const saddleMatch = url.match(/saddle_DefaultMaterial_(BaseColor|Metallic|Normal|Roughness)\.(png|jpg)$/i);
    if (saddleMatch) {
      return `assets/models/saddle/${saddleMatch[1].toLowerCase()}.jpg`;
    }
    return url;
  });

  const texLoader = new THREE.TextureLoader(loadingManager);
  const objLoader = new OBJLoader(loadingManager);
  const fbxLoader = new FBXLoader(loadingManager);
  const dracoLoader = new DRACOLoader(loadingManager);
  dracoLoader.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/");
  const gltfLoader = new GLTFLoader(loadingManager);
  gltfLoader.setDRACOLoader(dracoLoader);

  let currentRoot = null;
  let currentMixer = null;
  let animPaused = false;
  let sceneCameras = [];
  let sceneCamIdx = -1;
  const clock = new THREE.Clock();
  const SHADE_MODES = ["PBR", "CLAY", "WIRE", "NORMALS"];
  let shadeIdx = 0;
  let lightPresetIdx = 0;

  const clayMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8d4cb,
    roughness: 0.72,
    metalness: 0.05
  });
  const normalsMaterial = new THREE.MeshNormalMaterial();

  const MODELS = {
    arrow: {
      label: "Arrow (OBJ + PBR)",
      type: "obj",
      path: "assets/models/arrow/arrow.obj",
      textures: {
        map: "assets/models/arrow/basecolor.jpg",
        metalnessMap: "assets/models/arrow/metallic.jpg",
        roughnessMap: "assets/models/arrow/roughness.jpg"
      }
    },
    bow: {
      label: "Wooden Bow (FBX + PBR)",
      type: "fbx",
      path: "assets/models/bow/wooden_bow.fbx",
      textures: {
        map: "assets/models/bow/basecolor.jpg",
        normalMap: "assets/models/bow/normal.jpg",
        roughnessMap: "assets/models/bow/roughness.jpg"
      }
    },
    saddle: {
      label: "Leather Saddle (FBX + PBR)",
      type: "fbx",
      path: "assets/models/saddle/saddle.fbx",
      textures: {
        map: "assets/models/saddle/basecolor.jpg",
        metalnessMap: "assets/models/saddle/metallic.jpg",
        normalMap: "assets/models/saddle/normal.jpg",
        roughnessMap: "assets/models/saddle/roughness.jpg"
      }
    },
    bird: {
      label: "Stylized Bird (FBX)",
      type: "fbx",
      path: "assets/models/bird/bird.fbx",
      textures: null
    },
    ball: {
      label: "Ball Scene (FBX + Texture & Anim)",
      type: "fbx",
      path: "assets/models/ball/ball.fbx",
      textures: null,
      playAnimation: true,
      focusObjectName: "Sphere",
      materialHandler: (child, wireframe) => {
        const name = (child.name || "").toLowerCase();
        if (name.includes("plane")) {
          return new THREE.MeshStandardMaterial({
            color: 0x1e5c1a,
            metalness: 0.05,
            roughness: 0.85,
            side: THREE.DoubleSide,
            wireframe
          });
        }
        return new THREE.MeshStandardMaterial({
          map: loadTex("assets/models/ball/wood_solid_14-l.png", true),
          metalness: 0.12,
          roughness: 0.42,
          wireframe
        });
      }
    },
    "modular-wall": {
      label: "Modular wall (FBX · Bamboo)",
      type: "fbx",
      path: "assets/models/modular-wall/Modular%20wall.fbx",
      textures: null,
      materialPreset: {
        color: 0xcfa76e,
        metalness: 0.08,
        roughness: 0.42
      }
    },
    modular_wall: {
      label: "Modular_Wall (FBX · Satin Steel)",
      type: "fbx",
      path: "assets/models/modular-wall/Modular_Wall.fbx",
      textures: null,
      materialPreset: {
        color: 0xbac2cc,
        metalness: 0.65,
        roughness: 0.34
      }
    },
    modular_wall_: {
      label: "Modular_Wall_ (FBX · Fusion 360 v3)",
      type: "fbx",
      path: "assets/models/modular-wall/Modular_Wall_.fbx",
      textures: null,
      materialHandler: (child, wireframe) => {
        const toStudioMat = (mat) => {
          const matName = (mat?.name || "").toLowerCase();
          if (matName.includes("steel") || matName.includes("satin")) {
            return new THREE.MeshStandardMaterial({
              color: 0xbac2cc,
              metalness: 0.65,
              roughness: 0.34,
              wireframe
            });
          }
          return new THREE.MeshStandardMaterial({
            color: 0xcfa76e,
            metalness: 0.08,
            roughness: 0.42,
            wireframe
          });
        };
        if (Array.isArray(child.material)) {
          return child.material.map(toStudioMat);
        }
        return toStudioMat(child.material);
      }
    },
    lego_weapon: {
      label: "Lego with Weapon (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/lego_weapon.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    character_mid: {
      label: "Character Design Mid (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/character_mid.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    hw2_model: {
      label: "HW2 3D Model (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/hw2_model.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    max_anim: {
      label: "Max Character Rig (GLB + Anim)",
      type: "glb",
      path: "assets/models/maya/max_anim.glb",
      preserveMaterials: true,
      preserveLights: true,
      playAnimation: true
    },
    final_project_anim: {
      label: "3D Final Project Scene (GLB + Anim)",
      type: "glb",
      path: "assets/models/maya/final_project_anim.glb",
      preserveMaterials: true,
      preserveLights: true,
      playAnimation: true
    },
    caller: {
      label: "Caller Character (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/caller.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    sun: {
      label: "Sun System Scene (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/sun.glb",
      preserveMaterials: true,
      preserveLights: true,
      playAnimation: true
    },
    gun: {
      label: "Sci-Fi / Tactical Gun (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/gun.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    beach_buggy: {
      label: "Beach Buggy Racing Car 2 (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/beach_buggy.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    dance_anim: {
      label: "Dance Character Rig (GLB + Anim)",
      type: "glb",
      path: "assets/models/maya/dance_anim.glb",
      preserveMaterials: true,
      preserveLights: true,
      playAnimation: true
    },
    plane: {
      label: "Aircraft / Plane Model (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/plane.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    gameboy3: {
      label: "GameBoy3 Handheld (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/gameboy3.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    project1: {
      label: "Project 1 Scene (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/project1.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    damir_logo_3d: {
      label: "Damir Logo 3D (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/damir_logo_3d.glb",
      preserveMaterials: true,
      preserveLights: true,
      playAnimation: true
    },
    rashid_reference: {
      label: "Rashid Reference (GLB + Anim)",
      type: "glb",
      path: "assets/models/maya/rashid_reference.glb",
      preserveMaterials: true,
      preserveLights: true,
      playAnimation: true
    },
    character_design_26: {
      label: "Character Design 2026 (Maya GLB)",
      type: "glb",
      path: "assets/models/maya/character_design_26.glb",
      preserveMaterials: true,
      preserveLights: true
    },
    dialog_anim: {
      label: "Dialog Camera Sequence (GLB + Anim)",
      type: "glb",
      path: "assets/models/maya/dialog_anim.glb",
      preserveMaterials: true,
      preserveLights: true,
      preserveCameras: true,
      playAnimation: true
    }
  };

  function loadTex(url, isColor = false) {
    const t = texLoader.load(url);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function stripEmbeddedLightsAndCameras(obj, cfg) {
    const toRemove = [];
    obj.traverse((child) => {
      if (child.isCamera) {
        if (!cfg?.preserveCameras) toRemove.push(child);
      } else if (child.isLight) {
        if (!cfg?.preserveLights) {
          toRemove.push(child);
        } else if (child.intensity > 5) {
          child.intensity = 5;
        }
      }
    });
    toRemove.forEach((node) => {
      node.parent?.remove(node);
    });
  }

  function fitCameraToObject(obj, cfg) {
    obj.updateMatrixWorld(true);
    const focusTarget = cfg?.focusObjectName ? obj.getObjectByName(cfg.focusObjectName) || obj : obj;
    const box = new THREE.Box3();
    focusTarget.traverse((c) => {
      if (c.isMesh) box.expandByObject(c);
    });
    if (box.isEmpty()) box.setFromObject(focusTarget);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.1 / maxDim;

    obj.scale.multiplyScalar(scale);
    obj.updateMatrixWorld(true);
    box.makeEmpty();
    focusTarget.traverse((c) => {
      if (c.isMesh) box.expandByObject(c);
    });
    if (box.isEmpty()) box.setFromObject(focusTarget);
    box.getCenter(center);

    obj.position.sub(center);
    obj.position.y += 0.05;

    controls.target.set(0, 0, 0);
    camera.position.set(2.5, 1.5, 3.0);
    controls.update();
  }

  function applyMaterial(obj, cfg) {
    if (cfg.preserveMaterials) {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.originalMaterial = child.material;
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return;
    }
    let sharedMat = null;
    if (!cfg.materialHandler) {
      if (cfg.textures) {
        sharedMat = new THREE.MeshStandardMaterial({
          map: cfg.textures.map ? loadTex(cfg.textures.map, true) : null,
          normalMap: cfg.textures.normalMap ? loadTex(cfg.textures.normalMap) : null,
          roughnessMap: cfg.textures.roughnessMap ? loadTex(cfg.textures.roughnessMap) : null,
          metalnessMap: cfg.textures.metalnessMap ? loadTex(cfg.textures.metalnessMap) : null,
          metalness: cfg.textures.metalnessMap ? 0.85 : 0.15,
          roughness: 0.75,
          wireframe: false
        });
      } else if (cfg.materialPreset) {
        sharedMat = new THREE.MeshStandardMaterial({
          color: cfg.materialPreset.color ?? 0xd9d6ce,
          metalness: cfg.materialPreset.metalness ?? 0.2,
          roughness: cfg.materialPreset.roughness ?? 0.45,
          wireframe: false
        });
      } else {
        sharedMat = new THREE.MeshStandardMaterial({
          color: 0xd9d6ce,
          metalness: 0.2,
          roughness: 0.45,
          wireframe: false
        });
      }
    }

    obj.traverse((child) => {
      if (child.isMesh) {
        const orig = cfg.materialHandler
          ? cfg.materialHandler(child, false)
          : sharedMat;
        child.userData.originalMaterial = orig;
        child.material = orig;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  function applyShadeMode(obj) {
    if (!obj) return;
    const mode = SHADE_MODES[shadeIdx];
    obj.traverse((child) => {
      if (!child.isMesh) return;
      const orig = child.userData.originalMaterial;
      if (mode === "CLAY") {
        child.material = clayMaterial;
      } else if (mode === "NORMALS") {
        child.material = normalsMaterial;
      } else {
        child.material = orig || child.material;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (m) m.wireframe = mode === "WIRE";
        });
      }
    });
  }

  function computePolyStats(obj) {
    let tris = 0;
    let verts = 0;
    obj.traverse((child) => {
      if (child.isMesh && child.geometry) {
        const g = child.geometry;
        const pos = g.attributes.position;
        if (pos) verts += pos.count;
        if (g.index) tris += Math.round(g.index.count / 3);
        else if (pos) tris += Math.round(pos.count / 3);
      }
    });
    return { tris, verts };
  }

  function loadModel(key) {
    const cfg = MODELS[key];
    if (!cfg) return;
    loaderEl.classList.remove("is-hidden");
    loaderEl.textContent = `Loading ${cfg.label}...`;

    if (currentMixer) {
      currentMixer.stopAllAction();
      currentMixer = null;
    }

    if (currentRoot) {
      scene.remove(currentRoot);
      currentRoot = null;
    }
    sceneCameras = [];
    sceneCamIdx = -1;
    if (camBtn) camBtn.style.display = "none";

    const onLoaded = (obj, embeddedCameras = []) => {
      stripEmbeddedLightsAndCameras(obj, cfg);
      applyMaterial(obj, cfg);
      applyShadeMode(obj);
      fitCameraToObject(obj, cfg);
      scene.add(obj);
      currentRoot = obj;
      animPaused = false;

      sceneCameras = cfg.preserveCameras ? embeddedCameras.filter((c) => c.isCamera) : [];
      if (sceneCameras.length > 0) {
        const aspect = container.clientWidth / container.clientHeight;
        sceneCameras.forEach((c) => {
          c.aspect = aspect;
          c.updateProjectionMatrix();
        });
      }
      sceneCamIdx = sceneCameras.length > 0 ? 0 : -1;
      if (camBtn) {
        camBtn.style.display = sceneCameras.length > 0 ? "inline-flex" : "none";
        camBtn.textContent = sceneCamIdx >= 0 ? `CAM: 1/${sceneCameras.length}` : "CAM: ORBIT";
        camBtn.setAttribute("aria-pressed", String(sceneCamIdx >= 0));
      }

      const hasAnim = Boolean(cfg.playAnimation && obj.animations && obj.animations.length > 0);
      if (hasAnim) {
        currentMixer = new THREE.AnimationMixer(obj);
        obj.animations.forEach((clip) => {
          currentMixer.clipAction(clip).play();
        });
      }
      if (animBtn) {
        animBtn.style.display = hasAnim ? "inline-flex" : "none";
        animBtn.textContent = "ANIM: ON";
        animBtn.setAttribute("aria-pressed", "true");
      }

      const { tris, verts } = computePolyStats(obj);
      loaderEl.classList.add("is-hidden");
      if (statsEl) {
        statsEl.textContent = `Model: ${cfg.label} · ${tris.toLocaleString()} tris · ${verts.toLocaleString()} verts`;
      }
    };

    const onError = (err) => {
      console.error(err);
      const isFile = window.location.protocol === "file:";
      loaderEl.textContent = isFile
        ? "Could not load 3D model. Run via local HTTP server (python -m http.server 8000)."
        : `Could not load ${cfg.label}${err?.message ? ` (${err.message})` : ""}.`;
    };

    if (cfg.type === "obj") {
      objLoader.load(cfg.path, (obj) => onLoaded(obj), undefined, onError);
    } else if (cfg.type === "glb") {
      gltfLoader.load(
        cfg.path,
        (gltf) => {
          const root = gltf.scene;
          root.animations = gltf.animations || [];
          onLoaded(root, gltf.cameras || []);
        },
        undefined,
        onError
      );
    } else {
      fbxLoader.load(cfg.path, (obj) => onLoaded(obj), undefined, onError);
    }
  }

  modelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modelButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      loadModel(btn.dataset.model);
    });
  });

  rotateBtn?.addEventListener("click", () => {
    controls.autoRotate = !controls.autoRotate;
    rotateBtn.setAttribute("aria-pressed", String(controls.autoRotate));
    rotateBtn.textContent = controls.autoRotate ? "AUTO-ROTATE: ON" : "AUTO-ROTATE: OFF";
  });

  animBtn?.addEventListener("click", () => {
    animPaused = !animPaused;
    animBtn.textContent = animPaused ? "ANIM: PAUSED" : "ANIM: ON";
    animBtn.setAttribute("aria-pressed", String(!animPaused));
  });

  camBtn?.addEventListener("click", () => {
    if (sceneCameras.length === 0) return;
    sceneCamIdx = sceneCamIdx >= sceneCameras.length - 1 ? -1 : sceneCamIdx + 1;
    const isScene = sceneCamIdx >= 0;
    camBtn.textContent = isScene ? `CAM: ${sceneCamIdx + 1}/${sceneCameras.length}` : "CAM: ORBIT";
    camBtn.setAttribute("aria-pressed", String(isScene));
  });

  shadeBtn?.addEventListener("click", () => {
    shadeIdx = (shadeIdx + 1) % SHADE_MODES.length;
    shadeBtn.textContent = `SHADE: ${SHADE_MODES[shadeIdx]}`;
    shadeBtn.setAttribute("aria-pressed", String(shadeIdx !== 0));
    applyShadeMode(currentRoot);
  });

  const LIGHT_PRESETS = [
    { name: "STUDIO", key: 0xffffff, rim: 0xd4ff2a, hemi: 1.1 },
    { name: "WARM", key: 0xffd7a8, rim: 0xff7b39, hemi: 0.9 },
    { name: "CYBER RIM", key: 0x99ccff, rim: 0xd4ff2a, hemi: 0.65 }
  ];

  lightBtn?.addEventListener("click", () => {
    lightPresetIdx = (lightPresetIdx + 1) % LIGHT_PRESETS.length;
    const p = LIGHT_PRESETS[lightPresetIdx];
    keyLight.color.setHex(p.key);
    rimLight.color.setHex(p.rim);
    hemiLight.intensity = p.hemi;
    lightBtn.textContent = `LIGHT: ${p.name}`;
  });

  resetBtn?.addEventListener("click", () => {
    camera.position.set(2.5, 1.5, 3.0);
    controls.target.set(0, 0, 0);
    controls.update();
  });

  // Keyboard support when viewport focused
  container.addEventListener("keydown", (e) => {
    const step = 0.14;
    if (e.key === "ArrowLeft") {
      if (currentRoot) currentRoot.rotation.y -= step;
      e.preventDefault();
    } else if (e.key === "ArrowRight") {
      if (currentRoot) currentRoot.rotation.y += step;
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      if (currentRoot) currentRoot.rotation.x -= step;
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (currentRoot) currentRoot.rotation.x += step;
      e.preventDefault();
    } else if (e.key === "+" || e.key === "=") {
      camera.position.multiplyScalar(0.9);
      e.preventDefault();
    } else if (e.key === "-") {
      camera.position.multiplyScalar(1.1);
      e.preventDefault();
    }
  });

  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    sceneCameras.forEach((c) => {
      c.aspect = w / h;
      c.updateProjectionMatrix();
    });
    renderer.setSize(w, h);
  });

  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const reduced =
      document.documentElement.getAttribute("data-motion") === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      controls.autoRotate = false;
    } else if (currentMixer && !animPaused) {
      currentMixer.update(delta);
    }
    controls.update();
    const activeCam = sceneCamIdx >= 0 && sceneCameras[sceneCamIdx] ? sceneCameras[sceneCamIdx] : camera;
    renderer.render(scene, activeCam);
  }

  const paramModel = new URLSearchParams(window.location.search).get("model");
  const initialModel = MODELS[paramModel] ? paramModel : "arrow";
  if (initialModel !== "arrow") {
    modelButtons.forEach((b) => {
      const active = b.dataset.model === initialModel;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  }
  loadModel(initialModel);
  animate();
}

// Load selected model from breakdown cards + smooth scroll to 3D Viewer stage
(() => {
  const viewerStage = document.getElementById("viewer-stage");
  if (!viewerStage) return;

  document.querySelectorAll("[data-select-model]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = document.querySelector(`.filter-pill[data-model="${btn.dataset.selectModel}"]`);
      if (targetTab) targetTab.click();
      const reduced =
        document.documentElement.getAttribute("data-motion") === "reduced" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      viewerStage.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      if (!reduced) {
        viewerStage.classList.remove("stage-flash");
        void viewerStage.offsetWidth;
        viewerStage.classList.add("stage-flash");
      }
    });
  });
})();
