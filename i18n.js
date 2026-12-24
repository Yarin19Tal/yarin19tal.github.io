// ─────────────────────────────────────────────────────────────
//  HEBREW — the עב / EN button
//  Loaded in <head> of every page, before everything else.
//
//  Only the texts listed in HE switch to Hebrew. Everything else
//  (menus, headings, buttons, layout) stays in English.
//
//  Left side  = the English exactly as it appears on the site.
//  Right side = what shows in Hebrew. To change a Hebrew sentence, edit the right side.
//  To make another text switch to Hebrew, add a line with its English and Hebrew.
//  If you change English text on a page, change its left side here too.
// ─────────────────────────────────────────────────────────────
const HE = {
  // ---------- Homepage: About & Contact ----------
  "I'm a street, portrait & fashion photographer who loves creating real, authentic moments. I shoot on a wide range of cameras, mostly small pocket digicams that don't make much noise. I believe the best camera is the one you have with you, so you don't need expensive or heavy gear to start documenting and shooting.":
    "אני צלם רחוב, פורטרטים ואופנה, אוהב לייצר רגעים אמיתיים ואותנטיים. מצלם עם מגוון רחב של מצלמות, בעיקר מצלמות דיגיטליות קטנות שנכנסות לכיס ולא עושות הרבה רעש. אני מאמין שהמצלמה הטובה ביותר היא זאתי שאיתנו, ולכן לא צריך ציוד יקר או כבד כדי להתחיל לתעד ולצלם.",
  'Founder of <a href="shop.html">DIGICAM store</a> — inspiring you to grab a camera, step outside, and create.':
    'מייסד <a href="shop.html">חנות DIGICAM</a>, שנועדה לגרום לכם לקחת מצלמה, לצאת החוצה וליצור.',
  "For prints, commissions or just to talk cameras.":
    "להדפסים, הזמנות עבודה, או סתם לדבר על מצלמות.",

  // ---------- Presets: intro ----------
  'Film-inspired curves for <strong>Capture One</strong>, built to bring the mood of a real roll of film to digital street photos.':
    'עקומות בהשראת פילם ל-<strong>Capture One</strong>, שנבנו כדי להביא את האווירה של פילם אמיתי לצילומי רחוב דיגיטליים.',
  "Drag across any picture to compare before and after.":
    "גררו על כל תמונה כדי להשוות לפני ואחרי.",

  // ---------- Presets: built to feel like film ----------
  "Digital files are clean, sharp and a little cold. Film isn't. It rolls off highlights softly, shifts colors in the shadows and adds grain that makes a frame feel like a moment instead of a file.":
    "קבצים דיגיטליים הם נקיים, חדים וקצת קרים. פילם לא. הוא מרכך את האזורים הבהירים, מזיז את הצבעים בצללים ומוסיף גרעיניות שגורמת לפריים להרגיש כמו רגע ולא כמו קובץ.",
  "I built these curves on my own street photos, chasing the soft highlights, lifted blacks and gentle color shifts of film. They're tone curves only, so they sit on top of your own white balance, color and grain.":
    "בניתי את העקומות האלה על תמונות הרחוב שלי, כדי להשיג את האזורים הבהירים הרכים, השחורים המורמים ושינויי הצבע העדינים של פילם. אלה עקומות טון בלבד, כך שהן יושבות מעל איזון הלבן, הצבע והגרעיניות שלכם.",
  "Soft highlight roll-off and film-style curves, no crushed whites.":
    "מעבר רך באזורים הבהירים ועקומות בסגנון פילם, בלי לבנים שרופים.",
  "Shadow and highlight tints that give each curve its mood.":
    "גוונים בצללים ובאזורים הבהירים שנותנים לכל עקומה את האווירה שלה.",

  // ---------- Presets: the eight Film Curves ----------
  "Opens up the shadows and lower mids while keeping true blacks and whites. Clean and bright, a light touch for everyday street light.":
    "פותחת את הצללים והטונים הנמוכים ושומרת על שחור ולבן אמיתיים. נקייה ובהירה, נגיעה עדינה לאור רחוב יומיומי.",
  "Opens up the shadows and pulls pure white down to a soft cream, with a hint of red in the blacks and warmer highlights. A faded print look that flatters skin.":
    "פותחת את הצללים ומורידה את הלבן הטהור לקרם רך, עם נגיעה של אדום בשחורים ואזורים בהירים חמים יותר. לוק של הדפסה דהויה שמחמיא לעור.",
  "A neutral matte fade: blacks lifted just off pure black, deeper shadows against brighter mids, and whites rolled down to soft grey. No color shift.":
    "דהייה מאט ניטרלית: שחורים שמורמים מעט מעל שחור מלא, צללים עמוקים יותר מול טונים אמצעיים בהירים, ולבנים שיורדים לאפור רך. בלי שינוי בצבע.",
  "The matte fade of III with cool, teal-leaning shadows and slightly warmer highlights.":
    "הדהייה המאט של III, עם צללים קרירים שנוטים לטורקיז ואזורים בהירים קצת חמים יותר.",
  "The most faded curve in the set: compressed highlights and a warm, yellow cast, like an old print from a shoebox.":
    "העקומה הכי דהויה בסט: אזורים בהירים דחוסים וגוון צהבהב וחם, כמו הדפסה ישנה מקופסת נעליים.",
  "Brightens the whole frame with soft, lifted shadows and gentle highlights. Airy and low in contrast.":
    "מבהירה את כל הפריים עם צללים רכים ומורמים ואזורים בהירים עדינים. אוורירית ועם קונטרסט נמוך.",
  "The brightness of VI with warm shadows and a hint of magenta in the highlights.":
    "הבהירות של VI, עם צללים חמים ונגיעה של מג'נטה באזורים הבהירים.",
  "A gentler take on VII: the same bright, soft base with just a little warmth.":
    "גרסה עדינה יותר של VII: אותו בסיס בהיר ורך, עם קצת חום.",
  "Curves only, so they layer on top of your own edits and styles.":
    "עקומות בלבד, כך שהן מתווספות מעל העריכות והסגנונות שלכם.",
  "One click in the Curve tool, easy to dial back or tweak.":
    "לחיצה אחת בכלי ה-Curve, וקל להחליש או לכוונן.",

  // ---------- Presets: the full set & install ----------
  "<h3>Download</h3><p>After payment the files arrive in your email. Unzip them if they come in a zip.</p>":
    "<h3>הורדה</h3><p>אחרי התשלום הקבצים מגיעים למייל שלכם. אם הגיע קובץ zip, מחלצים אותו קודם.</p>",
  "<h3>Import</h3><p>In Capture One open <em>Adjustments → Styles → Import</em> and choose the files.</p><p>For the presets, open the menu of the <em>Styles and Presets</em> tool and choose <em>Import Styles and Style Brushes</em>.</p>":
    '<h3>ייבוא</h3><p>ב-Capture One פותחים את <em dir="ltr">Adjustments → Styles → Import</em> ובוחרים את הקבצים.</p><p>את הפריסטים מייבאים מהתפריט של הכלי <em dir="ltr">Styles and Presets</em>, באפשרות <em dir="ltr">Import Styles and Style Brushes</em>.</p>',
  "<h3>Apply</h3><p>Pick a curve from the Curve tool's presets, or a preset from Styles and Presets, then fine-tune exposure and white balance for your photo.</p>":
    "<h3>החלה</h3><p>בוחרים עקומה מהפריסטים של כלי ה-Curve, או פריסט מתוך Styles and Presets, ומכווננים חשיפה ואיזון לבן לפי התמונה.</p>",

  // ---------- Presets: the two packs ----------
  "Presets give you the finished look.": "פריסטים נותנים את העיצוב הסופי.",
  "One click and the photo is designed: tone, color and grain.": "לחיצה אחת והתמונה מעוצבת: טונים, צבע וגרעין.",
  "Curves give you the base.": "קרבס נותנים את הבסיס לעיצוב.",
  "They set the light and shadows, and you design the rest.": "הם מסדרים את האור והצללים, ואת השאר אתם מעצבים.",
  "See the presets ↓": "לפריסטים ↓",
  "See the curves ↓": "לקרבס ↓",
  "Add the presets to bag": "הוספת הפריסטים לסל",
  "Add the curves to bag": "הוספת הקרבס לסל",
  "{n} presets for Capture One + guide": "{n} פריסטים ל-Capture One + מדריך",
  "{n} curves for Capture One": "{n} קרבס ל-Capture One",
  "{n} Capture One presets (.costyle)": "{n} פריסטים ל-Capture One (בפורמט costyle)",
  "PDF guide: when to use each preset": "מדריך PDF: מתי להשתמש בכל פריסט",
  "Presets or curves, which one is for me?": "פריסטים או קרבס, מה מתאים לי?",
  "Want a finished photo in one click? Take the presets. Like to edit yourself and only need a good starting point? Take the curves: they change tone and tint and leave your color and grain alone. A preset comes with its own curve, color and grain, so it replaces the settings you had. White balance and exposure stay yours in both.": "רוצים תמונה מוכנה בלחיצה אחת? קחו את הפריסטים. אוהבים לערוך בעצמכם וצריכים רק נקודת התחלה טובה? קחו את הקרבס: הם משנים טונים וגוון, ולא נוגעים בצבע ובגרעין שלכם. פריסט מגיע עם עקומה, צבע וגרעין משלו, ולכן הוא מחליף את ההגדרות הקודמות. איזון הלבן והחשיפה נשארים שלכם בשניהם.",
  "Best for:": "מתאים ל:",
  "Color": "צבע",
  "Night": "לילה",
  "Black & white": "שחור-לבן",
  "Street": "רחוב",
  "Beach": "חוף",

  // ---------- Presets: FAQ ----------
  "Which software do they work with?": "עם איזו תוכנה הם עובדים?",
  "Capture One only. The curves are .copreset files and the presets are .costyle files. Lightroom versions are coming in the future.":
    "רק Capture One. הקרבס הם קבצי copreset והפריסטים הם קבצי costyle. בעתיד יגיעו גם גרסאות ל-Lightroom.",
  "Will my photos look exactly like these?": "התמונות שלי ייראו בדיוק ככה?",
  "Close, but light and camera change everything. Expect to nudge exposure and white balance after applying. That's normal with any film look.":
    "קרוב, אבל האור והמצלמה משנים הכל. סביר שתצטרכו לכוונן קצת חשיפה ואיזון לבן אחרי ההחלה. זה רגיל בכל לוק של פילם.",
  "RAW or JPEG?": "RAW או JPEG?",
  "RAW files only. The curves and presets are built for RAW and won't give the right look on JPEGs.":
    "רק קבצי RAW. הקרבס והפריסטים בנויים ל-RAW ולא ייתנו את המראה הנכון על JPEG.",
  "How do I get them after paying?": "איך מקבלים אותם אחרי התשלום?",
  "Pay with PayPal or a credit card in PayPal's secure window. The files are emailed to you right after payment.":
    "משלמים ב-PayPal או בכרטיס אשראי בחלון המאובטח של PayPal. הקבצים נשלחים למייל שלכם מיד אחרי התשלום.",
  "Something not working?": "משהו לא עובד?",
  'Email <a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a> and I\'ll sort it out.':
    'שלחו מייל ל-<a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a> ואני אסדר את זה.',

  // ---------- Contact page ----------
  "For prints, commissions, presets or DIGICAM questions, contact me by email.":
    "להדפסים, הזמנות עבודה, פריסטים או שאלות על DIGICAM, אפשר לפנות אליי במייל.",
  "Name": "שם",
  "First name": "שם פרטי",
  "Last name": "שם משפחה",
  "(required)": "(חובה)",
  "Email": "אימייל",
  "Subject": "נושא",
  "Message": "הודעה",
  "Send": "שליחה",
  "Sending…": "שליחה…",
  "Please fill in all the fields.": "נא למלא את כל השדות.",
  "Thank you. Your email app should open with the message ready. Just press send.":
    "תודה! אפליקציית המייל שלכם אמורה להיפתח עם ההודעה מוכנה. נשאר רק ללחוץ שליחה.",
  "Thank you. Your message was sent, I'll get back to you soon.": "תודה! ההודעה נשלחה, אחזור אליכם בקרוב.",
  "Couldn't send right now. Please email {to} directly.": "לא הצלחנו לשלוח כרגע. אפשר לשלוח מייל ישירות ל-{to}.",
  "Too many messages for now. Please email {to} directly.": "נשלחו יותר מדי הודעות. אפשר לשלוח מייל ישירות ל-{to}.",

  // ---------- DIGICAM shop ----------
  "Digital cameras, pocket digicams & lenses. Every one cleaned, tested and shot before it reaches you.":
    "מצלמות דיגיטליות, דיג'יקאמים קטנים ועדשות. כל אחת מנוקה, נבדקת ומצלמת לפני שהיא מגיעה אליכם.",
  "Fresh 35mm stock, spare batteries and SD cards that actually fit a 2004 camera. Bundled with every order if you ask.":
    "פילם 35 מ\"מ טרי, סוללות רזרביות וכרטיסי SD שבאמת מתאימים למצלמה מ-2004. אפשר לצרף לכל הזמנה, רק תבקשו.",
  "Color 200 — 36 exp": "פילם צבע 200 — 36 פריימים",
  "B&W 400 — 36 exp": "פילם שחור-לבן 400 — 36 פריימים",
  "CR2 lithium battery": "סוללת ליתיום CR2",
  "xD / SD card + reader": "כרטיס xD / SD + קורא כרטיסים",
  "Clean": "ניקוי",
  "Lens, viewfinder and battery contacts cleaned. Sensor dust checked.":
    "ניקוי עדשה, עינית ומגעי סוללה. בדיקת אבק על החיישן.",
  "Shoot": "צילום",
  "About 20 test shots, indoors and out, with and without flash. Screen, buttons and battery checked.": "כ-20 תמונות בדיקה, בפנים ובחוץ, עם פלאש ובלי. בדיקה של המסך, הכפתורים והסוללה.",
  "Rate": "דירוג",
  "Every item gets a condition score from 1 to 10, based on its cosmetic condition, shown right on its listing.":
    "כל פריט מקבל ציון מצב מ-1 עד 10, שנקבע לפי המצב הקוסמטי שלו ומופיע ישר על המודעה.",
  "Condition {n}/10": "מצב {n}/10",
  "Message to buy →": "שלחו הודעה לקנייה ←",
  "Send me a message →": "שלחו לי הודעה ←",
  "Price on request": "מחיר לפי בקשה",
  "Currency": "מטבע",
  "Pay in": "תשלום ב:",
  "Shekels": "שקלים",
  "Dollars": "דולרים",
  "Add to bag": "הוספה לסל",
  "In bag ✓": "בסל ✓",
  "Looking for a specific camera?": "מחפשים מצלמה מסוימת?",
  "Tell us the model of the camera you're looking for. We'll find it, test it, and send you photos before you buy.":
    "ספרו לנו מה הדגם של המצלמה שאתם מחפשים, נמצא אותה, נבדוק אותה ונשלח לכם תמונות לפני הרכישה.",
  "Camera you're after": "איזו מצלמה אתם מחפשים",
  "e.g. Canon IXUS 70, silver": "למשל Canon IXUS 70, כסופה",
  "Send request": "שליחת בקשה",
  "Got it. We'll get back to you as soon as possible.": "קיבלנו! נחזור אליכם בהקדם.",
  'Something went wrong. Send us a message on <a href="https://ig.me/m/digicam_il" target="_blank" rel="noopener">Instagram</a> or email <a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a>.': 'משהו השתבש. שלחו לנו הודעה ב-<a href="https://ig.me/m/digicam_il" target="_blank" rel="noopener">אינסטגרם</a> או מייל ל-<a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a>.',
  "New cameras coming soon.": "מצלמות חדשות בקרוב.",
  'The shelf is empty right now. Follow <a href="https://www.instagram.com/digicam_il/" target="_blank" rel="noopener">@digicam_il</a> to see the next drop first.':
    'המדף ריק כרגע. עקבו אחרי <a href="https://www.instagram.com/digicam_il/" target="_blank" rel="noopener">@digicam_il</a> כדי לראות ראשונים את המצלמות הבאות.',

  // ---------- The bag, when it's empty ----------
  "Your bag is empty.": "הסל שלכם ריק.",
  // ---------- The bag ----------
  "Bag": "סל",
  "Bag, 1 item": "סל, פריט אחד",
  "Bag, {n} items": "סל, {n} פריטים",
  "Your bag": "הסל שלך",
  "Close bag": "סגירת הסל",
  "Close ✕": "סגירה ✕",
  "Your bag is empty.": "הסל ריק.",
  "Remove": "הסרה",
  "Total": "סה\"כ",
  "Checkout": "לתשלום",
  "Keep shopping": "להמשיך לקנות",
  "← Keep shopping": "→ להמשיך לקנות",
  "🔒 Secure checkout": "🔒 תשלום מאובטח",
  "What you get": "מה מקבלים",
  "Subtotal": "סכום ביניים",
  "Payment": "תשלום",
  "Pay with PayPal": "לתשלום ב-PayPal",
  "Online payment is being set up.": "התשלום באתר עדיין בהקמה.",
  "Until then, send me an email with your order.": "עד אז, שלחו לי מייל עם ההזמנה.",
  "Order by email": "הזמנה במייל",
  "PayPal · Credit / debit card": "PayPal · כרטיס אשראי",
  "Your bag is empty": "הסל ריק",
  "Questions? yarintal.digicam@gmail.com": "שאלות? yarintal.digicam@gmail.com",
  "Capture One curve files (.copreset)": "קבצי עקומות ל-Capture One (בפורמט copreset)",
  "Free updates to the curves you buy": "עדכונים בחינם לעקומות שקניתם",
  "Install guide": "מדריך התקנה",
  "Camera + battery + charger": "מצלמה + סוללה + מטען",
  "A tested lens, cleaned and ready to shoot": "עדשה שנבדקה, נוקתה ומוכנה לצילום",
  "I understand these are digital files for Capture One, sent by email.": "ידוע לי שאלה קבצים דיגיטליים ל-Capture One שנשלחים במייל.",
  "You'll pay on PayPal's secure page, with a PayPal account or a card.": "התשלום מתבצע בעמוד המאובטח של PayPal, עם חשבון PayPal או בכרטיס אשראי.",
  "Checkout ({n}) — Yarin Tal": "תשלום ({n}) — ירין טל",
  "PayPal couldn't load. Refresh the page, or email me to order.": "PayPal לא נטען. רעננו את העמוד, או שלחו לי מייל כדי להזמין.",
  "Payment cancelled. You haven't been charged.": "התשלום בוטל. לא חויבתם.",
  "Something went wrong with PayPal. You haven't been charged. Try again, or email {email}.": "משהו השתבש ב-PayPal. לא חויבתם. נסו שוב, או שלחו מייל ל-{email}.",
  "Presets are emailed to you; camera pickup is coordinated with you by email.": "הפריסטים נשלחים אליכם במייל; את איסוף המצלמה נתאם איתכם במייל.",
  "Each camera is one of a kind. We coordinate pickup with you by email.": "כל מצלמה היא יחידה אחת בלבד. את האיסוף נתאם איתכם במייל.",
  "Emailed to your PayPal address right after payment": "נשלח לכתובת ה-PayPal שלכם מיד אחרי התשלום",
  "Your preset files are emailed to your PayPal address right after payment.": "קבצי הפריסטים נשלחים לכתובת ה-PayPal שלכם מיד אחרי התשלום.",
  "Your preset files are on their way to your PayPal email, and I'll email you within a day to coordinate camera pickup.": "קבצי הפריסטים בדרך למייל ה-PayPal שלכם, ואחזור אליכם במייל תוך יום כדי לתאם את איסוף המצלמה.",
  "Thank you for your DIGICAM order! I'll email you within a day to coordinate pickup.": "תודה על ההזמנה מ-DIGICAM! אחזור אליכם במייל תוך יום כדי לתאם את איסוף המצלמה.",
  "Pickup coordinated with you by email": "את האיסוף נתאם איתכם במייל",
  "I understand presets are digital files for Capture One, and camera pickup is coordinated by email.": "ידוע לי שהפריסטים הם קבצים דיגיטליים ל-Capture One, ושאת איסוף המצלמה מתאמים במייל.",
  "I understand each camera is a used, one-of-a-kind item and pickup is coordinated by email.": "ידוע לי שכל מצלמה היא פריט משומש ויחיד, ושאת האיסוף מתאמים במייל.",
  "Pickup": "איסוף",
  "Pay now": "לתשלום עכשיו",
  "At pickup": "באיסוף",
  "Pay at pickup": "לתשלום באיסוף",
  "{amount} to reserve": "{amount} לשריון",
  "Reserve with {amount} · rest at pickup": "שריון ב-{amount} · היתרה באיסוף",
  "Reserve now with {amount}, pay the rest at pickup": "שריון עכשיו ב-{amount}, היתרה משולמת באיסוף",
  "Presets are emailed to you. Cameras are reserved now and paid in full at pickup, which we coordinate by email.": "הפריסטים נשלחים אליכם במייל. מצלמות משוריינות עכשיו, והיתרה משולמת באיסוף שנתאם איתכם במייל.",
  "Each camera is one of a kind. Reserve it now, pay the rest at pickup. We coordinate pickup with you by email.": "כל מצלמה היא יחידה אחת בלבד. משריינים עכשיו ומשלמים את היתרה באיסוף. את האיסוף נתאם איתכם במייל.",
  "I understand presets are digital files for Capture One. For cameras I pay a reservation now and the rest at pickup; the reservation is refunded in full if I cancel up to {hours} hours before the agreed pickup.": "ידוע לי שהפריסטים הם קבצים דיגיטליים ל-Capture One. על מצלמה משלמים עכשיו דמי שריון ואת היתרה באיסוף, ודמי השריון מוחזרים במלואם בביטול עד {hours} שעות לפני האיסוף שתואם.",
  "I understand I pay a reservation now and the rest at pickup. The reservation is refunded in full if I cancel up to {hours} hours before the agreed pickup.": "ידוע לי שעכשיו משלמים דמי שריון ואת היתרה באיסוף. דמי השריון מוחזרים במלואם בביטול עד {hours} שעות לפני האיסוף שתואם.",
  "Your camera is reserved! I'll email you within a day to coordinate pickup. The rest of the price is paid at pickup.": "המצלמה משוריינת לכם! אחזור אליכם במייל תוך יום כדי לתאם את האיסוף. את יתרת המחיר משלמים באיסוף.",
  "Your preset files are on their way to your PayPal email. Your camera is reserved, and I'll email you within a day to coordinate pickup, where the rest of the price is paid.": "קבצי הפריסטים בדרך למייל ה-PayPal שלכם. המצלמה משוריינת, ואחזור אליכם במייל תוך יום כדי לתאם את האיסוף, שבו משלמים את היתרה.",
  "Coordinated by email": "בתיאום במייל",
  "Your files are on their way to your PayPal email address. They usually arrive within a few minutes (check spam too).": "הקבצים בדרך למייל ה-PayPal שלכם. בדרך כלל הם מגיעים תוך כמה דקות (כדאי לבדוק גם בספאם).",
  "Capture One files, sent to your email after payment.": "קבצים ל-Capture One, נשלחים למייל שלכם אחרי התשלום.",
  "Terms": "תקנון",
  "Full terms": "לתקנון המלא",
  // ---------- Thank-you page (after payment) ----------
  "Thank you": "תודה",
  // My Gear page
  "What I carry on the street. Small, quiet cameras that don't get in the way.": "מה שאני לוקח איתי לרחוב. מצלמות קטנות ושקטות שלא מפריעות.",
  "Camera": "מצלמה",
  "Software": "תוכנה",
  "26 MP APS-C · fixed 23mm f/2 (35mm equivalent)": "26MP · APS-C · עדשה קבועה 23mm f/2 · כמו 35mm",
  "APS-C · fixed 28mm-equivalent lens": "APS-C · עדשה קבועה · כמו 28mm",
  "My main camera. Most of the color photos on this site, from Naples to Ko Phangan, were made with it.": "המצלמה הראשית שלי. רוב תמונות הצבע באתר, מנאפולי ועד קו פנגן, צולמו בה.",
  "The one that's always in my pocket. The Israel series and the black & white frames are shot on it.": "זו שתמיד בכיס. סדרת ישראל ותמונות השחור-לבן צולמו בה.",
  "Where I edit, and where my Film Curves were made.": "כאן אני עורך, וכאן נוצרו ה-Film Curves שלי.",
  "See the photos →": "לתמונות ←",
  "See the Film Curves →": "ל-Film Curves ←",
  "Your payment went through. Your Capture One files are on their way to your inbox.":
    "התשלום עבר בהצלחה. הקבצים ל-Capture One בדרך למייל שלכם.",
  "Your payment went through. Your Capture One files are ready:": "התשלום עבר בהצלחה. הקבצים ל-Capture One מוכנות:",
  "Download": "להורדת",
  "your files": "הקבצים",
  "Save the file now. Your receipt is in your email.": "שמרו את הקובץ עכשיו. הקבלה נשלחה למייל שלכם.",
  'Problem with the download? Email <a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a> and I\'ll send it straight away.':
    'בעיה בהורדה? כתבו לי ל-<a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a> ואשלח לכם מיד.',
  'I\'d love to see what you make. Tag <a href="https://www.instagram.com/yarin19tal/" target="_blank" rel="noopener">@yarin19tal</a>.':
    'אשמח לראות מה תיצרו. תייגו אותי <a href="https://www.instagram.com/yarin19tal/" target="_blank" rel="noopener">@yarin19tal</a>.',
  "Back to the photos": "חזרה לתמונות",
  "Your PayPal payment went through for {item}.": "התשלום ב-PayPal עבור {item} עבר בהצלחה.",
  "Your PayPal payment went through.": "התשלום ב-PayPal עבר בהצלחה.",
  "Order {ref}": "הזמנה {ref}",
  'Questions about your order? Email <a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a>.':
    'שאלות על ההזמנה? כתבו לי ל-<a href="mailto:yarintal.digicam@gmail.com">yarintal.digicam@gmail.com</a>.',
  // ---------- Shop: reserve gear with Bit ----------
  "Reserve with Bit": "שריון בביט",
  "Reserve with {amount} by Bit · rest at pickup": "שריון ב-{amount} בביט · היתרה באיסוף",
  "Reserved": "משוריין",
  "Reserved · can't be ordered right now": "משוריין · לא ניתן להזמין כרגע",
  "Leave your details and the item is held for you.": "משאירים פרטים, והפריט נשמר עבורכם.",
  "Send the reservation amount with Bit. You'll see the number on the next screen.": "מעבירים את דמי השריון בביט. המספר יופיע במסך הבא.",
  "Pay the rest at pickup, which we arrange together.": "את היתרה משלמים באיסוף, שנתאם יחד.",
  "Full name": "שם מלא",
  "Phone": "טלפון",
  "Email": "מייל",
  "Reserve": "לשריון",
  "Reserving…": "משריין…",
  "Close": "סגירה",
  "I'll send {amount} with Bit within {hours} hours, and pay the rest ({rest}) at pickup. The reservation is refunded in full if I cancel up to {cancel} hours before the agreed pickup.":
    "אעביר {amount} בביט תוך {hours} שעות, ואת היתרה ({rest}) אשלם באיסוף. דמי השריון מוחזרים במלואם בביטול עד {cancel} שעות לפני האיסוף שתואם.",
  "Held for you": "שמור עבורכם",
  "{name} is held for you. To lock it in, send the amount below with Bit and write the code in the note. The details are also in your email.":
    "{name} שמור עבורכם. כדי לסגור את השריון, העבירו את הסכום בביט וכתבו את הקוד בהערה. הפרטים נשלחו גם למייל.",
  "Amount": "סכום",
  "Bit to": "ביט למספר",
  "Note": "הערה",
  "Copy": "העתקה",
  "Copied ✓": "הועתק ✓",
  "Got it": "הבנתי",
  "Held until {time}. If the payment doesn't arrive by then, the item goes back on sale. Once it arrives I'll get back to you to arrange pickup.":
    "השריון נשמר עד {time}. אם התשלום לא יגיע עד אז, הפריט יחזור למכירה. כשהתשלום יגיע אחזור אליכם לתיאום איסוף.",
  "Someone just reserved this item. Sorry!": "מישהו שריין את הפריט הזה הרגע. מצטער!",
  "Please check your name, phone and email.": "בדקו את השם, הטלפון והמייל.",
  "Too many reservations from here. Try again later or send a message.": "יותר מדי שריונים מכאן. נסו שוב מאוחר יותר או שלחו הודעה.",
  "Online reservation isn't working right now. <a href=\"{link}\" target=\"_blank\" rel=\"noopener\">Send a message</a> and I'll hold it for you.":
    "השריון באתר לא עובד כרגע. <a href=\"{link}\" target=\"_blank\" rel=\"noopener\">שלחו הודעה</a> ואשמור את הפריט עבורכם.",
  "Shop presets →": "לפריסטים ←",
  "Shop cameras →": "למצלמות ←",
};

