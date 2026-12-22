# MMS102 Final Project — Multimedia Portfolio Website

An interactive, multi-page editorial studio portfolio presenting multimedia works across **Image Editing**, **Video Editing**, **Audio Editing**, and **3D Graphics**.

## Live Website
- **GitHub Pages:** https://mms102finalproject.github.io/MMS102_Finalproject/

## Team Members
- **Rashid Srazhadin** — Website Architecture, Design System, Canvas 2D, Three.js 3D Viewer, 3D/VFX/Audio Production
- **Zhaksybaiuly Assyl** — Group Co-Creator: 3D Modeling & Animation (`ball.fbx`, Fusion 360 `Modular wall.fbx`, `Modular_Wall.fbx` & `Modular_Wall_.fbx`), `KERUEN` app promo (`keruen.mp4`), `MEMORY: Lost Memories` game trailer (`memory_trailer.mp4`), 3D Cafe Diorama Renders, Street Photography Study, and QA Review

*(GitHub usernames can be added here prior to final repository submission.)*

---

## Launch Instructions (Local Web Server)
Because the **3D Graphics Viewer** (`OBJLoader`, `FBXLoader`, ES Modules) and **Web Audio API** (`AnalyserNode`) require HTTP origin access (blocked by browser CORS on `file://`), run the site using a local web server:

```powershell
cd mms102-multimedia-portfolio
python -m http.server 8000
```

Then open **`http://localhost:8000`** in Chrome, Edge, or Firefox.

---

## Multi-Page Structure
- `index.html` — Home introduction, Canvas 2D kinetic vector field, 4 media portals, and showreel preview
- `images.html` — 01 / Image Editing: 11 distinct visual projects (renders, 3D cafe dioramas, street photography, diagrams), aspect-preserving fullscreen lightbox, and interactive Canvas 2D Before/After & Color Grading Lab
- `video.html` — 02 / Video Editing: 23 VFX/simulation/motion videos (including `KERUEN` promo & `MEMORY: Lost Memories` trailer) with direct playback, full-screen support, and production credits
- `audio.html` — 03 / Audio Editing: 6 normalized audio tracks (VFX mixes & OBD Engine Sim synthesis) + live Canvas 2D Web Audio spectrum visualizer
- `3d.html` — 04 / 3D Graphics: Interactive Three.js PBR/FBX model viewer (Arrow OBJ, Wooden Bow FBX, Leather Saddle FBX, Stylized Bird FBX, Animated Ball FBX, Modular wall FBX, Modular_Wall FBX, Modular_Wall_ FBX) + Maya rigging & external CAD notes
- `team.html` — 05 / Team Contributions table & Engineering Archive

---

## Canvas 2D, Animations & Technologies Used
1. **Canvas 2D API:**
   - `js/home-canvas.js`: Interactive kinetic vector/dot field reacting to cursor proximity.
   - `js/images.js`: Interactive Before/After split-wipe comparison and live exposure/contrast/saturation/tint grading on `<canvas>`.
   - `js/audio.js`: Real-time Web Audio API `AnalyserNode` frequency & waveform visualizer with 3 modes (`Spectrum Bars`, `Oscilloscope`, `Radial Pulse`).
2. **Website Interface Animations & Interactive UX:**
   - Implemented with CSS transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), `IntersectionObserver` scroll reveals (`.reveal`), Studio Freight GPU scroll progress hairline, subtle magnetic buttons, custom desktop cursor ring, Snellenberg floating cursor preview index, `Ctrl+K` Studio Command Palette, `View Transitions` radial iris theme toggle, and smooth multi-page shutter transitions (`js/main.js`).
   - Interactive media tools: Canvas 2D Image Lab with one-click grading presets (`RAW`, `CINEMA`, `NOIR B&W`, `STUDIO ACID`) and PNG export (`js/images.js`), floating `NOW PLAYING` audio mini-dock (`js/audio.js`), and Three.js 3D Viewer with `PBR / Clay / Wireframe / Normals` shading modes and live triangle/vertex counter (`js/viewer3d.js`).
   - Respects `prefers-reduced-motion: reduce` and includes a manual **FX: ON/OFF** toggle in the header, plus **DARK/LIGHT** theme switching and **ALL / R.S / A.Z** portfolio filtering.
3. **Libraries & External Code:**
   - **Three.js (`0.170.0`)** via jsDelivr CDN (`three`, `OrbitControls`, `OBJLoader`, `FBXLoader`) for interactive WebGL 3D viewing.
   - **Google Fonts**: `Syne`, `Plus Jakarta Sans`, `JetBrains Mono`.
   - **FFmpeg**: Used during build preparation to transcode videos to web-optimized H.264 (`-movflags +faststart`), normalize audio (`loudnorm`), and resize PBR textures to `<= 1024px`.
