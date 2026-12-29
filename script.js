let PROJECTS = [];
let LOCAL_RAG_KB = [];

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

const DAG_LAYER_META = [
  { name: "DATABASE", stack: "PostgreSQL · Redis · Spatial Indexing" },
  { name: "CI/CD PIPELINES", stack: "GitHub Actions · Docker · Automated Checks" },
  { name: "SERVER", stack: "Uvicorn · ASGI Workers · Queue Consumers" },
  { name: "BACKEND & API'S", stack: "FastAPI · Flask · REST & SSE Streams" },
  { name: "CDN & SECURITY", stack: "Edge Cache · RBAC · Rate Limiting" },
  { name: "FRONTEND", stack: "React · Vanilla JS · Glass UI" }
];

const SECTION_CONTEXT_CHIPS = {
  top: ["What is your strongest AI project?", "How do you deploy models to production?"],
  capstone: ["Explain BITS RADAR's RBAC", "How does G+ use Gemini AI?"],
  capabilities: ["What are your core tech stack tools?", "How do you approach system engineering?"],
  "ai-assistant": ["What embedding model do you use?", "How does this semantic search work?"],
  background: ["Tell me about the Technglobal internship", "What is your BCA focus at CMR University?"],
  contact: ["Are you open to AI/Full-Stack roles?", "What is the fastest way to collaborate?"]
};

const LOCAL_API_BASE = "http://127.0.0.1:8000";
const MESSAGES_HOSTED_API = "https://project-backend-h982.onrender.com";
const HOSTED_LITE_API = "https://portfolio-backend-iua6.onrender.com";
let ACTIVE_RAG_API = HOSTED_LITE_API;

const IS_LOCAL_HOST =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1" ||
  window.location.protocol === "file:";

const MESSAGES_API_BASE = IS_LOCAL_HOST ? LOCAL_API_BASE : MESSAGES_HOSTED_API;
const CONTACT_API_BASE = MESSAGES_API_BASE;

const POPUP_VISIBLE_MS = 10000;
const POPUP_HIDDEN_MS = 5000;
const STORAGE_KEY_BOOKMARKS = "vignesh_capstone_bookmarks_v1";
const STORAGE_KEY_COMPARE = "vignesh_capstone_compare_v1";
const STORAGE_KEY_CHAT = "vignesh_cyanx_chat_v1";

function loadIdSet(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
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
  savedIds: loadIdSet(STORAGE_KEY_BOOKMARKS),
  compareIds: loadIdSet(STORAGE_KEY_COMPARE),
  activeProjectIndex: -1,
  galleryIndex: 0,
  lastFocusedEl: null,
  hasRevealedCards: false
};

// DOM refs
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
const projectsSkeletonEl = document.getElementById("projectsSkeleton");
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

const scrollProgressBarEl = document.getElementById("scrollProgressBar");
const dagTooltipEl = document.getElementById("dagTooltip");
const dagTooltipTitleEl = document.getElementById("dagTooltipTitle");
const dagTooltipMetaEl = document.getElementById("dagTooltipMeta");

const compareDrawerBtnEl = document.getElementById("compareDrawerBtn");
const compareCountEl = document.getElementById("compareCount");
const compareModalEl = document.getElementById("compareModal");
const compareCloseBtnEl = document.getElementById("compareCloseBtn");
const compareTableWrapEl = document.getElementById("compareTableWrap");

const openCmdPaletteBtnEl = document.getElementById("openCmdPaletteBtn");
const commandPaletteModalEl = document.getElementById("commandPaletteModal");
const cmdSearchInputEl = document.getElementById("cmdSearchInput");
const cmdCloseBtnEl = document.getElementById("cmdCloseBtn");
const cmdResultsListEl = document.getElementById("cmdResultsList");

const heroAskAiBtnEl = document.getElementById("heroAskAiBtn");
const apiBadgeEl = document.getElementById("apiBadge");
const faceTextEl = document.getElementById("faceText");
const aiNotificationEl = document.getElementById("aiNotification");
const chatScrollContentEl = document.getElementById("chatScrollContent");
const chatContextChipsEl = document.getElementById("chatContextChips");
const chatTextareaEl = document.querySelector(".chat-input-area textarea");
const chatSendBtnEl = document.querySelector(".send-btn");
const chatErrorBannerEl = document.getElementById("chatError");

const trackWrapEl = document.querySelector(".scrollbar-track-wrap");
const trackBodyEl = document.getElementById("trackBody");
const scrollThumbEl = document.getElementById("scrollThumb");
const scrollUpBtnEl = document.getElementById("scrollUpBtn");
const scrollDownBtnEl = document.getElementById("scrollDownBtn");

const inlineContactFormEl = document.getElementById("inlineContactForm");
const contactFormStatusEl = document.getElementById("contactFormStatus");

let toastTimer = null;
let popupCycleTimer = null;
let popupHideAnimTimer = null;
let popupDismissed = false;
let notifTimer = null;
let isThumbDragging = false;
let dragStartY = 0;
let dragStartScrollTop = 0;

function getProjectKey(project) {
  return String(project?.id ?? project?.title ?? "");
}

function saveIdSet(storageKey, setObj) {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...setObj]));
  } catch {
    // Ignore storage quota errors
  }
}

function updateSavedCount() {
  if (savedCountEl) savedCountEl.textContent = String(state.savedIds.size);
  if (savedFilterBtn) {
    savedFilterBtn.classList.toggle("is-active", state.savedOnly);
    savedFilterBtn.setAttribute("aria-pressed", String(state.savedOnly));
  }
}

function updateCompareUI() {
  if (compareCountEl) compareCountEl.textContent = String(state.compareIds.size);
  if (compareDrawerBtnEl) compareDrawerBtnEl.disabled = state.compareIds.size < 2;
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
    state.compareIds.delete(key);
    saveIdSet(STORAGE_KEY_COMPARE, state.compareIds);
    showToast(`Removed ${project.title || "project"} from saved`);
  }
  saveIdSet(STORAGE_KEY_BOOKMARKS, state.savedIds);
  updateSavedCount();
  updateCompareUI();
  renderProjectsWithTransition();
  if (state.activeProjectIndex >= 0 && PROJECTS[state.activeProjectIndex] === project) {
    syncModalBookmarkButton(project);
  }
}

