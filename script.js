let PROJECTS = [];

const ARTWORK_TYPES = ["grid", "layers", "rings", "bars", "wave", "frame"];
const GRID_SIZE = 56;
const TRACER_COLORS = [
  { stroke: "255, 69, 58", glow: "#ff453a" },
  { stroke: "59, 130, 246", glow: "#3b82f6" },
  { stroke: "34, 197, 94", glow: "#22c55e" },
  { stroke: "250, 204, 21", glow: "#facc15" }
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "title", label: "A–Z" }
];

const POPUP_VISIBLE_MS = 10000;
const POPUP_HIDDEN_MS = 5000;
const STORAGE_KEY_BOOKMARKS = "vignesh_capstone_bookmarks_v1";

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BOOKMARKS);
    const parsed = JSON.parse(raw || "[]");
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
}

const state = {
  category: "All",
  tag: "All",
  search: "",
  sort: "newest",
  savedOnly: false,
  tagsOpen: false,
  savedIds: loadSavedIds(),
  activeProjectIndex: -1,
  galleryIndex: 0,
  lastFocusedEl: null,
  hasRevealedCards: false
};

const headerEl = document.querySelector(".site-header");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const mobileNavDrawer = document.getElementById("mobileNavDrawer");
const filterPillsEl = document.getElementById("filterPills");
const tagFilterBarEl = document.getElementById("tagFilterBar");
const tagsToggleBtn = document.getElementById("tagsToggleBtn");
const savedFilterBtn = document.getElementById("savedFilterBtn");
const savedCountEl = document.getElementById("savedCount");
const sortSelectEl = document.getElementById("sortSelect");
const filterDropdownBtn = document.getElementById("filterDropdownBtn");
const filterDropdownLabel = document.getElementById("filterDropdownLabel");
const filterDropdownMenu = document.getElementById("filterDropdownMenu");
const searchInputEl = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const pinnedSectionEl = document.getElementById("pinnedSection");
const pinnedGridEl = document.getElementById("pinnedGrid");
const projectsGridEl = document.getElementById("projectsGrid");
const emptyStateEl = document.getElementById("emptyState");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const resultCountEl = document.getElementById("resultCount");
const tracerCanvasEl = document.getElementById("gridTracers");
const copyEmailBtn = document.getElementById("copyEmailBtn");
const toastEl = document.getElementById("toast");

const portfolioPopupEl = document.getElementById("portfolioPopup");
const portfolioPopupCloseEl = document.getElementById("portfolioPopupClose");
const portfolioPopupCopyEl = document.getElementById("portfolioPopupCopy");
const portfolioPopupBarEl = document.getElementById("portfolioPopupBar");

const modalEl = document.getElementById("projectModal");
const modalSurfaceEl = document.getElementById("modalSurface");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalPrevBtn = document.getElementById("modalPrevBtn");
const modalNextBtn = document.getElementById("modalNextBtn");
const modalBookmarkBtn = document.getElementById("modalBookmarkBtn");
const modalCopyLinkBtn = document.getElementById("modalCopyLinkBtn");
const modalDotEl = document.getElementById("modalDot");
const modalCategoryEl = document.getElementById("modalCategory");
const modalStatusEl = document.getElementById("modalStatus");
const modalYearEl = document.getElementById("modalYear");
const modalPreviewEl = document.getElementById("modalPreview");
const modalGalleryControlsEl = document.getElementById("modalGalleryControls");
const modalThumbsEl = document.getElementById("modalThumbs");
const galleryPrevBtn = document.getElementById("galleryPrevBtn");
const galleryNextBtn = document.getElementById("galleryNextBtn");
const modalLogoEl = document.getElementById("modalLogo");
const modalTitleEl = document.getElementById("modalTitle");
const modalDescriptionEl = document.getElementById("modalDescription");
const modalCaseStudyEl = document.getElementById("modalCaseStudy");
const modalProblemEl = document.getElementById("modalProblem");
const modalArchitectureEl = document.getElementById("modalArchitecture");
const modalOutcomeEl = document.getElementById("modalOutcome");
const modalHighlightsEl = document.getElementById("modalHighlights");
const modalTagsEl = document.getElementById("modalTags");
const modalLiveLinkEl = document.getElementById("modalLiveLink");
const modalRepoLinkEl = document.getElementById("modalRepoLink");
const currentYearEl = document.getElementById("currentYear");

let toastTimer = null;
let popupCycleTimer = null;
let popupHideAnimTimer = null;
let popupDismissed = false;

function getProjectKey(project) {
  return String(project?.id ?? project?.title ?? "");
}

function saveBookmarks() {
  try {
    localStorage.setItem(STORAGE_KEY_BOOKMARKS, JSON.stringify([...state.savedIds]));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

function updateSavedCount() {
  if (savedCountEl) savedCountEl.textContent = String(state.savedIds.size);
  if (savedFilterBtn) {
    savedFilterBtn.classList.toggle("is-active", state.savedOnly);
    savedFilterBtn.setAttribute("aria-pressed", String(state.savedOnly));
  }
}

function toggleBookmark(project) {
  const key = getProjectKey(project);
  if (!key) return;
  const nowSaved = !state.savedIds.has(key);
  if (nowSaved) {
    state.savedIds.add(key);
    showToast(`Saved ${project.title || "project"}`);
  } else {
    state.savedIds.delete(key);
    showToast(`Removed ${project.title || "project"} from saved`);
  }
  saveBookmarks();
  updateSavedCount();
  renderProjects();
  if (state.activeProjectIndex >= 0 && PROJECTS[state.activeProjectIndex] === project) {
    syncModalBookmarkButton(project);
  }
}

function syncModalBookmarkButton(project) {
  if (!modalBookmarkBtn || !project) return;
  const isSaved = state.savedIds.has(getProjectKey(project));
  modalBookmarkBtn.textContent = isSaved ? "Saved" : "Save";
  modalBookmarkBtn.classList.toggle("is-active", isSaved);
  modalBookmarkBtn.setAttribute("aria-pressed", String(isSaved));
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  window.requestAnimationFrame(() => toastEl.classList.add("is-visible"));
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove("is-visible");
    window.setTimeout(() => { toastEl.hidden = true; }, 220);
  }, 2200);
}

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function clearPopupTimers() {
  window.clearTimeout(popupCycleTimer);
  window.clearTimeout(popupHideAnimTimer);
  popupCycleTimer = null;
  popupHideAnimTimer = null;
}

function resetPopupBar() {
  if (!portfolioPopupBarEl) return;
  portfolioPopupBarEl.style.animation = "none";
  void portfolioPopupBarEl.offsetWidth;
  portfolioPopupBarEl.style.animation = "";
}

