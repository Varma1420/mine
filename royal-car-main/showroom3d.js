/**
 * RACEX — Interactive 3D Car Showroom & Configurator (Inside #section-dismantle)
 * Performance-tuned Three.js + GSAP ScrollTrigger + Blender-modeled Cabin GLB.
 *
 * Assets:
 *   - Exterior Vehicle : assets/models/hunterz-car.opt.glb (fallback hunterz-car.glb)
 *   - Realistic Cabin  : assets/models/racex-cabin.glb (sculpted seats, dashboard,
 *                        steering wheel, cluster, infotainment, centre console,
 *                        gear selector, door panels/handles/armrests, AC vents,
 *                        carpet, seat belts, headrests, Alcantara headliner, speakers, cams)
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

(function () {
  "use strict";

  const EXTERIOR_URL = "assets/models/hunterz-car.opt.glb?v=20261222c";
  const EXTERIOR_FALLBACK_URL = "assets/models/hunterz-car.glb";
  const CABIN_URL = "assets/models/racex-cabin.glb?v=20261222c";
  const CONFIG_STORAGE_KEY = "racex_3d_showroom_config_v1";

  // ---------------------------------------------------------------------------
  // 1. Hotspots & Customisation Options
  // ---------------------------------------------------------------------------
  const SEAT_COLORS = [
    { id: "black", label: "Obsidian Black", hex: "#141518", preview: "assets/images/products/interior-nappa-seat-covers.jpg" },
    { id: "wine-red", label: "Wine Red", hex: "#5c111e", preview: "assets/images/seat-covers/seat-black-red.jpg" },
    { id: "tan", label: "Saddle Tan", hex: "#8c522b", preview: "assets/images/seat-covers/seat-tan-diamond.jpg" },
    { id: "beige", label: "Champagne Beige", hex: "#cbb796", preview: "assets/images/seat-covers/seat-beige-luxury.jpg" },
    { id: "grey", label: "Graphite Grey", hex: "#4a4f57", preview: "assets/images/seat-covers/seat-dual-tone.jpg" },
    { id: "navy", label: "Royal Navy", hex: "#162640", preview: "assets/images/seat-covers/seat-dual-tone.jpg" }
  ];

  const SEAT_MATERIALS = [
    { id: "leather", label: "Nappa Leather", roughness: 0.54, metalness: 0.0, clearcoat: 0.0 },
    { id: "alcantara", label: "Alcantara", roughness: 0.84, metalness: 0.0, clearcoat: 0.0 },
    { id: "fabric", label: "Woven Fabric", roughness: 0.90, metalness: 0.0, clearcoat: 0.0 }
  ];

  const SEAT_STITCHINGS = [
    { id: "crimson-sport", label: "Red Sport Stitch", hex: "#d41c2c" },
    { id: "gold-diamond", label: "Gold Diamond Quilt", hex: "#d4af37" },
    { id: "silver-contrast", label: "Silver Contrast Stitch", hex: "#d8dce2" },
    { id: "tone-on-tone", label: "Tone-on-Tone Stitch", hex: null }
  ];

  const HOTSPOTS = [
    {
      id: "led-headlights",
      num: "01",
      name: "LED Headlights",
      shortName: "Headlights",
      zone: "exterior",
      assetSource: "GLB_MESH",
      assetNote: "Direct GLB headlight assembly & DRL mesh customisation",
      anchor: new THREE.Vector3(0.66, 0.72, 2.20),
      camPos: new THREE.Vector3(1.85, 1.05, 4.10),
      camTarget: new THREE.Vector3(0.0, 0.68, 1.95),
      categories: ["LED Headlight Bulbs", "LED Projectors"],
      keywords: ["headlight", "bi-led", "projector", "led"],
      customType: "headlights",
      options: {
        beamStyles: [
          { id: "6000k", label: "6000K Pure White LED", color: "#eef6ff", intensity: 2.8 },
          { id: "4500k", label: "4500K Warm White All-Weather", color: "#ffe4b5", intensity: 2.6 },
          { id: "tri-yellow", label: "Bi-LED Tri-Colour (Amber/Fog)", color: "#ffbf3c", intensity: 2.9 },
          { id: "double-laser", label: "Double Laser Bi-LED Optic", color: "#b6dcff", intensity: 3.4 }
        ]
      }
    },
    {
      id: "car-windows",
      num: "02",
      name: "Car Windows (Ceramic Film)",
      shortName: "Windows",
      zone: "exterior",
      assetSource: "GLB_MESH",
      assetNote: "Direct GLB glazing mesh (Object_93) live tint preview",
      anchor: new THREE.Vector3(0.76, 1.14, 0.10),
      camPos: new THREE.Vector3(3.40, 1.55, 1.55),
      camTarget: new THREE.Vector3(0.0, 0.95, 0.05),
      categories: ["Car Glass Films"],
      keywords: ["glass film", "rxc", "rxg", "tint"],
      customType: "windows",
      options: {
        shades: [
          { id: "oem-clear", label: "Factory Clear (No Film)", opacity: 0.22, tint: "#101820", vlt: "85% VLT" },
          { id: "rxc-80", label: "RXC 80 Ceramic (5-Yr)", opacity: 0.40, tint: "#0d1a22", vlt: "76% VLT · 89% IRR" },
          { id: "rxg-70", label: "RXG 70 Performance (3-Yr)", opacity: 0.52, tint: "#0a1117", vlt: "70% VLT · 54% IRR" },
          { id: "rxc-50", label: "RXC 50 Dark Ceramic (5-Yr)", opacity: 0.70, tint: "#06080b", vlt: "50% VLT · 89% IRR" },
          { id: "rxg-50", label: "RXG 50 Charcoal (3-Yr)", opacity: 0.72, tint: "#08090c", vlt: "51% VLT · 50% TSER" }
        ]
      }
    },
    {
      id: "android-infotainment",
      num: "03",
      name: "Android Infotainment",
      shortName: "Infotainment",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Sculpted cockpit widescreen display",
      anchor: new THREE.Vector3(0.0, 0.885, 0.47),
      camPos: new THREE.Vector3(0.14, 1.08, -0.56),
      camTarget: new THREE.Vector3(-0.02, 0.84, 0.48),
      categories: ["Android Systems", "Android Frames"],
      keywords: ["android", "carplay", "fascia", "frame"],
      customType: "infotainment",
      options: {
        sizes: [
          { id: "9in", label: '9" QLED OEM Flush', scaleX: 1.0, scaleY: 1.0 },
          { id: "10in", label: '10.1" Floating Cinema', scaleX: 1.14, scaleY: 1.10 }
        ],
        uiModes: [
          { id: "carplay", label: "Wireless CarPlay + Maps" },
          { id: "audio-dsp", label: "RACEX DSP Equalizer" },
          { id: "camera-360", label: "360° Bird-Eye Feed" }
        ]
      }
    },
    {
      id: "digital-cluster",
      num: "04",
      name: "Digital Instrument Cluster",
      shortName: "Digital Cluster",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Driver cockpit instrument binnacle (price on enquiry)",
      anchor: new THREE.Vector3(-0.36, 0.835, 0.495),
      camPos: new THREE.Vector3(-0.26, 0.96, -0.34),
      camTarget: new THREE.Vector3(-0.36, 0.83, 0.50),
      categories: [],
      keywords: ["digital cluster", "instrument cluster", "cockpit", "speedometer"],
      customType: "cluster",
      fallbackImage: "assets/images/products/digital-instrument-cluster.jpg",
      options: {
        themes: [
          { id: "sport-gold", label: "Sport Tach · Gold Telemetry" },
          { id: "track-red", label: "Track Red · Boost & Lap" },
          { id: "touring-map", label: "Touring · Full-Screen Nav" }
        ]
      }
    },
    {
      id: "digital-mirror",
      num: "05",
      name: "Digital Rear-View Mirror",
      shortName: "Rear Mirror",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Windshield frameless smart mirror (price on enquiry)",
      anchor: new THREE.Vector3(0.0, 1.155, 0.32),
      camPos: new THREE.Vector3(0.14, 1.04, -0.58),
      camTarget: new THREE.Vector3(0.0, 1.12, 0.34),
      categories: [],
      keywords: ["rear-view mirror", "rear view mirror", "digital mirror", "smart mirror"],
      customType: "mirror",
      fallbackImage: "assets/images/products/digital-rear-mirror.jpg",
      options: {
        modes: [
          { id: "rear-stream", label: "Full-HD Rear Stream" },
          { id: "auto-dim", label: "Anti-Glare Auto-Dim" },
          { id: "split-dual", label: "Split Front + Rear Feed" }
        ]
      }
    },
    {
      id: "silk-dome-tweeters",
      num: "06",
      name: "Silk Dome Tweeters",
      shortName: "Tweeters",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "A-pillar tweeter pods mapped to RACEX audio",
      anchor: new THREE.Vector3(-0.64, 0.945, 0.45),
      camPos: new THREE.Vector3(0.12, 1.04, -0.54),
      camTarget: new THREE.Vector3(-0.54, 0.90, 0.44),
      categories: ["Car Speakers"],
      keywords: ["tweeter", "3-way", "62c", "60c", "speaker"],
      customType: "audio",
      fallbackImage: "assets/images/products/silk-dome-tweeters.jpg",
      audioRole: "25mm Silk Dome Tweeters (20W RMS · 1350–20,000 Hz)",
      options: {
        finishes: [
          { id: "gold-ring", label: "Brushed Gold Bezel", hex: "#d4af37" },
          { id: "gunmetal", label: "Anodised Gunmetal", hex: "#4a4e58" }
        ]
      }
    },
    {
      id: "midrange-speakers",
      num: "07",
      name: "Midrange Speakers",
      shortName: "Midrange",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Upper door 3\" midrange drivers",
      anchor: new THREE.Vector3(-0.68, 0.72, 0.36),
      camPos: new THREE.Vector3(0.20, 0.98, -0.48),
      camTarget: new THREE.Vector3(-0.64, 0.72, 0.32),
      categories: ["Car Speakers"],
      keywords: ["3-way", "midrange", "speaker", "audison"],
      customType: "audio",
      fallbackImage: "assets/images/products/midrange-speakers.jpg",
      audioRole: '3" (89mm) Midrange Drivers (80W RMS · 83 dB)',
      options: {
        finishes: [
          { id: "gold-ring", label: "RACEX Gold Grille", hex: "#d4af37" },
          { id: "stealth-black", label: "Stealth Black Mesh", hex: "#20232a" }
        ]
      }
    },
    {
      id: "woofers",
      num: "08",
      name: "Woofers",
      shortName: "Woofers",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Lower door 6.5\" woofer assemblies",
      anchor: new THREE.Vector3(-0.69, 0.42, 0.30),
      camPos: new THREE.Vector3(0.22, 0.90, -0.44),
      camTarget: new THREE.Vector3(-0.64, 0.46, 0.28),
      categories: ["Car Speakers"],
      keywords: ["woofer", "3-way", "62c", "60c", "speaker"],
      customType: "audio",
      fallbackImage: "assets/images/products/speaker-audison-apk-165.jpg",
      audioRole: '6.5" Glass Fibre Cone Woofers (100W–120W RMS · 4 Ohm)',
      options: {
        finishes: [
          { id: "glass-fibre-gold", label: "Glass-Fibre + Gold Cap", hex: "#d4af37" },
          { id: "carbon-red", label: "Carbon Cone + Crimson Ring", hex: "#e11d48" }
        ]
      }
    },
    {
      id: "crossover-3way",
      num: "09",
      name: "3-Way Crossover",
      shortName: "3-Way Crossover",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Console tunnel display bay for RACEX 12dB crossover",
      anchor: new THREE.Vector3(0.18, 0.39, 0.14),
      camPos: new THREE.Vector3(0.44, 0.96, -0.48),
      camTarget: new THREE.Vector3(0.12, 0.44, 0.14),
      categories: ["Car Speakers"],
      keywords: ["3-way", "crossover", "62c"],
      customType: "crossover",
      fallbackImage: "assets/images/products/crossover-3way.jpg",
      audioRole: "146 × 96 × 39mm · 12 dB Slope Passive Crossover Network",
      options: {
        configs: [
          { id: "3way-12db", label: "3-Way Passive (12 dB Slope)" },
          { id: "2way-62c", label: "2-Way Network (Model 62C)" },
          { id: "bi-amp", label: "Bi-Amp Tuned Studio Setup" }
        ]
      }
    },
    {
      id: "front-dash-cam",
      num: "10",
      name: "Front Dash Camera",
      shortName: "Front Dash Cam",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Windshield dashcam mount (price on enquiry)",
      anchor: new THREE.Vector3(0.10, 1.155, 0.41),
      camPos: new THREE.Vector3(0.18, 1.06, -0.56),
      camTarget: new THREE.Vector3(0.08, 1.14, 0.42),
      categories: [],
      keywords: ["dashcam", "dash cam", "70mai", "front camera"],
      customType: "camera",
      fallbackImage: "assets/images/products/dashcam-70mai-a510.png",
      options: {
        models: [
          { id: "2k-hdr-gps", label: "2K QHD HDR + ADAS & GPS" },
          { id: "4k-dual", label: "4K Sony STARVIS 2 Front+Cabin" },
          { id: "compact-wifi", label: "Compact Wi-Fi Loop Recorder" }
        ],
        mountPos: "Upper Windshield · Behind Rear-View Mirror (Hardwire Ready)"
      }
    },
    {
      id: "compact-cam",
      num: "11",
      name: "Compact Camera",
      shortName: "Compact Cam",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Rear-glass compact camera (price on enquiry)",
      anchor: new THREE.Vector3(0.0, 1.14, -1.16),
      camPos: new THREE.Vector3(0.26, 1.12, 0.18),
      camTarget: new THREE.Vector3(0.0, 0.98, -1.08),
      categories: [],
      keywords: ["compact camera", "rear camera", "dashcam", "a400"],
      customType: "camera",
      fallbackImage: "assets/images/products/dashcam-70mai-a400.png",
      options: {
        models: [
          { id: "rear-1080p", label: "1080p Night-Vision Rear Cam" },
          { id: "cabin-ir", label: "Interior IR Cabin Camera" },
          { id: "reverse-ahd", label: "AHD Wide-Angle Reverse Cam" }
        ],
        mountPos: "Rear Windshield Header · Hidden Coaxial Routing"
      }
    },
    {
      id: "seat-covers",
      num: "12",
      name: "Front & Rear Seats",
      shortName: "Seat Covers",
      zone: "interior",
      assetSource: "CABIN_GLB",
      assetNote: "Ergonomic sport bucket seats & rear bench with live PBR upholstery",
      anchor: new THREE.Vector3(-0.39, 0.68, 0.02),
      camPos: new THREE.Vector3(0.0, 1.08, 0.50),
      camTarget: new THREE.Vector3(0.0, 0.64, -0.18),
      categories: ["Headrests & Cushions"],
      keywords: ["seat cover", "nappa", "seat", "headrest", "cushion"],
      customType: "seats",
      options: {
        colors: SEAT_COLORS,
        materials: SEAT_MATERIALS,
        stitchings: SEAT_STITCHINGS
      }
    }
  ];

  // 7 Interior Camera Views for Complete Cabin Exploration
  const CABIN_VIEWS = {
    cockpit: {
      camPos: new THREE.Vector3(0.0, 0.98, -0.34),
      camTarget: new THREE.Vector3(-0.08, 0.78, 0.45)
    },
    "driver-seat": {
      camPos: new THREE.Vector3(0.18, 1.04, 0.36),
      camTarget: new THREE.Vector3(-0.36, 0.62, -0.06)
    },
    passenger: {
      camPos: new THREE.Vector3(-0.22, 1.04, -0.44),
      camTarget: new THREE.Vector3(0.36, 0.68, 0.22)
    },
    "rear-seats": {
      camPos: new THREE.Vector3(0.0, 1.06, 0.10),
      camTarget: new THREE.Vector3(0.0, 0.66, -0.82)
    },
    dashboard: {
      camPos: new THREE.Vector3(0.08, 0.95, -0.32),
      camTarget: new THREE.Vector3(-0.14, 0.80, 0.50)
    },
    console: {
      camPos: new THREE.Vector3(0.28, 0.96, -0.34),
      camTarget: new THREE.Vector3(0.0, 0.54, 0.14)
    },
    "door-panel": {
      camPos: new THREE.Vector3(0.22, 0.92, -0.36),
      camTarget: new THREE.Vector3(-0.68, 0.62, 0.22)
    }
  };
  const DASHBOARD_FOCUS = CABIN_VIEWS.dashboard;

  // ---------------------------------------------------------------------------
  // 2. Canvas Textures for Infotainment, Digital Cluster & Mirror
  // ---------------------------------------------------------------------------
  function createScreenTexture(drawFn) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    drawFn(ctx, canvas.width, canvas.height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false; // Matches glTF UV convention (0,0 top-left)
    tex.needsUpdate = true;
    return { canvas, ctx, tex };
  }

  function paintInfotainment(ctx, w, h, modeId, modelTitle) {
    ctx.fillStyle = "#08090c";
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "rgba(212,175,55,0.22)");
    grad.addColorStop(0.5, "rgba(18,22,30,0.95)");
    grad.addColorStop(1, "rgba(225,29,72,0.18)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 20px monospace";
    ctx.fillText("RACEX OS · " + (modelTitle || "X1 SERIES").slice(0, 22), 26, 42);

    ctx.fillStyle = "#a8b0bc";
    ctx.font = "14px sans-serif";
    if (modeId === "audio-dsp") {
      ctx.fillText("3-WAY DSP ACOUSTIC EQUALIZER · ACTIVE", 26, 70);
      for (let i = 0; i < 12; i++) {
        const bh = 40 + ((i * 29) % 90);
        ctx.fillStyle = i % 3 === 0 ? "#e11d48" : "#d4af37";
        ctx.fillRect(30 + i * 38, h - 38 - bh, 22, bh);
      }
    } else if (modeId === "camera-360") {
      ctx.fillText("360° SURROUND & DASHCAM MONITOR", 26, 70);
      ctx.strokeStyle = "rgba(255,215,0,0.5)";
      ctx.strokeRect(30, 90, 200, 128);
      ctx.strokeRect(260, 90, 222, 128);
      ctx.fillStyle = "#ffd700";
      ctx.fillText("FRONT + REAR HD", 295, 160);
    } else {
      ctx.fillText("WIRELESS CARPLAY · VIJAYAWADA NAV", 26, 70);
      ctx.fillStyle = "rgba(212,175,55,0.16)";
      ctx.fillRect(26, 92, 230, 130);
      ctx.fillRect(274, 92, 212, 130);
      ctx.strokeStyle = "#ffd700";
      ctx.beginPath();
      ctx.moveTo(48, 195);
      ctx.quadraticCurveTo(120, 125, 228, 120);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText("PRAKASAM RD · 1.2 KM", 290, 146);
      ctx.fillStyle = "#d4af37";
      ctx.font = "14px monospace";
      ctx.fillText("NOW PLAYING: STUDIO DSP", 290, 182);
    }
  }

  function paintCluster(ctx, w, h, themeId) {
    ctx.fillStyle = "#060709";
    ctx.fillRect(0, 0, w, h);
    const accent = themeId === "track-red" ? "#e11d48" : "#d4af37";
    const drawDial = (cx, cy, r, valText, unit) => {
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 1.78);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 36px monospace";
      ctx.textAlign = "center";
      ctx.fillText(valText, cx, cy + 8);
      ctx.fillStyle = accent;
      ctx.font = "13px monospace";
      ctx.fillText(unit, cx, cy + 32);
    };
    drawDial(118, 132, 82, "0", "KM/H");
    drawDial(w - 118, 132, 82, "0.9", "x1000 RPM");
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 16px monospace";
    ctx.fillText(themeId === "touring-map" ? "ROUTE ACTIVE" : "RACEX READY", w / 2, 118);
    ctx.fillStyle = "#9aa3b2";
    ctx.font = "13px monospace";
    ctx.fillText("P · SHOWROOM", w / 2, 148);
    ctx.textAlign = "left";
  }

  function paintMirror(ctx, w, h, modeId) {
    ctx.fillStyle = modeId === "auto-dim" ? "#13171e" : "#0b1118";
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(212,175,55,0.22)");
    grad.addColorStop(1, "rgba(10,12,16,0.95)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 20px monospace";
    const label =
      modeId === "auto-dim"
        ? "ELECTROCHROMIC AUTO-DIM"
        : modeId === "split-dual"
          ? "SPLIT DUAL-CAM LIVE"
          : "REAR HD STREAM · 60FPS";
    ctx.fillText(label, 28, 110);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "15px monospace";
    ctx.fillText("REC ● 1080P HDR · NIGHT VISION", 28, 152);
  }

  // ---------------------------------------------------------------------------
  // 3. Helpers: Store Access & Escaping
  // ---------------------------------------------------------------------------
  function getStore() {
    return window.HUNTERZ_STORE || null;
  }

  function getCfg() {
    return window.HUNTERZ_CONFIG || {};
  }

  function findCatalogueMatches(hotspot) {
    const store = getStore();
    if (!store) return [];
    const all = store.getProducts() || [];
    const cats = new Set((hotspot.categories || []).map((c) => c.toLowerCase()));
    const kws = (hotspot.keywords || []).map((k) => k.toLowerCase());
    return all.filter((p) => {
      if (!p) return false;
      const pCat = String(p.category || "").toLowerCase();
      if (cats.has(pCat)) return true;
      const hay = [p.name, p.category, p.summary, p.description].join(" ").toLowerCase();
      return kws.some((kw) => hay.includes(kw));
    });
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ---------------------------------------------------------------------------
  // 4. Main Showroom Controller Factory
  // ---------------------------------------------------------------------------
  function mountShowroom(containerEl) {
    if (!containerEl) return null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileViewport = window.innerWidth < 768;
    const store = getStore();
    const cfg = getCfg();

    let savedConfig = null;
    try {
      const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (raw) savedConfig = JSON.parse(raw);
    } catch (_) {}

    const state = {
      viewMode: "exterior",
      xrayBody: false,
      driving: false,
      autoOrbit: true,
      selectedHotspotId: null,
      hoveredHotspotId: null,
      userInteracted: false,
      selections: {
        "seat-covers": {
          colorId: "black",
          materialId: "leather",
          stitchingId: "crimson-sport",
          skuId: null,
          variant: "Obsidian Black · Nappa Leather · Red Sport Stitch"
        },
        "led-headlights": {
          beamId: "6000k",
          skuId: "racex-x1-led-6000k",
          variant: "6000K Pure White"
        },
        "car-windows": {
          shadeId: "rxc-80",
          skuId: "racex-film-rxc-5yr",
          variant: "RXC 80 (76% VLT, 51% TSER)"
        },
        "android-infotainment": {
          sizeId: "9in",
          uiModeId: "carplay",
          skuId: "racex-android-x1-4-64",
          variant: '9" QLED · 4GB RAM / 64GB ROM'
        },
        "digital-cluster": {
          themeId: "sport-gold",
          skuId: null,
          variant: '12.3" Curved HD IPS · Sport Tach'
        },
        "digital-mirror": {
          modeId: "rear-stream",
          skuId: null,
          variant: "Full-HD Rear Stream"
        },
        "silk-dome-tweeters": {
          finishId: "gold-ring",
          skuId: "racex-speaker-3way",
          variant: "25mm Silk Dome · Brushed Gold Bezel"
        },
        "midrange-speakers": {
          finishId: "gold-ring",
          skuId: "racex-speaker-3way",
          variant: '3" Midrange · RACEX Gold Grille'
        },
        "woofers": {
          finishId: "glass-fibre-gold",
          skuId: "racex-speaker-3way",
          variant: '6.5" Glass-Fibre · Gold Cap'
        },
        "crossover-3way": {
          configId: "3way-12db",
          skuId: "racex-speaker-3way",
          variant: "3-Way Passive (12 dB Slope)"
        },
        "front-dash-cam": {
          modelId: "2k-hdr-gps",
          skuId: null,
          variant: "2K QHD HDR + ADAS & GPS"
        },
        "compact-cam": {
          modelId: "rear-1080p",
          skuId: null,
          variant: "1080p Night-Vision Rear Cam"
        },
        ...(savedConfig && savedConfig.selections ? savedConfig.selections : {})
      },
      configuredIds: new Set(
        savedConfig && Array.isArray(savedConfig.configuredIds)
          ? savedConfig.configuredIds
          : ["seat-covers", "led-headlights", "car-windows", "android-infotainment"]
      )
    };

    containerEl.innerHTML = `
      <div class="sr3d-shell" id="sr3d-shell">
        <div class="sr3d-canvas-wrap" id="sr3d-canvas-wrap">
          <canvas id="sr3d-canvas" class="sr3d-canvas" aria-label="Interactive 3D Car Showroom"></canvas>

          <div class="sr3d-pins-layer" id="sr3d-pins-layer" aria-hidden="true"></div>

          <div class="sr3d-hover-tip" id="sr3d-hover-tip" hidden>
            <span class="sr3d-hover-dot"></span>
            <div>
              <div class="sr3d-hover-title" id="sr3d-hover-title"></div>
              <div class="sr3d-hover-sub">CLICK TO INSPECT &amp; CUSTOMISE</div>
            </div>
          </div>

          <div class="sr3d-loader" id="sr3d-loader" role="status" aria-live="polite">
            <div class="sr3d-loader-card">
              <span class="mono-label gold">LOADING 3D SHOWROOM VEHICLE</span>
              <div class="sr3d-loader-track"><div class="sr3d-loader-fill" id="sr3d-loader-fill"></div></div>
              <div class="sr3d-loader-meta">
                <span id="sr3d-loader-text">Initializing WebGL studio...</span>
                <span id="sr3d-loader-pct">0%</span>
              </div>
            </div>
          </div>

          <div class="sr3d-error" id="sr3d-error" hidden>
            <div class="sr3d-loader-card">
              <span class="mono-label orange">3D SHOWROOM STATUS</span>
              <p class="sr3d-error-msg" id="sr3d-error-msg">Could not load 3D vehicle model.</p>
              <button type="button" class="btn btn-gold-primary btn-sm" id="sr3d-retry-btn">RETRY 3D MODEL</button>
            </div>
          </div>
        </div>

        <div class="sr3d-top-controls" role="toolbar" aria-label="Showroom camera and mode controls">
          <button type="button" class="sr3d-ctrl-btn is-active" id="sr3d-btn-exterior" title="Exterior 360° View">
            <span>EXTERIOR</span>
          </button>
          <button type="button" class="sr3d-ctrl-btn" id="sr3d-btn-interior" title="Enter Cabin Interior">
            <span>CABIN INTERIOR</span>
          </button>
          <button type="button" class="sr3d-ctrl-btn" id="sr3d-btn-xray" title="Toggle Transparent X-Ray Body">
            <span>X-RAY BODY</span>
          </button>
          <button type="button" class="sr3d-ctrl-btn" id="sr3d-btn-drive" title="Spin Wheels (Driving Mode)">
            <span>DRIVE WHEELS</span>
          </button>
          <button type="button" class="sr3d-ctrl-btn" id="sr3d-btn-elevate" title="Cycle Camera Elevation">
            <span>ELEVATION</span>
          </button>
          <button type="button" class="sr3d-ctrl-btn" id="sr3d-btn-zoom-in" aria-label="Zoom in" title="Zoom In">+</button>
          <button type="button" class="sr3d-ctrl-btn" id="sr3d-btn-zoom-out" aria-label="Zoom out" title="Zoom Out">&minus;</button>
          <button type="button" class="sr3d-ctrl-btn sr3d-ctrl-summary" id="sr3d-btn-summary">
            <span>BUILD SUMMARY</span>
            <span class="sr3d-badge" id="sr3d-summary-count">0</span>
          </button>
        </div>

        <div class="sr3d-bottom-left">
          <div class="sr3d-asset-note" id="sr3d-asset-note">
            <span class="sr3d-note-dot"></span>
            <span id="sr3d-asset-note-text">Drag to orbit 360° · Pinch or +/&minus; to zoom · Scroll to drive · Click any glowing gold hotspot</span>
          </div>
          <div class="sr3d-hotspot-strip" id="sr3d-hotspot-strip" role="navigation" aria-label="12 interactive car hotspots">
            ${HOTSPOTS.map(
              (h) => `
              <button type="button" class="sr3d-hs-pill" data-hs-id="${escapeHtml(h.id)}">
                <span class="sr3d-hs-num">${escapeHtml(h.num)}</span>
                <span class="sr3d-hs-lbl">${escapeHtml(h.shortName)}</span>
              </button>`
            ).join("")}
          </div>
        </div>

        <div class="sr3d-return-bar" id="sr3d-cabin-bar" hidden>
          <button type="button" class="sr3d-return-btn" id="sr3d-return-exterior">
            &larr; RETURN TO EXTERIOR
          </button>
          <div class="sr3d-cabin-views" role="group" aria-label="Cabin camera angles">
            <button type="button" class="sr3d-cv-btn is-active" data-cabin-view="cockpit">COCKPIT</button>
            <button type="button" class="sr3d-cv-btn" data-cabin-view="driver-seat">DRIVER</button>
            <button type="button" class="sr3d-cv-btn" data-cabin-view="passenger">PASSENGER</button>
            <button type="button" class="sr3d-cv-btn" data-cabin-view="rear-seats">REAR SEATS</button>
            <button type="button" class="sr3d-cv-btn" data-cabin-view="dashboard">DASH</button>
            <button type="button" class="sr3d-cv-btn" data-cabin-view="console">CONSOLE</button>
            <button type="button" class="sr3d-cv-btn" data-cabin-view="door-panel">DOOR</button>
            <button type="button" class="sr3d-cv-btn" id="sr3d-btn-cam-reset">RESET</button>
          </div>
        </div>

        <aside class="sr3d-panel" id="sr3d-custom-panel" aria-label="Product customisation panel" hidden>
          <div class="sr3d-panel-head">
            <div>
              <span class="mono-label gold" id="sr3d-panel-kicker">COMPONENT</span>
              <h3 class="sr3d-panel-title" id="sr3d-panel-title">CUSTOMISE</h3>
            </div>
            <button type="button" class="sr3d-panel-close" id="sr3d-panel-close" aria-label="Close customisation panel">CLOSE</button>
          </div>
          <div class="sr3d-panel-body" id="sr3d-panel-body"></div>
        </aside>

        <aside class="sr3d-panel sr3d-summary-panel" id="sr3d-summary-panel" aria-label="Configuration summary" hidden>
          <div class="sr3d-panel-head">
            <div>
              <span class="mono-label gold">RACEX STUDIO BUILD</span>
              <h3 class="sr3d-panel-title">CONFIGURATION SUMMARY</h3>
            </div>
            <button type="button" class="sr3d-panel-close" id="sr3d-summary-close" aria-label="Close summary">CLOSE</button>
          </div>
          <div class="sr3d-panel-body" id="sr3d-summary-body"></div>
        </aside>
      </div>
    `;

    const canvas = document.getElementById("sr3d-canvas");
    const canvasWrap = document.getElementById("sr3d-canvas-wrap");
    const pinsLayer = document.getElementById("sr3d-pins-layer");
    const hoverTip = document.getElementById("sr3d-hover-tip");
    const hoverTitle = document.getElementById("sr3d-hover-title");
    const loaderEl = document.getElementById("sr3d-loader");
    const loaderFill = document.getElementById("sr3d-loader-fill");
    const loaderText = document.getElementById("sr3d-loader-text");
    const loaderPct = document.getElementById("sr3d-loader-pct");
    const errorEl = document.getElementById("sr3d-error");
    const errorMsgEl = document.getElementById("sr3d-error-msg");
    const retryBtn = document.getElementById("sr3d-retry-btn");
    const customPanel = document.getElementById("sr3d-custom-panel");
    const customPanelKicker = document.getElementById("sr3d-panel-kicker");
    const customPanelTitle = document.getElementById("sr3d-panel-title");
    const customPanelBody = document.getElementById("sr3d-panel-body");
    const summaryPanel = document.getElementById("sr3d-summary-panel");
    const summaryBody = document.getElementById("sr3d-summary-body");
    const summaryCountBadge = document.getElementById("sr3d-summary-count");
    const returnExtBtn = document.getElementById("sr3d-return-exterior");
    const cabinBarEl = document.getElementById("sr3d-cabin-bar");
    const assetNoteText = document.getElementById("sr3d-asset-note-text");

    const btnExterior = document.getElementById("sr3d-btn-exterior");
    const btnInterior = document.getElementById("sr3d-btn-interior");
    const btnXray = document.getElementById("sr3d-btn-xray");
    const btnDrive = document.getElementById("sr3d-btn-drive");
    const btnElevate = document.getElementById("sr3d-btn-elevate");
    const btnZoomIn = document.getElementById("sr3d-btn-zoom-in");
    const btnZoomOut = document.getElementById("sr3d-btn-zoom-out");
    const btnSummary = document.getElementById("sr3d-btn-summary");

    // -------------------------------------------------------------------------
    // 5. Three.js Renderer, Scene, Camera, Lighting & Gold Turntable
    // -------------------------------------------------------------------------
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobileViewport,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false
      });
    } catch (err) {
      if (loaderEl) loaderEl.hidden = true;
      if (errorEl) {
        errorEl.hidden = false;
        if (errorMsgEl) errorMsgEl.textContent = "WebGL is unavailable on this browser/device.";
      }
      return null;
    }

    let currentDpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.25 : 1.5);
    renderer.setPixelRatio(currentDpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Key Perf Fix: never re-render static shadow map every frame!
    renderer.shadowMap.autoUpdate = false;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050507);
    scene.fog = new THREE.FogExp2(0x050507, 0.036);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.06, 55);
    camera.position.set(4.1, 1.75, 4.35);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.09;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 0.9;
    controls.enablePan = false;
    // Plain wheel scrolls the page in exterior mode (no scroll trap); enabled inside cabin interior + Ctrl+Wheel + pinch
    controls.enableZoom = false;
    controls.minDistance = 0.30;
    controls.maxDistance = 9.0;
    controls.minPolarAngle = 0.16;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 0.72, 0);
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE
    };

    // Damped Camera Target Ref (replaces GSAP camera tweens so OrbitControls never fights)
    const camAnim = {
      active: false,
      pos: new THREE.Vector3(4.1, 1.75, 4.35),
      target: new THREE.Vector3(0, 0.72, 0)
    };
    const scrollCamState = {
      active: false,
      pos: new THREE.Vector3(4.1, 1.75, 4.35),
      target: new THREE.Vector3(0, 0.72, 0)
    };

    // Showroom Lighting
    const hemiLight = new THREE.HemisphereLight(0xfff4dc, 0x160a0d, 0.50);
    scene.add(hemiLight);

    const keyLight = new THREE.SpotLight(0xfff6e5, 95, 22, Math.PI / 4, 0.45, 1.5);
    keyLight.position.set(3.8, 7.2, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isMobileViewport ? 512 : 1024, isMobileViewport ? 512 : 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 16;
    scene.add(keyLight);

    const goldRimLight = new THREE.DirectionalLight(0xffcf60, 1.55);
    goldRimLight.position.set(-4.5, 3.2, -4.0);
    scene.add(goldRimLight);

    const redAccentLeft = new THREE.PointLight(0xe11d48, 8.0, 7.5, 1.6);
    redAccentLeft.position.set(2.4, 0.55, -0.4);
    scene.add(redAccentLeft);

    const redAccentRight = new THREE.PointLight(0xe11d48, 8.0, 7.5, 1.6);
    redAccentRight.position.set(-2.4, 0.55, 0.4);
    scene.add(redAccentRight);

    const interiorLight = new THREE.PointLight(0xf4f6fa, 0.0, 3.8, 1.4);
    interiorLight.position.set(0, 1.15, -0.05);
    scene.add(interiorLight);

    // Gold Circular Showroom Platform + Red Underglow Ring
    const platformGroup = new THREE.Group();
    scene.add(platformGroup);

    const deckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(3.28, 3.44, 0.11, 64),
      new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.28, metalness: 0.72 })
    );
    deckMesh.position.y = -0.055;
    deckMesh.receiveShadow = true;
    platformGroup.add(deckMesh);

    const goldRingMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.22,
      metalness: 0.94,
      emissive: 0x3a2804,
      emissiveIntensity: 0.35
    });
    const outerGoldRing = new THREE.Mesh(new THREE.TorusGeometry(3.30, 0.032, 14, 72), goldRingMat);
    outerGoldRing.rotation.x = Math.PI / 2;
    outerGoldRing.position.y = 0.005;
    platformGroup.add(outerGoldRing);

    const innerGoldRing = new THREE.Mesh(new THREE.RingGeometry(2.65, 2.68, 72), goldRingMat);
    innerGoldRing.rotation.x = -Math.PI / 2;
    innerGoldRing.position.y = 0.003;
    platformGroup.add(innerGoldRing);

    const redAccentRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.43, 0.016, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.72 })
    );
    redAccentRing.rotation.x = Math.PI / 2;
    redAccentRing.position.y = -0.085;
    platformGroup.add(redAccentRing);

    const studioFloor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 36),
      new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.85, metalness: 0.15 })
    );
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = -0.112;
    studioFloor.receiveShadow = true;
    scene.add(studioFloor);

    // -------------------------------------------------------------------------
    // 6. Car Root, Exterior GLB + Blender Cabin GLB Classification
    // -------------------------------------------------------------------------
    const carRoot = new THREE.Group();
    scene.add(carRoot);

    const glbGroup = new THREE.Group();
    carRoot.add(glbGroup);

    const cabinGroup = new THREE.Group();
    carRoot.add(cabinGroup);

    const raycastTargets = [];
    const hotspotMeshMap = new Map();
    const wheelNodes = [];
    const exteriorBodyMeshes = [];
    const headlightMeshes = [];
    let windowGlassMesh = null;
    let headlightBeamGroup = null;
    let headlightBeamMat = null;

    // References into loaded racex-cabin.glb materials & meshes
    const cabinRefs = {
      seatMainMats: [],
      seatInsertMats: [],
      seatStitchMats: [],
      tweeterTrimMats: [],
      midrangeTrimMats: [],
      wooferTrimMats: [],
      infoScreenMesh: null,
      infoGroupMeshes: [],
      clusterScreenMesh: null,
      mirrorScreenMesh: null,
      infoScreenTex: null,
      clusterTex: null,
      mirrorTex: null
    };

    function registerHotspotMesh(mesh, hotspotId) {
      if (!mesh) return;
      mesh.userData.hotspotId = hotspotId;
      raycastTargets.push(mesh);
      if (!hotspotMeshMap.has(hotspotId)) hotspotMeshMap.set(hotspotId, []);
      hotspotMeshMap.get(hotspotId).push(mesh);
      if (mesh.material && !mesh.userData._origSaved) {
        mesh.userData._origSaved = true;
        mesh.userData._origEmissive = mesh.material.emissive ? mesh.material.emissive.clone() : new THREE.Color(0x000000);
        mesh.userData._origEmissiveIntensity = mesh.material.emissiveIntensity || 0;
      }
    }

    // Prepare live CanvasTextures for cabin screens
    cabinRefs.infoScreenTex = createScreenTexture((ctx, w, h) => paintInfotainment(ctx, w, h, "carplay", "RACEX X1 4+64"));
    cabinRefs.clusterTex = createScreenTexture((ctx, w, h) => paintCluster(ctx, w, h, "sport-gold"));
    cabinRefs.mirrorTex = createScreenTexture((ctx, w, h) => paintMirror(ctx, w, h, "rear-stream"));

    // Headlight visual beam cones (subtle volumetric accent)
    function buildHeadlightBeams() {
      headlightBeamGroup = new THREE.Group();
      headlightBeamMat = new THREE.MeshBasicMaterial({
        color: 0xeef6ff,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      [-0.68, 0.68].forEach((hx) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.44, 2.1, 18, 1, true), headlightBeamMat);
        cone.position.set(hx, 0.64, 3.16);
        cone.rotation.x = -Math.PI / 2 + 0.09;
        headlightBeamGroup.add(cone);
      });
      carRoot.add(headlightBeamGroup);
    }
    buildHeadlightBeams();

    // -------------------------------------------------------------------------
    // 7. Apply Live 3D Material Updates
    // -------------------------------------------------------------------------
    function apply3DCustomisationUpdates() {
      // Seats (Blender-modeled Seat_Driver, Seat_Passenger, Seat_Rear)
      const seatSel = state.selections["seat-covers"] || {};
      const colObj = SEAT_COLORS.find((c) => c.id === seatSel.colorId) || SEAT_COLORS[0];
      const matObj = SEAT_MATERIALS.find((m) => m.id === seatSel.materialId) || SEAT_MATERIALS[0];
      const stitchObj = SEAT_STITCHINGS.find((s) => s.id === seatSel.stitchingId) || SEAT_STITCHINGS[0];

      cabinRefs.seatMainMats.forEach((mat) => {
        mat.color.set(colObj.hex);
        mat.roughness = matObj.roughness;
        mat.metalness = 0.0;
        mat.envMapIntensity = 0.36;
        if ("clearcoat" in mat) mat.clearcoat = 0.0;
        mat.needsUpdate = true;
      });
      cabinRefs.seatInsertMats.forEach((mat) => {
        const darker = new THREE.Color(colObj.hex).multiplyScalar(0.76);
        mat.color.copy(darker);
        mat.roughness = Math.min(0.95, matObj.roughness + 0.14);
        mat.metalness = 0.0;
        mat.envMapIntensity = 0.28;
        if ("clearcoat" in mat) mat.clearcoat = 0.0;
        mat.needsUpdate = true;
      });
      cabinRefs.seatStitchMats.forEach((mat) => {
        mat.color.set(stitchObj.hex || colObj.hex);
        mat.needsUpdate = true;
      });

      // Infotainment size & live screen
      const infoSel = state.selections["android-infotainment"] || {};
      const sizeOpt =
        HOTSPOTS.find((h) => h.id === "android-infotainment").options.sizes.find((s) => s.id === infoSel.sizeId) ||
        HOTSPOTS.find((h) => h.id === "android-infotainment").options.sizes[0];
      cabinRefs.infoGroupMeshes.forEach((m) => {
        m.scale.set(sizeOpt.scaleX, sizeOpt.scaleY, 1);
      });
      if (cabinRefs.infoScreenTex) {
        const { ctx, canvas: c, tex } = cabinRefs.infoScreenTex;
        paintInfotainment(ctx, c.width, c.height, infoSel.uiModeId, infoSel.variant);
        tex.needsUpdate = true;
      }

      // Digital cluster
      const clusSel = state.selections["digital-cluster"] || {};
      if (cabinRefs.clusterTex) {
        const { ctx, canvas: c, tex } = cabinRefs.clusterTex;
        paintCluster(ctx, c.width, c.height, clusSel.themeId);
        tex.needsUpdate = true;
      }

      // Digital mirror
      const mirSel = state.selections["digital-mirror"] || {};
      if (cabinRefs.mirrorTex) {
        const { ctx, canvas: c, tex } = cabinRefs.mirrorTex;
        paintMirror(ctx, c.width, c.height, mirSel.modeId);
        tex.needsUpdate = true;
      }

      // Audio speaker trims
      const twSel = state.selections["silk-dome-tweeters"] || {};
      cabinRefs.tweeterTrimMats.forEach((m) => m.color.set(twSel.finishId === "gunmetal" ? "#4a4e58" : "#d4af37"));
      const midSel = state.selections["midrange-speakers"] || {};
      cabinRefs.midrangeTrimMats.forEach((m) => m.color.set(midSel.finishId === "stealth-black" ? "#20232a" : "#d4af37"));
      const wfSel = state.selections["woofers"] || {};
      cabinRefs.wooferTrimMats.forEach((m) => m.color.set(wfSel.finishId === "carbon-red" ? "#e11d48" : "#d4af37"));

      // Headlights live color temperature
      const hlSel = state.selections["led-headlights"] || {};
      const hlOpt =
        HOTSPOTS.find((h) => h.id === "led-headlights").options.beamStyles.find((b) => b.id === hlSel.beamId) ||
        HOTSPOTS.find((h) => h.id === "led-headlights").options.beamStyles[0];
      if (headlightBeamMat) {
        headlightBeamMat.color.set(hlOpt.color);
        headlightBeamMat.opacity = 0.08 + (hlOpt.intensity - 2.5) * 0.04;
      }
      headlightMeshes.forEach((m) => {
        if (!m.material) return;
        m.material.emissive = new THREE.Color(hlOpt.color);
        m.material.emissiveIntensity = hlOpt.intensity;
      });

      // Car Windows live Ceramic Film VLT tint (single-pass physical glass — no slow transmission pass!)
      const winSel = state.selections["car-windows"] || {};
      const winOpt =
        HOTSPOTS.find((h) => h.id === "car-windows").options.shades.find((s) => s.id === winSel.shadeId) ||
        HOTSPOTS.find((h) => h.id === "car-windows").options.shades[1];
      if (windowGlassMesh && windowGlassMesh.material) {
        const mat = windowGlassMesh.material;
        mat.transparent = true;
        if ("transmission" in mat) mat.transmission = 0;
        mat.opacity = state.xrayBody ? 0.10 : Math.max(0.24, winOpt.opacity);
        mat.color.set(winOpt.tint);
        mat.roughness = 0.06;
        mat.metalness = 0.15;
        if ("clearcoat" in mat) mat.clearcoat = 1.0;
        mat.envMapIntensity = 1.6;
        mat.needsUpdate = true;
      }
    }

    // -------------------------------------------------------------------------
    // 8. GLB Lazy Loader (Optimized Exterior + Blender Cabin GLB)
    // -------------------------------------------------------------------------
    let modelsLoaded = false;
    let modelsLoading = false;

    function processCabinGLB(gltf) {
      const cabin = gltf.scene;
      cabin.traverse((obj) => {
        if (!obj.isMesh) return;
        const name = obj.name || "";
        const matName = (obj.material && obj.material.name) || "";

        // Headliner is single-sided inward (FrontSide winding facing cabin interior)
        if (name.startsWith("Headliner") && !name.includes("Trim") && obj.material) {
          obj.material.side = THREE.FrontSide;
        }

        // Dampen excessive environment reflections on all interior surfaces (matte/satin OEM look)
        if (obj.material) {
          obj.material.envMapIntensity = 0.38;
          if ("clearcoat" in obj.material && !matName.startsWith("MAT_Piano_Black")) {
            obj.material.clearcoat = 0.0;
          }
          if (matName.startsWith("MAT_Seat_Main")) {
            obj.material = obj.material.clone();
            obj.material.envMapIntensity = 0.36;
            cabinRefs.seatMainMats.push(obj.material);
          } else if (matName.startsWith("MAT_Seat_Insert")) {
            obj.material = obj.material.clone();
            obj.material.envMapIntensity = 0.28;
            cabinRefs.seatInsertMats.push(obj.material);
          } else if (matName.startsWith("MAT_Seat_Stitch")) {
            obj.material = obj.material.clone();
            cabinRefs.seatStitchMats.push(obj.material);
          }
        }

        // Live screen CanvasTexture bindings (DoubleSide ensures crisp visibility from all angles)
        if (name.startsWith("Android_Infotainment_Screen")) {
          obj.material = new THREE.MeshStandardMaterial({
            map: cabinRefs.infoScreenTex.tex,
            emissive: new THREE.Color(0xffffff),
            emissiveMap: cabinRefs.infoScreenTex.tex,
            emissiveIntensity: 0.78,
            roughness: 0.12,
            side: THREE.DoubleSide
          });
          obj.userData.isScreen = true;
          cabinRefs.infoScreenMesh = obj;
        } else if (name.startsWith("Digital_Cluster_Screen")) {
          obj.material = new THREE.MeshStandardMaterial({
            map: cabinRefs.clusterTex.tex,
            emissive: new THREE.Color(0xffffff),
            emissiveMap: cabinRefs.clusterTex.tex,
            emissiveIntensity: 0.82,
            roughness: 0.14,
            side: THREE.DoubleSide
          });
          obj.userData.isScreen = true;
          cabinRefs.clusterScreenMesh = obj;
        } else if (name.startsWith("Digital_Mirror_Screen")) {
          obj.material = new THREE.MeshStandardMaterial({
            map: cabinRefs.mirrorTex.tex,
            emissive: new THREE.Color(0xffffff),
            emissiveMap: cabinRefs.mirrorTex.tex,
            emissiveIntensity: 0.72,
            roughness: 0.10,
            side: THREE.DoubleSide
          });
          obj.userData.isScreen = true;
          cabinRefs.mirrorScreenMesh = obj;
        }

        // Hotspot bindings by Blender mesh name
        if (name.startsWith("Seat_Driver") || name.startsWith("Seat_Passenger") || name.startsWith("Seat_Rear")) {
          registerHotspotMesh(obj, "seat-covers");
        } else if (name.startsWith("Android_Infotainment")) {
          cabinRefs.infoGroupMeshes.push(obj);
          registerHotspotMesh(obj, "android-infotainment");
        } else if (name.startsWith("Digital_Cluster")) {
          registerHotspotMesh(obj, "digital-cluster");
        } else if (name.startsWith("Digital_Mirror")) {
          registerHotspotMesh(obj, "digital-mirror");
        } else if (name.startsWith("Speakers_Tweeters")) {
          if (obj.material && matName.startsWith("MAT_Gold_Trim")) {
            obj.material = obj.material.clone();
            cabinRefs.tweeterTrimMats.push(obj.material);
          }
          registerHotspotMesh(obj, "silk-dome-tweeters");
        } else if (name.startsWith("Speakers_Midrange")) {
          if (obj.material && matName.startsWith("MAT_Gold_Trim")) {
            obj.material = obj.material.clone();
            cabinRefs.midrangeTrimMats.push(obj.material);
          }
          registerHotspotMesh(obj, "midrange-speakers");
        } else if (name.startsWith("Speakers_Woofers")) {
          if (obj.material && matName.startsWith("MAT_Gold_Trim")) {
            obj.material = obj.material.clone();
            cabinRefs.wooferTrimMats.push(obj.material);
          }
          registerHotspotMesh(obj, "woofers");
        } else if (name.startsWith("Crossover_3Way")) {
          registerHotspotMesh(obj, "crossover-3way");
        } else if (name.startsWith("Front_Dash_Cam")) {
          registerHotspotMesh(obj, "front-dash-cam");
        } else if (name.startsWith("Compact_Cam")) {
          registerHotspotMesh(obj, "compact-cam");
        } else if (
          name.startsWith("Dashboard") ||
          name.startsWith("AC_Vents") ||
          name.startsWith("Steering_Wheel") ||
          name.startsWith("Centre_Console") ||
          name.startsWith("Gear_Selector")
        ) {
          // Task 4: Make dashboard, steering wheel & console selectable in interior mode
          obj.userData.cockpitSelect = true;
          raycastTargets.push(obj);
        }
      });

      cabinGroup.add(cabin);
    }

    function processExteriorGLB(gltf) {
      const model = gltf.scene;
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -box.min.y + 0.01, -center.z);
      model.updateMatrixWorld(true);

      const seenWheels = new Set();
      model.traverse((obj) => {
        if (
          obj.isMesh &&
          !seenWheels.has(obj) &&
          obj.name &&
          (/^(Tire|esr cs1 gloss black)/i.test(obj.name) ||
            /^(Object_144|Object_146|Object_147|Object_149|Object_151|Object_152|Object_154|Object_156|Object_157|Object_159|Object_161|Object_162)$/i.test(obj.name))
        ) {
          seenWheels.add(obj);
          const gBox = obj.geometry ? (obj.geometry.computeBoundingBox(), obj.geometry.boundingBox) : null;
          let axis = "z";
          if (gBox) {
            const s = gBox.getSize(new THREE.Vector3());
            axis = s.x <= s.y && s.x <= s.z ? "x" : s.y <= s.z ? "y" : "z";
          }
          wheelNodes.push({ obj, axis });
        }

        if (!obj.isMesh) return;
        const matName = (obj.material && obj.material.name) || "";
        const nodeName = obj.name || "";

        // Cap anisotropy & disable slow transmission pass on ALL exterior glass/lenses
        if (obj.material) {
          ["map", "normalMap", "roughnessMap", "metalnessMap"].forEach((k) => {
            if (obj.material[k]) obj.material[k].anisotropy = 2;
          });
          if ("transmission" in obj.material && obj.material.transmission > 0) {
            obj.material.transmission = 0;
            obj.material.transparent = true;
            obj.material.opacity = Math.max(0.32, obj.material.opacity || 0.38);
            obj.material.roughness = 0.08;
            obj.material.envMapIntensity = 1.5;
          }
        }

        // Cast shadows only from main body & tires (skip intricate rim spokes for fast shadow pass)
        const isRimSpokes = /^(Object_146|Object_147|Object_151|Object_152|Object_156|Object_157|Object_161|Object_162)$/.test(nodeName);
        obj.castShadow = !isRimSpokes && nodeName !== "Object_93";
        obj.receiveShadow = true;

        if (nodeName === "Object_93" || matName === "TEX.017") {
          windowGlassMesh = obj;
          registerHotspotMesh(obj, "car-windows");
          return;
        }

        if (
          nodeName === "Object_78" ||
          nodeName === "Object_120" ||
          matName === "TEX.013" ||
          matName === "TEX.025"
        ) {
          headlightMeshes.push(obj);
          registerHotspotMesh(obj, "led-headlights");
          return;
        }

        exteriorBodyMeshes.push(obj);
        if (obj.material && !obj.material.userData._origBodySaved) {
          obj.material = obj.material.clone();
          obj.material.userData._origBodySaved = true;
          obj.material.userData._origOpacity = obj.material.opacity ?? 1;
          obj.material.userData._origTransparent = Boolean(obj.material.transparent);
          obj.material.userData._origDepthWrite = obj.material.depthWrite !== false;
        }
      });

      const hlLensMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false });
      [-0.68, 0.68].forEach((hx) => {
        const hlHit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.36), hlLensMat);
        hlHit.position.set(hx, 0.72, 2.20);
        registerHotspotMesh(hlHit, "led-headlights");
        carRoot.add(hlHit);
      });

      glbGroup.add(model);
    }

    function loadModels() {
      if (modelsLoaded || modelsLoading) return;
      modelsLoading = true;
      if (errorEl) errorEl.hidden = true;
      if (loaderEl) loaderEl.hidden = false;
      if (loaderText) loaderText.textContent = "Streaming exterior & cabin 3D models...";

      const loader = new GLTFLoader();
      let extPct = 0;
      let cabPct = 0;
      const syncProgress = () => {
        const total = Math.min(100, Math.round(extPct * 0.85 + cabPct * 0.15));
        if (loaderFill) loaderFill.style.transform = `scaleX(${total / 100})`;
        if (loaderPct) loaderPct.textContent = total + "%";
      };

      const loadExterior = (url) =>
        new Promise((resolve, reject) => {
          loader.load(
            url,
            resolve,
            (xhr) => {
              if (xhr.lengthComputable && xhr.total > 0) {
                extPct = (xhr.loaded / xhr.total) * 100;
                syncProgress();
              }
            },
            reject
          );
        });

      const loadCabin = new Promise((resolve, reject) => {
        loader.load(
          CABIN_URL,
          resolve,
          (xhr) => {
            if (xhr.lengthComputable && xhr.total > 0) {
              cabPct = (xhr.loaded / xhr.total) * 100;
              syncProgress();
            }
          },
          reject
        );
      });

      Promise.all([
        loadExterior(EXTERIOR_URL).catch(() => loadExterior(EXTERIOR_FALLBACK_URL)),
        loadCabin
      ])
        .then(([extGltf, cabGltf]) => {
          modelsLoaded = true;
          modelsLoading = false;
          processExteriorGLB(extGltf);
          processCabinGLB(cabGltf);
          apply3DCustomisationUpdates();
          // Render shadow map once after models mount
          renderer.shadowMap.needsUpdate = true;
          if (loaderEl) loaderEl.hidden = true;
          if (assetNoteText) {
            assetNoteText.textContent =
              "360° Drag · Scroll to Drive · Click any interior or exterior component (Dashboard, Seats, Speakers, Windows, Headlights)";
          }
          renderHotspotPins();
        })
        .catch((err) => {
          modelsLoading = false;
          if (loaderEl) loaderEl.hidden = true;
          if (errorEl) {
            errorEl.hidden = false;
            if (errorMsgEl) {
              errorMsgEl.textContent = "Failed to load 3D models (" + ((err && err.message) || "network error") + ").";
            }
          }
        });
    }

    if (retryBtn) retryBtn.addEventListener("click", loadModels);

    // -------------------------------------------------------------------------
    // 9. X-Ray Body Transition & Damped Camera Transitions
    // -------------------------------------------------------------------------
    function setXrayBody(enabled) {
      state.xrayBody = Boolean(enabled);
      if (btnXray) btnXray.classList.toggle("is-active", state.xrayBody);
      interiorLight.intensity = state.xrayBody || state.viewMode === "interior" ? 1.25 : 0.0;

      exteriorBodyMeshes.forEach((mesh) => {
        const mat = mesh.material;
        if (!mat || !mat.userData._origBodySaved) return;
        const targetOpacity = state.xrayBody ? 0.13 : mat.userData._origOpacity;
        if (window.gsap) {
          if (state.xrayBody) {
            mat.transparent = true;
            mat.depthWrite = false;
          }
          window.gsap.to(mat, {
            opacity: targetOpacity,
            duration: reducedMotion ? 0 : 0.45,
            ease: "power2.out",
            onComplete: () => {
              if (!state.xrayBody) {
                mat.transparent = mat.userData._origTransparent;
                mat.depthWrite = mat.userData._origDepthWrite;
              }
              renderer.shadowMap.needsUpdate = true;
            }
          });
        } else {
          mat.transparent = state.xrayBody ? true : mat.userData._origTransparent;
          mat.depthWrite = state.xrayBody ? false : mat.userData._origDepthWrite;
          mat.opacity = targetOpacity;
          renderer.shadowMap.needsUpdate = true;
        }
      });
      apply3DCustomisationUpdates();
    }

    function moveCameraTo(pos, target) {
      scrollCamState.active = false;
      if (reducedMotion) {
        camAnim.active = false;
        camera.position.copy(pos);
        controls.target.copy(target);
        controls.update();
      } else {
        camAnim.pos.copy(pos);
        camAnim.target.copy(target);
        camAnim.active = true;
      }
    }

    let targetFov = 40;

    function setViewMode(mode, customCam) {
      state.viewMode = mode;
      const isInterior = mode === "interior";
      if (btnExterior) btnExterior.classList.toggle("is-active", !isInterior);
      if (btnInterior) btnInterior.classList.toggle("is-active", isInterior);
      if (cabinBarEl) cabinBarEl.hidden = !isInterior;

      targetFov = isInterior ? 54 : 40;
      controls.enableZoom = isInterior;

      if (isInterior) {
        state.autoOrbit = false;
        setXrayBody(true);
        controls.minDistance = 0.28;
        controls.maxDistance = 1.65;
        controls.maxPolarAngle = Math.PI * 0.65;
        if (!customCam) {
          moveCameraTo(CABIN_VIEWS.cockpit.camPos, CABIN_VIEWS.cockpit.camTarget);
          containerEl.querySelectorAll(".sr3d-cv-btn").forEach((b) => {
            b.classList.toggle("is-active", b.getAttribute("data-cabin-view") === "cockpit");
          });
        }
      } else {
        setXrayBody(false);
        controls.minDistance = 1.65;
        controls.maxDistance = 9.0;
        controls.maxPolarAngle = Math.PI * 0.49;
        if (!customCam) {
          state.selectedHotspotId = null;
          syncHotspotHighlight();
          if (customPanel) customPanel.hidden = true;
          containerEl.querySelectorAll(".sr3d-hs-pill").forEach((pill) => pill.classList.remove("is-active"));
          moveCameraTo(new THREE.Vector3(4.1, 1.75, 4.35), new THREE.Vector3(0, 0.72, 0));
        }
      }
    }

    // -------------------------------------------------------------------------
    // 10. Throttled Raycasting, Hover Highlight & Hotspot Selection
    // -------------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let pointerDownPos = null;
    let isPointerDown = false;
    let lastRaycastAt = 0;
    let lastHighlightedId = null;

    function applyGoldHighlight(hotspotId, active) {
      const meshes = hotspotMeshMap.get(hotspotId) || [];
      const hs = HOTSPOTS.find((h) => h.id === hotspotId);
      const isInterior = hs && hs.zone === "interior";
      meshes.forEach((m) => {
        if (!m.material || m.userData.isScreen) return;
        if (active) {
          m.material.emissive = new THREE.Color(isInterior ? 0xc89a28 : 0xffcf40);
          m.material.emissiveIntensity = isInterior ? 0.14 : 0.45;
        } else {
          if (m.userData._origEmissive) m.material.emissive.copy(m.userData._origEmissive);
          m.material.emissiveIntensity = m.userData._origEmissiveIntensity || 0;
        }
      });
    }

    function syncHotspotHighlight() {
      const targetId = state.hoveredHotspotId || state.selectedHotspotId;
      if (lastHighlightedId && lastHighlightedId !== targetId) {
        applyGoldHighlight(lastHighlightedId, false);
        apply3DCustomisationUpdates();
      }
      if (targetId) applyGoldHighlight(targetId, true);
      lastHighlightedId = targetId;
    }

    function pickHit(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return null;
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (!hits.length) return null;

      for (const hit of hits) {
        const obj = hit.object;
        if (obj.userData.hotspotId) {
          const hs = HOTSPOTS.find((h) => h.id === obj.userData.hotspotId);
          if (hs) {
            if (state.viewMode === "interior" && hs.zone === "exterior" && hits.length > 1) continue;
            return { type: "hotspot", hotspot: hs };
          }
        }
        if (obj.userData.cockpitSelect && state.viewMode === "interior") {
          return { type: "cockpit", meshName: obj.name };
        }
      }
      return null;
    }

    canvas.addEventListener("pointermove", (e) => {
      if (isPointerDown) return; // Zero raycast overhead while orbiting!
      const now = performance.now();
      if (now - lastRaycastAt < 34) return;
      lastRaycastAt = now;

      const picked = pickHit(e.clientX, e.clientY);
      const hs = picked && picked.type === "hotspot" ? picked.hotspot : null;
      const nextId = hs ? hs.id : null;

      if (nextId !== state.hoveredHotspotId) {
        state.hoveredHotspotId = nextId;
        syncHotspotHighlight();
        canvas.style.cursor = picked ? "pointer" : "grab";
      }

      if (picked && hoverTip && hoverTitle) {
        const rect = canvasWrap.getBoundingClientRect();
        hoverTitle.textContent = hs ? `${hs.num} · ${hs.name.toUpperCase()}` : "COCKPIT & DASHBOARD";
        hoverTip.style.left = Math.min(rect.width - 210, Math.max(12, e.clientX - rect.left + 16)) + "px";
        hoverTip.style.top = Math.max(12, e.clientY - rect.top - 18) + "px";
        hoverTip.hidden = false;
      } else if (hoverTip && !hoverTip.hidden) {
        hoverTip.hidden = true;
      }
    });

    canvas.addEventListener("pointerleave", () => {
      isPointerDown = false;
      state.hoveredHotspotId = null;
      if (hoverTip) hoverTip.hidden = true;
      syncHotspotHighlight();
    });

    canvas.addEventListener("pointerdown", (e) => {
      isPointerDown = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (hoverTip) hoverTip.hidden = true;
    });

    canvas.addEventListener("pointerup", (e) => {
      isPointerDown = false;
      if (!pointerDownPos) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dist > 6) return;
      const picked = pickHit(e.clientX, e.clientY);
      if (picked && picked.type === "hotspot") {
        selectHotspot(picked.hotspot.id);
      } else if (picked && picked.type === "cockpit") {
        setViewMode("interior", true);
        moveCameraTo(DASHBOARD_FOCUS.camPos, DASHBOARD_FOCUS.camTarget);
        selectHotspot("android-infotainment");
      }
    });

    // Projected 2D indicator pins with dirty-checking (zero idle DOM writes!)
    const pinButtons = new Map();
    const pinCache = new Map();
    function renderHotspotPins() {
      if (!pinsLayer) return;
      pinsLayer.innerHTML = "";
      pinButtons.clear();
      pinCache.clear();
      HOTSPOTS.forEach((hs) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sr3d-pin";
        btn.setAttribute("aria-label", "Inspect " + hs.name);
        btn.innerHTML = `<span class="sr3d-pin-ring"></span><span class="sr3d-pin-dot"></span><span class="sr3d-pin-tag">${escapeHtml(hs.shortName)}</span>`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          selectHotspot(hs.id);
        });
        pinsLayer.appendChild(btn);
        pinButtons.set(hs.id, btn);
        pinCache.set(hs.id, { x: -999, y: -999, op: "", sel: false });
      });
    }
    renderHotspotPins();

    const _projVec = new THREE.Vector3();
    let lastCamSig = "";
    function updateProjectedPins(force) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 10 || h < 10) return;

      const sig =
        camera.position.x.toFixed(3) +
        "," +
        camera.position.y.toFixed(3) +
        "," +
        camera.position.z.toFixed(3) +
        "|" +
        controls.target.x.toFixed(3) +
        "," +
        controls.target.y.toFixed(3) +
        "|" +
        state.viewMode +
        "|" +
        (state.selectedHotspotId || "");
      if (!force && sig === lastCamSig) return;
      lastCamSig = sig;

      HOTSPOTS.forEach((hs) => {
        const btn = pinButtons.get(hs.id);
        const cache = pinCache.get(hs.id);
        if (!btn || !cache) return;

        _projVec.copy(hs.anchor).applyMatrix4(carRoot.matrixWorld).project(camera);
        if (_projVec.z > 1 || _projVec.z < -1) {
          if (cache.op !== "0") {
            cache.op = "0";
            btn.style.opacity = "0";
            btn.style.pointerEvents = "none";
          }
          return;
        }
        const x = Math.round((_projVec.x * 0.5 + 0.5) * w * 2) * 0.5;
        const y = Math.round((-_projVec.y * 0.5 + 0.5) * h * 2) * 0.5;
        const op = state.viewMode === "interior" && hs.zone !== "interior" ? "0.18" : "1";
        const sel = state.selectedHotspotId === hs.id;

        if (cache.x !== x || cache.y !== y) {
          cache.x = x;
          cache.y = y;
          btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }
        if (cache.op !== op) {
          cache.op = op;
          btn.style.opacity = op;
          btn.style.pointerEvents = "auto";
        }
        if (cache.sel !== sel) {
          cache.sel = sel;
          btn.classList.toggle("is-selected", sel);
        }
      });
    }

    // -------------------------------------------------------------------------
    // 11. Reusable Product Customisation Panel
    // -------------------------------------------------------------------------
    function updateSummaryBadge() {
      if (summaryCountBadge) summaryCountBadge.textContent = String(state.configuredIds.size);
    }
    updateSummaryBadge();

    function selectHotspot(hotspotId) {
      const hs = HOTSPOTS.find((h) => h.id === hotspotId);
      if (!hs) return;

      state.selectedHotspotId = hs.id;
      state.userInteracted = true;
      state.autoOrbit = false;
      syncHotspotHighlight();
      updateProjectedPins(true);

      containerEl.querySelectorAll(".sr3d-hs-pill").forEach((pill) => {
        pill.classList.toggle("is-active", pill.getAttribute("data-hs-id") === hs.id);
      });

      if (hs.zone === "interior") {
        setViewMode("interior", true);
        moveCameraTo(hs.camPos, hs.camTarget);
      } else {
        setViewMode("exterior", true);
        moveCameraTo(hs.camPos, hs.camTarget);
      }

      if (summaryPanel) summaryPanel.hidden = true;
      renderCustomisationPanel(hs);
      if (customPanel) customPanel.hidden = false;
    }

    function renderCustomisationPanel(hs) {
      if (!customPanelBody) return;
      if (customPanelKicker) customPanelKicker.textContent = `${hs.num} · ${hs.zone.toUpperCase()} ACCESSORY`;
      if (customPanelTitle) customPanelTitle.textContent = hs.name.toUpperCase();

      const matches = findCatalogueMatches(hs);
      const sel = state.selections[hs.id] || {};
      const activeSku = matches.find((m) => m.id === sel.skuId) || matches[0] || null;
      if (activeSku && !sel.skuId) sel.skuId = activeSku.id;

      const seatColObj = SEAT_COLORS.find((c) => c.id === sel.colorId) || SEAT_COLORS[0];
      const leadImg =
        hs.id === "seat-covers"
          ? seatColObj.preview
          : (activeSku && activeSku.image) || hs.fallbackImage || "";

      const priceBadge =
        activeSku && activeSku.pricePaise > 0
          ? `<span class="sr3d-price-val">${escapeHtml(store ? store.formatINR(activeSku.pricePaise) : "₹" + activeSku.pricePaise / 100)}</span>`
          : hs.id === "seat-covers"
            ? `<span class="sr3d-price-enquiry">STUDIO PRICING GUIDE: from ₹8,000 (Hatch/Sedan) · from ₹15,000 (SUV) — Exact Quote on Enquiry</span>`
            : `<span class="sr3d-price-enquiry">PRICE ON ENQUIRY (No published SKU price in catalogue)</span>`;

      let customControlsHtml = "";

      if (hs.customType === "seats") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">SEAT COVER COLOUR (LIVE 3D)</span>
            <div class="sr3d-swatch-row">
              ${SEAT_COLORS.map(
                (c) => `
                <button type="button" class="sr3d-swatch ${sel.colorId === c.id ? "is-active" : ""}" data-seat-color="${escapeHtml(c.id)}" title="${escapeHtml(c.label)}">
                  <span class="sr3d-swatch-dot" style="background:${escapeHtml(c.hex)}"></span>
                  <span>${escapeHtml(c.label)}</span>
                </button>`
              ).join("")}
            </div>
          </div>
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">MATERIAL</span>
            <div class="sr3d-chip-row">
              ${SEAT_MATERIALS.map(
                (m) => `<button type="button" class="sr3d-chip ${sel.materialId === m.id ? "is-active" : ""}" data-seat-mat="${escapeHtml(m.id)}">${escapeHtml(m.label)}</button>`
              ).join("")}
            </div>
          </div>
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">STITCHING OPTION</span>
            <div class="sr3d-chip-row">
              ${SEAT_STITCHINGS.map(
                (st) => `<button type="button" class="sr3d-chip ${sel.stitchingId === st.id ? "is-active" : ""}" data-seat-stitch="${escapeHtml(st.id)}">${escapeHtml(st.label)}</button>`
              ).join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "headlights") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">BEAM &amp; COLOUR TEMPERATURE (LIVE 3D)</span>
            <div class="sr3d-chip-row">
              ${hs.options.beamStyles
                .map(
                  (b) =>
                    `<button type="button" class="sr3d-chip ${sel.beamId === b.id ? "is-active" : ""}" data-hl-beam="${escapeHtml(b.id)}">${escapeHtml(b.label)}</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "windows") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">CERAMIC FILM TINT SHADE (LIVE 3D GLASS)</span>
            <div class="sr3d-chip-row">
              ${hs.options.shades
                .map(
                  (sh) =>
                    `<button type="button" class="sr3d-chip ${sel.shadeId === sh.id ? "is-active" : ""}" data-win-shade="${escapeHtml(sh.id)}">${escapeHtml(sh.label)} (${escapeHtml(sh.vlt)})</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "infotainment") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">SCREEN SIZE (LIVE DASH PREVIEW)</span>
            <div class="sr3d-chip-row">
              ${hs.options.sizes
                .map(
                  (sz) =>
                    `<button type="button" class="sr3d-chip ${sel.sizeId === sz.id ? "is-active" : ""}" data-info-size="${escapeHtml(sz.id)}">${escapeHtml(sz.label)}</button>`
                )
                .join("")}
            </div>
          </div>
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">DISPLAY PREVIEW MODE</span>
            <div class="sr3d-chip-row">
              ${hs.options.uiModes
                .map(
                  (um) =>
                    `<button type="button" class="sr3d-chip ${sel.uiModeId === um.id ? "is-active" : ""}" data-info-mode="${escapeHtml(um.id)}">${escapeHtml(um.label)}</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "cluster") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">CLUSTER DISPLAY THEME (LIVE 3D PREVIEW)</span>
            <div class="sr3d-chip-row">
              ${hs.options.themes
                .map(
                  (th) =>
                    `<button type="button" class="sr3d-chip ${sel.themeId === th.id ? "is-active" : ""}" data-clus-theme="${escapeHtml(th.id)}">${escapeHtml(th.label)}</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "mirror") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">MIRROR DISPLAY OPTION (LIVE 3D PREVIEW)</span>
            <div class="sr3d-chip-row">
              ${hs.options.modes
                .map(
                  (md) =>
                    `<button type="button" class="sr3d-chip ${sel.modeId === md.id ? "is-active" : ""}" data-mir-mode="${escapeHtml(md.id)}">${escapeHtml(md.label)}</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "audio") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">DRIVER SPECIFICATION</span>
            <p class="sr3d-spec-note">${escapeHtml(hs.audioRole || "")}</p>
          </div>
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">TRIM FINISH (LIVE 3D POD)</span>
            <div class="sr3d-chip-row">
              ${hs.options.finishes
                .map(
                  (fn) =>
                    `<button type="button" class="sr3d-chip ${sel.finishId === fn.id ? "is-active" : ""}" data-audio-finish="${escapeHtml(fn.id)}">${escapeHtml(fn.label)}</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "crossover") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">CROSSOVER CONFIGURATION</span>
            <div class="sr3d-chip-row">
              ${hs.options.configs
                .map(
                  (cf) =>
                    `<button type="button" class="sr3d-chip ${sel.configId === cf.id ? "is-active" : ""}" data-xover-cfg="${escapeHtml(cf.id)}">${escapeHtml(cf.label)}</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      } else if (hs.customType === "camera") {
        customControlsHtml = `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">INSTALLATION POSITION</span>
            <p class="sr3d-spec-note">${escapeHtml(hs.options.mountPos)}</p>
          </div>
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">CAMERA CONFIGURATION</span>
            <div class="sr3d-chip-row">
              ${hs.options.models
                .map(
                  (cm) =>
                    `<button type="button" class="sr3d-chip ${sel.modelId === cm.id ? "is-active" : ""}" data-cam-model="${escapeHtml(cm.id)}">${escapeHtml(cm.label)}</button>`
                )
                .join("")}
            </div>
          </div>
        `;
      }

      const modelsHtml =
        matches.length > 0
          ? `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">AVAILABLE RACEX MODELS (${matches.length})</span>
            <div class="sr3d-model-list">
              ${matches
                .map(
                  (m) => `
                <button type="button" class="sr3d-model-item ${activeSku && activeSku.id === m.id ? "is-active" : ""}" data-sku-select="${escapeHtml(m.id)}">
                  <span class="sr3d-model-name">${escapeHtml(m.name)}</span>
                  <span class="sr3d-model-price">${m.pricePaise > 0 && store ? escapeHtml(store.formatINR(m.pricePaise)) : "Enquiry"}</span>
                </button>`
                )
                .join("")}
            </div>
          </div>`
          : "";

      const specsHtml =
        activeSku && Array.isArray(activeSku.specs) && activeSku.specs.length > 0
          ? `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">SPECIFICATIONS</span>
            <ul class="sr3d-spec-list">
              ${activeSku.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
            </ul>
          </div>`
          : "";

      const compatHtml =
        activeSku && activeSku.compatibility
          ? `<div class="sr3d-opt-group"><span class="sr3d-opt-label">COMPATIBILITY</span><p class="sr3d-spec-note">${escapeHtml(activeSku.compatibility)}</p></div>`
          : "";

      const variantsHtml =
        activeSku && Array.isArray(activeSku.variants) && activeSku.variants.length > 0
          ? `
          <div class="sr3d-opt-group">
            <span class="sr3d-opt-label">AVAILABLE VARIANTS</span>
            <div class="sr3d-chip-row">
              ${activeSku.variants
                .map(
                  (v) =>
                    `<button type="button" class="sr3d-chip ${sel.variant === v ? "is-active" : ""}" data-variant-pick="${escapeHtml(v)}">${escapeHtml(v)}</button>`
                )
                .join("")}
            </div>
          </div>`
          : "";

      customPanelBody.innerHTML = `
        <div class="sr3d-asset-pill ${hs.assetSource === "GLB_MESH" ? "is-glb" : "is-kit"}">
          ${hs.assetSource === "GLB_MESH" ? "GLB 3D MESH" : "3D CABIN GLB"} · ${escapeHtml(hs.assetNote)}
        </div>

        ${leadImg ? `<div class="sr3d-prod-thumb"><img src="${escapeHtml(leadImg)}" alt="${escapeHtml(hs.name)}" /></div>` : ""}

        <div class="sr3d-price-box">${priceBadge}</div>

        ${modelsHtml}
        ${customControlsHtml}
        ${variantsHtml}
        ${specsHtml}
        ${compatHtml}

        <div class="sr3d-panel-actions">
          <button type="button" class="btn btn-gold-primary btn-full" id="sr3d-apply-build-btn">
            SELECT FOR BUILD SUMMARY
          </button>
          ${
            activeSku && activeSku.id && activeSku.stock > 0
              ? `<button type="button" class="btn btn-outline btn-full" id="sr3d-add-cart-btn" data-sku-id="${escapeHtml(activeSku.id)}">
                   ADD SKU TO GARAGE CART
                 </button>`
              : ""
          }
        </div>
      `;

      const commitSelection = (rerender = true) => {
        state.selections[hs.id] = sel;
        state.configuredIds.add(hs.id);
        updateSummaryBadge();
        apply3DCustomisationUpdates();
        if (rerender) renderCustomisationPanel(hs);
      };

      customPanelBody.querySelectorAll("[data-sku-select]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.skuId = btn.getAttribute("data-sku-select");
          const chosen = matches.find((m) => m.id === sel.skuId);
          if (chosen && chosen.variants && chosen.variants[0]) sel.variant = chosen.variants[0];
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-variant-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.variant = btn.getAttribute("data-variant-pick");
          commitSelection(true);
        });
      });

      const refreshSeatLabel = () => {
        const c = SEAT_COLORS.find((x) => x.id === sel.colorId) || SEAT_COLORS[0];
        const m = SEAT_MATERIALS.find((x) => x.id === sel.materialId) || SEAT_MATERIALS[0];
        const st = SEAT_STITCHINGS.find((x) => x.id === sel.stitchingId) || SEAT_STITCHINGS[0];
        sel.variant = `${c.label} · ${m.label} · ${st.label}`;
        commitSelection(true);
      };

      customPanelBody.querySelectorAll("[data-seat-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.colorId = btn.getAttribute("data-seat-color");
          refreshSeatLabel();
        });
      });
      customPanelBody.querySelectorAll("[data-seat-mat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.materialId = btn.getAttribute("data-seat-mat");
          refreshSeatLabel();
        });
      });
      customPanelBody.querySelectorAll("[data-seat-stitch]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.stitchingId = btn.getAttribute("data-seat-stitch");
          refreshSeatLabel();
        });
      });

      customPanelBody.querySelectorAll("[data-hl-beam]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.beamId = btn.getAttribute("data-hl-beam");
          const opt = hs.options.beamStyles.find((b) => b.id === sel.beamId);
          sel.variant = opt ? opt.label : sel.beamId;
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-win-shade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.shadeId = btn.getAttribute("data-win-shade");
          const opt = hs.options.shades.find((s) => s.id === sel.shadeId);
          sel.variant = opt ? `${opt.label} (${opt.vlt})` : sel.shadeId;
          if (sel.shadeId.startsWith("rxc")) sel.skuId = "racex-film-rxc-5yr";
          else if (sel.shadeId.startsWith("rxg")) sel.skuId = "racex-film-rxg-3yr";
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-info-size]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.sizeId = btn.getAttribute("data-info-size");
          const opt = hs.options.sizes.find((s) => s.id === sel.sizeId);
          sel.variant = `${opt ? opt.label : sel.sizeId} · ${activeSku ? activeSku.name : "Android"}`;
          commitSelection(true);
        });
      });
      customPanelBody.querySelectorAll("[data-info-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.uiModeId = btn.getAttribute("data-info-mode");
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-clus-theme]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.themeId = btn.getAttribute("data-clus-theme");
          const opt = hs.options.themes.find((t) => t.id === sel.themeId);
          sel.variant = `12.3" Curved HD IPS · ${opt ? opt.label : sel.themeId}`;
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-mir-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.modeId = btn.getAttribute("data-mir-mode");
          const opt = hs.options.modes.find((m) => m.id === sel.modeId);
          sel.variant = opt ? opt.label : sel.modeId;
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-audio-finish]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.finishId = btn.getAttribute("data-audio-finish");
          const opt = hs.options.finishes.find((f) => f.id === sel.finishId);
          sel.variant = opt ? opt.label : sel.finishId;
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-xover-cfg]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.configId = btn.getAttribute("data-xover-cfg");
          const opt = hs.options.configs.find((c) => c.id === sel.configId);
          sel.variant = opt ? opt.label : sel.configId;
          commitSelection(true);
        });
      });

      customPanelBody.querySelectorAll("[data-cam-model]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sel.modelId = btn.getAttribute("data-cam-model");
          const opt = hs.options.models.find((c) => c.id === sel.modelId);
          sel.variant = opt ? opt.label : sel.modelId;
          commitSelection(true);
        });
      });

      const applyBtn = document.getElementById("sr3d-apply-build-btn");
      if (applyBtn) {
        applyBtn.addEventListener("click", () => {
          state.configuredIds.add(hs.id);
          updateSummaryBadge();
          applyBtn.textContent = "ADDED TO BUILD SUMMARY ✓";
          window.setTimeout(() => {
            if (applyBtn) applyBtn.textContent = "SELECT FOR BUILD SUMMARY";
          }, 1500);
        });
      }

      const cartBtn = document.getElementById("sr3d-add-cart-btn");
      if (cartBtn && store) {
        cartBtn.addEventListener("click", () => {
          const skuId = cartBtn.getAttribute("data-sku-id");
          const res = store.addToCart(skuId, 1);
          if (res && res.ok) {
            cartBtn.textContent = "ADDED TO CART ✓";
            const badge = document.getElementById("nav-cart-count");
            if (badge) badge.textContent = String(store.getCartCount());
            window.dispatchEvent(new CustomEvent("racex:cart-updated"));
          } else {
            cartBtn.textContent = (res && res.reason) || "UNAVAILABLE";
          }
        });
      }
    }

    // -------------------------------------------------------------------------
    // 12. Configuration Summary & Enquiry
    // -------------------------------------------------------------------------
    function buildSummaryRows() {
      const ids = Array.from(state.configuredIds);
      const rows = [];
      let verifiedSubtotalPaise = 0;
      let enquiryOnlyCount = 0;
      const seenSkuTotals = new Set();

      ids.forEach((id) => {
        const hs = HOTSPOTS.find((h) => h.id === id);
        if (!hs) return;
        const sel = state.selections[id] || {};
        const matches = findCatalogueMatches(hs);
        const sku = matches.find((m) => m.id === sel.skuId) || null;
        let priceLabel = "Price on Enquiry";
        if (sku && sku.pricePaise > 0 && store) {
          priceLabel = store.formatINR(sku.pricePaise);
          if (!seenSkuTotals.has(sku.id)) {
            verifiedSubtotalPaise += sku.pricePaise;
            seenSkuTotals.add(sku.id);
          } else {
            priceLabel += " (Included in System)";
          }
        } else {
          enquiryOnlyCount++;
        }
        rows.push({
          id: hs.id,
          name: hs.name,
          modelName: sku ? sku.name : "Custom Studio Fitment",
          variant: sel.variant || "Standard",
          priceLabel
        });
      });

      return { rows, verifiedSubtotalPaise, enquiryOnlyCount };
    }

    function renderSummaryPanel() {
      if (!summaryBody) return;
      const { rows, verifiedSubtotalPaise, enquiryOnlyCount } = buildSummaryRows();
      const user = store && store.auth ? store.auth.getUser() : null;

      summaryBody.innerHTML = `
        <div class="sr3d-sum-list">
          ${
            rows.length === 0
              ? `<p class="sr3d-spec-note">No accessories selected yet. Click any 3D component on the car to configure it.</p>`
              : rows
                  .map(
                    (r) => `
              <div class="sr3d-sum-row">
                <div>
                  <div class="sr3d-sum-title">${escapeHtml(r.name)}</div>
                  <div class="sr3d-sum-meta">${escapeHtml(r.modelName)}</div>
                  <div class="sr3d-sum-var">${escapeHtml(r.variant)}</div>
                </div>
                <div class="sr3d-sum-right">
                  <span class="sr3d-sum-price">${escapeHtml(r.priceLabel)}</span>
                  <div class="sr3d-sum-btns">
                    <button type="button" class="sr3d-sum-edit" data-sum-edit="${escapeHtml(r.id)}">Edit</button>
                    <button type="button" class="sr3d-sum-remove" data-sum-remove="${escapeHtml(r.id)}">Remove</button>
                  </div>
                </div>
              </div>`
                  )
                  .join("")
          }
        </div>

        <div class="sr3d-sum-totals">
          <div class="sr3d-sum-total-line">
            <span>VERIFIED SKU SUBTOTAL</span>
            <strong>${store ? escapeHtml(store.formatINR(verifiedSubtotalPaise)) : "₹" + verifiedSubtotalPaise / 100}</strong>
          </div>
          ${
            enquiryOnlyCount > 0
              ? `<div class="sr3d-sum-note">+ ${enquiryOnlyCount} custom/enquiry item(s) quoted by studio after vehicle check</div>`
              : ""
          }
        </div>

        <div class="sr3d-panel-actions">
          <button type="button" class="btn btn-outline btn-full" id="sr3d-save-cfg-btn">SAVE CONFIGURATION</button>
        </div>
        <div id="sr3d-save-feedback" class="sr3d-feedback" aria-live="polite"></div>

        <form id="sr3d-enquiry-form" class="sr3d-enq-form" novalidate>
          <span class="sr3d-opt-label">SEND BUILD ENQUIRY TO RACEX STUDIO</span>
          <input type="text" id="sr3d-enq-name" class="input" placeholder="Your name" value="${escapeHtml(user ? user.name : "")}" required />
          <input type="tel" id="sr3d-enq-phone" class="input" placeholder="10-digit mobile number" maxlength="10" value="${escapeHtml(user ? user.mobile || "" : "")}" required />
          <input type="text" id="sr3d-enq-vehicle" class="input" placeholder="Vehicle make & model (e.g. Creta / Thar)" required />
          <button type="submit" class="btn btn-gold-primary btn-full" id="sr3d-send-enq-btn">SEND ENQUIRY</button>
          <div id="sr3d-enq-feedback" class="sr3d-feedback" aria-live="polite"></div>
        </form>
      `;

      summaryBody.querySelectorAll("[data-sum-edit]").forEach((btn) => {
        btn.addEventListener("click", () => selectHotspot(btn.getAttribute("data-sum-edit")));
      });

      summaryBody.querySelectorAll("[data-sum-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.configuredIds.delete(btn.getAttribute("data-sum-remove"));
          updateSummaryBadge();
          renderSummaryPanel();
        });
      });

      const saveBtn = document.getElementById("sr3d-save-cfg-btn");
      const saveFb = document.getElementById("sr3d-save-feedback");
      if (saveBtn) {
        saveBtn.addEventListener("click", () => {
          try {
            localStorage.setItem(
              CONFIG_STORAGE_KEY,
              JSON.stringify({
                savedAt: new Date().toISOString(),
                selections: state.selections,
                configuredIds: Array.from(state.configuredIds)
              })
            );
            if (saveFb) {
              saveFb.innerHTML = `<div class="inline-banner is-ok">CONFIGURATION SAVED IN BROWSER (${rows.length} ITEMS).</div>`;
            }
          } catch (_) {
            if (saveFb) saveFb.innerHTML = `<div class="inline-banner is-error">COULD NOT SAVE CONFIGURATION LOCALLY.</div>`;
          }
        });
      }

      const enqForm = document.getElementById("sr3d-enquiry-form");
      const enqFb = document.getElementById("sr3d-enq-feedback");
      if (enqForm && store) {
        enqForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const name = (document.getElementById("sr3d-enq-name").value || "").trim();
          const phone = (document.getElementById("sr3d-enq-phone").value || "").trim();
          const vehicle = (document.getElementById("sr3d-enq-vehicle").value || "").trim();
          if (name.length < 2) {
            enqFb.innerHTML = `<div class="inline-banner is-error">ENTER YOUR NAME (MIN 2 CHARACTERS).</div>`;
            return;
          }
          if (!store.validateMobile(phone)) {
            enqFb.innerHTML = `<div class="inline-banner is-error">ENTER A VALID 10-DIGIT MOBILE NUMBER.</div>`;
            return;
          }
          if (!vehicle) {
            enqFb.innerHTML = `<div class="inline-banner is-error">ENTER VEHICLE MAKE AND MODEL.</div>`;
            return;
          }

          const cleanPhone = store.normalizeMobile(phone);
          const buildSummaryText = rows
            .map((r) => `• ${r.name}: ${r.modelName} (${r.variant}) [${r.priceLabel}]`)
            .join("\n");

          const submitBtn = document.getElementById("sr3d-send-enq-btn");
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "SENDING...";
          }
          try {
            const saved = await store.submitEnquiry({
              name,
              phone: "+91 " + cleanPhone,
              vehicle,
              service: "3D Showroom Custom Build",
              requirement: buildSummaryText.slice(0, 1000),
              source: "#/3d-showroom"
            });
            const waMsg =
              `Hi ROYAL CAR ACCESSORIES,\n3D Configurator Build Enquiry:\nName: ${name}\nPhone: +91 ${cleanPhone}\nVehicle: ${vehicle}\n\nSelected Build:\n` +
              buildSummaryText;
            const waNum = (cfg.contact && cfg.contact.whatsappNumber) || "919912438876";
            window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(waMsg)}`, "_blank", "noopener,noreferrer");
            enqFb.innerHTML = `<div class="inline-banner is-ok">ENQUIRY SAVED (REF ${escapeHtml(saved && saved.id ? saved.id.slice(0, 8).toUpperCase() : "OK")}) &amp; WHATSAPP OPENED.</div>`;
          } catch (err) {
            enqFb.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT REACH BACKEND API.")}</div>`;
          } finally {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = "SEND ENQUIRY";
            }
          }
        });
      }
    }

    // -------------------------------------------------------------------------
    // 13. Controls, Damped ScrollTrigger & Adaptive Animation Loop
    // -------------------------------------------------------------------------
    controls.addEventListener("start", () => {
      state.userInteracted = true;
      state.autoOrbit = false;
      camAnim.active = false;
      scrollCamState.active = false;
    });

    if (btnExterior) btnExterior.addEventListener("click", () => setViewMode("exterior"));
    const camResetBtn = document.getElementById("sr3d-btn-cam-reset");
    if (camResetBtn) {
      camResetBtn.addEventListener("click", () => {
        const view = state.viewMode === "interior" ? CABIN_VIEWS.cockpit : { camPos: new THREE.Vector3(4.1, 1.75, 4.35), camTarget: new THREE.Vector3(0, 0.72, 0) };
        moveCameraTo(view.camPos, view.camTarget);
      });
    }
    if (btnInterior) btnInterior.addEventListener("click", () => setViewMode("interior"));
    if (returnExtBtn) returnExtBtn.addEventListener("click", () => setViewMode("exterior"));
    if (btnXray) btnXray.addEventListener("click", () => setXrayBody(!state.xrayBody));
    if (btnDrive) {
      btnDrive.addEventListener("click", () => {
        state.driving = !state.driving;
        btnDrive.classList.toggle("is-active", state.driving);
      });
    }

    const elevations = [1.05, 1.85, 2.95, 0.72];
    let elevIdx = 1;
    const _tmpDir = new THREE.Vector3();
    if (btnElevate) {
      btnElevate.addEventListener("click", () => {
        elevIdx = (elevIdx + 1) % elevations.length;
        _tmpDir.copy(camera.position);
        _tmpDir.y = elevations[elevIdx];
        moveCameraTo(_tmpDir, controls.target);
      });
    }

    function zoomCameraBy(factor) {
      _tmpDir.copy(camera.position).sub(controls.target);
      const nextLen = Math.max(controls.minDistance, Math.min(controls.maxDistance, _tmpDir.length() * factor));
      _tmpDir.setLength(nextLen);
      moveCameraTo(_tmpDir.add(controls.target), controls.target);
    }
    if (btnZoomIn) btnZoomIn.addEventListener("click", () => zoomCameraBy(0.78));
    if (btnZoomOut) btnZoomOut.addEventListener("click", () => zoomCameraBy(1.25));

    canvas.addEventListener(
      "wheel",
      (e) => {
        if (state.viewMode === "interior" || e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoomCameraBy(e.deltaY > 0 ? 1.10 : 0.90);
        }
      },
      { passive: false }
    );

    if (btnSummary) {
      btnSummary.addEventListener("click", () => {
        if (customPanel) customPanel.hidden = true;
        renderSummaryPanel();
        if (summaryPanel) summaryPanel.hidden = !summaryPanel.hidden;
      });
    }

    const closeCustomBtn = document.getElementById("sr3d-panel-close");
    if (closeCustomBtn) {
      closeCustomBtn.addEventListener("click", () => {
        if (customPanel) customPanel.hidden = true;
        state.selectedHotspotId = null;
        syncHotspotHighlight();
        updateProjectedPins(true);
      });
    }
    const closeSumBtn = document.getElementById("sr3d-summary-close");
    if (closeSumBtn) {
      closeSumBtn.addEventListener("click", () => {
        if (summaryPanel) summaryPanel.hidden = true;
      });
    }

    containerEl.querySelectorAll(".sr3d-hs-pill").forEach((pill) => {
      pill.addEventListener("click", () => selectHotspot(pill.getAttribute("data-hs-id")));
    });

    containerEl.querySelectorAll("[data-cabin-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-cabin-view");
        const view = CABIN_VIEWS[key];
        if (!view) return;
        containerEl.querySelectorAll("[data-cabin-view]").forEach((b) => b.classList.toggle("is-active", b === btn));
        setViewMode("interior", true);
        moveCameraTo(view.camPos, view.camTarget);
      });
    });

    // GSAP ScrollTrigger: Damped scroll-camera target (zero jitter or direct snapping!)
    let scrollTriggerInst = null;
    let lastScrollProg = 0;
    let scrollWheelVelocity = 0;
    const progressFillEl = document.getElementById("dismantle-progress-fill");
    const sectionEl = document.getElementById("section-dismantle");

    if (window.gsap && window.ScrollTrigger && sectionEl && !reducedMotion) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      scrollTriggerInst = window.ScrollTrigger.create({
        trigger: sectionEl,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          if (progressFillEl) progressFillEl.style.transform = `scaleX(${p})`;
          const delta = p - lastScrollProg;
          lastScrollProg = p;
          scrollWheelVelocity = delta * 36;

          if (self.isActive && !state.userInteracted && state.viewMode === "exterior" && !state.selectedHotspotId) {
            const angle = Math.PI * 0.24 + p * Math.PI * 1.45;
            const radius = 5.65 - Math.sin(p * Math.PI) * 0.9;
            const elev = 1.65 + Math.sin(p * Math.PI * 1.5) * 0.55;
            scrollCamState.pos.set(Math.sin(angle) * radius, elev, Math.cos(angle) * radius);
            scrollCamState.target.set(0, 0.72, 0);
            scrollCamState.active = true;
          } else {
            scrollCamState.active = false;
          }
        }
      });
    }

    // Pause animation loop completely when offscreen!
    let disposed = false;
    let rafHandle = null;
    let isSectionVisible = false;
    let prevTs = performance.now();

    function startLoop() {
      if (disposed || rafHandle !== null) return;
      prevTs = performance.now();
      rafHandle = requestAnimationFrame(animate);
    }

    function stopLoop() {
      if (rafHandle !== null) {
        cancelAnimationFrame(rafHandle);
        rafHandle = null;
      }
    }

    const visObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSectionVisible = entry.isIntersecting;
          if (isSectionVisible) {
            if (!modelsLoaded && !modelsLoading) loadModels();
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { rootMargin: "700px 0px" }
    );
    visObs.observe(sectionEl || containerEl);

    const onProductsReady = () => {
      if (state.selectedHotspotId && customPanel && !customPanel.hidden) {
        const hs = HOTSPOTS.find((h) => h.id === state.selectedHotspotId);
        if (hs) renderCustomisationPanel(hs);
      }
    };
    window.addEventListener("racex:products-ready", onProductsReady);

    function syncSize() {
      const w = canvasWrap.clientWidth || window.innerWidth;
      const h = canvasWrap.clientHeight || window.innerHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      updateProjectedPins(true);
    }
    syncSize();
    const resizeObs = new ResizeObserver(syncSize);
    resizeObs.observe(canvasWrap);

    // Adaptive quality monitor (steps down DPR if consecutive frames exceed 28ms)
    let slowFrames = 0;

    function animate(ts) {
      if (disposed || !isSectionVisible) {
        rafHandle = null;
        return;
      }
      rafHandle = requestAnimationFrame(animate);

      const frameMs = ts - prevTs;
      const dt = Math.min(0.05, Math.max(0.001, frameMs / 1000));
      prevTs = ts;

      if (frameMs > 28 && frameMs < 200) {
        slowFrames++;
        if (slowFrames >= 24 && currentDpr > 1.0) {
          currentDpr = Math.max(0.95, currentDpr - 0.25);
          renderer.setPixelRatio(currentDpr);
          syncSize();
          slowFrames = 0;
        }
      } else {
        slowFrames = 0;
      }

      // Smooth damped camera transition (hotspot focus / elevation / view reset / scroll scrub)
      if (camAnim.active) {
        const alpha = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(camAnim.pos, alpha);
        controls.target.lerp(camAnim.target, alpha);
        if (camera.position.distanceToSquared(camAnim.pos) < 0.0004 && controls.target.distanceToSquared(camAnim.target) < 0.0004) {
          camera.position.copy(camAnim.pos);
          controls.target.copy(camAnim.target);
          camAnim.active = false;
        }
      } else if (scrollCamState.active && !state.userInteracted && state.viewMode === "exterior") {
        const alpha = 1 - Math.exp(-8.5 * dt);
        camera.position.lerp(scrollCamState.pos, alpha);
        controls.target.lerp(scrollCamState.target, alpha);
      }

      controls.autoRotate = Boolean(
        state.autoOrbit &&
          !state.userInteracted &&
          !scrollCamState.active &&
          !camAnim.active &&
          state.viewMode === "exterior" &&
          !reducedMotion
      );
      controls.autoRotateSpeed = 0.9;

      // Wheel rotation during driving mode or scroll scrub
      const spin = (state.driving ? dt * 5.2 : 0) + scrollWheelVelocity;
      scrollWheelVelocity *= 0.88;
      if (Math.abs(spin) > 0.0001) {
        for (let i = 0; i < wheelNodes.length; i++) {
          const w = wheelNodes[i];
          w.obj.rotation[w.axis] += spin;
        }
      }

      controls.update();

      // Smooth interior/exterior FOV transition
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-8.0 * dt));
        camera.updateProjectionMatrix();
      }

      // Prevent interior camera from clipping through door cards, roof, windshield or rear bulkhead
      if (state.viewMode === "interior") {
        camera.position.x = Math.max(-0.58, Math.min(0.58, camera.position.x));
        camera.position.y = Math.max(0.58, Math.min(1.17, camera.position.y));
        camera.position.z = Math.max(-1.02, Math.min(0.52, camera.position.z));
        controls.target.x = Math.max(-0.65, Math.min(0.65, controls.target.x));
        controls.target.y = Math.max(0.35, Math.min(1.15, controls.target.y));
        controls.target.z = Math.max(-1.15, Math.min(0.65, controls.target.z));
      }

      updateProjectedPins(false);
      renderer.render(scene, camera);
    }

    // Proper full Three.js resource disposal
    function disposeScene() {
      disposed = true;
      stopLoop();
      visObs.disconnect();
      resizeObs.disconnect();
      window.removeEventListener("racex:products-ready", onProductsReady);
      if (scrollTriggerInst) scrollTriggerInst.kill();
      controls.dispose();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap"].forEach((k) => {
              if (m[k]) m[k].dispose();
            });
            m.dispose();
          });
        }
      });

      if (cabinRefs.infoScreenTex) cabinRefs.infoScreenTex.tex.dispose();
      if (cabinRefs.clusterTex) cabinRefs.clusterTex.tex.dispose();
      if (cabinRefs.mirrorTex) cabinRefs.mirrorTex.tex.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
    }

    return {
      dispose: disposeScene,
      selectHotspot,
      setViewMode,
      getState: () => state
    };
  }

  window.RACEX_SHOWROOM_3D = {
    mount: mountShowroom,
    HOTSPOTS
  };
  window.dispatchEvent(new CustomEvent("racex:showroom3d-ready"));
})();
