// Checkout: shows everything in the bag (cart.js) and sends it to PayPal as one order.
// Old links like checkout.html?item=<id> still work: the item is added to the bag first.

const money = Cart.money;
const params = new URLSearchParams(location.search);
if (params.get("item") && Cart.find(params.get("item"))) {
  const id = params.get("item");
  if (!Cart.has(id)) { Cart.add(id); Cart.close(); }
  history.replaceState(null, "", "checkout.html");
}

// "Keep shopping" goes back to where the buyer came from.
document.getElementById("backLink").addEventListener("click", e => {
  e.preventDefault();
  if (document.referrer && new URL(document.referrer).origin === location.origin) history.back();
  else location.href = "presets.html";
});

// In Hebrew the payment box reads right to left (labels on the right, amounts on the left).
if (LANG === "he") { document.querySelector(".pay").dir = "rtl"; document.body.classList.add("is-he"); }

const terms = document.getElementById("terms");
const pay = document.getElementById("payBtn");

function render() {
  const items = Cart.items();
  document.getElementById("checkout").hidden = items.length === 0;
  document.getElementById("missing").hidden = items.length > 0;
  if (!items.length) return;

  const cams = items.filter(i => i.kind === "camera");
  const files = items.filter(i => i.kind === "preset");

  document.getElementById("orderList").innerHTML = items.map(it => `
    <li class="order__item">
      ${it.kind === "preset"
        ? `<div class="order__thumb" style="background-image:url('photos/thumbs/${it.photo}')"></div>`
        : `<div class="order__thumb order__thumb--cam" style="--tint:${it.cam.tint}">${it.cam.img ? `<img src="${it.cam.img}" alt="">` : cameraSVG(it.cam)}</div>`}
      <div>
        <p class="order__name">${it.name}</p>
        <p class="order__mood">${it.sub}</p>
        <button type="button" class="order__remove" data-id="${it.id}">${T("Remove")}</button>
      </div>
      <p class="order__price">${it.was ? `<s>${money(it.was)}</s> ` : ""}${money(it.price)}${it.kind === "camera" ? `<small dir="auto">${T("{amount} to reserve", { amount: money(it.due) })}</small>` : ""}</p>
    </li>`).join("");

  // Two or more single styles → offer the full set
  const singles = files.filter(i => PRESETS.some(p => p.id === i.id));
  const up = document.getElementById("upsell");
  up.hidden = singles.length < 2;
  up.innerHTML = `<span>${T("Get all {n} curves for {price} instead", { n: PRESETS.length, price: money(BUNDLE.price) })}</span><span>${T("Switch →")}</span>`;

  const inc = [];
  const pack = files.some(i => i.id === PACK.id), curves = files.some(i => i.id !== PACK.id);
  if (curves) inc.push(T("Capture One curve files (.copreset)"), T("Free updates to the curves you buy"));
  if (pack) inc.push(T("{n} Capture One styles (.costyle)", { n: LOOKS.length }), T("PDF guide: when to use each look"));
  if (files.length) inc.push(T("Emailed to your PayPal address right after payment"), T("Install guide"));
  if (cams.length) {
    const bodies = cams.filter(i => i.cam.type !== "lens"), lenses = cams.length - bodies.length;
    if (bodies.length) inc.push(T("Camera + battery + charger"));
    if (lenses) inc.push(T("A tested lens, cleaned and ready to shoot"));
    inc.push(T("Reserve now with {amount}, pay the rest at pickup", { amount: money(cams[0].due) }));
    inc.push(T("Pickup coordinated with you by email"));
  }
  document.getElementById("included").innerHTML = inc.map(t => `<li>${t}</li>`).join("");

  document.getElementById("subtotal").textContent = money(Cart.total());
  document.getElementById("total").textContent = money(Cart.dueNow());
  document.getElementById("totalLabel").textContent = cams.length ? T("Pay now") : T("Total");
  document.getElementById("laterRow").hidden = Cart.atPickup() === 0;
  document.getElementById("later").textContent = money(Cart.atPickup());
  document.getElementById("shipRow").hidden = cams.length === 0;

  document.getElementById("termsText").textContent = T(
    files.length && cams.length ? "I understand presets are digital files for Capture One. For cameras I pay a reservation now and the rest at pickup; the reservation is refunded in full if I cancel up to {hours} hours before the agreed pickup."
    : files.length ? "I understand these are digital files for Capture One, sent by email."
    : "I understand I pay a reservation now and the rest at pickup. The reservation is refunded in full if I cancel up to {hours} hours before the agreed pickup.", { hours: CANCEL_HOURS });
  document.getElementById("payNote").textContent = [
    T("You'll pay on PayPal's secure page, with a PayPal account or a card."),
    files.length ? T("Your preset files are emailed to your PayPal address right after payment.") : "",
  ].filter(Boolean).join(" ");
  document.title = T("Checkout ({n}) — Yarin Tal", { n: items.length });
}

document.getElementById("orderList").addEventListener("click", e => {
  const r = e.target.closest(".order__remove");
  if (r) Cart.remove(r.dataset.id);
});
document.getElementById("upsell").addEventListener("click", () => Cart.swapToBundle());
Cart.onChange(render);
// PayPal is loaded in one currency. If the bag switches between $ and ₪ (a camera added or removed), reload.
const startCurrency = Cart.code();
Cart.onChange(() => { if (Cart.code() !== startCurrency) location.reload(); });
render();