function hidePortfolioPopup(permanent = false) {
  if (permanent) {
    popupDismissed = true;
    clearPopupTimers();
  }
  if (!portfolioPopupEl || portfolioPopupEl.hidden) return;
  portfolioPopupEl.classList.remove("is-open");
  window.clearTimeout(popupHideAnimTimer);
  popupHideAnimTimer = window.setTimeout(() => {
    portfolioPopupEl.hidden = true;
  }, 460);
}

function runPopupLoop() {
  if (popupDismissed || !portfolioPopupEl) return;

  if (document.hidden) {
    popupCycleTimer = window.setTimeout(runPopupLoop, 1000);
    return;
  }

  window.clearTimeout(popupHideAnimTimer);
  portfolioPopupEl.hidden = false;
  resetPopupBar();
  window.requestAnimationFrame(() => {
    portfolioPopupEl.classList.add("is-open");
  });

  popupCycleTimer = window.setTimeout(() => {
    hidePortfolioPopup(false);
    popupCycleTimer = window.setTimeout(runPopupLoop, POPUP_HIDDEN_MS);
  }, POPUP_VISIBLE_MS);
}

function initPortfolioPopup() {
  if (!portfolioPopupEl) return;

  if (portfolioPopupCloseEl) {
    portfolioPopupCloseEl.addEventListener("click", () => hidePortfolioPopup(true));
  }

  if (portfolioPopupCopyEl) {
    portfolioPopupCopyEl.addEventListener("click", () => {
      const url = portfolioPopupCopyEl.dataset.copy || "https://vignesh1-1.github.io/-x-Portfolio/";
      copyText(url, "Portfolio link copied");
    });
  }

  popupCycleTimer = window.setTimeout(runPopupLoop, POPUP_HIDDEN_MS);
}

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
);

function observeReveals(root = document) {
  const targets = root.querySelectorAll(".reveal-fade, .reveal-left, .reveal-right");
  targets.forEach((el) => {
    if (el.classList.contains("is-visible")) return;
    revealObserver.observe(el);
  });
}

function initToolboxScroller() {
  const scrollers = document.querySelectorAll("#toolbox .scroller, .scroller");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  scrollers.forEach((scroller) => {
    if (scroller.getAttribute("data-animated") === "true") return;
    scroller.setAttribute("data-animated", "true");
    const inner = scroller.querySelector(".scroller__inner");
    if (!inner) return;
    const items = Array.from(inner.children);
    items.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      inner.appendChild(clone);
    });
  });
}

