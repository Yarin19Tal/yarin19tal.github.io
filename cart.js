// ─────────────────────────────────────────────────────────────
//  THE BAG — shared by every page.
//  Needs presets-data.js and cameras-data.js loaded first.
//  The bag is saved in the visitor's browser, so it stays when they
//  move between pages. Prices always come from the data files.
//  Any link to "checkout.html?item=<id>" becomes an "add to bag" button.
// ─────────────────────────────────────────────────────────────
// ---------- Currency: English → dollars, Hebrew → shekels ----------
const Money = (() => {
  // The currency follows the site language: English pays in dollars, Hebrew in shekels.
  // Cameras are always in shekels (see Cart.code below).
  const SYMBOL = { USD: "$", ILS: "₪" };
  const langCur = typeof LANG !== "undefined" && LANG === "he" ? "ILS" : "USD";
  try { localStorage.removeItem("yt-currency"); } catch {}          // old $/₪ switch choice
  // An amount priced in `base` ("USD" or "ILS"), in the visitor's currency. `item` may hold an exact priceUSD / priceILS.
  function of(amount, base, item, cur = langCur) {
    if (amount == null) return amount;
    const exact = item && item[cur === "USD" ? "priceUSD" : "priceILS"];
    if (exact) return exact;
    if (base === cur) return amount;
    return Math.round(base === "USD" ? amount * USD_TO_ILS : amount / USD_TO_ILS);
  }
  const format = (n, cur = langCur) => `${SYMBOL[cur]}${n.toLocaleString("en-US")}`;
  const ils = n => format(of(n, "ILS", null, "ILS"), "ILS");      // a camera price, always in shekels
  return { code: langCur, symbol: SYMBOL[langCur], of, format, ils };
})();