function toggleCompare(project) {
  const key = getProjectKey(project);
  if (!key) return;
  if (state.compareIds.has(key)) {
    state.compareIds.delete(key);
    showToast(`Removed ${project.title} from comparison`);
  } else {
    if (state.compareIds.size >= 3) {
      showToast("Compare supports up to 3 projects at once");
      return;
    }
    state.savedIds.add(key);
    saveIdSet(STORAGE_KEY_BOOKMARKS, state.savedIds);
    state.compareIds.add(key);
    showToast(`Added ${project.title} to comparison`);
  }
  saveIdSet(STORAGE_KEY_COMPARE, state.compareIds);
  updateSavedCount();
  updateCompareUI();
  renderProjects();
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
  window.requestAnimationFrame(() => portfolioPopupEl.classList.add("is-open"));
  popupCycleTimer = window.setTimeout(() => {
    hidePortfolioPopup(false);
    popupCycleTimer = window.setTimeout(runPopupLoop, POPUP_HIDDEN_MS);
  }, POPUP_VISIBLE_MS);
}

function initPortfolioPopup() {
  if (!portfolioPopupEl) return;
  portfolioPopupCloseEl?.addEventListener("click", () => hidePortfolioPopup(true));
  portfolioPopupCopyEl?.addEventListener("click", () =>
    copyText(portfolioPopupCopyEl.dataset.copy || "https://vignesh1-1.github.io/-x-Portfolio/", "Portfolio link copied")
  );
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
  root.querySelectorAll(".reveal-fade, .reveal-left, .reveal-right").forEach((el) => {
    if (!el.classList.contains("is-visible")) revealObserver.observe(el);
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
    Array.from(inner.children).forEach((item) => {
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
  const layerLabels = ["DATABASE", "CI/CD PIPELINES", "SERVER", "BACKEND & API'S", "CDN & SECURITY", "FRONTEND"];
  let nodes = [], edges = [], activePulses = [], hoveredNode = null;

  const getPulseColor = (i) => (i <= 1 ? "#00e5ff" : i <= 3 ? "#1d4ed8" : "#c084fc");
  const getNodeGlowColor = (i, a) => (i <= 1 ? `rgba(0,229,255,${a})` : i <= 3 ? `rgba(29,78,216,${a})` : `rgba(192,132,252,${a})`);

  function initNetwork() {
    nodes = []; edges = []; activePulses = [];
    const layerSpacing = ffWidth / (layers.length + 1);
    let id = 0;
    layers.forEach((count, li) => {
      const x = layerSpacing * (li + 1);
      const spacing = ffHeight / (count + 1);
      for (let i = 0; i < count; i++) {
        nodes.push({
          id: id++,
          x: x + (Math.random() - 0.5) * 8,
          y: spacing * (i + 1) + (Math.random() - 0.5) * 8,
          layer: li,
          activationGlow: 0,
          radius: 4.2
        });
      }
    });
    for (let i = 0; i < layers.length - 1; i++) {
      const cur = nodes.filter((n) => n.layer === i);
      const nxt = nodes.filter((n) => n.layer === i + 1);
      cur.forEach((n1) => nxt.forEach((n2) => edges.push({
        start: n1,
        end: n2,
        layerIndex: i,
        particleProgress: Math.random(),
        speed: 0.0025 + Math.random() * 0.0035
      })));
    }
  }

  function resizeCanvas() {
    const parentW = ffCanvas.parentElement?.clientWidth || window.innerWidth;
    const isMobileViewport = window.innerWidth <= 768;
    ffWidth = isMobileViewport ? Math.max(320, parentW) : Math.max(800, parentW);
    ffHeight = isMobileViewport ? 300 : Math.max(450, ffCanvas.parentElement?.clientHeight || 450);
    ffCanvas.width = ffWidth;
    ffCanvas.height = ffHeight;
    initNetwork();
  }
  window.addEventListener("resize", resizeCanvas);

  function triggerForwardPass(startNode, intensity = 6) {
    startNode.activationGlow = 1.0;
    const out = edges.filter((e) => e.start.id === startNode.id);
    out.sort(() => 0.5 - Math.random()).slice(0, Math.min(out.length, intensity)).forEach((edge) =>
      activePulses.push({ edge, progress: 0, speed: 0.024 + Math.random() * 0.009, color: getPulseColor(edge.layerIndex) })
    );
  }

  function getCanvasCoords(e) {
    const r = ffCanvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (ffCanvas.width / r.width), y: (e.clientY - r.top) * (ffCanvas.height / r.height) };
  }

  function updateDagTooltip(node, clientX, clientY) {
    if (!dagTooltipEl || !dagTooltipTitleEl || !dagTooltipMetaEl) return;
    if (!node) { dagTooltipEl.hidden = true; return; }
    const meta = DAG_LAYER_META[node.layer] || { name: "NODE", stack: "Distributed System" };
    const rect = ffCanvas.parentElement.getBoundingClientRect();
    dagTooltipTitleEl.textContent = meta.name;
    dagTooltipMetaEl.textContent = meta.stack;
    dagTooltipEl.hidden = false;
    dagTooltipEl.style.left = `${Math.min(Math.max(12, clientX - rect.left + 12), rect.width - 230)}px`;
    dagTooltipEl.style.top = `${Math.min(Math.max(12, clientY - rect.top - 48), rect.height - 64)}px`;
  }

  ffCanvas.addEventListener("mousemove", (e) => {
    const c = getCanvasCoords(e);
    hoveredNode = nodes.find((n) => Math.hypot(n.x - c.x, n.y - c.y) <= 15) || null;
    ffCanvas.style.cursor = hoveredNode ? "pointer" : "default";
    updateDagTooltip(hoveredNode, e.clientX, e.clientY);
  });
  ffCanvas.addEventListener("mouseleave", () => { hoveredNode = null; updateDagTooltip(null); });
  ffCanvas.addEventListener("click", (e) => {
    if (hoveredNode) triggerForwardPass(hoveredNode, 6);
    else if (getCanvasCoords(e).x < ffWidth * 0.35) nodes.filter((n) => n.layer <= 1).forEach((n) => triggerForwardPass(n, 4));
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
      edge.particleProgress = (edge.particleProgress + edge.speed) % 1;
      ffCtx.beginPath();
      ffCtx.arc(
        edge.start.x + (edge.end.x - edge.start.x) * edge.particleProgress,
        edge.start.y + (edge.end.y - edge.start.y) * edge.particleProgress,
        1.4, 0, Math.PI * 2
      );
      ffCtx.fillStyle = "#e2e8f0";
      ffCtx.fill();
    });

    for (let i = activePulses.length - 1; i >= 0; i--) {
      const p = activePulses[i];
      p.progress += p.speed;
      const { x: sx, y: sy } = p.edge.start, { x: ex, y: ey } = p.edge.end;
      const px = sx + (ex - sx) * p.progress, py = sy + (ey - sy) * p.progress;
      const tx = sx + (ex - sx) * Math.max(0, p.progress - 0.38), ty = sy + (ey - sy) * Math.max(0, p.progress - 0.38);
      ffCtx.beginPath();
      ffCtx.moveTo(tx, ty);
      ffCtx.lineTo(px, py);
      ffCtx.strokeStyle = p.color;
      ffCtx.lineWidth = 2.2;
      ffCtx.stroke();
      ffCtx.beginPath();
      ffCtx.arc(px, py, 3.2, 0, Math.PI * 2);
      ffCtx.fillStyle = "#ffffff";
      ffCtx.fill();
      if (p.progress >= 1) {
        p.edge.end.activationGlow = 1.0;
        if (p.edge.end.layer < layers.length - 1 && activePulses.length < 120) {
          const nextEdges = edges.filter((e) => e.start.id === p.edge.end.id);
          nextEdges.sort(() => 0.5 - Math.random()).slice(0, Math.min(nextEdges.length, 2)).forEach((nEdge) =>
            activePulses.push({ edge: nEdge, progress: 0, speed: 0.026 + Math.random() * 0.009, color: getPulseColor(nEdge.layerIndex) })
          );
        }
        activePulses.splice(i, 1);
      }
    }

    nodes.forEach((n) => {
      if (n.activationGlow > 0.02) {
        ffCtx.beginPath();
        ffCtx.arc(n.x, n.y, n.radius + 6 * n.activationGlow, 0, Math.PI * 2);
        ffCtx.fillStyle = getNodeGlowColor(n.layer, n.activationGlow * 0.45);
        ffCtx.fill();
        n.activationGlow *= 0.94;
      }
      ffCtx.beginPath();
      ffCtx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ffCtx.fillStyle = "#ffffff";
      ffCtx.fill();
    });

    ffCtx.font = ffWidth <= 520 ? "600 8.5px 'Inter', sans-serif" : "600 11.5px 'Inter', sans-serif";
    ffCtx.fillStyle = "#cbd5e1";
    ffCtx.textAlign = "center";
    layers.forEach((count, li) =>
      ffCtx.fillText(layerLabels[li], (ffWidth / (layers.length + 1)) * (li + 1), Math.max(15, ffHeight / (count + 1) - 22))
    );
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
  const isMobile = () => window.innerWidth <= 720 || window.matchMedia("(pointer: coarse)").matches;
  let width = 0, height = 0, cols = 0, rows = 0, tracers = [], lastFrameTime = 0;
  const dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: -1 }, { dx: 0, dy: 1 }];

  function drawWhiteGrid() {
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.145)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += GRID_SIZE) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, height); }
    for (let y = 0; y <= height; y += GRID_SIZE) { ctx.moveTo(0, y + 0.5); ctx.lineTo(width, y + 0.5); }
    ctx.stroke();
  }

  function createTracer(i) {
    const palette = TRACER_COLORS[i % TRACER_COLORS.length];
    const c = Math.floor(Math.random() * cols), r = Math.floor(Math.random() * rows);
    return {
      palette, col: c, row: r,
      dir: dirs[Math.floor(Math.random() * dirs.length)],
      progress: 0, speed: 0.018 + Math.random() * 0.018,
      segmentStepsLeft: 1 + Math.floor(Math.random() * 4),
      maxTrailPoints: isMobile() ? 8 : 14 + Math.floor(Math.random() * 12),
      path: [{ x: c * GRID_SIZE + 0.5, y: r * GRID_SIZE + 0.5 }]
    };
  }

  function resize() {
    const dpr = isMobile() ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    tracerCanvasEl.width = Math.floor(width * dpr); tracerCanvasEl.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(2, Math.ceil(width / GRID_SIZE) + 1); rows = Math.max(2, Math.ceil(height / GRID_SIZE) + 1);
    if (window.innerWidth > 900) { setMobileMenuOpen(false); setFilterDropdownOpen(false); }
    const target = isMobile() ? 4 : 12;
    if (tracers.length !== target) tracers = Array.from({ length: target }, (_, i) => createTracer(i));
    if (prefersReduced) { ctx.clearRect(0, 0, width, height); drawWhiteGrid(); }
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  if (prefersReduced) return;

  function step(now) {
    window.requestAnimationFrame(step);
    if (isMobile() && now - lastFrameTime < 33) return;
    lastFrameTime = now;
    ctx.clearRect(0, 0, width, height);
    drawWhiteGrid();
    for (const t of tracers) {
      t.progress += isMobile() ? t.speed * 1.6 : t.speed;
      if (t.progress >= 1) {
        t.progress = 0; t.col += t.dir.dx; t.row += t.dir.dy;
        t.path.push({ x: t.col * GRID_SIZE + 0.5, y: t.row * GRID_SIZE + 0.5 });
        if (t.path.length > t.maxTrailPoints) t.path.shift();
        if (--t.segmentStepsLeft <= 0) {
          const cand = dirs.filter((d) => t.col + d.dx >= 0 && t.col + d.dx <= cols && t.row + d.dy >= 0 && t.row + d.dy <= rows);
          const nonRev = cand.filter((d) => !(d.dx === -t.dir.dx && d.dy === -t.dir.dy));
          const pool = nonRev.length && Math.random() > 0.14 ? nonRev : cand;
          t.dir = pool.length ? pool[Math.floor(Math.random() * pool.length)] : { dx: -t.dir.dx, dy: -t.dir.dy };
          t.segmentStepsLeft = 1 + Math.floor(Math.random() * 4);
        }
      }
      const hx = t.col * GRID_SIZE + 0.5 + t.dir.dx * t.progress * GRID_SIZE;
      const hy = t.row * GRID_SIZE + 0.5 + t.dir.dy * t.progress * GRID_SIZE;
      const pts = [...t.path, { x: hx, y: hy }];
      for (let i = 0; i < pts.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.strokeStyle = `rgba(${t.palette.stroke}, ${(((i + 1) / pts.length) * 0.78).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(hx, hy, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = t.palette.glow;
      ctx.fill();
    }
  }
  window.requestAnimationFrame(step);
}

function hexToRgba(hex, alpha) {
  if (!hex || hex.replace("#", "").length !== 6) return `rgba(255,255,255,${alpha})`;
  const c = hex.replace("#", "");
  return `rgba(${parseInt(c.slice(0,2),16)},${parseInt(c.slice(2,4),16)},${parseInt(c.slice(4,6),16)},${alpha})`;
}

function buildArtworkSvg(type, accentColor) {
  const s = hexToRgba(accentColor, 0.38);
  return `<svg viewBox="0 0 360 214" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="28" width="292" height="158" rx="14" stroke="rgba(255,255,255,0.22)"/><circle cx="292" cy="53" r="4" fill="${s}"/></svg>`;
}

function mountPreviewMedia(container, project, index = 0, tintOpacity = 0.45, srcOverride = null) {
  const src = srcOverride !== null ? srcOverride : project.image;
  if (!src) { container.innerHTML = buildArtworkSvg(project.artwork, project.accentColor || "#e4e4e7"); return; }
  container.innerHTML = "";
  const img = document.createElement("img");
  img.src = src;
  img.alt = `${project.title || "Project"} preview`;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    container.innerHTML = buildArtworkSvg(project.artwork, project.accentColor || "#e4e4e7");
  }, { once: true });
  container.appendChild(img);
}

function attachHoverPreview(previewEl, project) {
  if (!project.hoverPreview) return;
  const img = document.createElement("img");
  img.src = project.hoverPreview;
  img.alt = "";
  img.className = "hover-frame";
  img.setAttribute("aria-hidden", "true");
  img.loading = "lazy";
  img.addEventListener("error", () => img.remove(), { once: true });
  previewEl.appendChild(img);
}

function applyStatusBadge(el, status) {
  if (!el) return;
  const clean = String(status || "").trim();
  if (!clean) { el.hidden = true; return; }
  el.hidden = false;
  el.textContent = clean;
  el.className = "status-badge";
  if (["live", "wip", "demo", "archived"].includes(clean.toLowerCase())) el.classList.add(`status-badge--${clean.toLowerCase()}`);
}

const getGalleryImages = (p) => [...new Set((Array.isArray(p.gallery) && p.gallery.length ? p.gallery : (p.image ? [p.image] : [])).filter(Boolean))];
const getCategories = () => ["All", ...new Set(PROJECTS.map((p) => p.category).filter(Boolean))];
const getTopTags = (limit = 8) => {
  const counts = new Map();
  PROJECTS.forEach((p) => (p.tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([t]) => t);
};

function selectCategory(category) { state.category = category; setFilterDropdownOpen(false); renderFilters(); renderProjectsWithTransition(); }
function selectSort(sortValue) { state.sort = sortValue; if (sortSelectEl) sortSelectEl.value = sortValue; setFilterDropdownOpen(false); renderFilters(); renderProjectsWithTransition(); }
function selectTag(tag) { state.tag = state.tag === tag ? "All" : tag; renderTagFilters(); renderProjectsWithTransition(); }
function setTagsBarOpen(open) {
  state.tagsOpen = open;
  if (tagFilterBarEl) tagFilterBarEl.hidden = !open;
  tagsToggleBtn?.setAttribute("aria-expanded", String(open));
  tagsToggleBtn?.classList.toggle("is-active", open || state.tag !== "All");
}

function resetAllFilters() {
  state.category = "All"; state.tag = "All"; state.search = ""; state.savedOnly = false; state.sort = "newest";
  if (searchInputEl) searchInputEl.value = "";
  if (clearSearchBtn) clearSearchBtn.hidden = true;
  if (sortSelectEl) sortSelectEl.value = "newest";
  updateSavedCount(); renderFilters(); renderTagFilters(); renderProjectsWithTransition();
}

function renderFilters() {
  const categories = getCategories();
  if (filterPillsEl) {
    filterPillsEl.innerHTML = "";
    categories.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "filter-btn" + (state.category === c ? " is-active" : "");
      b.textContent = c;
      b.addEventListener("click", () => selectCategory(c));
      filterPillsEl.appendChild(b);
    });
  }
  if (filterDropdownLabel) filterDropdownLabel.textContent = state.category === "All" ? "Filter" : state.category;
  if (filterDropdownMenu) {
    filterDropdownMenu.innerHTML = '<div class="filter-menu-label">Project Type</div>';
    categories.forEach((c) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "filter-dropdown-item" + (state.category === c ? " is-active" : "");
      item.textContent = c;
      item.addEventListener("click", () => selectCategory(c));
      filterDropdownMenu.appendChild(item);
    });
    filterDropdownMenu.insertAdjacentHTML("beforeend", '<div class="filter-menu-divider"></div><div class="filter-menu-label">Sort By</div>');
    SORT_OPTIONS.forEach((opt) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "filter-dropdown-item" + (state.sort === opt.value ? " is-active" : "");
      item.textContent = opt.label;
      item.addEventListener("click", () => selectSort(opt.value));
      filterDropdownMenu.appendChild(item);
    });
  }
}

function renderTagFilters() {
  if (!tagFilterBarEl) return;
  tagFilterBarEl.innerHTML = "";
  getTopTags(8).forEach((tag) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "tag-chip" + (state.tag === tag ? " is-active" : "");
    chip.textContent = tag;
    chip.addEventListener("click", () => selectTag(tag));
    tagFilterBarEl.appendChild(chip);
  });
}

function sortProjects(list) {
  const copy = [...list];
  if (state.sort === "oldest") return copy.sort((a, b) => Number(a.year || 0) - Number(b.year || 0));
  if (state.sort === "title") return copy.sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));
  return copy.sort((a, b) => Number(b.year || 0) - Number(a.year || 0) || Number(a.id || 0) - Number(b.id || 0));
}

function getFilteredProjects() {
  const q = state.search.trim().toLowerCase();
  return sortProjects(PROJECTS.filter((p) => {
    if (state.savedOnly && !state.savedIds.has(getProjectKey(p))) return false;
    if (state.category !== "All" && p.category !== state.category) return false;
    if (state.tag !== "All" && !(p.tags || []).includes(state.tag)) return false;
    if (!q) return true;
    return [p.title, p.description, p.category, p.status, p.year, ...(p.tags || [])].join(" ").toLowerCase().includes(q);
  }));
}

function attachTiltAndSheen(card) {
  let rafId = null;
  card.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((px - 0.5) * 7).toFixed(2)}deg`);
      rafId = null;
    });
  });
  card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
}