function initHeroDag() {
  const ffCanvas = document.getElementById("ffNetworkCanvas");
  if (!ffCanvas) return;

  const ffCtx = ffCanvas.getContext("2d");
  let ffWidth, ffHeight;

  const layers = [3, 6, 8, 8, 6, 2];
  const layerLabels = [
    "DATABASE",
    "CI/CD PIPELINES",
    "SERVER",
    "BACKEND & API'S",
    "CDN & SECURITY",
    "FRONTEND"
  ];

  let nodes = [];
  let edges = [];
  let activePulses = [];
  let hoveredNode = null;

  function getPulseColor(layerIndex) {
    if (layerIndex === 0 || layerIndex === 1) return "#00e5ff";
    if (layerIndex === 2 || layerIndex === 3) return "#1d4ed8";
    return "#c084fc";
  }

  function getNodeGlowColor(layerIndex, alpha) {
    if (layerIndex <= 1) return `rgba(0, 229, 255, ${alpha})`;
    if (layerIndex <= 3) return `rgba(29, 78, 216, ${alpha})`;
    return `rgba(192, 132, 252, ${alpha})`;
  }

  function resizeCanvas() {
    const containerW = ffCanvas.parentElement.clientWidth;
    const containerH = ffCanvas.parentElement.clientHeight;

    ffWidth = Math.max(800, containerW);
    ffHeight = Math.max(450, containerH);

    ffCanvas.width = ffWidth;
    ffCanvas.height = ffHeight;

    initNetwork();
  }

  window.addEventListener("resize", resizeCanvas);

  function initNetwork() {
    nodes = [];
    edges = [];
    activePulses = [];
    const layerSpacing = ffWidth / (layers.length + 1);

    let nodeIdCounter = 0;
    layers.forEach((nodeCount, layerIndex) => {
      const x = layerSpacing * (layerIndex + 1);
      const nodeSpacing = ffHeight / (nodeCount + 1);
      for (let i = 0; i < nodeCount; i++) {
        const y = nodeSpacing * (i + 1);
        const offsetX = (Math.random() - 0.5) * 8;
        const offsetY = (Math.random() - 0.5) * 8;
        nodes.push({
          id: nodeIdCounter++,
          x: x + offsetX,
          y: y + offsetY,
          layer: layerIndex,
          activationGlow: 0,
          radius: 4.2
        });
      }
    });

    for (let i = 0; i < layers.length - 1; i++) {
      const currentLayerNodes = nodes.filter((n) => n.layer === i);
      const nextLayerNodes = nodes.filter((n) => n.layer === i + 1);

      currentLayerNodes.forEach((n1) => {
        nextLayerNodes.forEach((n2) => {
          edges.push({
            start: n1,
            end: n2,
            layerIndex: i,
            particleProgress: Math.random(),
            speed: 0.0025 + Math.random() * 0.0035
          });
        });
      });
    }
  }

  function triggerForwardPass(startNode, intensity = 6) {
    startNode.activationGlow = 1.0;
    const outgoingEdges = edges.filter((e) => e.start.id === startNode.id);
    if (outgoingEdges.length === 0) return;

    const count = Math.min(outgoingEdges.length, intensity);
    const chosen = outgoingEdges.sort(() => 0.5 - Math.random()).slice(0, count);

    chosen.forEach((edge) => {
      activePulses.push({
        edge: edge,
        progress: 0,
        speed: 0.024 + Math.random() * 0.009,
        color: getPulseColor(edge.layerIndex)
      });
    });
  }

  function getCanvasCoords(event) {
    const rect = ffCanvas.getBoundingClientRect();
    const scaleX = ffCanvas.width / rect.width;
    const scaleY = ffCanvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  ffCanvas.addEventListener("mousemove", (e) => {
    const coords = getCanvasCoords(e);
    let found = null;
    for (let n of nodes) {
      if (Math.hypot(n.x - coords.x, n.y - coords.y) <= 15) {
        found = n;
        break;
      }
    }
    hoveredNode = found;
    ffCanvas.style.cursor = hoveredNode ? "pointer" : "default";
  });

  ffCanvas.addEventListener("mouseleave", () => {
    hoveredNode = null;
  });

  ffCanvas.addEventListener("click", (e) => {
    if (hoveredNode) {
      triggerForwardPass(hoveredNode, 6);
    } else {
      const coords = getCanvasCoords(e);
      if (coords.x < ffWidth * 0.35) {
        const targetNodes = nodes.filter((n) => n.layer === 0 || n.layer === 1);
        targetNodes.forEach((n) => triggerForwardPass(n, 4));
      }
    }
  });

  function animateNetwork() {
    ffCtx.clearRect(0, 0, ffWidth, ffHeight);

    edges.forEach((edge) => {
      ffCtx.beginPath();
      ffCtx.moveTo(edge.start.x, edge.start.y);
      ffCtx.lineTo(edge.end.x, edge.end.y);
      ffCtx.strokeStyle = "rgba(200, 210, 225, 0.25)";
      ffCtx.lineWidth = 0.8;
      ffCtx.stroke();

      edge.particleProgress += edge.speed;
      if (edge.particleProgress > 1) edge.particleProgress = 0;

      const dotX = edge.start.x + (edge.end.x - edge.start.x) * edge.particleProgress;
      const dotY = edge.start.y + (edge.end.y - edge.start.y) * edge.particleProgress;

      ffCtx.beginPath();
      ffCtx.arc(dotX, dotY, 1.4, 0, Math.PI * 2);
      ffCtx.fillStyle = "#e2e8f0";
      ffCtx.fill();
    });

    for (let i = activePulses.length - 1; i >= 0; i--) {
      const pulse = activePulses[i];
      pulse.progress += pulse.speed;

      const sx = pulse.edge.start.x;
      const sy = pulse.edge.start.y;
      const ex = pulse.edge.end.x;
      const ey = pulse.edge.end.y;

      const px = sx + (ex - sx) * pulse.progress;
      const py = sy + (ey - sy) * pulse.progress;

      const tailFraction = 0.38;
      const tx = sx + (ex - sx) * Math.max(0, pulse.progress - tailFraction);
      const ty = sy + (ey - sy) * Math.max(0, pulse.progress - tailFraction);

      ffCtx.beginPath();
      ffCtx.moveTo(tx, ty);
      ffCtx.lineTo(px, py);
      ffCtx.strokeStyle = pulse.color;
      ffCtx.lineWidth = 3.4;
      ffCtx.globalAlpha = 0.35;
      ffCtx.stroke();

      ffCtx.beginPath();
      ffCtx.moveTo(tx, ty);
      ffCtx.lineTo(px, py);
      ffCtx.strokeStyle = pulse.color;
      ffCtx.lineWidth = 1.8;
      ffCtx.globalAlpha = 1.0;
      ffCtx.stroke();

      ffCtx.beginPath();
      ffCtx.arc(px, py, 3.2, 0, Math.PI * 2);
      ffCtx.fillStyle = "#ffffff";
      ffCtx.fill();

      if (pulse.progress >= 1) {
        pulse.edge.end.activationGlow = 1.0;

        if (pulse.edge.end.layer < layers.length - 1 && activePulses.length < 120) {
          const nextEdges = edges.filter((e) => e.start.id === pulse.edge.end.id);
          if (nextEdges.length > 0) {
            const branchCount = Math.min(nextEdges.length, Math.floor(Math.random() * 2) + 2);
            const nextChosen = nextEdges.sort(() => 0.5 - Math.random()).slice(0, branchCount);

            nextChosen.forEach((nEdge) => {
              activePulses.push({
                edge: nEdge,
                progress: 0,
                speed: 0.026 + Math.random() * 0.009,
                color: getPulseColor(nEdge.layerIndex)
              });
            });
          }
        }
        activePulses.splice(i, 1);
      }
    }

    ffCtx.globalAlpha = 1.0;

    nodes.forEach((node) => {
      if (node.activationGlow > 0.02) {
        ffCtx.beginPath();
        ffCtx.arc(node.x, node.y, node.radius + 6 * node.activationGlow, 0, Math.PI * 2);
        ffCtx.fillStyle = getNodeGlowColor(node.layer, node.activationGlow * 0.45);
        ffCtx.fill();
        node.activationGlow *= 0.94;
      }

      if (hoveredNode && hoveredNode.id === node.id) {
        ffCtx.beginPath();
        ffCtx.arc(node.x, node.y, node.radius + 4.5, 0, Math.PI * 2);
        ffCtx.strokeStyle = "#38bdf8";
        ffCtx.lineWidth = 1.8;
        ffCtx.stroke();
      }

      ffCtx.beginPath();
      ffCtx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ffCtx.fillStyle = "#ffffff";
      ffCtx.fill();
    });

    ffCtx.font = "600 11.5px 'Inter', sans-serif";
    ffCtx.fillStyle = "#cbd5e1";
    ffCtx.textAlign = "center";

    layers.forEach((nodeCount, layerIndex) => {
      const x = (ffWidth / (layers.length + 1)) * (layerIndex + 1);
      let textY = ffHeight / (nodeCount + 1) - 22;
      textY = Math.max(15, textY);
      ffCtx.fillText(layerLabels[layerIndex], x, textY);
    });

    requestAnimationFrame(animateNetwork);
  }

  resizeCanvas();
  animateNetwork();
}

function setMobileMenuOpen(open) {
  if (!menuToggleBtn || !mobileNavDrawer) return;
  menuToggleBtn.setAttribute("aria-expanded", String(open));
  mobileNavDrawer.hidden = !open;
  mobileNavDrawer.classList.toggle("is-open", open);
}

function setFilterDropdownOpen(open) {
  if (!filterDropdownBtn || !filterDropdownMenu) return;
  filterDropdownBtn.setAttribute("aria-expanded", String(open));
  filterDropdownMenu.hidden = !open;
  filterDropdownMenu.classList.toggle("is-open", open);
}

function initGridTracers() {
  if (!tracerCanvasEl) return;

  const ctx = tracerCanvasEl.getContext("2d");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () =>
    window.innerWidth <= 720 || window.matchMedia("(pointer: coarse)").matches;

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let tracers = [];
  let lastFrameTime = 0;

  const dirs = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 }
  ];

  function drawWhiteGrid() {
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.145)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= width; x += GRID_SIZE) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }

    for (let y = 0; y <= height; y += GRID_SIZE) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }

    ctx.stroke();
  }

  function createTracer(colorIndex) {
    const palette = TRACER_COLORS[colorIndex % TRACER_COLORS.length];
    const startCol = Math.floor(Math.random() * cols);
    const startRow = Math.floor(Math.random() * rows);
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    const path = [{ x: startCol * GRID_SIZE + 0.5, y: startRow * GRID_SIZE + 0.5 }];

    return {
      palette,
      col: startCol,
      row: startRow,
      dir,
      progress: 0,
      speed: 0.018 + Math.random() * 0.018,
      segmentStepsLeft: 1 + Math.floor(Math.random() * 4),
      maxTrailPoints: isMobile() ? 8 : 14 + Math.floor(Math.random() * 12),
      path
    };
  }

  function syncTracerCount() {
    const target = isMobile() ? 4 : 12;
    if (tracers.length !== target) {
      tracers = Array.from({ length: target }, (_, idx) => createTracer(idx));
    }
  }

  function resize() {
    const dpr = isMobile() ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    tracerCanvasEl.width = Math.floor(width * dpr);
    tracerCanvasEl.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(2, Math.ceil(width / GRID_SIZE) + 1);
    rows = Math.max(2, Math.ceil(height / GRID_SIZE) + 1);

    if (window.innerWidth > 900) {
      setMobileMenuOpen(false);
      setFilterDropdownOpen(false);
    }

    syncTracerCount();

    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      drawWhiteGrid();
    }
  }

  function pickNextDirection(tracer) {
    const candidates = dirs.filter((d) => {
      const nextCol = tracer.col + d.dx;
      const nextRow = tracer.row + d.dy;
      return nextCol >= 0 && nextCol <= cols && nextRow >= 0 && nextRow <= rows;
    });
    if (candidates.length === 0) return { dx: -tracer.dir.dx, dy: -tracer.dir.dy };

    const nonReverse = candidates.filter(
      (d) => !(d.dx === -tracer.dir.dx && d.dy === -tracer.dir.dy)
    );
    const pool = nonReverse.length > 0 && Math.random() > 0.14 ? nonReverse : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  if (prefersReduced) return;

  function step(now) {
    window.requestAnimationFrame(step);

    const mobile = isMobile();
    if (mobile && now - lastFrameTime < 33) return;
    lastFrameTime = now;

    ctx.clearRect(0, 0, width, height);
    drawWhiteGrid();

    for (const t of tracers) {
      t.progress += mobile ? t.speed * 1.6 : t.speed;
      if (t.progress >= 1) {
        t.progress = 0;
        t.col += t.dir.dx;
        t.row += t.dir.dy;
        t.path.push({ x: t.col * GRID_SIZE + 0.5, y: t.row * GRID_SIZE + 0.5 });
        if (t.path.length > t.maxTrailPoints) t.path.shift();

        t.segmentStepsLeft -= 1;
        if (t.segmentStepsLeft <= 0) {
          t.dir = pickNextDirection(t);
          t.segmentStepsLeft = 1 + Math.floor(Math.random() * 4);
        }
      }

      const baseX = t.col * GRID_SIZE + 0.5;
      const baseY = t.row * GRID_SIZE + 0.5;
      const headX = baseX + t.dir.dx * t.progress * GRID_SIZE;
      const headY = baseY + t.dir.dy * t.progress * GRID_SIZE;

      const points = [...t.path, { x: headX, y: headY }];
      for (let i = 0; i < points.length - 1; i++) {
        const ratio = (i + 1) / points.length;
        ctx.beginPath();
        ctx.moveTo(points[i].x, points[i].y);
        ctx.lineTo(points[i + 1].x, points[i + 1].y);
        ctx.strokeStyle = `rgba(${t.palette.stroke}, ${(ratio * 0.78).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(headX, headY, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = t.palette.glow;
      if (!mobile) {
        ctx.save();
        ctx.shadowColor = t.palette.glow;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fill();
      }
    }
  }

  window.requestAnimationFrame(step);
}

function hexToRgba(hex, alpha) {
  if (!hex) return `rgba(255, 255, 255, ${alpha})`;
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(255, 255, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function buildArtworkSvg(type, accentColor) {
  const strokeMain = "rgba(255,255,255,0.22)";
  const strokeSoft = "rgba(255,255,255,0.09)";
  const accentSoft = hexToRgba(accentColor, 0.38);

  switch (type) {
    case "grid":
      return `
        <svg viewBox="0 0 360 214" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="34" y="28" width="292" height="158" rx="14" stroke="${strokeMain}" stroke-width="1"/>
          <line x1="112" y1="28" x2="112" y2="186" stroke="${strokeSoft}" stroke-width="1"/>
          <rect x="48" y="46" width="50" height="8" rx="4" fill="rgba(255,255,255,0.16)"/>
          <rect x="48" y="66" width="42" height="6" rx="3" fill="${strokeSoft}"/>
          <rect x="48" y="82" width="46" height="6" rx="3" fill="${strokeSoft}"/>
          <rect x="48" y="98" width="38" height="6" rx="3" fill="${strokeSoft}"/>
          <rect x="132" y="48" width="124" height="10" rx="5" fill="rgba(255,255,255,0.24)"/>
          <rect x="132" y="72" width="170" height="6" rx="3" fill="rgba(255,255,255,0.1)"/>
          <rect x="132" y="86" width="152" height="6" rx="3" fill="rgba(255,255,255,0.08)"/>
          <rect x="132" y="100" width="136" height="6" rx="3" fill="rgba(255,255,255,0.06)"/>
          <circle cx="292" cy="53" r="4" fill="${accentSoft}"/>
          <rect x="132" y="128" width="170" height="36" rx="8" fill="rgba(255,255,255,0.03)" stroke="${strokeSoft}"/>
        </svg>`;
    case "layers":
      return `
        <svg viewBox="0 0 360 214" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="78" y="34" width="204" height="122" rx="18" fill="rgba(255,255,255,0.025)" stroke="${strokeSoft}"/>
          <rect x="64" y="50" width="232" height="122" rx="18" fill="rgba(255,255,255,0.04)" stroke="${strokeMain}"/>
          <rect x="92" y="76" width="96" height="10" rx="5" fill="rgba(255,255,255,0.24)"/>
          <rect x="92" y="96" width="144" height="6" rx="3" fill="rgba(255,255,255,0.1)"/>
          <rect x="92" y="110" width="120" height="6" rx="3" fill="rgba(255,255,255,0.07)"/>
          <rect x="92" y="132" width="64" height="20" rx="10" fill="rgba(255,255,255,0.88)"/>
          <rect x="164" y="132" width="58" height="20" rx="10" fill="rgba(255,255,255,0.06)" stroke="${strokeMain}"/>
          <circle cx="264" cy="81" r="4" fill="${accentSoft}"/>
        </svg>`;
    case "rings":
      return `
        <svg viewBox="0 0 360 214" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="180" cy="107" r="70" stroke="${strokeSoft}" stroke-width="1"/>
          <circle cx="180" cy="107" r="54" stroke="${strokeSoft}" stroke-width="1.5"/>
          <path d="M180 53 A54 54 0 1 1 131 130" stroke="${accentSoft}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M180 53 A54 54 0 0 1 232 121" stroke="rgba(255,255,255,0.55)" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="180" cy="107" r="28" fill="rgba(255,255,255,0.03)" stroke="${strokeMain}"/>
          <circle cx="180" cy="107" r="3.5" fill="rgba(255,255,255,0.85)"/>
        </svg>`;
    case "bars":
      return `
        <svg viewBox="0 0 360 214" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="44" y="42" width="44" height="130" rx="10" fill="rgba(255,255,255,0.04)" stroke="${strokeSoft}"/>
          <rect x="98" y="42" width="44" height="130" rx="10" fill="rgba(255,255,255,0.1)" stroke="${strokeSoft}"/>
          <rect x="152" y="42" width="44" height="130" rx="10" fill="rgba(255,255,255,0.2)" stroke="${strokeMain}"/>
          <rect x="206" y="42" width="44" height="130" rx="10" fill="rgba(255,255,255,0.42)" stroke="${strokeMain}"/>
          <rect x="260" y="42" width="44" height="130" rx="10" fill="rgba(255,255,255,0.88)"/>
          <circle cx="282" cy="150" r="4" fill="${accentSoft}"/>
          <line x1="44" y1="186" x2="304" y2="186" stroke="${strokeSoft}"/>
        </svg>`;
    case "wave":
      return `
        <svg viewBox="0 0 360 214" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="36" y1="68" x2="324" y2="68" stroke="${strokeSoft}" stroke-dasharray="3 5"/>
          <line x1="36" y1="108" x2="324" y2="108" stroke="${strokeSoft}" stroke-dasharray="3 5"/>
          <line x1="36" y1="148" x2="324" y2="148" stroke="${strokeSoft}" stroke-dasharray="3 5"/>
          <path d="M36 132 C84 128, 108 74, 162 84 C216 94, 240 54, 286 76 C304 85, 314 96, 324 100" stroke="rgba(255,255,255,0.68)" stroke-width="2" stroke-linecap="round"/>
          <path d="M36 146 C96 150, 126 112, 180 122 C234 132, 266 96, 324 118" stroke="${accentSoft}" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="162" cy="84" r="4" fill="#ffffff"/>
          <circle cx="286" cy="76" r="4" fill="rgba(255,255,255,0.45)"/>
        </svg>`;
    case "frame":
    default:
      return `
        <svg viewBox="0 0 360 214" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="44" y="34" width="122" height="146" rx="10" fill="rgba(255,255,255,0.04)" stroke="${strokeMain}"/>
          <rect x="178" y="34" width="138" height="82" rx="10" fill="rgba(255,255,255,0.03)" stroke="${strokeSoft}"/>
          <rect x="178" y="128" width="64" height="52" rx="10" fill="rgba(255,255,255,0.06)" stroke="${strokeSoft}"/>
          <rect x="252" y="128" width="64" height="52" rx="10" fill="rgba(255,255,255,0.025)" stroke="${strokeSoft}"/>
          <circle cx="105" cy="107" r="24" stroke="${accentSoft}" stroke-width="1.5"/>
          <circle cx="105" cy="107" r="8" fill="rgba(255,255,255,0.18)"/>
        </svg>`;
  }
}

function resolveArtwork(project, index = 0) {
  if (project.artwork && ARTWORK_TYPES.includes(project.artwork)) {
    return project.artwork;
  }
  const num = Number(project.designNumber);
  if (Number.isInteger(num) && num >= 1) {
    return ARTWORK_TYPES[(num - 1) % ARTWORK_TYPES.length];
  }
  const globalIndex = PROJECTS.indexOf(project);
  const effectiveIndex = globalIndex >= 0 ? globalIndex : index;
  return ARTWORK_TYPES[effectiveIndex % ARTWORK_TYPES.length];
}

function renderArtworkFallback(container, project, index = 0, tintOpacity = 0.45) {
  const accent = project.accentColor || "#e4e4e7";
  const artwork = resolveArtwork(project, index);
  container.innerHTML =
    `<div class="preview-tint" style="position:absolute;inset:0;pointer-events:none;opacity:${tintOpacity};background:radial-gradient(circle at 75% 22%, ${hexToRgba(
      accent,
      0.22
    )}, transparent 64%);"></div>` + buildArtworkSvg(artwork, accent);
}

