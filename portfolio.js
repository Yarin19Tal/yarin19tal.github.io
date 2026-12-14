// ─────────────────────────────────────────────────────────────
//  YOUR PHOTOS
//  Full-size files live in photos/, small previews in photos/thumbs/.
//  The list below sets the order on the page — move lines to reorder.
//  `place` shows under each photo (leave "" to show nothing).
//  `category`: "street" | "fashion" | "events"  (the buttons above the gallery;
//              leave it out and the photo goes under Street)
//  `project`: optional, puts the photo in a shoot from PROJECTS (below)
//  `series`: "fuji" | "ricoh" | "bw" | "other"  (sets the camera name in the caption)
//  `camera`: optional, overrides the camera name (for photos from other cameras)
//  The big opening photo is photos/hero.jpg.
// ─────────────────────────────────────────────────────────────
const HERO_CAPTION = "Italy · Fuji X100V";   // Hebrew version is in i18n.js

// Shoots shown as their own gallery inside Fashion / Events.
// Give photos `project: "<id>"` to put them in one. `cover` is the card photo.
// (Edited in admin.html: SITE.projects. These are only the fallback.)
const PROJECTS = (window.SITE && Array.isArray(window.SITE.projects))
  ? Object.fromEntries(window.SITE.projects.map(p => [p.id, p]))
  : {
    "zetss-vintage": {
      name: "Zetss Vintage",
      cover: "fashion-01.jpg",
      link: { text: "@zetss_vintage", href: "https://www.instagram.com/zetss_vintage/" },
    },
    "ofir-18": {
      name: "Ofir's 18th",
      cover: "events-ofir-14.jpg",
    },
  };
const prName = pr => (LANG === "he" && pr.name_he) ? pr.name_he : T(pr.name || "");

// Categories (the buttons above the gallery), edited in admin.html: SITE.categories
const escH = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
if (window.SITE && Array.isArray(window.SITE.categories) && window.SITE.categories.length) {
  const wrap = document.querySelector(".work__filters");
  wrap.innerHTML = window.SITE.categories.map((c, i) =>
    `<button type="button" data-filter="${escH(c.id)}" aria-pressed="${i === 0}">${escH(LANG === "he" && c.name_he ? c.name_he : T(c.name))}</button>`).join("");
  document.getElementById("workTitle").textContent = wrap.querySelector("button").textContent;
}

const CAMERAS = { fuji: "Fuji X100V", ricoh: "Ricoh GR", bw: "Ricoh GR" };

// The photo list lives in data/site.js (edited from admin.html): SITE.photos.
// Each photo: { file, w, h, series, place, place_he, category, project, camera }
const photos = ((window.SITE && window.SITE.photos) || []).map(p => ({ ...p }));

// ---------- Hero ----------
const hero = document.querySelector(".hero__photo");
const heroImg = new Image();
heroImg.onload = () => (hero.style.backgroundImage = `url("${hero.dataset.src}")`);
heroImg.onerror = () => hero.classList.add("is-missing");
heroImg.src = hero.dataset.src;
document.getElementById("heroCaption").textContent = T(HERO_CAPTION);

// ---------- Gallery (masonry that keeps reading order left → right) ----------
const gallery = document.getElementById("gallery");
const countEl = document.getElementById("workCount");
const label = p => p.place ? (LANG === "he" && p.place_he ? p.place_he : T(p.place)) : (p.category && p.category !== "street" ? "" : T("Untitled"));
const cam = p => p.camera || CAMERAS[p.series];
let filter = (document.querySelector(".work__filters button") || { dataset: { filter: "street" } }).dataset.filter;
let project = null;   // open shoot inside Fashion / Events, or null for the list of shoots

const figures = photos.map((p, i) => {
  const fig = document.createElement("figure");
  fig.className = "shot";
  fig.tabIndex = 0;
  fig.dataset.i = i;
  fig.innerHTML = `
    <div class="shot__frame" style="aspect-ratio:${p.w} / ${p.h}">
      <img src="photos/thumbs/${p.file}" alt="${label(p)}, ${cam(p)}" loading="lazy" width="${p.w}" height="${p.h}">
    </div>
    <figcaption><span>${label(p)}</span><span>${cam(p)}${p.series === "bw" ? T(" · B&W") : ""}</span></figcaption>`;
  return fig;
});

const visible = () => photos.map((p, i) => i).filter(i =>
  (photos[i].category || "street") === filter && (project ? photos[i].project === project : !photos[i].project));

// Shoots in the current category, in the order their photos appear
const projectsHere = () => [...new Set(photos.filter(p => (p.category || "street") === filter && p.project).map(p => p.project))];

// Bar above an open shoot: back to the category, the shoot's name, its link
const bar_ = document.createElement("div");
bar_.className = "project-bar";
gallery.before(bar_);

function projectCards(ids) {
  const wrap = document.createElement("div");
  wrap.className = "projects";
  wrap.innerHTML = ids.map(id => {
    const pr = PROJECTS[id] || { name: id };
    const n = photos.filter(p => p.project === id).length;
    const cover = (pr.cover && photos.some(p => p.file === pr.cover && p.project === id)) ? pr.cover : photos.find(p => p.project === id).file;
    return `<button type="button" class="project-card" data-project="${id}">
      <span class="project-card__img" style="background-image:url('photos/thumbs/${cover}')"></span>
      <span class="project-card__name">${escH(prName(pr))}</span>
      <span class="project-card__count">${n === 1 ? T("1 photograph") : T("{n} photographs", { n })}</span>
    </button>`;
  }).join("");
  wrap.addEventListener("click", e => {
    const card = e.target.closest(".project-card");
    if (card) openProject(card.dataset.project);
  });
  return wrap;
}