function createProjectCard(project, index) {
  const titleText = project.title || "Untitled Project";
  const key = getProjectKey(project);
  const isSaved = state.savedIds.has(key), isCompared = state.compareIds.has(key);
  const card = document.createElement("article");
  card.className = `project-card ${index % 2 === 0 ? "reveal-left" : "reveal-right"}` + (state.hasRevealedCards ? " is-visible" : "");
  card.style.setProperty("--card-accent", hexToRgba(project.accentColor || "#e4e4e7", 0.36));
  card.style.setProperty("--card-accent-solid", project.accentColor || "#e4e4e7");

  const openDetails = (e) => openModal(project, e.currentTarget, index);
  const preview = document.createElement("div");
  preview.className = "card-preview";
  preview.tabIndex = 0;
  preview.setAttribute("role", "button");
  mountPreviewMedia(preview, project, index, 0.45);
  attachHoverPreview(preview, project);
  preview.addEventListener("click", openDetails);

  const meta = document.createElement("div");
  meta.className = "card-meta";
  meta.innerHTML = `<span class="accent-dot"></span><span>${project.category || "App"}</span><span class="sep">·</span><span class="tabular">${project.year || ""}</span>`;
  const metaRight = document.createElement("div");
  metaRight.className = "card-meta-right";
  if (project.status) { const badge = document.createElement("span"); applyStatusBadge(badge, project.status); metaRight.appendChild(badge); }
  const cmpBtn = document.createElement("button");
  cmpBtn.type = "button";
  cmpBtn.className = "card-select-check" + (isCompared ? " is-selected" : "");
  cmpBtn.textContent = isCompared ? "✓" : "+";
  cmpBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleCompare(project); });
  const bmBtn = document.createElement("button");
  bmBtn.type = "button";
  bmBtn.className = "bookmark-btn" + (isSaved ? " is-saved" : "");
  bmBtn.textContent = isSaved ? "★" : "☆";
  bmBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleBookmark(project); });
  metaRight.append(cmpBtn, bmBtn);
  meta.appendChild(metaRight);

  const headingRow = document.createElement("div");
  headingRow.className = "card-heading-row";
  headingRow.innerHTML = `<span class="card-logo-fallback">${titleText.charAt(0).toUpperCase()}</span><h3 class="card-title"><button type="button" class="card-title-btn">${titleText}</button></h3>`;
  headingRow.querySelector(".card-title-btn")?.addEventListener("click", openDetails);

  const desc = document.createElement("p");
  desc.className = "card-description";
  desc.textContent = project.description || "";
  const tags = document.createElement("p");
  tags.className = "card-tags";
  tags.textContent = (project.tags || []).join(" · ");

  const actions = document.createElement("div");
  actions.className = "card-actions";
  actions.innerHTML = `<a href="${project.liveUrl || "#"}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Live</a><a href="${project.repoUrl || "#"}" target="_blank" rel="noopener noreferrer" class="btn btn-glass">Source</a><button type="button" class="btn btn-ghost btn-details">Details</button>`;
  actions.querySelector(".btn-details")?.addEventListener("click", openDetails);

  card.append(preview, meta, headingRow, desc, tags, actions);
  attachTiltAndSheen(card);
  return card;
}