function mountPreviewMedia(container, project, index = 0, tintOpacity = 0.45, srcOverride = null) {
  const titleText = project.title || "Untitled Project";
  const src = srcOverride !== null ? srcOverride : project.image;
  if (!src) {
    renderArtworkFallback(container, project, index, tintOpacity);
    return;
  }

  container.innerHTML = "";
  const img = document.createElement("img");
  img.src = src;
  img.alt = `${titleText} preview`;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    renderArtworkFallback(container, project, index, tintOpacity);
  }, { once: true });
  container.appendChild(img);
}

function attachHoverPreview(previewEl, project) {
  if (!project.hoverPreview) return;
  const hoverImg = document.createElement("img");
  hoverImg.src = project.hoverPreview;
  hoverImg.alt = "";
  hoverImg.className = "hover-frame";
  hoverImg.setAttribute("aria-hidden", "true");
  hoverImg.loading = "lazy";
  hoverImg.addEventListener("error", () => hoverImg.remove(), { once: true });
  previewEl.appendChild(hoverImg);
}

function applyStatusBadge(el, status) {
  if (!el) return;
  const clean = String(status || "").trim();
  if (!clean) {
    el.hidden = true;
    return;
  }
  el.hidden = false;
  el.textContent = clean;
  el.className = "status-badge";
  const key = clean.toLowerCase();
  if (["live", "wip", "demo", "archived"].includes(key)) {
    el.classList.add(`status-badge--${key}`);
  }
}

