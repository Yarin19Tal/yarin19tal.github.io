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
// Prices, texts and the photo version live in data/site.js (edited from admin.html): SITE.presets.
// Before/after photos: photos/presets/film-curve-N-before.jpg (RAW, no edit) and film-curve-N.jpg (with the curve),
// exported from Capture One. After replacing them, raise the photo version so browsers load the new ones.
const SITE_PRESETS = (window.SITE && window.SITE.presets) || { price: 5, bundlePrice: 35, photoV: "1", curves: [], bundle: {} };
const PRICE = SITE_PRESETS.price;            // price of one curve, in dollars
const PHOTO_V = SITE_PRESETS.photoV || "1";
const pickLang = (en, he) => (LANG === "he" && he ? he : en);   // Hebrew from the data file when there is one

const PRESETS = SITE_PRESETS.curves.map(c => ({
  id: `film-curve-${c.n}`, name: `Film Curve ${c.roman}`,
  mood: pickLang(c.mood, c.mood_he), desc: pickLang(c.desc, c.desc_he), price: PRICE,
  photo: `presets/film-curve-${c.n}-before.jpg?v=${PHOTO_V}`, afterPhoto: `presets/film-curve-${c.n}.jpg?v=${PHOTO_V}`,
  look: "", checkoutUrl: "",
}));

const BUNDLE = {
  id: "full-set",
  name: "The Full Set",
  mood: pickLang(SITE_PRESETS.bundle.mood || "All eight curves", SITE_PRESETS.bundle.mood_he),
  desc: pickLang(SITE_PRESETS.bundle.desc || "All eight Film Curves in one download, plus every update I make to them.", SITE_PRESETS.bundle.desc_he),
  price: SITE_PRESETS.bundlePrice,
  was: PRESETS.length * PRICE,
  photo: "fuji-29.jpg",
  checkoutUrl: "",
};

const ALL_PRODUCTS = [...PRESETS, BUNDLE];
const findProduct = id => ALL_PRODUCTS.find(p => p.id === id);