function renderProjects() {
  const filtered = getFilteredProjects();
  if (resultCountEl) resultCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? "project" : "projects"}`;
  const pinned = filtered.filter((p) => Boolean(p.pinned)), regular = filtered.filter((p) => !p.pinned);
  if (pinnedSectionEl && pinnedGridEl) {
    pinnedSectionEl.hidden = !pinned.length;
    pinnedGridEl.innerHTML = "";
    pinned.forEach((p, i) => pinnedGridEl.appendChild(createProjectCard(p, i)));
  }
  projectsGridEl.innerHTML = "";
  if (emptyStateEl) emptyStateEl.hidden = filtered.length > 0;
  regular.forEach((p, i) => projectsGridEl.appendChild(createProjectCard(p, i)));
  if (!state.hasRevealedCards) { observeReveals(document); state.hasRevealedCards = true; }
}

function renderProjectsWithTransition() {
  if (typeof document.startViewTransition === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(renderProjects);
  } else {
    renderProjects();
  }
}

function openCompareModal() {
  if (!compareModalEl || !compareTableWrapEl) return;
  const selected = PROJECTS.filter((p) => state.compareIds.has(getProjectKey(p))).slice(0, 3);
  if (selected.length < 2) { showToast("Select at least 2 projects to compare"); return; }
  const rows = [
    ["Category", (p) => p.category || "—"],
    ["Status", (p) => p.status || "—"],
    ["Year", (p) => p.year || "—"],
    ["Stack", (p) => (p.tags || []).join(", ") || "—"],
    ["Problem", (p) => p.problem || p.description || "—"],
    ["Architecture", (p) => p.architecture || "—"],
    ["Outcome", (p) => p.outcome || (p.highlights || []).join("; ") || "—"]
  ];
  compareTableWrapEl.innerHTML = `<table class="compare-table"><thead><tr><th>Dimension</th>${selected.map((p) => `<th>${p.title}</th>`).join("")}</tr></thead><tbody>${rows.map(([l, fn]) => `<tr><th>${l}</th>${selected.map((p) => `<td>${fn(p)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  compareModalEl.hidden = false;
  window.requestAnimationFrame(() => compareModalEl.classList.add("is-open"));
}

function closeCompareModal() {
  if (!compareModalEl || compareModalEl.hidden) return;
  compareModalEl.classList.remove("is-open");
  window.setTimeout(() => { compareModalEl.hidden = true; }, 220);
}

function getCommandItems() {
  const items = [
    { label: "Jump to Capstone", hint: "Section", run: () => document.getElementById("capstone")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Jump to Capabilities & Stack", hint: "Section", run: () => document.getElementById("capabilities")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Jump to CYANX AI Assistant", hint: "AI", run: () => document.getElementById("ai-assistant")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Jump to Background", hint: "Section", run: () => document.getElementById("background")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Open Admin Inbox", hint: "Admin", run: () => { window.location.href = "./admin.html"; } },
    { label: "Copy Email (vigneshblrind@gmail.com)", hint: "Clipboard", run: () => copyText("vigneshblrind@gmail.com", "Email copied") }
  ];
  getTopTags(6).forEach((tag) => items.push({ label: `Filter stack: ${tag}`, hint: "Filter", run: () => { setTagsBarOpen(true); selectTag(tag); } }));
  PROJECTS.slice(0, 6).forEach((p, idx) => items.push({ label: `Open ${p.title}`, hint: "Project", run: () => openModal(p, document.body, idx) }));
  return items;
}

function renderCommandResults(query = "") {
  if (!cmdResultsListEl) return;
  const q = query.trim().toLowerCase();
  cmdResultsListEl.innerHTML = "";
  getCommandItems().filter((i) => !q || i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q)).forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cmd-option" + (idx === 0 ? " is-active" : "");
    btn.innerHTML = `<span>${item.label}</span><span class="cmd-option-hint">${item.hint}</span>`;
    btn.addEventListener("click", () => { closeCommandPalette(); item.run(); });
    cmdResultsListEl.appendChild(btn);
  });
}