function getGalleryImages(project) {
  const list = Array.isArray(project.gallery) && project.gallery.length > 0
    ? project.gallery.filter(Boolean)
    : (project.image ? [project.image] : []);
  return [...new Set(list)];
}

function getCategories() {
  const unique = new Set(PROJECTS.map((p) => p.category).filter(Boolean));
  return ["All", ...unique];
}

function getTopTags(limit = 8) {
  const counts = new Map();
  PROJECTS.forEach((p) => {
    (p.tags || []).forEach((tag) => {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    });
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([tag]) => tag);
}

function selectCategory(category) {
  state.category = category;
  setFilterDropdownOpen(false);
  renderFilters();
  renderProjects();
}

function selectSort(sortValue) {
  state.sort = sortValue;
  if (sortSelectEl) sortSelectEl.value = sortValue;
  setFilterDropdownOpen(false);
  renderFilters();
  renderProjects();
}

function selectTag(tag) {
  state.tag = state.tag === tag ? "All" : tag;
  renderTagFilters();
  renderProjects();
}

function setTagsBarOpen(open) {
  state.tagsOpen = open;
  if (tagFilterBarEl) tagFilterBarEl.hidden = !open;
  if (tagsToggleBtn) {
    tagsToggleBtn.setAttribute("aria-expanded", String(open));
    tagsToggleBtn.classList.toggle("is-active", open || state.tag !== "All");
  }
}

function resetAllFilters() {
  state.category = "All";
  state.tag = "All";
  state.search = "";
  state.savedOnly = false;
  state.sort = "newest";
  if (searchInputEl) searchInputEl.value = "";
  if (clearSearchBtn) clearSearchBtn.hidden = true;
  if (sortSelectEl) sortSelectEl.value = "newest";
  updateSavedCount();
  renderFilters();
  renderTagFilters();
  renderProjects();
}

function renderFilters() {
  const categories = getCategories();

  if (filterPillsEl) {
    filterPillsEl.innerHTML = "";
    categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-btn" + (state.category === category ? " is-active" : "");
      button.textContent = category;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(state.category === category));
      button.addEventListener("click", () => selectCategory(category));
      filterPillsEl.appendChild(button);
    });
  }

  if (filterDropdownLabel) {
    filterDropdownLabel.textContent = state.category === "All" ? "Filter" : state.category;
  }

  if (filterDropdownMenu) {
    filterDropdownMenu.innerHTML = "";

    const typeLabel = document.createElement("div");
    typeLabel.className = "filter-menu-label";
    typeLabel.textContent = "Project Type";
    filterDropdownMenu.appendChild(typeLabel);

    categories.forEach((category) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "filter-dropdown-item" + (state.category === category ? " is-active" : "");
      item.textContent = category;
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("aria-checked", String(state.category === category));
      item.addEventListener("click", () => selectCategory(category));
      filterDropdownMenu.appendChild(item);
    });

    const divider = document.createElement("div");
    divider.className = "filter-menu-divider";
    divider.setAttribute("role", "separator");
    filterDropdownMenu.appendChild(divider);

    const sortLabel = document.createElement("div");
    sortLabel.className = "filter-menu-label";
    sortLabel.textContent = "Sort By";
    filterDropdownMenu.appendChild(sortLabel);

    SORT_OPTIONS.forEach((opt) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "filter-dropdown-item" + (state.sort === opt.value ? " is-active" : "");
      item.textContent = opt.label;
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("aria-checked", String(state.sort === opt.value));
      item.addEventListener("click", () => selectSort(opt.value));
      filterDropdownMenu.appendChild(item);
    });
  }
}

