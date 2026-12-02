// ─────────────────────────────────────────────────────────────
//  PRESETS — shared by presets.html and checkout.html
//
//  photo       : the untouched photo (photos folder) shown as "Before"
//  afterPhoto  : the SAME photo exported from Capture One with this style
//                applied. When set, the slider shows the real preset.
//                Until then, `look` is a rough stand-in.
//  checkoutUrl : the link to this product's payment page at your payment
//                provider (Grow / PayPlus / Cardcom / Morning...).
//                Empty = the checkout page says payments aren't connected yet.
//                (See PAYMENTS-SETUP.md)
// ─────────────────────────────────────────────────────────────
const EMAIL = "yarintal.digicam@gmail.com";
const CURRENCY = "$";          // presets are priced in dollars
// Visitors can switch every price on the site between $ and ₪ (button in the top bar).
// This rate turns a dollar price into shekels and back. Update it now and then.
// To set an exact price in the other currency instead, add priceUSD / priceILS to an item.
const USD_TO_ILS = 3.0;

// PAYPAL — see PAYPAL-SETUP.md
//  merchantId : your PayPal Merchant ID → a "Pay with PayPal" button that
//               opens PayPal's checkout page (PayPal account or card).
//  clientId   : optional, from developer.paypal.com → PayPal's in-page
//               buttons instead. Used when filled in.
const PAYPAL = {
  merchantId: "2W26GBG2ABNTN",
  clientId: "",
  // notifyUrl : the address of the order-emails worker (Cloudflare), ending in /ipn.
  //             PayPal tells it about every payment, and it emails the buyer a confirmation
  //             with a receipt. Empty = PayPal's own receipt only.
  notifyUrl: "https://order-emails.yarintal80.workers.dev/ipn",
  currency: "USD",          // not used any more: PayPal is charged in the currency the visitor picked ($ or ₪)
};

// The 8 FILM CURVE presets (Capture One .copreset curve files, from CURVES.zip).
// Before/after: exported from Capture One. film-curve-N-before.jpg is the RAW with no edit, and
// film-curve-N.jpg is the same RAW with that FILM CURVE preset applied.
// Replace both with real Capture One exports any time (same file names), then bump PHOTO_V.
const PHOTO_V = "3";   // change after replacing the photos, so browsers load the new ones
const PRICE = 5;    // price of one curve, in dollars

const curve = (n, roman, mood, desc) => ({
  id: `film-curve-${n}`, name: `Film Curve ${roman}`, mood, desc, price: PRICE,
  photo: `presets/film-curve-${n}-before.jpg?v=${PHOTO_V}`, afterPhoto: `presets/film-curve-${n}.jpg?v=${PHOTO_V}`, look: "", checkoutUrl: "",
});

const PRESETS = [
  curve(1, "I", "Bright · lifted shadows", "Opens up the shadows and lower mids while keeping true blacks and whites. Clean and bright, a light touch for everyday street light."),
  curve(2, "II", "Faded · warm highlights", "Opens up the shadows and pulls pure white down to a soft cream, with a hint of red in the blacks and warmer highlights. A faded print look that flatters skin."),
  curve(3, "III", "Matte · neutral", "A neutral matte fade: blacks lifted just off pure black, deeper shadows against brighter mids, and whites rolled down to soft grey. No color shift."),
  curve(4, "IV", "Matte · cool shadows", "The matte fade of III with cool, teal-leaning shadows and slightly warmer highlights."),
  curve(5, "V", "Warm · vintage fade", "The most faded curve in the set: compressed highlights and a warm, yellow cast, like an old print from a shoebox."),
  curve(6, "VI", "Bright · soft", "Brightens the whole frame with soft, lifted shadows and gentle highlights. Airy and low in contrast."),
  curve(7, "VII", "Bright · warm shadows", "The brightness of VI with warm shadows and a hint of magenta in the highlights."),
  curve(8, "VIII", "Bright · subtle warmth", "A gentler take on VII: the same bright, soft base with just a little warmth."),
];

const BUNDLE = {
  id: "full-set",
  name: "The Full Set",
  mood: "All eight curves",
  desc: "All eight Film Curves in one download, plus every update I make to them.",
  price: 35,                       // placeholder, change to your real price
  was: PRESETS.length * PRICE,
  photo: "fuji-29.jpg",
  checkoutUrl: "",
};

const ALL_PRODUCTS = [...PRESETS, BUNDLE];
const findProduct = id => ALL_PRODUCTS.find(p => p.id === id);
