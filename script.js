let PROJECTS = [];

const ARTWORK_TYPES = ["grid", "layers", "rings", "bars", "wave", "frame"];
const GRID_SIZE = 56;
const TRACER_COLORS = [
  { stroke: "255, 69, 58", glow: "#ff453a" },    /* Red */
  { stroke: "59, 130, 246", glow: "#3b82f6" },   /* Blue */
  { stroke: "34, 197, 94", glow: "#22c55e" },    /* Green */
  { stroke: "250, 204, 21", glow: "#facc15" }    /* Yellow */
];

const state = {
  category: "All",
  search: "",
  lastFocusedEl: null,
  hasRevealedCards: false
};

const headerEl = document.querySelector(".site-header");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const mobileNavDrawer = document.getElementById("mobileNavDrawer");
const filterPillsEl = document.getElementById("filterPills");
const searchInputEl = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const projectsGridEl = document.getElementById("projectsGrid");
const resultCountEl = document.getElementById("resultCount");
const tracerCanvasEl = document.getElementById("gridTracers");

const modalEl = document.getElementById("projectModal");
const modalSurfaceEl = document.getElementById("modalSurface");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalDotEl = document.getElementById("modalDot");
const modalCategoryEl = document.getElementById("modalCategory");
const modalYearEl = document.getElementById("modalYear");
const modalPreviewEl = document.getElementById("modalPreview");
const modalLogoEl = document.getElementById("modalLogo");
const modalTitleEl = document.getElementById("modalTitle");
const modalDescriptionEl = document.getElementById("modalDescription");
const modalHighlightsEl = document.getElementById("modalHighlights");
const modalTagsEl = document.getElementById("modalTags");
const modalLiveLinkEl = document.getElementById("modalLiveLink");
const modalRepoLinkEl = document.getElementById("modalRepoLink");
const currentYearEl = document.getElementById("currentYear");

/* One-time IntersectionObserver: reveals elements once per page load/refresh */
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

function setMobileMenuOpen(open) {
  if (!menuToggleBtn || !mobileNavDrawer) return;
  menuToggleBtn.setAttribute("aria-expanded", String(open));
  mobileNavDrawer.hidden = !open;
  mobileNavDrawer.classList.toggle("is-open", open);
}

/* Grid-locked tracers + white grid drawn on the SAME canvas for exact pixel alignment */
function initGridTracers() {
  if (!tracerCanvasEl) return;

  const ctx = tracerCanvasEl.getContext("2d");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let tracers = [];

  const dirs = [
    { dx: 1, dy: 0 },   /* right */
    { dx: -1, dy: 0 },  /* left */
    { dx: 0, dy: -1 },  /* straight up */
    { dx: 0, dy: 1 }    /* straight down */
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

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    tracerCanvasEl.width = Math.floor(width * dpr);
    tracerCanvasEl.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(2, Math.ceil(width / GRID_SIZE) + 1);
    rows = Math.max(2, Math.ceil(height / GRID_SIZE) + 1);

    if (window.innerWidth > 900) {
      setMobileMenuOpen(false);
    }

    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      drawWhiteGrid();
    }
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
      maxTrailPoints: 14 + Math.floor(Math.random() * 12),
      path
    };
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

  tracers = Array.from({ length: 12 }, (_, idx) => createTracer(idx));

  function step() {
    ctx.clearRect(0, 0, width, height);
    drawWhiteGrid();

    for (const t of tracers) {
      t.progress += t.speed;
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

      ctx.save();
      ctx.beginPath();
      ctx.arc(headX, headY, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = t.palette.glow;
      ctx.shadowColor = t.palette.glow;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }

    window.requestAnimationFrame(step);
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

function mountPreviewMedia(container, project, index = 0, tintOpacity = 0.45) {
  const titleText = project.title || "Untitled Project";
  if (!project.image) {
    renderArtworkFallback(container, project, index, tintOpacity);
    return;
  }

  container.innerHTML = "";
  const img = document.createElement("img");
  img.src = project.image;
  img.alt = `${titleText} preview`;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    renderArtworkFallback(container, project, index, tintOpacity);
  }, { once: true });
  container.appendChild(img);
}