// ─────────────────────────────────────────────────────────────
//  How it works (no need to edit below)
// ─────────────────────────────────────────────────────────────
// If a phone fails to load one of the site's style files (bad signal, a stale cache), try once more with a fresh copy.
window.addEventListener("load", () => {
  document.querySelectorAll('link[rel="stylesheet"]').forEach(l => {
    if (!l.href.startsWith(location.origin) || l.dataset.retried) return;
    let rules = 0;
    try { rules = l.sheet ? l.sheet.cssRules.length : 0; } catch { return; }
    if (rules) return;                                // loaded fine
    const again = l.cloneNode();
    again.dataset.retried = "1";
    again.href = l.href + (l.href.includes("?") ? "&" : "?") + "r=" + Date.now();
    l.after(again);
  });
});

// Inside the page editor of admin.html the page shows the admin's unsaved texts in the language picked there.
const EDIT = (() => {
  try { return window.frameElement && window.frameElement.id === "editFrame" && window.parent.ADMIN_EDIT || null; } catch { return null; }
})();
// A visitor's own choice (the עב / EN button) always wins. With no choice yet, the DIGICAM shop opens in Hebrew.
const HEBREW_FIRST = /\/shop(\.html)?$/.test(location.pathname);
const LANG = EDIT ? EDIT.lang : (() => {
  try {
    const saved = localStorage.getItem("yt-lang");
    if (saved === "he" || saved === "en") return saved;
  } catch {}
  return HEBREW_FIRST ? "he" : "en";
})();