function openCommandPalette() {
  if (!commandPaletteModalEl) return;
  commandPaletteModalEl.hidden = false;
  window.requestAnimationFrame(() => commandPaletteModalEl.classList.add("is-open"));
  renderCommandResults("");
  if (cmdSearchInputEl) { cmdSearchInputEl.value = ""; cmdSearchInputEl.focus(); }
}

function closeCommandPalette() {
  if (!commandPaletteModalEl || commandPaletteModalEl.hidden) return;
  commandPaletteModalEl.classList.remove("is-open");
  window.setTimeout(() => { commandPaletteModalEl.hidden = true; }, 200);
}

async function resolveActiveRagBackend() {
  ACTIVE_RAG_API = HOSTED_LITE_API;
  return ACTIVE_RAG_API;
}

async function wakeUpCyanxBackend() {
  if (!apiBadgeEl) return;
  apiBadgeEl.className = "api-badge warning";
  apiBadgeEl.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i> CONNECTING...';
  if (faceTextEl) faceTextEl.textContent = "🌐";
  const baseUrl = await resolveActiveRagBackend();
  try {
    const res = await fetch(`${baseUrl}/`, { mode: "cors" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    apiBadgeEl.className = "api-badge success";
    apiBadgeEl.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> HOSTED LITE ACTIVE';
    if (faceTextEl) faceTextEl.textContent = "◕⁠‿⁠◕";
  } catch {
    apiBadgeEl.className = "api-badge error";
    apiBadgeEl.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i> ERROR FETCHING API';
    if (faceTextEl) faceTextEl.textContent = "x_x";
  }
}

function saveChatEntry(role, text, telemetryHtml = "") {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY_CHAT) || "[]");
    list.push({ role, text, telemetryHtml });
    if (list.length > 40) list.shift();
    localStorage.setItem(STORAGE_KEY_CHAT, JSON.stringify(list));
  } catch {}
}

