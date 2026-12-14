// Shop page: camera grid + filters. The camera list is in cameras-data.js, the bag in cart.js.

const grid = document.getElementById("grid");
const priceText = c => (c.price ? Money.ils(c.price) : T("Price on request"));
// Gear is reserved with Bit: the order-emails worker keeps who reserved what.
const WORKER = PAYPAL.notifyUrl.replace(/\/ipn$/, "");
let reserved = {};                                    // camera id → { paid, until }
let bitOpen = true, holdHours = 3;                    // from the worker: is the Bit number set, how long a reservation is held
const isReserved = c => { const r = reserved[c.id]; return !!r && (r.paid || !r.until || r.until > Date.now()); };
const deposit = c => Math.min(c.price, CAMERA_DEPOSIT_ILS);
const buyButton = c => {
  if (c.sold) return `<button class="card__add" type="button" disabled>${T("Sold out")}</button>`;
  const msg = `<a class="card__add card__msg" href="${BUY_LINK}" target="_blank" rel="noopener">${T("Message to buy →")}</a>`;
  if (isReserved(c)) return `<div class="card__buy"><span class="card__reserved">${T("Reserved · can't be ordered right now")}</span></div>`;
  if (c.price && bitOpen) return `<div class="card__buy"><button class="card__add card__bit" type="button" data-reserve="${c.id}">${T("Reserve with Bit")}</button>${msg}</div>`;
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
function renderGrid() {
  const hiddenIds = new Set([...grid.querySelectorAll(".card[hidden]")].map(c => c.dataset.id));
  grid.innerHTML = onShelf.map(c => `
  <li class="card${isReserved(c) ? " is-reserved" : ""}" data-type="${c.type}" data-id="${c.id}"${hiddenIds.has(c.id) ? " hidden" : ""}>
    <div class="card__frame${c.img ? " card__frame--photo" : ""}" style="--tint:${c.tint || "#f3e7b8"}">
      ${c.sold ? `<span class="card__badge card__badge--sold">${T("Sold")}</span>` : isReserved(c) ? `<span class="card__badge card__badge--reserved">${T("Reserved")}</span>` : c.badge ? `<span class="card__badge">${T(c.badge)}</span>` : ""}
      ${c.img ? `<img src="${c.img}" alt="${c.name}" loading="lazy">` : cameraSVG(c)}
    </div>
    ${c.imgs && c.imgs.length > 1 ? `<div class="card__views" role="group" aria-label="${c.name} photos">${c.imgs.map((src, i) =>
      `<button type="button" data-src="${src}" aria-pressed="${i === 0}" aria-label="Photo ${i + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
    <div class="card__meta"><span>${c.name}</span><span>${priceText(c)}</span></div>
    <div class="card__spec" dir="ltr">${c.spec}</div>
    ${c.condition ? `<div class="card__condition">${T("Condition {n}/10", { n: c.condition })}</div>` : ""}
    ${!c.sold && c.price && bitOpen && !isReserved(c) ? `<div class="card__deposit">${T("Reserve with {amount} by Bit · rest at pickup", { amount: Money.ils(deposit(c)) })}</div>` : ""}
    ${buyButton(c)}
  </li>`).join("");
  // Hebrew: the page's Hebrew pass ran before this redraw, so mark the Hebrew bits again (font + direction)
  if (LANG === "he") grid.querySelectorAll(".card__deposit, .card__reserved, .card__add, .card__condition, .card__badge").forEach(el => {
    if (/[\u0590-\u05FF]/.test(el.textContent)) { el.classList.add("he"); el.dir = "rtl"; }
  });
}
renderGrid();
async function loadReserved() {
  try {
    const res = await fetch(WORKER + "/reservations", { cache: "no-store" });
    if (!res.ok) return;
    const d = await res.json();
    reserved = d.reserved || {};
    bitOpen = d.open !== false;
    holdHours = d.holdHours || 3;
    renderGrid();
  } catch {}
}
loadReserved();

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

// ---------- Reserve with Bit ----------
const rdlg = document.createElement("div");
rdlg.className = "reserve" + (LANG === "he" ? " he" : "");
if (LANG === "he") rdlg.dir = "rtl";
rdlg.hidden = true;
rdlg.innerHTML = `<div class="reserve__box" role="dialog" aria-modal="true" aria-labelledby="reserveTitle">
  <button type="button" class="reserve__close" aria-label="${T("Close")}">✕</button>
  <div class="reserve__step" id="reserveForm">
    <h2 id="reserveTitle">${T("Reserve with Bit")}</h2>
    <p class="reserve__item" id="reserveItem"></p>
    <ol class="reserve__how">
      <li>${T("Leave your details and the item is held for you.")}</li>
      <li>${T("Send the reservation amount with Bit. You'll see the number on the next screen.")}</li>
      <li>${T("Pay the rest at pickup, which we arrange together.")}</li>
    </ol>
    <form id="reserveFormEl">
      <label>${T("Full name")}<input name="name" required autocomplete="name"></label>
      <label>${T("Phone")}<input name="phone" required inputmode="tel" autocomplete="tel" dir="ltr"></label>
      <label>${T("Email")}<input name="email" type="email" required autocomplete="email" dir="ltr"></label>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="reserve__agree"><input type="checkbox" required> <span><span id="reserveTerms"></span> <a href="terms.html" target="_blank" rel="noopener">${T("Full terms")}</a></span></label>
      <button type="submit" class="reserve__go">${T("Reserve")}</button>
      <p class="reserve__err" id="reserveErr" role="alert" hidden></p>
    </form>
  </div>
  <div class="reserve__step" id="reserveDone" hidden>
    <h2>${T("Held for you")}</h2>
    <p id="reserveDoneText"></p>
    <div class="reserve__pay">
      <div><span>${T("Amount")}</span><strong id="rdAmount"></strong></div>
      <div><span>${T("Bit to")}</span><strong dir="ltr" id="rdPhone"></strong><button type="button" class="reserve__copy" data-copy="rdPhone">${T("Copy")}</button></div>
      <div><span>${T("Note")}</span><strong id="rdCode"></strong><button type="button" class="reserve__copy" data-copy="rdCode">${T("Copy")}</button></div>
    </div>
    <p class="reserve__small" id="rdUntil"></p>
    <button type="button" class="reserve__go reserve__ok">${T("Got it")}</button>
  </div>
</div>`;
document.body.appendChild(rdlg);
let rCam = null, rLast = null;
function openReserve(cam) {
  rCam = cam; rLast = document.activeElement;
  rdlg.querySelector("#reserveItem").textContent = `${cam.name} · ${Money.ils(cam.price)}`;
  rdlg.querySelector("#reserveTerms").textContent = T("I'll send {amount} with Bit within {hours} hours, and pay the rest ({rest}) at pickup. The reservation is refunded in full if I cancel up to {cancel} hours before the agreed pickup.",
    { amount: Money.ils(deposit(cam)), hours: holdHours, rest: Money.ils(cam.price - deposit(cam)), cancel: CANCEL_HOURS });
  rdlg.querySelector("#reserveForm").hidden = false;
  rdlg.querySelector("#reserveDone").hidden = true;
  rdlg.querySelector("#reserveErr").hidden = true;
  rdlg.hidden = false;
  document.body.style.overflow = "hidden";
  rdlg.querySelector("input[name=name]").focus();
}
function closeReserve() { rdlg.hidden = true; document.body.style.overflow = ""; rLast && rLast.focus(); }
grid.addEventListener("click", e => {
  const b = e.target.closest("[data-reserve]");
  if (!b) return;
  const cam = cameras.find(c => c.id === b.dataset.reserve);
  if (cam) openReserve(cam);
});
rdlg.addEventListener("click", e => {
  if (e.target === rdlg || e.target.closest(".reserve__close, .reserve__ok")) closeReserve();
  const cp = e.target.closest("[data-copy]");
  if (cp) {
    const t = document.getElementById(cp.dataset.copy).textContent;
    navigator.clipboard && navigator.clipboard.writeText(t).then(() => { cp.textContent = T("Copied ✓"); setTimeout(() => (cp.textContent = T("Copy")), 1500); });
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !rdlg.hidden) closeReserve(); });
rdlg.querySelector("#reserveFormEl").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector(".reserve__go"), err = rdlg.querySelector("#reserveErr");
  err.hidden = true; btn.disabled = true; btn.textContent = T("Reserving…");
  const body = { id: rCam.id, name: f.name.value, phone: f.phone.value, email: f.email.value, website: f.website.value, lang: LANG };
  try {
    const res = await fetch(WORKER + "/reserve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.ok) throw new Error(d.error || res.status);
    const until = new Date(d.until).toLocaleString(LANG === "he" ? "he-IL" : "en-GB", { timeZone: "Asia/Jerusalem", weekday: "short", hour: "2-digit", minute: "2-digit" });
    rdlg.querySelector("#reserveDoneText").textContent = T("{name} is held for you. To lock it in, send the amount below with Bit and write the code in the note. The details are also in your email.", { name: rCam.name });
    rdlg.querySelector("#rdAmount").textContent = Money.ils(d.deposit);
    rdlg.querySelector("#rdPhone").textContent = d.bitPhone;
    rdlg.querySelector("#rdCode").textContent = d.code;
    rdlg.querySelector("#rdUntil").textContent = T("Held until {time}. If the payment doesn't arrive by then, the item goes back on sale. Once it arrives I'll get back to you to arrange pickup.", { time: until });
    rdlg.querySelector("#reserveForm").hidden = true;
    rdlg.querySelector("#reserveDone").hidden = false;
    reserved[rCam.id] = { paid: false, until: d.until };
    renderGrid();
    f.reset();
  } catch (x) {
    const m = String(x.message);
    err.innerHTML = m === "taken" || m === "unavailable" ? T("Someone just reserved this item. Sorry!")
      : m === "fields" ? T("Please check your name, phone and email.")
      : m === "limit" ? T("Too many reservations from here. Try again later or send a message.")
      : T('Online reservation isn\'t working right now. <a href="{link}" target="_blank" rel="noopener">Send a message</a> and I\'ll hold it for you.', { link: BUY_LINK });
    err.hidden = false;
    if (m === "taken" || m === "unavailable") loadReserved();
  } finally {
    btn.disabled = false; btn.textContent = T("Reserve");
  }
});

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