// Texts changed in admin.html (data/site.js → SITE.texts): { "English original": { en: "...", he: "..." } }
const EN = {};
(() => {
  const ov = (EDIT ? EDIT.texts() : window.SITE && window.SITE.texts) || {};
  for (const [k, v] of Object.entries(ov)) {
    if (v && v.he) HE[k] = v.he;
    if (v && v.en && v.en !== k) EN[k] = v.en;
  }
})();

// T("English text") → the Hebrew from HE when Hebrew is on and the text is listed; otherwise the English
// (or its replacement from admin.html).
function T(text, vars) {
  const dict = LANG === "he" ? HE : EN;
  let s = Object.prototype.hasOwnProperty.call(dict, text) ? dict[text] : text;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return s;
}

(() => {
  const root = document.documentElement;
  const HEBREW = /[֐-׿]/;
  const norm = s => s.replace(/\s+/g, " ").trim();
  const SKIP = new Set(["SCRIPT", "STYLE", "SVG", "NOSCRIPT", "TEXTAREA"]);

  if (LANG === "he") {
    root.classList.add("i18n-pending");          // hide for a moment so English doesn't flash first
    setTimeout(() => root.classList.remove("i18n-pending"), 1500);
    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;900&display=swap";
    document.head.appendChild(font);
  }

  const DICT = LANG === "he" ? HE : EN;
  function translate(el) {
    if (SKIP.has(el.tagName.toUpperCase()) || el.classList.contains("lang")) return;
    const ph = el.getAttribute("placeholder");      // example text inside a form field
    if (ph && DICT[norm(ph)]) { el.setAttribute("placeholder", DICT[norm(ph)]); if (LANG === "he") el.dir = "rtl"; }
    if (el.tagName === "INPUT") return;
    if (el.children.length) {                    // a sentence with a link or bold inside
      const html = norm(el.innerHTML);
      if (DICT[html]) { el.innerHTML = DICT[html]; return; }
    }
    for (const node of [...el.childNodes]) {
      if (node.nodeType === 1) translate(node);
      else if (node.nodeType === 3) {
        const t = norm(node.nodeValue);
        if (t && DICT[t]) {
          const lead = /^\s/.test(node.nodeValue) ? " " : "", tail = /\s$/.test(node.nodeValue) ? " " : "";
          node.nodeValue = lead + DICT[t] + tail;
        }
      }
    }
  }

  // Every block that now holds Hebrew reads right to left, in the Hebrew font.
  function markHebrew() {
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      if (!HEBREW.test(n.nodeValue)) continue;
      const block = n.parentElement.closest("p, li, dt, dd, h1, h2, h3, h4, label, legend, button, a.btn");
      if (!block || block.closest(".lang") || block.classList.contains("he")) continue;
      block.dir = "rtl";
      block.classList.add("he");
      const cs = getComputedStyle(block);
      if (cs.textAlign === "center") continue;                            // centered texts stay centered
      block.classList.add("he-right");
      if (cs.maxWidth !== "none" && cs.display === "block") block.classList.add("he-push");   // narrow box → right edge
    }
  }

  if (LANG === "he") window.markHebrew = markHebrew;      // for pages that redraw a list later (checkout)

  function addToggle() {
    const end = document.querySelector(".topbar__side--end");
    if (!end) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lang";
    b.textContent = LANG === "he" ? "EN" : "עב";
    b.lang = LANG === "he" ? "en" : "he";
    b.setAttribute("aria-label", LANG === "he" ? "Switch to English" : "החלפה לעברית");
    b.addEventListener("click", () => {
      try { localStorage.setItem("yt-lang", LANG === "he" ? "en" : "he"); } catch {}
      location.reload();
    });
    end.prepend(b);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (LANG === "he") {
      translate(document.body);
      markHebrew();
      root.classList.remove("i18n-pending");
    } else if (Object.keys(EN).length) {
      translate(document.body);                  // English texts changed in admin.html
    }
    addToggle();
  });
})();