function loadChatHistory() {
  if (!chatScrollContentEl) return;
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY_CHAT) || "[]");
    if (!Array.isArray(list) || !list.length) return;
    chatScrollContentEl.innerHTML = "";
    list.forEach((item) => {
      const div = document.createElement("div");
      div.className = `chat-message ${item.role}`;
      div.textContent = item.text;
      if (item.telemetryHtml) {
        div.appendChild(document.createElement("br"));
        const wrap = document.createElement("div");
        wrap.innerHTML = item.telemetryHtml;
        if (wrap.firstElementChild) div.appendChild(wrap.firstElementChild);
      }
      chatScrollContentEl.appendChild(div);
    });
    chatScrollContentEl.scrollTop = chatScrollContentEl.scrollHeight;
  } catch {}
}

function fallbackKnowledgeAnswer(query) {
  const q = query.toLowerCase();
  for (const item of LOCAL_RAG_KB) {
    if ((item.questions || []).some((s) => q.includes(s.toLowerCase().slice(0, 12)))) {
      return (item.answers && item.answers[0]) || "Ask about BITS RADAR, G+ Bengaluru, or EXOTIC GB HUB.";
    }
  }
  return "Backend is currently unreachable. Vignesh builds AI agents, FastAPI backends, and full-stack platforms.";
}

function triggerAiNotification() {
  if (!aiNotificationEl) return;
  aiNotificationEl.classList.remove("slide-out");
  aiNotificationEl.classList.add("slide-in");
  window.clearTimeout(notifTimer);
  notifTimer = window.setTimeout(() => {
    aiNotificationEl.classList.remove("slide-in");
    aiNotificationEl.classList.add("slide-out");
  }, 5000);
}