function renderTagFilters() {
  if (!tagFilterBarEl) return;
  const tags = getTopTags(8);
  tagFilterBarEl.innerHTML = "";
  if (tags.length === 0) return;

  tags.forEach((tag) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "tag-chip" + (state.tag === tag ? " is-active" : "");
    chip.textContent = tag;
    chip.setAttribute("aria-pressed", String(state.tag === tag));
    chip.addEventListener("click", () => selectTag(tag));
    tagFilterBarEl.appendChild(chip);
  });
}

function sortProjects(list) {
  const copy = [...list];
  switch (state.sort) {
    case "oldest":
      return copy.sort(
        (a, b) =>
          Number(a.year || 0) - Number(b.year || 0) ||
          Number(b.id || 0) - Number(a.id || 0)
      );
    case "title":
      return copy.sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    case "newest":
    default:
      return copy.sort(
        (a, b) =>
          Number(b.year || 0) - Number(a.year || 0) ||
          Number(a.id || 0) - Number(b.id || 0)
      );
  }
}

function getFilteredProjects() {
  const query = state.search.trim().toLowerCase();
  const filtered = PROJECTS.filter((project) => {
    if (state.savedOnly && !state.savedIds.has(getProjectKey(project))) return false;
    const matchesCategory = state.category === "All" || project.category === state.category;
    if (!matchesCategory) return false;
    const matchesTag = state.tag === "All" || (project.tags || []).includes(state.tag);
    if (!matchesTag) return false;
    if (!query) return true;
    const searchable = [
      project.title || "",
      project.description || "",
      project.category || "",
      project.status || "",
      project.year || "",
      ...(project.tags || [])
    ].join(" ").toLowerCase();
    return searchable.includes(query);
  });
  return sortProjects(filtered);
}

function attachPointerSheen(card) {
  let rafId = null;
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", `${x.toFixed(1)}%`);
      card.style.setProperty("--my", `${y.toFixed(1)}%`);
      rafId = null;
    });
  });
}

