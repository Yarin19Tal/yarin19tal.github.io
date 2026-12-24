// Renders the preset list from presets-data.js and drives the before/after sliders.

const list = document.getElementById("presets");
list.innerHTML = PRESETS.map(p => `
  <article class="preset" id="${p.id}">
    <div class="compare" style="--pos:50%">
      <div class="compare__layer compare__before"></div>
      <div class="compare__layer compare__after" style="${p.afterPhoto ? "" : `filter:${p.look}`}"></div>
      <div class="compare__line"></div>
      <span class="compare__tag compare__tag--before">${T("Before")}</span>
      <span class="compare__tag compare__tag--after">${p.name}${p.afterPhoto ? "" : T(" · preview")}</span>
      <input type="range" min="0" max="100" value="50" step="0.5" aria-label="${T("Compare before and after for {name}", { name: p.name })}">
    </div>
    <div class="preset__text">
      <h2 class="preset__name">${p.name}</h2>
      <p class="preset__mood">${T(p.mood)}</p>
      <p class="preset__desc">${T(p.desc)}</p>
      <div class="preset__buy">
        <span class="preset__price">${Money.format(Money.of(p.price, "USD", p))}</span>
        <a class="btn" href="checkout.html?item=${p.id}">${T("Add to bag")}</a>
      </div>
    </div>
  </article>`).join("");

document.getElementById("bundlePrice").innerHTML = `<s>${Money.format(Money.of(BUNDLE.was, "USD"))}</s> ${Money.format(Money.of(BUNDLE.price, "USD", BUNDLE))}`;

list.querySelectorAll(".compare").forEach((box, i) => {
  const p = PRESETS[i];
  const before = box.querySelector(".compare__before");
  const after = box.querySelector(".compare__after");

  // Load the before photo; the after layer uses the exported file when there is one.
  const img = new Image();
  img.onload = () => {
    before.style.backgroundImage = `url("photos/${p.photo}")`;
    after.style.backgroundImage = `url("photos/${p.afterPhoto || p.photo}")`;
    box.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
  };
  img.onerror = () => box.classList.add("is-missing");
  img.src = `photos/${p.photo}`;

  makeSlider(box);
});

function makeSlider(box) {
  // Pointer (mouse, pen, touch) and keyboard all move the same divider.
  const range = box.querySelector("input");
  const set = v => { box.style.setProperty("--pos", v + "%"); range.value = v; };
  range.addEventListener("input", () => set(range.value));

  let dragging = false;
  const fromPointer = e => {
    const r = box.getBoundingClientRect();
    set(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  box.addEventListener("pointerdown", e => {
    dragging = true;
    box.setPointerCapture(e.pointerId);
    fromPointer(e);
    e.preventDefault();
  });
  box.addEventListener("pointermove", e => { if (dragging) fromPointer(e); });
  const stop = () => (dragging = false);
  box.addEventListener("pointerup", stop);
  box.addEventListener("pointercancel", stop);
  box.addEventListener("lostpointercapture", stop);
}

// ---------- Film Looks: one slider, pick a look and a scene ----------
(() => {
  const $ = id => document.getElementById(id);
  const box = $("looksCompare"), before = box.querySelector(".compare__before"), after = box.querySelector(".compare__after");
  const GROUPS = [["color", "Color"], ["night", "Night"], ["bw", "Black & white"]];
  const state = { slug: "august", scene: "street" };
  const src = name => `photos/presets/looks/${state.scene}-${name}.jpg`;

  $("looksMood").textContent = PACK.mood;
  $("looksDesc").textContent = PACK.desc;
  $("looksPrice").textContent = Money.format(Money.of(PACK.price, "USD", PACK));
  $("looksPicker").innerHTML = GROUPS.map(([g, title]) => `
    <div class="looks__group" role="group" aria-label="${T(title)}">
      <p class="looks__title">${T(title)}</p>
      <div class="looks__chips">${LOOKS.filter(l => l.group === g).map(l => `<button type="button" data-look="${l.slug}">${l.name}</button>`).join("")}</div>
    </div>`).join("");

  if (LANG === "he") document.querySelectorAll(".looks__side, .looks__caption, .looks__scenes, #looksPicker, .looks .preset__buy").forEach(x => (x.dir = "rtl"));

  function show() {
    const look = LOOKS.find(l => l.slug === state.slug), a = src("before"), b = src(look.slug);
    document.querySelectorAll("[data-look]").forEach(x => x.setAttribute("aria-pressed", x.dataset.look === state.slug));
    document.querySelectorAll("[data-scene]").forEach(x => x.setAttribute("aria-pressed", x.dataset.scene === state.scene));
    $("lookName").textContent = look.name;
    $("lookText").textContent = pickLang(look.look, look.look_he);
    $("lookBest").textContent = `${T("Best for:")} ${pickLang(look.best, look.best_he)}`;
    // Swap the pictures only once both are loaded, and only if this is still the look on screen.
    Promise.all([a, b].map(u => new Promise((ok, no) => { const i = new Image(); i.onload = ok; i.onerror = no; i.src = u; }))).then(() => {
      if (b !== src(state.slug)) return;
      before.style.backgroundImage = `url("${a}")`;
      after.style.backgroundImage = `url("${b}")`;
      $("lookTag").textContent = look.name;
      box.classList.remove("is-missing");
    }).catch(() => { if (b === src(state.slug)) box.classList.add("is-missing"); });
  }
  $("film-looks").addEventListener("click", e => {
    const b = e.target.closest("[data-look], [data-scene]");
    if (!b) return;
    if (b.dataset.look) state.slug = b.dataset.look; else state.scene = b.dataset.scene;
    show();
  });
  makeSlider(box);
  show();
})();