const Cart = (() => {
  const KEY = "yt-bag";
  // Cameras are sold only in shekels, so a bag with a camera is paid in shekels (presets too).
  const isCamera = id => typeof cameras !== "undefined" && cameras.some(c => c.id === id);
  const code = () => (ids.some(isCamera) ? "ILS" : Money.code);
  const money = n => Money.format(n, code());

  // Look up a product by id: presets, the bundle, or a camera.
  function find(id) {
    const cur = code();
    const p = typeof findProduct === "function" ? findProduct(id) : null;
    if (p) return { id: p.id, kind: "preset", name: T(p.name), price: Money.of(p.price, "USD", p, cur), was: Money.of(p.was, "USD", null, cur),
      sub: p.id === PACK.id ? T("{n} Capture One styles + guide", { n: LOOKS.length }) : p.id === BUNDLE.id ? T("All {n} Film Curves", { n: PRESETS.length }) : T("Capture One curve"), photo: p.afterPhoto || p.photo };
    const c = typeof cameras !== "undefined" ? cameras.find(c => c.id === id) : null;
    if (c && !c.sold && c.price && typeof CAMERAS_IN_BAG !== "undefined" && CAMERAS_IN_BAG) {
      const price = Money.of(c.price, "ILS", c, "ILS");
      return { id: c.id, kind: "camera", name: c.name, price, due: Math.min(price, CAMERA_DEPOSIT_ILS), sub: `DIGICAM · ${c.spec}`, cam: c };
    }
    return null;
  }

  let ids = [];
  try { ids = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  ids = [...new Set(ids)].filter(id => find(id));

  const listeners = [];
  const save = () => {
    localStorage.setItem(KEY, JSON.stringify(ids));
    render();
    listeners.forEach(f => f());
  };

  const items = () => ids.map(find).filter(Boolean);
  const has = id => ids.includes(id);
  const total = () => items().reduce((t, i) => t + i.price, 0);
  // Paid online now: presets in full, cameras only the reservation. The rest is paid at pickup.
  const dueNow = () => items().reduce((t, i) => t + (i.kind === "camera" ? i.due : i.price), 0);
  const atPickup = () => total() - dueNow();
  const hasBundle = () => has(BUNDLE.id);

  // Adds an item. Returns a short message about what happened.
  function add(id) {
    const it = find(id);
    if (!it) return;
    let note = "";
    if (PRESETS.some(p => p.id === id) && hasBundle()) {
      note = T("{name} is already part of {set} in your bag.", { name: it.name, set: BUNDLE.name });
    } else if (!has(id)) {
      if (id === BUNDLE.id) {
        const before = ids.length;
        ids = ids.filter(x => !PRESETS.some(p => p.id === x));      // the set already includes them
        if (ids.length < before) note = T("Your single curves were swapped for {set}, which includes them.", { set: BUNDLE.name });
      }
      ids.push(id);
      save();
      bump();
    }
    open(note);
  }
  function remove(id) { ids = ids.filter(x => x !== id); save(); }
  function clear() { ids = []; save(); }
  function swapToBundle() {
    ids = ids.filter(x => !PRESETS.some(p => p.id === x));
    if (!has(BUNDLE.id)) ids.push(BUNDLE.id);
    save();
  }

  // Small picture for an item (preset photo or camera drawing).
  function thumb(it) {
    if (it.kind === "preset") return `<div class="bagthumb" style="background-image:url('photos/thumbs/${it.photo}')"></div>`;
    const c = it.cam;
    return `<div class="bagthumb bagthumb--cam" style="--tint:${c.tint}">${c.img ? `<img src="${c.img}" alt="">` : cameraSVG(c)}</div>`;
  }

  // ---------- Bag button in the top bar ----------
  let btn = document.querySelector(".bag");
  const end = document.querySelector(".topbar__side--end");
  if (!btn && end && !document.body.hasAttribute("data-no-bag")) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bag";
    btn.innerHTML = `<span>${T("Bag")}</span> <span class="bag__count">0</span>`;
    end.appendChild(btn);
  }

  // ---------- Drawer ----------
  const drawer = document.createElement("div");
  drawer.className = "drawer";
  drawer.hidden = true;
  drawer.innerHTML = `
    <div class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
      <div class="drawer__head">
        <h2 id="drawerTitle">${T("Your bag")}</h2>
        <button class="drawer__close" type="button" aria-label="${T("Close bag")}">×</button>
      </div>
      <p class="drawer__msg" role="status" hidden></p>
      <p class="drawer__empty">${T("Your bag is empty.")}</p>
      <p class="drawer__links"><a href="presets.html">${T("Shop presets →")}</a> <a href="shop.html#shop">${T("Shop cameras →")}</a></p>
      <ul class="drawer__list"></ul>
      <div class="drawer__foot" hidden>
        <div class="drawer__total"><span>${T("Total")}</span><span class="drawer__sum"></span></div>
        <div class="drawer__split" hidden>
          <div><span>${T("Pay now")}</span><span class="drawer__now"></span></div>
          <div><span>${T("At pickup")}</span><span class="drawer__later"></span></div>
        </div>
        <p class="drawer__note"></p>
        <a class="drawer__pay" href="checkout.html">${T("Checkout")}</a>
        <button class="drawer__keep" type="button">${T("Keep shopping")}</button>
      </div>
    </div>`;
  if (typeof LANG !== "undefined" && LANG === "he") drawer.querySelector(".drawer__panel").setAttribute("dir", "rtl");
  document.body.appendChild(drawer);
  const $ = s => drawer.querySelector(s);

  function render() {
    const its = items();
    const n = its.length;
    if (btn) {
      btn.querySelector(".bag__count").textContent = n;
      btn.setAttribute("aria-label", n === 1 ? T("Bag, 1 item") : T("Bag, {n} items", { n }));
    }
    $(".drawer__list").innerHTML = its.map(it => `
      <li class="bagitem">
        ${thumb(it)}
        <div class="bagitem__info"><strong>${it.name}</strong><span>${it.sub}</span>
          <button type="button" class="bagitem__remove" data-id="${it.id}">${T("Remove")}</button></div>
        <span class="bagitem__price">${money(it.price)}${it.kind === "camera" ? `<small dir="auto">${T("{amount} to reserve", { amount: money(it.due) })}</small>` : ""}</span>
      </li>`).join("");
    $(".drawer__empty").hidden = n > 0;
    $(".drawer__links").hidden = n > 0;
    $(".drawer__foot").hidden = n === 0;
    $(".drawer__sum").textContent = money(total());
    const later = atPickup();
    $(".drawer__split").hidden = later === 0;
    $(".drawer__now").textContent = money(dueNow());
    $(".drawer__later").textContent = money(later);
    const cams = its.some(i => i.kind === "camera"), files = its.some(i => i.kind === "preset");
    $(".drawer__note").textContent =
      T(cams && files ? "Presets are emailed to you. Cameras are reserved now and paid in full at pickup, which we coordinate by email."
      : cams ? "Each camera is one of a kind. Reserve it now, pay the rest at pickup. We coordinate pickup with you by email."
      : "Capture One files, sent to your email after payment.");
  }

  let lastFocus = null;
  function open(note = "") {
    const m = $(".drawer__msg");
    m.textContent = note;
    m.hidden = !note;
    if (drawer.hidden) {
      lastFocus = document.activeElement;
      drawer.hidden = false;
      document.body.classList.add("bag-open");
    }
    $(".drawer__close").focus();
  }
  function close() {
    drawer.hidden = true;
    document.body.classList.remove("bag-open");
    lastFocus && lastFocus.focus();
  }
  function bump() {
    if (!btn) return;
    btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  }

  btn && btn.addEventListener("click", () => open());
  $(".drawer__close").addEventListener("click", close);
  $(".drawer__keep").addEventListener("click", close);
  drawer.addEventListener("click", e => { if (e.target === drawer) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !drawer.hidden) close(); });
  $(".drawer__list").addEventListener("click", e => {
    const r = e.target.closest(".bagitem__remove");
    if (r) remove(r.dataset.id);
  });

  // Any "checkout.html?item=<id>" link on the page adds to the bag instead.
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="checkout.html?item="]');
    if (!a) return;
    e.preventDefault();
    add(new URL(a.href).searchParams.get("item"));
  });

  // Another tab changed the bag → stay in sync.
  addEventListener("storage", e => {
    if (e.key !== KEY) return;
    try { ids = (JSON.parse(e.newValue) || []).filter(find); } catch { ids = []; }
    render();
    listeners.forEach(f => f());
  });

  render();

  return { add, remove, clear, has, items, total, dueNow, atPickup, find, money, code, swapToBundle, open, close,
    onChange: f => listeners.push(f) };
})();

// "Back to top" (and any other #top link): glide to the top of the page.
// #top is the sticky top bar itself, so a plain anchor jump doesn't move the page.
document.addEventListener("click", e => {
  const a = e.target.closest('a[href="#top"]');
  if (!a) return;
  e.preventDefault();
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