function createProjectCard(project, index) {
  const titleText = project.title || "Untitled Project";
  const accent = project.accentColor || "#e4e4e7";
  const isSaved = state.savedIds.has(getProjectKey(project));

  const card = document.createElement("article");
  const directionClass = index % 2 === 0 ? "reveal-left" : "reveal-right";
  card.className = `project-card ${directionClass}` + (state.hasRevealedCards ? " is-visible" : "");
  card.style.setProperty("--card-accent", hexToRgba(accent, 0.36));
  card.style.setProperty("--card-accent-solid", accent);
  if (!state.hasRevealedCards) {
    card.style.transitionDelay = `${Math.min(index * 70, 350)}ms`;
  }

  const openDetails = (event) => openModal(project, event.currentTarget, index);

  const preview = document.createElement("div");
  preview.className = "card-preview";
  preview.tabIndex = 0;
  preview.setAttribute("role", "button");
  preview.setAttribute("aria-label", `View details for ${titleText}`);
  mountPreviewMedia(preview, project, index, 0.45);
  attachHoverPreview(preview, project);
  preview.addEventListener("click", openDetails);
  preview.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openModal(project, preview, index);
    }
  });

  const meta = document.createElement("div");
  meta.className = "card-meta";
  const dot = document.createElement("span");
  dot.className = "accent-dot";
  const cat = document.createElement("span");
  cat.textContent = project.category || "App";
  const sep = document.createElement("span");
  sep.className = "sep";
  sep.textContent = "·";
  const year = document.createElement("span");
  year.className = "tabular";
  year.textContent = project.year || "";

  const metaRight = document.createElement("div");
  metaRight.className = "card-meta-right";

  if (project.status) {
    const badge = document.createElement("span");
    applyStatusBadge(badge, project.status);
    metaRight.appendChild(badge);
  }

  const bookmarkBtn = document.createElement("button");
  bookmarkBtn.type = "button";
  bookmarkBtn.className = "bookmark-btn" + (isSaved ? " is-saved" : "");
  bookmarkBtn.textContent = isSaved ? "★" : "☆";
  bookmarkBtn.setAttribute("aria-pressed", String(isSaved));
  bookmarkBtn.setAttribute("aria-label", isSaved ? `Remove ${titleText} from saved` : `Save ${titleText}`);
  bookmarkBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleBookmark(project);
  });
  metaRight.appendChild(bookmarkBtn);

  meta.append(dot, cat, sep, year, metaRight);

  const headingRow = document.createElement("div");
  headingRow.className = "card-heading-row";
  if (project.logo) {
    const logo = document.createElement("img");
    logo.className = "card-logo";
    logo.src = project.logo;
    logo.alt = `${titleText} logo`;
    logo.addEventListener("error", () => {
      const fallback = document.createElement("span");
      fallback.className = "card-logo-fallback";
      fallback.textContent = titleText.charAt(0).toUpperCase();
      logo.replaceWith(fallback);
    }, { once: true });
    headingRow.appendChild(logo);
  } else {
    const fallback = document.createElement("span");
    fallback.className = "card-logo-fallback";
    fallback.textContent = titleText.charAt(0).toUpperCase();
    headingRow.appendChild(fallback);
  }

  const title = document.createElement("h3");
  title.className = "card-title";
  const titleBtn = document.createElement("button");
  titleBtn.type = "button";
  titleBtn.className = "card-title-btn";
  titleBtn.textContent = titleText;
  titleBtn.addEventListener("click", openDetails);
  title.appendChild(titleBtn);
  headingRow.appendChild(title);

  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = project.description || "Project description pending in project.json.";

  const tags = document.createElement("p");
  tags.className = "card-tags";
  (project.tags || []).forEach((tag, i) => {
    const span = document.createElement("span");
    span.textContent = tag;
    tags.appendChild(span);
    if (i < project.tags.length - 1) {
      const d = document.createElement("span");
      d.className = "sep";
      d.textContent = "·";
      tags.appendChild(d);
    }
  });

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const liveLink = document.createElement("a");
  liveLink.href = project.liveUrl || "#";
  liveLink.target = "_blank";
  liveLink.rel = "noopener noreferrer";
  liveLink.className = "btn btn-primary";
  liveLink.textContent = "Live";

  const repoLink = document.createElement("a");
  repoLink.href = project.repoUrl || "#";
  repoLink.target = "_blank";
  repoLink.rel = "noopener noreferrer";
  repoLink.className = "btn btn-glass";
  repoLink.textContent = "Source";

  const detailsBtn = document.createElement("button");
  detailsBtn.type = "button";
  detailsBtn.className = "btn btn-ghost btn-details";
  detailsBtn.textContent = "Details";
  detailsBtn.addEventListener("click", openDetails);

  actions.append(liveLink, repoLink, detailsBtn);
  card.append(preview, meta, headingRow, description, tags, actions);
  attachPointerSheen(card);
  return card;
}

