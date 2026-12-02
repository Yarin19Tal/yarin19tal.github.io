// Shop page: camera grid + filters. The camera list is in cameras-data.js, the bag in cart.js.

const grid = document.getElementById("grid");
const priceText = c => (c.price ? Money.format(Money.of(c.price, "ILS", c)) : T("Price on request"));
const buyButton = c => {
  if (c.sold) return `<button class="card__add" type="button" disabled>${T("Sold out")}</button>`;
  const msg = `<a class="card__add card__msg" href="${BUY_LINK}" target="_blank" rel="noopener">${T("Message to buy →")}</a>`;
  if (CAMERAS_IN_BAG && c.price) return `<div class="card__buy"><button class="card__add card__bagbtn" type="button" data-id="${c.id}">${T("Add to bag")}</button>${msg}</div>`;
  return msg;
};
const onShelf = SHOW_CAMERAS ? cameras : [];
if (!onShelf.length) {
  // Nothing in stock: a short note instead of the grid, and no filter buttons.
  document.querySelector(".filters").hidden = true;
  grid.insertAdjacentHTML("afterend", `
    <div class="empty-shelf">
      <p class="empty-shelf__title">${T("New cameras coming soon.")}</p>
      <p>${T('The shelf is empty right now. Follow <a href="https://www.instagram.com/digicam_il/" target="_blank" rel="noopener">@digicam_il</a> to see the next drop first.')}</p>
    </div>`);
}
grid.innerHTML = onShelf.map(c => `
  <li class="card" data-type="${c.type}" data-id="${c.id}">
    <div class="card__frame${c.img ? " card__frame--photo" : ""}" style="--tint:${c.tint || "#f3e7b8"}">
      ${c.sold ? `<span class="card__badge card__badge--sold">${T("Sold")}</span>` : c.badge ? `<span class="card__badge">${T(c.badge)}</span>` : ""}
      ${c.img ? `<img src="${c.img}" alt="${c.name}" loading="lazy">` : cameraSVG(c)}
    </div>
    ${c.imgs && c.imgs.length > 1 ? `<div class="card__views" role="group" aria-label="${c.name} photos">${c.imgs.map((src, i) =>
      `<button type="button" data-src="${src}" aria-pressed="${i === 0}" aria-label="Photo ${i + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
    <div class="card__meta"><span>${c.name}</span><span>${priceText(c)}</span></div>
    <div class="card__spec" dir="ltr">${c.spec}</div>
    ${c.condition ? `<div class="card__condition">${T("Condition {n}/10", { n: c.condition })}</div>` : ""}
    ${!c.sold && c.price && typeof CAMERAS_IN_BAG !== "undefined" && CAMERAS_IN_BAG ? `<div class="card__deposit">${T("Reserve with {amount} · rest at pickup", { amount: Money.format(Money.of(CAMERA_DEPOSIT_ILS, "ILS")) })}</div>` : ""}
    ${buyButton(c)}
  </li>`).join("");

// Several photos: the small buttons under a card swap its main photo
grid.addEventListener("click", e => {
  const b = e.target.closest(".card__views button");
  if (!b) return;
  const card = b.closest(".card");
  card.querySelector(".card__frame img").src = b.dataset.src;
  card.querySelectorAll(".card__views button").forEach(x => x.setAttribute("aria-pressed", x === b));
});

// Click a product photo to see it big; arrows go through that camera's photos
const box = document.getElementById("lightbox");
const boxImg = document.getElementById("lightboxImg");
const boxCap = document.getElementById("lightboxCap");
let boxPics = [], boxAt = 0, boxName = "", lastFocus = null;

function showPic() {
  boxImg.src = boxPics[boxAt];
  boxImg.alt = boxName;
  boxCap.textContent = boxPics.length > 1 ? `${boxName} · ${boxAt + 1}/${boxPics.length}` : boxName;
}
function openBox(cam, src) {
  boxPics = cam.imgs && cam.imgs.length ? cam.imgs : [cam.img];
  boxAt = Math.max(0, boxPics.indexOf(src));
  boxName = cam.name;
  box.querySelectorAll(".lightbox__nav").forEach(b => (b.style.visibility = boxPics.length > 1 ? "" : "hidden"));
  showPic();
  lastFocus = document.activeElement;
  box.hidden = false;
  document.body.style.overflow = "hidden";
  box.querySelector(".lightbox__close").focus();
}
function closeBox() {
  box.hidden = true;
  document.body.style.overflow = "";
  lastFocus && lastFocus.focus();
}
function stepBox(d) {
  if (boxPics.length < 2) return;
  boxAt = (boxAt + d + boxPics.length) % boxPics.length;
  showPic();
}
grid.addEventListener("click", e => {
  const img = e.target.closest(".card__frame--photo img");
  if (!img) return;
  const cam = cameras.find(c => c.id === img.closest(".card").dataset.id);
  if (cam) openBox(cam, img.getAttribute("src"));
});
box.querySelector(".lightbox__close").addEventListener("click", closeBox);
box.querySelector(".lightbox__nav--prev").addEventListener("click", () => stepBox(-1));
box.querySelector(".lightbox__nav--next").addEventListener("click", () => stepBox(1));
box.addEventListener("click", e => { if (e.target === box || e.target.tagName === "FIGURE") closeBox(); });
document.addEventListener("keydown", e => {
  if (box.hidden) return;
  if (e.key === "Escape") closeBox();
  if (e.key === "ArrowRight") stepBox(1);
  if (e.key === "ArrowLeft") stepBox(-1);
});

// Filters — a filter with no cameras in it is hidden
document.querySelectorAll(".filters button").forEach(btn => {
  const f = btn.dataset.filter;
  if (f !== "all" && !cameras.some(c => c.type === f)) btn.hidden = true;
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach(b => b.classList.toggle("is-on", b === btn));
    const f = btn.dataset.filter;
    grid.querySelectorAll(".card").forEach(card => {
      card.hidden = f !== "all" && card.dataset.type !== f;
    });
  });
});

// ---------- Add to bag ----------
function syncButtons() {
  grid.querySelectorAll("button.card__add[data-id]").forEach(b => {
    const inBag = Cart.has(b.dataset.id);
    b.textContent = inBag ? T("In bag ✓") : T("Add to bag");
    b.classList.toggle("is-in", inBag);
  });
}
grid.addEventListener("click", e => {
  const btn = e.target.closest("button.card__add[data-id]");
  if (btn && !btn.disabled) Cart.add(btn.dataset.id);
});
Cart.onChange(syncButtons);
syncButtons();

// Contact form (front-end only for now)
// "Looking for a specific camera?" form → the order-emails worker emails it to Yarin.
const REQUEST_URL = PAYPAL.notifyUrl.replace(/\/ipn$/, "/request");
document.getElementById("contactForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector("button[type=submit]");
  const ok = document.getElementById("formOk"), err = document.getElementById("formErr");
  ok.hidden = err.hidden = true;
  btn.disabled = true;
  const data = new URLSearchParams(new FormData(form));
  data.set("lang", LANG);
  try {
    const res = await fetch(REQUEST_URL, { method: "POST", body: data });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    ok.hidden = false;
  } catch {
    err.hidden = false;
  } finally {
    btn.disabled = false;
  }
});

// The DIGICAM logo in the top bar: glide back to the top of the page.
// (#top is the sticky bar itself, so a plain anchor jump doesn't move the page.)
document.querySelector(".topbar__mark").addEventListener("click", e => {
  e.preventDefault();
  history.replaceState(null, "", location.pathname);
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