// What goes to PayPal, and where they come back to.
function order() {
  const items = Cart.items();
  const cams = items.some(i => i.kind === "camera"), files = items.some(i => i.kind === "preset");
  return { items, cams, files, kind: cams && files ? "mixed" : cams ? "cameras" : "presets" };
}
const lineName = it => it.kind === "camera" ? `DIGICAM — ${it.name} (reservation, ${money(it.price - it.due)} at pickup)`
  : `${it.name} — Capture One ${it.id === PACK.id ? "styles" : it.id === BUNDLE.id ? "curves" : "curve"}`;

function shake() {
  const label = terms.closest("label");
  label.classList.add("shake");
  setTimeout(() => label.classList.remove("shake"), 400);
  terms.focus();
}

if (PAYPAL.clientId) setupPayPal();
else if (PAYPAL.merchantId) setupPayPalClassic();
else {
  // Not connected: offer email instead.
  pay.hidden = true;
  document.querySelector(".pay__terms").hidden = true;
  document.getElementById("payNote").hidden = true;
  document.getElementById("payOffline").hidden = false;
  document.getElementById("mailBtn").addEventListener("click", e => {
    const list = Cart.items().map(i => `- ${i.name} (${money(i.price)})`).join("\n");
    e.currentTarget.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Order")}&body=${encodeURIComponent(`Hi Yarin, I'd like to order:\n${list}\nTotal: ${money(Cart.total())}`)}`;
  });
}

// ---------- PayPal (Merchant ID only) ----------
// Sends the whole bag to PayPal's own checkout page, then PayPal brings the buyer back to thanks.html.
function setupPayPalClassic() {
  const sync = () => pay.setAttribute("aria-disabled", !terms.checked);
  terms.addEventListener("change", sync);
  sync();

  pay.addEventListener("click", e => {
    e.preventDefault();
    if (!terms.checked) return shake();
    const o = order();
    if (!o.items.length) return;
    const here = location.href.replace(/[^/]*$/, "");
    const fields = {
      cmd: "_cart", upload: "1",
      business: PAYPAL.merchantId,
      currency_code: Cart.code(),
      no_shipping: "1",                    // no address: cameras are picked up, presets are emailed
      no_note: "1",
      charset: "utf-8",
      lc: LANG === "he" ? "he_IL" : "en_US",
      return: `${here}thanks.html?paid=paypal&order=${o.kind}`,
      cancel_return: location.href,
      custom: `${LANG}|${o.kind}`,            // read by the order-emails worker: email language + order type
    };
    if (PAYPAL.notifyUrl) fields.notify_url = PAYPAL.notifyUrl;
    o.items.forEach((it, k) => {
      fields[`item_name_${k + 1}`] = lineName(it);
      fields[`item_number_${k + 1}`] = it.id;
      fields[`amount_${k + 1}`] = (it.kind === "camera" ? it.due : it.price).toFixed(2);
      fields[`quantity_${k + 1}`] = "1";
    });
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "https://www.paypal.com/cgi-bin/webscr";
    for (const [k, v] of Object.entries(fields)) {
      const input = document.createElement("input");
      input.type = "hidden"; input.name = k; input.value = v;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
  });
}

// ---------- PayPal buttons inside the page (needs PAYPAL.clientId) ----------
function setupPayPal() {
  const box = document.getElementById("paypalBox");
  const msg = document.getElementById("paypalMsg");
  pay.hidden = true;
  box.hidden = false;

  const s = document.createElement("script");
  s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(PAYPAL.clientId)}&currency=${Cart.code()}&intent=capture&components=buttons&locale=${LANG === "he" ? "he_IL" : "en_US"}`;
  s.onerror = () => { msg.textContent = T("PayPal couldn't load. Refresh the page, or email me to order."); };
  s.onload = () => {
    paypal.Buttons({
      style: { layout: "vertical", color: "black", shape: "rect", label: "pay", height: 48 },
      onInit: (data, actions) => {
        terms.checked ? actions.enable() : actions.disable();
        terms.addEventListener("change", () => (terms.checked ? actions.enable() : actions.disable()));
      },
      onClick: () => { if (!terms.checked) shake(); },
      createOrder: (data, actions) => {
        const o = order();
        const due = i => (i.kind === "camera" ? i.due : i.price);
        const value = o.items.reduce((t, i) => t + due(i), 0).toFixed(2);
        return actions.order.create({
          purchase_units: [{
            description: "Yarin Tal / DIGICAM order",
            amount: { currency_code: Cart.code(), value,
              breakdown: { item_total: { currency_code: Cart.code(), value } } },
            items: o.items.map(it => ({
              name: lineName(it).slice(0, 127), sku: it.id, quantity: "1",
              category: it.kind === "camera" ? "PHYSICAL_GOODS" : "DIGITAL_GOODS",
              unit_amount: { currency_code: Cart.code(), value: due(it).toFixed(2) },
            })),
          }],
          application_context: { shipping_preference: "NO_SHIPPING", brand_name: "Yarin Tal" },
        });
      },
      onApprove: (data, actions) => actions.order.capture().then(res => {
        const q = new URLSearchParams({ paid: "paypal", order: order().kind, ref: res.id });
        location.href = `thanks.html?${q}`;
      }),
      onCancel: () => { msg.textContent = T("Payment cancelled. You haven't been charged."); },
      onError: () => { msg.textContent = T("Something went wrong with PayPal. You haven't been charged. Try again, or email {email}.", { email: EMAIL }); },
    }).render("#paypalButtons");
  };
  document.head.appendChild(s);
}