function renderProjects() {
  const filtered = getFilteredProjects();
  resultCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? "project" : "projects"}`;

  const pinned = filtered.filter((p) => Boolean(p.pinned));
  const regular = filtered.filter((p) => !p.pinned);

  if (pinnedSectionEl && pinnedGridEl) {
    const showPinned = pinned.length > 0;
    pinnedSectionEl.hidden = !showPinned;
    pinnedGridEl.innerHTML = "";
    if (showPinned) {
      const pFrag = document.createDocumentFragment();
      pinned.forEach((project, idx) => pFrag.appendChild(createProjectCard(project, idx)));
      pinnedGridEl.appendChild(pFrag);
    }
  }

  projectsGridEl.innerHTML = "";
  if (emptyStateEl) {
    emptyStateEl.hidden = filtered.length > 0;
  }

  const fragment = document.createDocumentFragment();
  regular.forEach((project, idx) => fragment.appendChild(createProjectCard(project, idx)));
  projectsGridEl.appendChild(fragment);

  if (!state.hasRevealedCards) {
    observeReveals(document);
    state.hasRevealedCards = true;
  }
}

function renderModalGallery(project, projectIndex) {
  const images = getGalleryImages(project);
  if (state.galleryIndex >= images.length) state.galleryIndex = 0;

  const activeSrc = images[state.galleryIndex] || project.image || "";
  mountPreviewMedia(modalPreviewEl, project, projectIndex, 0.85, activeSrc);

  if (!modalGalleryControlsEl || !modalThumbsEl) return;
  if (images.length <= 1) {
    modalGalleryControlsEl.hidden = true;
    modalThumbsEl.innerHTML = "";
    return;
  }

  modalGalleryControlsEl.hidden = false;
  modalThumbsEl.innerHTML = "";
  images.forEach((src, i) => {
    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "modal-thumb" + (i === state.galleryIndex ? " is-active" : "");
    thumb.setAttribute("role", "tab");
    thumb.setAttribute("aria-selected", String(i === state.galleryIndex));
    thumb.setAttribute("aria-label", `Screenshot ${i + 1}`);

    const img = document.createElement("img");
    img.src = src;
    img.alt = `${project.title || "Project"} screenshot ${i + 1}`;
    thumb.appendChild(img);
    thumb.addEventListener("click", () => {
      state.galleryIndex = i;
      renderModalGallery(project, projectIndex);
    });
    modalThumbsEl.appendChild(thumb);
  });
}

function stepGallery(delta) {
  const project = PROJECTS[state.activeProjectIndex];
  if (!project) return;
  const images = getGalleryImages(project);
  if (images.length <= 1) return;
  state.galleryIndex = (state.galleryIndex + delta + images.length) % images.length;
  renderModalGallery(project, state.activeProjectIndex);
}

function populateModal(project, index) {
  const titleText = project.title || "Untitled Project";
  const accent = project.accentColor || "#e4e4e7";
  state.activeProjectIndex = PROJECTS.indexOf(project);
  state.galleryIndex = 0;

  modalDotEl.style.backgroundColor = accent;
  modalCategoryEl.textContent = project.category || "App";
  applyStatusBadge(modalStatusEl, project.status);
  modalYearEl.textContent = project.year || "";
  modalTitleEl.textContent = titleText;
  modalDescriptionEl.textContent = project.fullDescription || project.description || "";
  syncModalBookmarkButton(project);

  if (project.logo) {
    modalLogoEl.src = project.logo;
    modalLogoEl.alt = `${titleText} logo`;
    modalLogoEl.hidden = false;
    modalLogoEl.onerror = () => { modalLogoEl.hidden = true; };
  } else {
    modalLogoEl.hidden = true;
  }

  renderModalGallery(project, index);

  const hasCase = Boolean(project.problem || project.architecture || project.outcome);
  if (modalCaseStudyEl) {
    modalCaseStudyEl.hidden = !hasCase;
    if (hasCase) {
      modalProblemEl.textContent = project.problem || "—";
      modalArchitectureEl.textContent = project.architecture || "—";
      modalOutcomeEl.textContent = project.outcome || "—";
    }
  }

  modalHighlightsEl.innerHTML = "";
  (project.highlights || []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    modalHighlightsEl.appendChild(li);
  });

  modalTagsEl.textContent = (project.tags || []).join(" · ");
  modalLiveLinkEl.href = project.liveUrl || "#";
  modalRepoLinkEl.href = project.repoUrl || "#";

  if (modalPrevBtn) modalPrevBtn.disabled = PROJECTS.length <= 1;
  if (modalNextBtn) modalNextBtn.disabled = PROJECTS.length <= 1;
}

function openModal(project, triggerEl, index = 0) {
  setMobileMenuOpen(false);
  setFilterDropdownOpen(false);
  hidePortfolioPopup(false);
  state.lastFocusedEl = triggerEl || document.activeElement;
  populateModal(project, index);

  modalEl.hidden = false;
  document.body.style.overflow = "hidden";
  window.requestAnimationFrame(() => {
    modalEl.classList.add("is-open");
    modalSurfaceEl.focus();
  });
}

function stepModal(delta) {
  if (PROJECTS.length <= 1 || state.activeProjectIndex < 0) return;
  const nextIndex = (state.activeProjectIndex + delta + PROJECTS.length) % PROJECTS.length;
  populateModal(PROJECTS[nextIndex], nextIndex);
}

function closeModal() {
  if (modalEl.hidden) return;
  modalEl.classList.remove("is-open");
  document.body.style.overflow = "";
  window.setTimeout(() => {
    modalEl.hidden = true;
    state.activeProjectIndex = -1;
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      state.lastFocusedEl.focus();
    }
  }, 240);
}

function checkHashDeepLink() {
  const hash = window.location.hash || "";
  if (!hash.startsWith("#project=")) return;
  const targetSlug = decodeURIComponent(hash.replace("#project=", ""));
  const idx = PROJECTS.findIndex((p) => slugify(p.title) === targetSlug);
  if (idx >= 0) {
    openModal(PROJECTS[idx], document.body, idx);
  }
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    showToast("Copy failed — please copy manually");
  }
}

async function loadProjects() {
  try {
    const res = await fetch("./project.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    PROJECTS = Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to load project.json:", err);
    PROJECTS = [];
  }
  updateSavedCount();
  renderFilters();
  renderTagFilters();
  renderProjects();
  checkHashDeepLink();
}

function bindEvents() {
  if (menuToggleBtn && mobileNavDrawer) {
    menuToggleBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setFilterDropdownOpen(false);
      const isExpanded = menuToggleBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isExpanded);
    });

    mobileNavDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });
  }

  if (filterDropdownBtn && filterDropdownMenu) {
    filterDropdownBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setMobileMenuOpen(false);
      const isExpanded = filterDropdownBtn.getAttribute("aria-expanded") === "true";
      setFilterDropdownOpen(!isExpanded);
    });
  }

  if (tagsToggleBtn) {
    tagsToggleBtn.addEventListener("click", () => setTagsBarOpen(!state.tagsOpen));
  }

  if (savedFilterBtn) {
    savedFilterBtn.addEventListener("click", () => {
      state.savedOnly = !state.savedOnly;
      updateSavedCount();
      renderProjects();
    });
  }

  if (sortSelectEl) {
    sortSelectEl.addEventListener("change", () => {
      state.sort = sortSelectEl.value;
      renderFilters();
      renderProjects();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", resetAllFilters);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      copyText(copyEmailBtn.dataset.copy || "vigneshblrind@gmail.com", "Email copied to clipboard");
    });
  }

  if (modalBookmarkBtn) {
    modalBookmarkBtn.addEventListener("click", () => {
      const project = PROJECTS[state.activeProjectIndex];
      if (project) toggleBookmark(project);
    });
  }

  if (galleryPrevBtn) galleryPrevBtn.addEventListener("click", () => stepGallery(-1));
  if (galleryNextBtn) galleryNextBtn.addEventListener("click", () => stepGallery(1));

  if (modalPrevBtn) modalPrevBtn.addEventListener("click", () => stepModal(-1));
  if (modalNextBtn) modalNextBtn.addEventListener("click", () => stepModal(1));
  if (modalCopyLinkBtn) {
    modalCopyLinkBtn.addEventListener("click", () => {
      const project = PROJECTS[state.activeProjectIndex];
      if (!project) return;
      const url = `${window.location.origin}${window.location.pathname}#project=${encodeURIComponent(slugify(project.title))}`;
      copyText(url, "Project link copied");
    });
  }

  document.addEventListener("click", (event) => {
    if (headerEl && !headerEl.contains(event.target)) {
      setMobileMenuOpen(false);
    }
    const dropdownEl = document.getElementById("filterDropdown");
    if (dropdownEl && !dropdownEl.contains(event.target)) {
      setFilterDropdownOpen(false);
    }
  });

  searchInputEl.addEventListener("input", () => {
    state.search = searchInputEl.value;
    clearSearchBtn.hidden = state.search.length === 0;
    renderProjects();
  });
  clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    searchInputEl.value = "";
    clearSearchBtn.hidden = true;
    renderProjects();
  });
  modalCloseBtn.addEventListener("click", closeModal);
  modalEl.addEventListener("click", (e) => { if (e.target === modalEl) closeModal(); });
  document.addEventListener("keydown", (e) => {
    const target = e.target;
    const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);

    if (!modalEl.hidden) {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") stepModal(-1);
      if (e.key === "ArrowRight") stepModal(1);
      return;
    }

    if (e.key === "/" && !isTyping && searchInputEl) {
      e.preventDefault();
      searchInputEl.focus();
      return;
    }

    if (e.key === "Escape") {
      setMobileMenuOpen(false);
      setFilterDropdownOpen(false);
      hidePortfolioPopup(true);
    }
  });
  window.addEventListener("scroll", () => {
    headerEl.classList.toggle("is-scrolled", window.scrollY > 18);
    setFilterDropdownOpen(false);
  }, { passive: true });

  document.addEventListener("pointermove", (e) => {
    const x = e.clientX;
    const y = e.clientY;
    document.documentElement.style.setProperty("--x", x.toFixed(1));
    document.documentElement.style.setProperty("--y", y.toFixed(1));
    document.documentElement.style.setProperty("--xp", (x / window.innerWidth).toFixed(3));
    document.documentElement.style.setProperty("--yp", (y / window.innerHeight).toFixed(3));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (currentYearEl) currentYearEl.textContent = String(new Date().getFullYear());
  initGridTracers();
  initHeroDag();
  initToolboxScroller();
  bindEvents();
  initPortfolioPopup();
  observeReveals(document);
  loadProjects();
});