function openProject(id) {
  project = id;
  layout();
  document.getElementById("work").scrollIntoView({ behavior: "smooth" });
}

function layout() {
  const w = gallery.clientWidth;
  const n = w > 1100 ? 3 : w > 640 ? 2 : 1;
  const cols = Array.from({ length: n }, () => {
    const c = document.createElement("div");
    c.className = "gallery__col";
    return { el: c, h: 0 };
  });
  for (const i of visible()) {
    const col = cols.reduce((a, b) => (b.h < a.h - 0.01 ? b : a)); // shortest column, leftmost on ties
    col.el.appendChild(figures[i]);
    col.h += photos[i].h / photos[i].w + 0.12; // + caption space
  }
  gallery.replaceChildren(...cols.map(c => c.el));
  const v = visible().length;

  // Open shoot → bar with back link; category with shoots → their cards first
  if (project) {
    const pr = PROJECTS[project] || { name: project };
    bar_.hidden = false;
    bar_.innerHTML = `<button type="button" class="project-bar__back">← ${document.getElementById("workTitle").textContent}</button>
      <h3 class="project-bar__name">${escH(prName(pr))}</h3>
      ${pr.link && pr.link.href ? `<a class="project-bar__link" href="${escH(pr.link.href)}" target="_blank" rel="noopener">${escH(pr.link.text || pr.link.href)}</a>` : "<span></span>"}`;
    bar_.querySelector(".project-bar__back").onclick = () => { project = null; layout(); };
  } else {
    bar_.hidden = true;
    const ids = projectsHere();
    if (ids.length) {
      gallery.prepend(projectCards(ids));
      countEl.textContent = ids.length === 1 ? T("1 shoot") : T("{n} shoots", { n: ids.length });
      return;
    }
  }
  if (!v) {
    const empty = document.createElement("p");
    empty.className = "gallery__empty";
    empty.textContent = T("Coming soon.");
    gallery.replaceChildren(empty);
  }
  countEl.textContent = v === 1 ? T("1 photograph") : T("{n} photographs", { n: v });
}

let lastCols = 0;
addEventListener("resize", () => {
  const w = gallery.clientWidth;
  const n = w > 1100 ? 3 : w > 640 ? 2 : 1;
  if (n !== lastCols) { lastCols = n; layout(); }
});
lastCols = gallery.clientWidth > 1100 ? 3 : gallery.clientWidth > 640 ? 2 : 1;
layout();

// Filters
document.querySelectorAll(".work__filters button").forEach(btn => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    project = null;
    document.getElementById("workTitle").textContent = btn.textContent;
    document.querySelectorAll(".work__filters button").forEach(b => b.setAttribute("aria-pressed", b === btn));
    layout();
  });
});
// index.html?category=fashion opens the gallery on that category
const startFilter = new URLSearchParams(location.search).get("category");
const startBtn = startFilter && document.querySelector(`.work__filters button[data-filter="${CSS.escape(startFilter)}"]`);
if (startBtn) startBtn.click();
// …&project=zetss-vintage opens that shoot
const startProject = new URLSearchParams(location.search).get("project");
if (startProject && PROJECTS[startProject]) { project = startProject; layout(); }

// ---------- Lightbox (loads the full-size photo) ----------
const box = document.getElementById("lightbox");
const boxImg = document.getElementById("lightboxImg");
const boxCap = document.getElementById("lightboxCap");
let current = 0;
let lastFocus = null;

function open(i) {
  current = i;
  const p = photos[i];
  boxImg.src = `photos/thumbs/${p.file}`;          // instant
  const full = new Image();
  full.onload = () => { if (current === i) boxImg.src = full.src; };
  full.src = `photos/${p.file}`;                    // sharp
  boxImg.alt = `${label(p)}, ${cam(p)}`;
  boxCap.textContent = `${label(p)} · ${cam(p)}`;
  if (box.hidden) { lastFocus = document.activeElement; box.hidden = false; document.body.style.overflow = "hidden"; }
  box.querySelector(".lightbox__close").focus();
}
function close() {
  box.hidden = true; document.body.style.overflow = "";
  lastFocus && lastFocus.focus();
}
function step(d) {
  const list = visible();
  const k = list.indexOf(current);
  open(list[(k + d + list.length) % list.length]);
}

gallery.addEventListener("click", e => {
  const shot = e.target.closest(".shot");
  if (shot) open(+shot.dataset.i);
});
gallery.addEventListener("keydown", e => {
  const shot = e.target.closest(".shot");
  if (shot && e.key === "Enter") open(+shot.dataset.i);
});
box.querySelector(".lightbox__close").addEventListener("click", close);
box.querySelector(".lightbox__nav--prev").addEventListener("click", () => step(-1));
box.querySelector(".lightbox__nav--next").addEventListener("click", () => step(1));
box.addEventListener("click", e => { if (e.target === box) close(); });
document.addEventListener("keydown", e => {
  if (box.hidden) return;
  if (e.key === "Escape") close();
  const rtl = document.documentElement.dir === "rtl";   // in Hebrew, "next" is on the left
  if (e.key === "ArrowRight") step(rtl ? -1 : 1);
  if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
});

// ---------- Top bar turns solid after the hero ----------
const bar = document.querySelector(".topbar");
const onScroll = () => bar.classList.toggle("is-solid", scrollY > innerHeight - 80);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// The name in the top bar: already on the homepage → glide back to the top.
document.querySelector(".topbar__mark").addEventListener("click", e => {
  e.preventDefault();
  history.replaceState(null, "", location.pathname);
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