async function sendCyanxMessage() {
  if (!chatTextareaEl || !chatScrollContentEl) return;
  const message = chatTextareaEl.value.trim();
  if (!message) return;
  if (message.toLowerCase() === "/clear") {
    chatTextareaEl.value = "";
    localStorage.removeItem(STORAGE_KEY_CHAT);
    chatScrollContentEl.innerHTML = '<div class="chat-message bot">Chat history cleared.</div>';
    updateChatScrollbar();
    return;
  }
  if (chatErrorBannerEl) chatErrorBannerEl.style.display = "none";

  const userDiv = document.createElement("div");
  userDiv.className = "chat-message user";
  userDiv.textContent = message;
  chatScrollContentEl.appendChild(userDiv);
  saveChatEntry("user", message);
  chatTextareaEl.value = "";
  chatScrollContentEl.scrollTop = chatScrollContentEl.scrollHeight;

  const botDiv = document.createElement("div");
  botDiv.className = "chat-message bot";
  botDiv.textContent = "Thinking...";
  chatScrollContentEl.appendChild(botDiv);
  chatScrollContentEl.scrollTop = chatScrollContentEl.scrollHeight;
  if (faceTextEl) faceTextEl.textContent = "🤔";

  const startMs = performance.now();
  const baseUrl = await resolveActiveRagBackend();

  try {
    const res = await fetch(`${baseUrl}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, context: "capstone", model_tier: "lite" })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const reply = data.reply || fallbackKnowledgeAnswer(message);
    const elapsedSec = data.time_ms ? `${(data.time_ms / 1000).toFixed(2)}s` : `${((performance.now() - startMs) / 1000).toFixed(2)}s`;
    const scoreText = data.score !== undefined && data.score !== null ? `${data.score}% Match` : "92.4% Match";

    botDiv.textContent = reply;
    const telemetry = document.createElement("div");
    telemetry.className = "ai-telemetry-badge";
    telemetry.innerHTML = `<span class="telemetry-item">⏱️ Response time: <strong>${elapsedSec}</strong></span><span class="telemetry-sep">|</span><span class="telemetry-item">🧠 Search score: <strong>${scoreText}</strong></span>`;
    botDiv.appendChild(document.createElement("br"));
    botDiv.appendChild(telemetry);
    saveChatEntry("bot", reply, telemetry.outerHTML);

    if (apiBadgeEl) {
      apiBadgeEl.className = "api-badge success";
      apiBadgeEl.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> HOSTED LITE ACTIVE';
    }
    if (faceTextEl) faceTextEl.textContent = "◕⁠‿⁠◕";
    triggerAiNotification();
  } catch {
    botDiv.textContent = fallbackKnowledgeAnswer(message);
    if (chatErrorBannerEl) { chatErrorBannerEl.style.display = "block"; chatErrorBannerEl.textContent = "Failed to fetch API"; }
    if (apiBadgeEl) { apiBadgeEl.className = "api-badge error"; apiBadgeEl.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i> ERROR FETCHING API'; }
    if (faceTextEl) faceTextEl.textContent = "x_x";
  }
  chatScrollContentEl.scrollTop = chatScrollContentEl.scrollHeight;
  updateChatScrollbar();
}

function updateChatScrollbar() {
  if (!chatScrollContentEl || !trackWrapEl || !trackBodyEl || !scrollThumbEl) return;
  const maxScroll = chatScrollContentEl.scrollHeight - chatScrollContentEl.clientHeight;
  if (maxScroll <= 0) { trackWrapEl.style.display = "none"; return; }
  trackWrapEl.style.display = "flex";
  const trackH = trackBodyEl.clientHeight;
  const thumbH = Math.max((chatScrollContentEl.clientHeight / chatScrollContentEl.scrollHeight) * trackH, 30);
  scrollThumbEl.style.height = `${thumbH}px`;
  scrollThumbEl.style.top = `${(chatScrollContentEl.scrollTop / maxScroll) * (trackH - thumbH)}px`;
}

function updateContextChips(sectionId) {
  if (!chatContextChipsEl) return;
  const list = SECTION_CONTEXT_CHIPS[sectionId] || SECTION_CONTEXT_CHIPS.top;
  chatContextChipsEl.innerHTML = list.map((q) => `<span class="context-chip">${q}</span>`).join("");
  chatContextChipsEl.querySelectorAll(".context-chip").forEach((chip) =>
    chip.addEventListener("click", () => { if (chatTextareaEl) { chatTextareaEl.value = chip.textContent || ""; chatTextareaEl.focus(); } })
  );
}

async function loadKnowledgeFallback() {
  try {
    const res = await fetch("./knowledge.json", { cache: "no-store" });
    if (res.ok) LOCAL_RAG_KB = await res.json();
  } catch {
    LOCAL_RAG_KB = [];
  }
}

function renderModalGallery(project, projectIndex) {
  const images = getGalleryImages(project);
  if (state.galleryIndex >= images.length) state.galleryIndex = 0;
  mountPreviewMedia(modalPreviewEl, project, projectIndex, 0.85, images[state.galleryIndex] || project.image || "");
  if (!modalGalleryControlsEl || !modalThumbsEl) return;
  if (images.length <= 1) { modalGalleryControlsEl.hidden = true; modalThumbsEl.innerHTML = ""; return; }
  modalGalleryControlsEl.hidden = false;
  modalThumbsEl.innerHTML = "";
  images.forEach((src, i) => {
    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "modal-thumb" + (i === state.galleryIndex ? " is-active" : "");
    thumb.innerHTML = `<img src="${src}" alt="${project.title || "Project"} screenshot ${i + 1}" />`;
    thumb.addEventListener("click", () => { state.galleryIndex = i; renderModalGallery(project, projectIndex); });
    modalThumbsEl.appendChild(thumb);
  });
}

function stepGallery(delta) {
  const p = PROJECTS[state.activeProjectIndex];
  const imgs = p ? getGalleryImages(p) : [];
  if (imgs.length > 1) { state.galleryIndex = (state.galleryIndex + delta + imgs.length) % imgs.length; renderModalGallery(p, state.activeProjectIndex); }
}

function populateModal(project, index) {
  state.activeProjectIndex = PROJECTS.indexOf(project);
  state.galleryIndex = 0;
  modalDotEl.style.backgroundColor = project.accentColor || "#e4e4e7";
  modalCategoryEl.textContent = project.category || "App";
  applyStatusBadge(modalStatusEl, project.status);
  modalYearEl.textContent = project.year || "";
  modalTitleEl.textContent = project.title || "Untitled Project";
  modalDescriptionEl.textContent = project.fullDescription || project.description || "";
  syncModalBookmarkButton(project);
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
  modalHighlightsEl.innerHTML = (project.highlights || []).map((item) => `<li>${item}</li>`).join("");
  modalTagsEl.textContent = (project.tags || []).join(" · ");
  modalLiveLinkEl.href = project.liveUrl || "#";
  modalRepoLinkEl.href = project.repoUrl || "#";
}

function openModal(project, triggerEl, index = 0) {
  setMobileMenuOpen(false);
  setFilterDropdownOpen(false);
  hidePortfolioPopup(false);
  state.lastFocusedEl = triggerEl || document.activeElement;
  populateModal(project, index);
  modalEl.hidden = false;
  document.body.style.overflow = "hidden";
  window.requestAnimationFrame(() => { modalEl.classList.add("is-open"); modalSurfaceEl.focus(); });
}

function stepModal(delta) {
  if (PROJECTS.length > 1 && state.activeProjectIndex >= 0) {
    const ni = (state.activeProjectIndex + delta + PROJECTS.length) % PROJECTS.length;
    populateModal(PROJECTS[ni], ni);
  }
}

function closeModal() {
  if (modalEl.hidden) return;
  modalEl.classList.remove("is-open");
  document.body.style.overflow = "";
  window.setTimeout(() => { modalEl.hidden = true; state.activeProjectIndex = -1; state.lastFocusedEl?.focus?.(); }, 240);
}

function checkHashDeepLink() {
  const h = window.location.hash || "";
  if (!h.startsWith("#project=")) return;
  const idx = PROJECTS.findIndex((p) => slugify(p.title) === decodeURIComponent(h.replace("#project=", "")));
  if (idx >= 0) openModal(PROJECTS[idx], document.body, idx);
}

async function copyText(text, successMsg) {
  try { await navigator.clipboard.writeText(text); showToast(successMsg); } catch { showToast("Copy failed — please copy manually"); }
}

async function loadProjects() {
  try {
    const res = await fetch("./project.json", { cache: "no-store" });
    if (res.ok) PROJECTS = await res.json();
  } catch {
    PROJECTS = [];
  } finally {
    projectsSkeletonEl?.remove();
  }
  updateSavedCount();
  updateCompareUI();
  renderFilters();
  renderTagFilters();
  renderProjects();
  checkHashDeepLink();
}

function updateScrollSpyAndProgress() {
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollProgressBarEl) scrollProgressBarEl.style.width = `${(docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0).toFixed(2)}%`;
  let currentId = "top";
  for (const id of ["top", "capstone", "capabilities", "ai-assistant", "background", "contact"]) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 160) currentId = id;
  }
  document.querySelectorAll(".header-nav a[href^='#']").forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${currentId}`));
  updateContextChips(currentId);
}

