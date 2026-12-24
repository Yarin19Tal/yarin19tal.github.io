// The presets page: two packs, Film Looks (presets, the finished look) and Film Curves (the base).
// Each pack has one before/after slider and buttons to pick what it shows. Data: presets-data.js.

const packPrice = p => Money.format(Money.of(p.price, "USD", p));

// The page divider: mouse, pen, touch and keyboard all move it.
function makeSlider(box) {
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

// root: the pack's section · groups: [{ title, items: [{ key, name, text, note }] }]
// photos(key, scene): [before, after] · first: the key shown when the page opens
function packViewer(root, { product, groups, photos, first }) {
  const $ = s => root.querySelector(s);
  const box = $(".compare"), before = $(".compare__before"), after = $(".compare__after"), tag = $(".compare__tag--after");
  const items = groups.flatMap(g => g.items);
  const firstScene = $("[data-scene]");
  const state = { key: first, scene: firstScene ? firstScene.dataset.scene : "" };

  $(".pack__mood").textContent = product.mood;
  $(".pack__desc").textContent = product.desc;
  $(".pack__price").textContent = packPrice(product);
  $(".pack__picker").innerHTML = groups.map(g => `
    <div class="pack__group" role="group" aria-label="${g.title || product.name}">
      ${g.title ? `<p class="pack__title">${g.title}</p>` : ""}
      <div class="pack__chips">${g.items.map(i => `<button type="button" data-key="${i.key}">${i.name}</button>`).join("")}</div>
    </div>`).join("");
  if (LANG === "he") root.querySelectorAll(".pack__side, .pack__picker, .pack__caption, .pack__scenes, .pack__buy").forEach(x => (x.dir = "rtl"));

  function show() {
    const item = items.find(i => i.key === state.key);
    const wanted = photos(state.key, state.scene), id = wanted.join();
    state.id = id;
    root.querySelectorAll("[data-key]").forEach(x => x.setAttribute("aria-pressed", x.dataset.key === state.key));
    root.querySelectorAll("[data-scene]").forEach(x => x.setAttribute("aria-pressed", x.dataset.scene === state.scene));
    $(".pack__name").textContent = item.name;
    $(".pack__text").textContent = item.text;
    $(".pack__note").textContent = item.note;
    // Swap the pictures only once both are loaded, and only if this is still the choice on screen.
    Promise.all(wanted.map(u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }))).then(([a]) => {
      if (state.id !== id) return;
      before.style.backgroundImage = `url("${wanted[0]}")`;
      after.style.backgroundImage = `url("${wanted[1]}")`;
      box.style.aspectRatio = `${a.naturalWidth} / ${a.naturalHeight}`;
      box.classList.toggle("is-tall", a.naturalHeight > a.naturalWidth);
      tag.textContent = item.name;
      box.classList.remove("is-missing");
    }).catch(() => { if (state.id === id) box.classList.add("is-missing"); });
  }
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-key], [data-scene]");
    if (!b) return;
    if (b.dataset.key) state.key = b.dataset.key; else state.scene = b.dataset.scene;
    show();
  });
  makeSlider(box);
  show();
}

document.querySelectorAll("[data-price]").forEach(x => (x.textContent = packPrice(findProduct(x.dataset.price))));

packViewer(document.getElementById("film-looks"), {
  product: PACK,
  first: "august",
  groups: [["color", "Color"], ["night", "Night"], ["bw", "Black & white"]].map(([g, title]) => ({
    title: T(title),
    items: LOOKS.filter(l => l.group === g).map(l => ({
      key: l.slug, name: l.name, text: pickLang(l.look, l.look_he), note: `${T("Best for:")} ${pickLang(l.best, l.best_he)}`,
    })),
  })),
  photos: (key, scene) => [`photos/presets/looks/${scene}-before.jpg`, `photos/presets/looks/${scene}-${key}.jpg`],
});

packViewer(document.getElementById("film-curves"), {
  product: BUNDLE,
  first: PRESETS[0].id,
  groups: [{ items: PRESETS.map(p => ({ key: p.id, name: p.name.replace("Film ", ""), text: p.desc, note: p.mood })) }],
  photos: key => { const p = PRESETS.find(x => x.id === key); return [`photos/${p.photo}`, `photos/${p.afterPhoto}`]; },
});