function getCategories() {
  const unique = new Set(PROJECTS.map((p) => p.category).filter(Boolean));
  return ["All", ...unique];
}

function renderFilters() {
  const categories = getCategories();
  filterPillsEl.innerHTML = "";

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-btn" + (state.category === category ? " is-active" : "");
    button.textContent = category;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(state.category === category));
    button.addEventListener("click", () => {
      state.category = category;
      renderFilters();
      renderProjects();
    });
    filterPillsEl.appendChild(button);
  });
}

function getFilteredProjects() {
  const query = state.search.trim().toLowerCase();
  return PROJECTS.filter((project) => {
    const matchesCategory = state.category === "All" || project.category === state.category;
    if (!matchesCategory) return false;
    if (!query) return true;
    const searchable = [
      project.title || "",
      project.description || "",
      project.category || "",
      project.year || "",
      ...(project.tags || [])
    ].join(" ").toLowerCase();
    return searchable.includes(query);
  });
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
  meta.append(dot, cat, sep, year);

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
  projectsGridEl.innerHTML = "";

  const fragment = document.createDocumentFragment();
  filtered.forEach((project, idx) => fragment.appendChild(createProjectCard(project, idx)));
  projectsGridEl.appendChild(fragment);

  if (!state.hasRevealedCards) {
    observeReveals(projectsGridEl);
    state.hasRevealedCards = true;
  }
}

function openModal(project, triggerEl, index = 0) {
  setMobileMenuOpen(false);
  state.lastFocusedEl = triggerEl || document.activeElement;
  const titleText = project.title || "Untitled Project";
  const accent = project.accentColor || "#e4e4e7";

  modalDotEl.style.backgroundColor = accent;
  modalCategoryEl.textContent = project.category || "App";
  modalYearEl.textContent = project.year || "";
  modalTitleEl.textContent = titleText;
  modalDescriptionEl.textContent = project.fullDescription || project.description || "";

  if (project.logo) {
    modalLogoEl.src = project.logo;
    modalLogoEl.alt = `${titleText} logo`;
    modalLogoEl.hidden = false;
    modalLogoEl.onerror = () => { modalLogoEl.hidden = true; };
  } else {
    modalLogoEl.hidden = true;
  }

  mountPreviewMedia(modalPreviewEl, project, index, 0.85);

  modalHighlightsEl.innerHTML = "";
  (project.highlights || []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    modalHighlightsEl.appendChild(li);
  });

  modalTagsEl.textContent = (project.tags || []).join(" · ");
  modalLiveLinkEl.href = project.liveUrl || "#";
  modalRepoLinkEl.href = project.repoUrl || "#";

  modalEl.hidden = false;
  document.body.style.overflow = "hidden";
  window.requestAnimationFrame(() => {
    modalEl.classList.add("is-open");
    modalSurfaceEl.focus();
  });
}

function closeModal() {
  if (modalEl.hidden) return;
  modalEl.classList.remove("is-open");
  document.body.style.overflow = "";
  window.setTimeout(() => {
    modalEl.hidden = true;
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      state.lastFocusedEl.focus();
    }
  }, 240);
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
  renderFilters();
  renderProjects();
}

function bindEvents() {
  if (menuToggleBtn && mobileNavDrawer) {
    menuToggleBtn.addEventListener("click", () => {
      const isExpanded = menuToggleBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isExpanded);
    });

    mobileNavDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (!headerEl || headerEl.contains(event.target)) return;
      setMobileMenuOpen(false);
    });
  }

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
    if (e.key === "Escape") {
      if (!modalEl.hidden) {
        closeModal();
      } else {
        setMobileMenuOpen(false);
      }
    }
  });
  window.addEventListener("scroll", () => {
    headerEl.classList.toggle("is-scrolled", window.scrollY > 18);
  }, { passive: true });

  /* Pointer-tracking glow hover effect for navbar links */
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
  bindEvents();
  observeReveals(document);
  loadProjects();
});