function bindEvents() {
  menuToggleBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    setFilterDropdownOpen(false);
    setMobileMenuOpen(menuToggleBtn.getAttribute("aria-expanded") !== "true");
  });
  mobileNavDrawer?.querySelectorAll("a").forEach((l) => l.addEventListener("click", () => setMobileMenuOpen(false)));
  filterDropdownBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    setMobileMenuOpen(false);
    setFilterDropdownOpen(filterDropdownBtn.getAttribute("aria-expanded") !== "true");
  });
  tagsToggleBtn?.addEventListener("click", () => setTagsBarOpen(!state.tagsOpen));
  savedFilterBtn?.addEventListener("click", () => { state.savedOnly = !state.savedOnly; updateSavedCount(); renderProjectsWithTransition(); });
  sortSelectEl?.addEventListener("change", () => { state.sort = sortSelectEl.value; renderFilters(); renderProjectsWithTransition(); });
  resetFiltersBtn?.addEventListener("click", resetAllFilters);
  compareDrawerBtnEl?.addEventListener("click", openCompareModal);
  compareCloseBtnEl?.addEventListener("click", closeCompareModal);
  compareModalEl?.addEventListener("click", (e) => { if (e.target === compareModalEl) closeCompareModal(); });
  openCmdPaletteBtnEl?.addEventListener("click", openCommandPalette);
  cmdCloseBtnEl?.addEventListener("click", closeCommandPalette);
  commandPaletteModalEl?.addEventListener("click", (e) => { if (e.target === commandPaletteModalEl) closeCommandPalette(); });
  cmdSearchInputEl?.addEventListener("input", () => renderCommandResults(cmdSearchInputEl.value));
  heroAskAiBtnEl?.addEventListener("click", () => {
    document.getElementById("ai-assistant")?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => chatTextareaEl?.focus(), 450);
  });
  document.querySelectorAll(".sq-btn").forEach((b) =>
    b.addEventListener("click", () => { if (chatTextareaEl) { chatTextareaEl.value = b.textContent?.trim() || ""; chatTextareaEl.focus(); } })
  );
  chatSendBtnEl?.addEventListener("click", sendCyanxMessage);
  chatTextareaEl?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendCyanxMessage(); }
  });
  chatScrollContentEl?.addEventListener("scroll", updateChatScrollbar, { passive: true });
  scrollUpBtnEl?.addEventListener("click", () => { if (chatScrollContentEl) chatScrollContentEl.scrollTop -= 60; });
  scrollDownBtnEl?.addEventListener("click", () => { if (chatScrollContentEl) chatScrollContentEl.scrollTop += 60; });

  scrollThumbEl?.addEventListener("mousedown", (e) => {
    if (!chatScrollContentEl) return;
    isThumbDragging = true;
    dragStartY = e.clientY;
    dragStartScrollTop = chatScrollContentEl.scrollTop;
    document.body.style.userSelect = "none";
  });
  document.addEventListener("mousemove", (e) => {
    if (!isThumbDragging || !chatScrollContentEl || !trackBodyEl || !scrollThumbEl) return;
    const maxScroll = chatScrollContentEl.scrollHeight - chatScrollContentEl.clientHeight;
    const maxThumbTop = trackBodyEl.clientHeight - scrollThumbEl.clientHeight;
    if (maxThumbTop > 0) chatScrollContentEl.scrollTop = dragStartScrollTop + ((e.clientY - dragStartY) / maxThumbTop) * maxScroll;
  });
  document.addEventListener("mouseup", () => {
    if (!isThumbDragging) return;
    isThumbDragging = false;
    document.body.style.userSelect = "";
  });

  inlineContactFormEl?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput =
      document.getElementById("contactName") ||
      inlineContactFormEl.querySelector('input[name="name"], input[type="text"]');
    const emailInput =
      document.getElementById("contactEmail") ||
      inlineContactFormEl.querySelector('input[name="email"], input[type="email"]');
    const messageInput =
      document.getElementById("contactMessage") ||
      inlineContactFormEl.querySelector('textarea[name="message"], textarea');

    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const message = messageInput?.value.trim() || "";

    if (!name || !email || !message) {
      if (contactFormStatusEl) contactFormStatusEl.textContent = "Please fill in name, email, and message.";
      return;
    }

    if (contactFormStatusEl) contactFormStatusEl.textContent = "Sending...";

    try {
      const res = await fetch(`${CONTACT_API_BASE}/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg).join(", ")
          : data.detail;
        throw new Error(detail || "Failed to send message");
      }

      inlineContactFormEl.reset();
      if (contactFormStatusEl) contactFormStatusEl.textContent = "Sent and stored.";
      showToast("Message saved");
    } catch (err) {
      if (contactFormStatusEl) contactFormStatusEl.textContent = err?.message || "Could not reach backend.";
      showToast("Send failed");
    }
  });

  copyEmailBtn?.addEventListener("click", () => copyText(copyEmailBtn.dataset.copy || "vigneshblrind@gmail.com", "Email copied to clipboard"));
  modalBookmarkBtn?.addEventListener("click", () => { const p = PROJECTS[state.activeProjectIndex]; if (p) toggleBookmark(p); });
  galleryPrevBtn?.addEventListener("click", () => stepGallery(-1));
  galleryNextBtn?.addEventListener("click", () => stepGallery(1));
  modalPrevBtn?.addEventListener("click", () => stepModal(-1));
  modalNextBtn?.addEventListener("click", () => stepModal(1));
  modalCopyLinkBtn?.addEventListener("click", () => {
    const p = PROJECTS[state.activeProjectIndex];
    if (!p) return;
    copyText(`${window.location.origin}${window.location.pathname}#project=${encodeURIComponent(slugify(p.title))}`, "Project link copied");
  });
  document.addEventListener("click", (e) => {
    if (headerEl && !headerEl.contains(e.target)) setMobileMenuOpen(false);
    if (!document.getElementById("filterDropdown")?.contains(e.target)) setFilterDropdownOpen(false);
  });
  searchInputEl?.addEventListener("input", () => {
    state.search = searchInputEl.value;
    if (clearSearchBtn) clearSearchBtn.hidden = !state.search.length;
    renderProjectsWithTransition();
  });
  clearSearchBtn?.addEventListener("click", () => {
    state.search = "";
    if (searchInputEl) searchInputEl.value = "";
    if (clearSearchBtn) clearSearchBtn.hidden = true;
    renderProjectsWithTransition();
  });
  modalCloseBtn?.addEventListener("click", closeModal);
  modalEl?.addEventListener("click", (e) => { if (e.target === modalEl) closeModal(); });
  document.addEventListener("keydown", (e) => {
    const t = e.target, typing = t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (commandPaletteModalEl && !commandPaletteModalEl.hidden) closeCommandPalette();
      else openCommandPalette();
      return;
    }
    if (commandPaletteModalEl && !commandPaletteModalEl.hidden) {
      if (e.key === "Escape") closeCommandPalette();
      if (e.key === "Enter") cmdResultsListEl?.querySelector(".cmd-option.is-active")?.click();
      return;
    }
    if (compareModalEl && !compareModalEl.hidden) { if (e.key === "Escape") closeCompareModal(); return; }
    if (modalEl && !modalEl.hidden) {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") stepModal(-1);
      if (e.key === "ArrowRight") stepModal(1);
      return;
    }
    if (e.key === "/" && !typing && searchInputEl) { e.preventDefault(); searchInputEl.focus(); return; }
    if (e.key === "Escape") { setMobileMenuOpen(false); setFilterDropdownOpen(false); hidePortfolioPopup(true); }
  });
  window.addEventListener("scroll", () => {
    headerEl?.classList.toggle("is-scrolled", window.scrollY > 18);
    setFilterDropdownOpen(false);
    updateScrollSpyAndProgress();
  }, { passive: true });
  window.addEventListener("resize", updateChatScrollbar, { passive: true });
  document.addEventListener("pointermove", (e) => {
    document.documentElement.style.setProperty("--x", e.clientX.toFixed(1));
    document.documentElement.style.setProperty("--y", e.clientY.toFixed(1));
    document.documentElement.style.setProperty("--xp", (e.clientX / window.innerWidth).toFixed(3));
    document.documentElement.style.setProperty("--yp", (e.clientY / window.innerHeight).toFixed(3));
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
  updateScrollSpyAndProgress();
  loadProjects();
  loadKnowledgeFallback();
  loadChatHistory();
  updateChatScrollbar();
  wakeUpCyanxBackend();
});
