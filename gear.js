// ─────────────────────────────────────────────────────────────
//  MY GEAR
//  Edit this list to change the page. Each item:
//  kind   — small label above the name (Camera, Software, Bag...)
//  name   — the big name
//  specs  — short line of specs (leave "" for none)
//  note   — a sentence or two in your words
//  photo  — a picture from photos/ (a photo taken with it, or a photo of the item)
//  link   — optional button: { text, href }
// ─────────────────────────────────────────────────────────────
const GEAR = [
  {
    kind: "Camera",
    name: "Fujifilm X100V",
    specs: "26 MP APS-C · fixed 23mm f/2 (35mm equivalent)",
    note: "My main camera. Most of the color photos on this site, from Naples to Ko Phangan, were made with it.",
    photo: "fuji-29.jpg",
    link: { text: "See the X100V photos →", href: "index.html?camera=fuji#work" },
  },
  {
    kind: "Camera",
    name: "Ricoh GR",
    specs: "APS-C · fixed 28mm-equivalent lens",
    note: "The one that's always in my pocket. The Israel series and the black & white frames are shot on it.",
    photo: "ricoh-bw-02.jpg",
    link: { text: "See the Ricoh GR photos →", href: "index.html?camera=ricoh#work" },
  },
  {
    kind: "Software",
    name: "Capture One",
    specs: "",
    note: "Where I edit, and where my Film Curves were made.",
    photo: "presets/film-curve-2.jpg",
    link: { text: "See the Film Curves →", href: "presets.html" },
  },
];

document.getElementById("gearList").innerHTML = GEAR.map(g => `
  <li class="gear">
    <div class="gear__photo"><img src="photos/${g.photo}" alt="${g.name}" loading="lazy"></div>
    <div class="gear__text">
      <p class="gear__kind">${T(g.kind)}</p>
      <h2 class="gear__name">${g.name}</h2>
      ${g.specs ? `<p class="gear__specs">${g.specs}</p>` : ""}
      <p class="gear__note">${T(g.note)}</p>
      ${g.link ? `<a class="gear__link" href="${g.link.href}">${T(g.link.text)}</a>` : ""}
    </div>
  </li>`).join("");
