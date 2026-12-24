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

// FILM LOOKS: a pack of Capture One styles (.costyle), sold together only. Price and texts: SITE.presets.pack.
// Example photos: photos/presets/looks/<scene>-<slug>.jpg, and <scene>-before.jpg without a look.
const LOOKS = [
  {"slug": "pale-linen", "name": "Pale Linen", "group": "color", "look": "Soft and slightly cool, with low contrast and pastel color.", "best": "daylight, studio portraits, delicate fashion", "look_he": "רך וקריר מעט, קונטרסט נמוך וצבעי פסטל.", "best_he": "אור יום, פורטרטים בסטודיו, אופנה עדינה"},
  {"slug": "everyday-honey", "name": "Everyday Honey", "group": "color", "look": "Natural and balanced, with warm, creamy skin and sage greens.", "best": "portraits, travel, almost any light", "look_he": "טבעי ומאוזן, עור חם וקרמי וירוקים בגוון מרווה.", "best_he": "פורטרטים, טיולים, כמעט כל אור"},
  {"slug": "late-table", "name": "Late Table", "group": "color", "look": "Warm and dense, with rich reds and deeper shadows.", "best": "sunset, warm indoor light, evenings out", "look_he": "חם וצפוף, אדומים עשירים וצללים עמוקים יותר.", "best_he": "שקיעה, אור חם בפנים, ערב בחוץ"},
  {"slug": "august", "name": "August", "group": "color", "look": "Golden and nostalgic, with olive greens and glowing yellows.", "best": "sun, beach, summer days", "look_he": "זהוב ונוסטלגי, ירוקים זיתיים וצהובים זוהרים.", "best_he": "שמש, חוף, ימי קיץ"},
  {"slug": "corner-kiosk", "name": "Corner Kiosk", "group": "color", "look": "Faded and muted, with lifted blacks and dusty blues.", "best": "everyday moments, earthy colors", "look_he": "דהוי ומאופק, שחורים מורמים וכחולים מאובקים.", "best_he": "רגעים יומיומיים, צבעי אדמה"},
  {"slug": "loud-street", "name": "Loud Street", "group": "color", "look": "Punchy and lively, with strong reds, cobalt blues and visible grain.", "best": "bold colors, city, hard sun", "look_he": "פאנצ'י וחי, אדומים חזקים, כחול קובלט וגרעין בולט.", "best_he": "צבעים חזקים, עיר, שמש קשה"},
  {"slug": "postcard", "name": "Postcard", "group": "color", "look": "The most saturated and crisp of the set, with almost no grain.", "best": "landscape, architecture, color as the subject", "look_he": "הכי רווי וחד בחבילה, כמעט בלי גרעין.", "best_he": "נוף, אדריכלות, צבע כנושא"},
  {"slug": "overcast", "name": "Overcast", "group": "color", "look": "Cool, with standout greens and a green tint in the shadows.", "best": "nature, street, cloudy days", "look_he": "קריר, ירוקים בולטים וצללים בנטייה לירוק.", "best_he": "טבע, רחוב, ימים מעוננים"},
  {"slug": "disposable", "name": "Disposable", "group": "color", "look": "Neutral and soft, with a hint of pink, like a one-time-use camera.", "best": "casual snapshots, friends, day trips", "look_he": "ניטרלי ורך עם נגיעה ורודה, כמו מצלמה חד-פעמית.", "best_he": "צילומים ספונטניים, חברים, ימי טיול"},
  {"slug": "mint-air", "name": "Mint Air", "group": "color", "look": "Airy and pastel, with minty greens and lifted blacks.", "best": "soft light, open shade, weddings", "look_he": "אוורירי ופסטלי, ירוקי מנטה ושחורים מורמים.", "best_he": "אור רך, צל פתוח, חתונות"},
  {"slug": "slow-sunday", "name": "Slow Sunday", "group": "color", "look": "Cinematic daylight: warm skin, calm greens, slightly blue shadows.", "best": "changing daylight, lifestyle, travel", "look_he": "אור יום קולנועי: עור חם, ירוקים רגועים וצללים כחלחלים.", "best_he": "אור יום משתנה, לייף-סטייל, טיולים"},
  {"slug": "gold-dust", "name": "Gold Dust", "group": "color", "look": "Milky blacks, golden highlights, teal shadows and visible grain.", "best": "low sun, street, flash", "look_he": "שחורים חלביים, אורות זהובים, צללים טורקיז וגרעין בולט.", "best_he": "שמש נמוכה, רחוב, פלאש"},
  {"slug": "canal-pop", "name": "Canal Pop", "group": "color", "look": "Clean and bright, with vivid blues and yellows and natural skin.", "best": "bright daylight, colorful clothes, street portraits", "look_he": "נקי ובהיר, כחולים וצהובים חיים ועור טבעי.", "best_he": "אור יום בהיר, בגדים צבעוניים, פורטרטים ברחוב"},
  {"slug": "terracotta", "name": "Terracotta", "group": "color", "look": "Deep blacks, rounded highlights and warm orange midtones.", "best": "everyday use in daylight", "look_he": "שחורים עמוקים, אורות מעוגלים וגוון כתום חם.", "best_he": "שימוש כללי באור יום"},
  {"slug": "sandstone", "name": "Sandstone", "group": "color", "look": "Terracotta's softer sibling, with calmer yellows and blues.", "best": "photos where Terracotta feels too strong", "look_he": "הגרסה הרכה של Terracotta, צהובים וכחולים רגועים יותר.", "best_he": "תמונות שבהן Terracotta חזק מדי"},
  {"slug": "olive-matte", "name": "Olive Matte", "group": "color", "look": "Matte, with greenish shadows and very faded highlights.", "best": "moody street, autumn light", "look_he": "מט, צללים ירקרקים ואורות דהויים מאוד.", "best_he": "רחוב עם אווירה, אור סתווי"},
  {"slug": "high-noon", "name": "High Noon", "group": "color", "look": "Strong reds and oranges under a deep blue sky.", "best": "midday sun, beach, lush greens", "look_he": "אדומים וכתומים חזקים מתחת לשמיים כחולים ועמוקים.", "best_he": "שמש צהריים, חוף, ירוק עשיר"},
  {"slug": "neon-rain", "name": "Neon Rain", "group": "night", "look": "Teal shadows against red-orange highlights.", "best": "night, neon, street lamps. Lower the white balance to 3200–4000K", "look_he": "צללים טורקיז מול אורות אדומים-כתומים.", "best_he": "לילה, ניאון, פנסי רחוב. כדאי להוריד את איזון הלבן ל-3200–4000K"},
  {"slug": "red-room", "name": "Red Room", "group": "night", "look": "Opened-up shadows and a strong red-orange push.", "best": "clubs, bars, flash", "look_he": "צללים פתוחים ודחיפה חזקה לאדום-כתום.", "best_he": "מועדונים, ברים, פלאש"},
  {"slug": "cold-pavement", "name": "Cold Pavement", "group": "night", "look": "High contrast, teal shadows, muted greens and yellows.", "best": "the city at night, cold gray days", "look_he": "קונטרסט גבוה, צללים טורקיז, ירוק וצהוב כבויים.", "best_he": "עיר בלילה, ימים קרים ואפורים"},
  {"slug": "violet-hour", "name": "Violet Hour", "group": "night", "look": "Faded color, violet shadows and heavy grain, like expired film.", "best": "moody portraits, flash", "look_he": "צבע דהוי, צללים סגולים וגרעין כבד, כמו פילם שפג תוקפו.", "best_he": "פורטרטים עם אווירה, פלאש"},
  {"slug": "front-page", "name": "Front Page", "group": "bw", "look": "Punchy black and white with coarse grain, like classic photojournalism.", "best": "street, documentary, dramatic portraits", "look_he": "שחור-לבן קונטרסטי עם גרעין גס, כמו צילום עיתונות קלאסי.", "best_he": "רחוב, דוקומנטרי, פורטרטים דרמטיים"},
  {"slug": "soft-silver", "name": "Soft Silver", "group": "bw", "look": "Softer black and white with a wide tonal range and gentle grain.", "best": "portraits, fabric, low light", "look_he": "שחור-לבן רך עם טווח טונים רחב וגרעין עדין.", "best_he": "פורטרטים, בדים, אור נמוך"},
  {"slug": "hard-shadow", "name": "Hard Shadow", "group": "bw", "look": "Bright midtones and closed blacks, the strongest contrast here.", "best": "hard sun, graphic shapes, silhouettes", "look_he": "אמצעים בהירים ושחורים סגורים, הקונטרסט הכי חזק כאן.", "best_he": "שמש קשה, צורות גרפיות, צלליות"},
  {"slug": "quiet-grey", "name": "Quiet Grey", "group": "bw", "look": "A calm black and white with a gentle S-curve.", "best": "classic portraits, landscape", "look_he": "שחור-לבן רגוע עם עקומת S עדינה.", "best_he": "פורטרט קלאסי, נוף"},
];
const PACK_TEXT = SITE_PRESETS.pack || { price: 45, mood: "25 Capture One styles", desc: "A complete film look in one click: tone, color and grain together." };
const PACK = {
  id: "film-looks",
  name: "Film Looks",
  mood: pickLang(PACK_TEXT.mood, PACK_TEXT.mood_he),
  desc: pickLang(PACK_TEXT.desc, PACK_TEXT.desc_he),
  price: PACK_TEXT.price,
  photo: "presets/film-looks.jpg",
  checkoutUrl: "",
};

const ALL_PRODUCTS = [...PRESETS, BUNDLE, PACK];
const findProduct = id => ALL_PRODUCTS.find(p => p.id === id);
