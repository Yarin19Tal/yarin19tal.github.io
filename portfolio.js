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
const PROJECTS = {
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

const CAMERAS = { fuji: "Fuji X100V", ricoh: "Ricoh GR", bw: "Ricoh GR" };

const photos = [
  { file: "fuji-29.jpg", w: 1776, h: 1184, series: "fuji", place: "Naples, Italy" },
  { file: "fuji-07.jpg", w: 724, h: 1086, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-39.jpg", w: 2000, h: 1333, series: "fuji", place: "Kfar Ma'as, Israel" },
  { file: "fuji-13.jpg", w: 1086, h: 724, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "ricoh-01.jpg", w: 1180, h: 665, series: "ricoh", place: "Tel Aviv, Israel" },
  { file: "fuji-47.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-34.jpg", w: 2000, h: 1333, series: "fuji", place: "Tel Aviv, Israel" },
  { file: "fuji-24.jpg", w: 1776, h: 1184, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-57.jpg", w: 1333, h: 2000, series: "fuji", place: "Bangkok, Thailand" },
  { file: "fuji-28.jpg", w: 1184, h: 1776, series: "fuji", place: "Naples, Italy" },
  { file: "fuji-35.jpg", w: 1086, h: 724, series: "fuji", place: "Genoa, Italy" },
  { file: "fuji-40.jpg", w: 2000, h: 1333, series: "fuji", place: "Tel Aviv, Israel" },
  { file: "fuji-03.jpg", w: 1086, h: 724, series: "fuji", place: "Portofino, Italy" },
  { file: "ricoh-bw-02.jpg", w: 1325, h: 2000, series: "bw", place: "Tel Aviv, Israel" },
  { file: "fuji-48.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-27.jpg", w: 1776, h: 1184, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-15.jpg", w: 1086, h: 724, series: "fuji", place: "Camogli, Italy" },
  { file: "fuji-58.jpg", w: 2000, h: 1333, series: "fuji", place: "Bangkok, Thailand" },
  { file: "fuji-33.jpg", w: 1184, h: 1776, series: "fuji", place: "Naples, Italy" },
  { file: "fuji-22.jpg", w: 1776, h: 1184, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-41.jpg", w: 2000, h: 1333, series: "fuji", place: "Tel Aviv, Israel" },
  { file: "fuji-25.jpg", w: 1184, h: 1776, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "ricoh-03.jpg", w: 1180, h: 665, series: "ricoh", place: "Tel Aviv, Israel" },
  { file: "fuji-49.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-31.jpg", w: 1184, h: 1776, series: "fuji", place: "Naples, Italy" },
  { file: "fuji-17.jpg", w: 1086, h: 724, series: "fuji", place: "Portofino, Italy" },
  { file: "fuji-59.jpg", w: 1333, h: 2000, series: "fuji", place: "Bangkok, Thailand" },
  { file: "fuji-09.jpg", w: 724, h: 1086, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-04.jpg", w: 724, h: 1086, series: "fuji", place: "Camogli, Italy" },
  { file: "fuji-42.jpg", w: 2000, h: 1333, series: "fuji", place: "Rhodes, Greece" },
  { file: "fuji-30.jpg", w: 1776, h: 1184, series: "fuji", place: "Naples, Italy" },
  { file: "fuji-23.jpg", w: 1776, h: 1184, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-50.jpg", w: 1333, h: 2000, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "ricoh-02.jpg", w: 1182, h: 666, series: "ricoh", place: "Tel Aviv, Israel" },
  { file: "fuji-37.jpg", w: 1086, h: 724, series: "fuji", place: "Portofino, Italy" },
  { file: "fuji-60.jpg", w: 2000, h: 1333, series: "fuji", place: "Bangkok, Thailand" },
  { file: "fuji-16.jpg", w: 724, h: 1086, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-38.jpg", w: 724, h: 1086, series: "fuji", place: "Camogli, Italy" },
  { file: "fuji-43.jpg", w: 2000, h: 1333, series: "fuji", place: "Rhodes, Greece" },
  { file: "fuji-32.jpg", w: 1184, h: 1776, series: "fuji", place: "Naples, Italy" },
  { file: "fuji-26.jpg", w: 1184, h: 1776, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-51.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "ricoh-bw-01.jpg", w: 2000, h: 1325, series: "bw", place: "Tel Aviv, Israel" },
  { file: "fuji-12.jpg", w: 1086, h: 724, series: "fuji", place: "Portofino, Italy" },
  { file: "fuji-61.jpg", w: 1333, h: 2000, series: "fuji", place: "Bangkok, Thailand" },
  { file: "fuji-21.jpg", w: 1178, h: 785, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-10.jpg", w: 1086, h: 724, series: "fuji", place: "Tel Aviv, Israel" },
  { file: "fuji-44.jpg", w: 2000, h: 1333, series: "fuji", place: "Tel Aviv, Israel" },
  { file: "fuji-19.jpg", w: 1086, h: 724, series: "fuji", place: "Portofino, Italy" },
  { file: "fuji-36.jpg", w: 1086, h: 724, series: "fuji", place: "Bergamo, Italy" },
  { file: "fuji-52.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "ricoh-04.jpg", w: 1180, h: 665, series: "ricoh", place: "Tel Aviv, Israel" },
  { file: "fuji-18.jpg", w: 724, h: 1086, series: "fuji", place: "Camogli, Italy" },
  { file: "fuji-62.jpg", w: 2000, h: 1333, series: "fuji", place: "Bangkok, Thailand" },
  { file: "ricoh-bw-03.jpg", w: 2000, h: 1325, series: "bw", place: "Kfar Ma'as, Israel" },
  { file: "fuji-06.jpg", w: 1086, h: 724, series: "fuji", place: "Tel Aviv, Israel" },
  { file: "xe2-01.jpg", w: 1333, h: 2000, series: "other", place: "", camera: "Fuji X-E2" },
  { file: "fuji-02.jpg", w: 724, h: 1086, series: "fuji", place: "Bergamo, Italy" },
  { file: "fuji-53.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-11.jpg", w: 724, h: 1086, series: "fuji", place: "Camogli, Italy" },
  { file: "fuji-05.jpg", w: 724, h: 1086, series: "fuji", place: "Piedmont, Italy" },
  { file: "fuji-63.jpg", w: 2000, h: 1333, series: "fuji", place: "Bangkok, Thailand" },
  { file: "fuji-14.jpg", w: 1466, h: 977, series: "fuji", place: "Italy" },
  { file: "fuji-01.jpg", w: 724, h: 1086, series: "fuji", place: "Bergamo, Italy" },
  { file: "fuji-45.jpg", w: 2000, h: 1333, series: "fuji", place: "" },
  { file: "fuji-54.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-64.jpg", w: 1333, h: 2000, series: "fuji", place: "Bangkok, Thailand" },
  { file: "xt30-01.jpg", w: 2000, h: 1333, series: "other", place: "Tel Aviv, Israel", camera: "Fuji X-T30" },
  { file: "fuji-55.jpg", w: 2000, h: 1333, series: "fuji", place: "Ko Phangan, Thailand" },
  { file: "fuji-46.jpg", w: 2000, h: 1333, series: "fuji", place: "Tel Aviv, Israel" },
  { file: "fuji-56.jpg", w: 1333, h: 2000, series: "fuji", place: "Ko Phangan, Thailand" },
  // ---------- Fashion ----------
  { file: "fashion-01.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-02.jpg", w: 2000, h: 1333, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-03.jpg", w: 2000, h: 1334, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-04.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-05.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-06.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-crop-01.jpg", w: 1600, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-07.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-08.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-09.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "other", place: "Zetss Vintage", camera: "Fuji X-T20" },
  { file: "fashion-11.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "fuji", place: "Zetss Vintage" },
  { file: "fashion-12.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "fuji", place: "Zetss Vintage" },
  { file: "fashion-13.jpg", w: 1333, h: 2000, category: "fashion", project: "zetss-vintage", series: "fuji", place: "Zetss Vintage" },
  { file: "fashion-crop-02.jpg", w: 1600, h: 2000, category: "fashion", project: "zetss-vintage", series: "fuji", place: "Zetss Vintage" },
  // ---------- Events ----------
  { file: "events-ofir-01.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-02.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-03.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-04.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-05.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-06.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-07.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-08.jpg", w: 1333, h: 2000, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-09.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-10.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-11.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-12.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-13.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-14.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-15.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-16.jpg", w: 1333, h: 2000, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-17.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-18.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
  { file: "events-ofir-19.jpg", w: 2000, h: 1333, category: "events", project: "ofir-18", series: "other", place: "Ofir's 18th", camera: "Fuji X-T20" },
];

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
const label = p => p.place ? T(p.place) : (p.category && p.category !== "street" ? "" : T("Untitled"));
const cam = p => p.camera || CAMERAS[p.series];
let filter = "street";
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
    const cover = pr.cover || photos.find(p => p.project === id).file;
    return `<button type="button" class="project-card" data-project="${id}">
      <span class="project-card__img" style="background-image:url('photos/thumbs/${cover}')"></span>
      <span class="project-card__name">${pr.name}</span>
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
      <h3 class="project-bar__name">${pr.name}</h3>
      ${pr.link ? `<a class="project-bar__link" href="${pr.link.href}" target="_blank" rel="noopener">${pr.link.text}</a>` : "<span></span>"}`;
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
