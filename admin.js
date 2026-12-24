// Admin page: log in with a code from email, edit the site content, save.
// Saving sends everything to the order-emails worker, which commits it to GitHub;
// GitHub Pages publishes it about a minute later.
const API = "https://order-emails.yarintal80.workers.dev/admin";
const TOKEN_KEY = "yt-admin-token";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let site = null;          // content being edited
let original = "";        // JSON of the content as loaded, to know if something changed
let files = {};           // new photos waiting to be saved: path → { data (base64), url (preview) }
let removed = new Set();  // photo files to delete on save
let HE = {};              // the site's built-in Hebrew texts (from i18n.js)

// ---------- Small helpers ----------
function toast(text, isError = false, ms = 4000) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.toggle("is-error", isError);
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), ms);
}
// Like api(), but reports how much of the request has been sent: onUp(fraction 0..1).
function apiUpload(path, body, onUp) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("POST", API + path);
    x.setRequestHeader("Content-Type", "application/json");
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) x.setRequestHeader("Authorization", "Bearer " + token);
    x.upload.onprogress = e => { if (e.lengthComputable) onUp(e.loaded / e.total); };
    x.upload.onload = () => onUp(1);
    x.onerror = () => reject(new Error("אין חיבור לאינטרנט"));
    x.onload = () => {
      let data = {}; try { data = JSON.parse(x.responseText); } catch {}
      if (x.status === 401) { localStorage.removeItem(TOKEN_KEY); showLogin("החיבור פג. צריך להיכנס שוב."); return reject(new Error("login")); }
      if (x.status < 200 || x.status >= 300) return reject(new Error(data.error || `שגיאה ${x.status}`));
      resolve(data);
    };
    x.send(body);
  });
}
async function api(path, opts = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(API + path, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { localStorage.removeItem(TOKEN_KEY); showLogin("החיבור פג. צריך להיכנס שוב."); throw new Error("login"); }
  if (!res.ok) throw new Error(data.error || `שגיאה ${res.status}`);
  return data;
}
const slug = s => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "item";
const stamp = () => new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6);
const imgSrc = path => {
  const bare = path.replace(/\?.*$/, "");
  return files[bare] ? files[bare].url : (path.includes("?") ? path : `${path}?t=${encodeURIComponent(site?.updated || "")}`);
};

// Shrink a photo in the browser: JPEG, longest side `max` pixels. Returns { data (base64), url, w, h }.
async function shrink(file, max, quality = 0.86) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", quality));
  const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(",")[1]); fr.readAsDataURL(blob); });
  return { data, url: URL.createObjectURL(blob), w, h };
}
// ---------- Progress popup: a 0–100% bar, time so far and time left ----------
const Prog = (() => {
  let t0 = 0, pct = 0, timer = null, creep = null, closeable = false;
  const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function draw() {
    const p = Math.min(100, Math.max(0, pct));
    $("#progFill").style.width = p + "%";
    $("#progBar").setAttribute("aria-valuenow", Math.floor(p));
    $("#progPct").textContent = Math.floor(p) + "%";
    const el = Date.now() - t0;
    const left = p >= 100 ? null : p > 3 ? el * (100 - p) / p : null;
    $("#progTime").textContent = `עבר ${mmss(el)}` + (p >= 100 ? ` · סה״כ ${mmss(el)}` : left != null ? ` · נותר בערך ${mmss(left)} · סה״כ בערך ${mmss(el + left)}` : " · מחשב זמן…");
  }
  function open(title, step = "") {
    t0 = Date.now(); pct = 0; closeable = false;
    $("#prog").classList.remove("is-done", "is-error");
    $("#progTitle").textContent = title; $("#progStep").textContent = step;
    $("#progClose").hidden = true; $("#prog").hidden = false;
    clearInterval(timer); timer = setInterval(draw, 250); draw();
  }
  // Set the bar. `step` is the line under the title.
  function set(p, step) { stopCreep(); pct = Math.max(pct, p); if (step != null) $("#progStep").textContent = step; draw(); }
  // Move slowly from the current point toward `to` over about `ms` (for steps that give no progress of their own).
  function toward(to, ms, step) {
    stopCreep(); if (step != null) $("#progStep").textContent = step;
    const from = pct, start = Date.now();
    creep = setInterval(() => { const k = Math.min(1, (Date.now() - start) / ms); pct = Math.max(pct, from + (to - from) * (k < 1 ? k * 0.95 : 0.95 + 0.05 * (1 - Math.exp(-(Date.now() - start - ms) / ms)))); draw(); }, 200);
  }
  function stopCreep() { clearInterval(creep); creep = null; }
  // Let the person close the popup while the work goes on.
  function allowClose(label = "סגירה (ממשיך ברקע)") { closeable = true; $("#progClose").textContent = label; $("#progClose").hidden = false; }
  function done(step, autoCloseMs = 2500) {
    stopCreep(); pct = 100; $("#prog").classList.add("is-done"); $("#progStep").textContent = step; draw(); clearInterval(timer);
    allowClose("סגירה");
    if (autoCloseMs) setTimeout(close, autoCloseMs);
  }
  function fail(step) { stopCreep(); clearInterval(timer); $("#prog").classList.add("is-error"); $("#progStep").textContent = step; allowClose("סגירה"); }
  function close() { stopCreep(); clearInterval(timer); $("#prog").hidden = true; }
  $("#progClose").addEventListener("click", close);
  return { open, set, toward, done, fail, close, allowClose, get pct() { return pct; } };
})();

// ---------- Studio background for camera photos ----------
// Cuts the camera out of the photo (AI model, runs in this browser) and puts it on the
// same light studio background with a soft shadow as the other cameras: 1600x1200 JPEG.
const STUDIO_KEY = "yt-admin-studio";
const studioOn = () => localStorage.getItem(STUDIO_KEY) !== "off";
const cutouts = {};   // path -> cut-out canvas of a new photo, so ⟳ can turn the camera but not the background
let bgLib = null;
let modelReady = false;   // the cut-out model is downloaded once per visit
// onP(fraction 0..1, words) reports how far this photo is.
async function cutout(file, onP = () => {}) {
  if (!bgLib) bgLib = import("https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm");
  const { removeBackground } = await bgLib;
  const small = await shrink(file, 1600, 0.95);                       // smaller input = faster cut-out
  const dl = {};                                                       // model download: bytes per file
  const first = !modelReady;
  const work = first ? 0.75 : 0.1;                                     // share of this photo that is downloading
  onP(0.02, first ? "מוריד את כלי הסרת הרקע (פעם אחת)…" : "מסיר את הרקע…");
  let creepT = null;
  const startCut = () => { if (creepT) return; const s0 = Date.now(); creepT = setInterval(() => onP(work + (0.97 - work) * Math.min(1, (Date.now() - s0) / 5000), "מסיר את הרקע…"), 200); };
  if (!first) startCut();
  let cut;
  try {
    cut = await removeBackground(await (await fetch(small.url)).blob(), {
      output: { format: "image/png" },
      progress: (key, cur, total) => {
        if (!key.startsWith("fetch:") || !total) return;
        dl[key] = [cur, total];
        const v = Object.values(dl), got = v.reduce((t, x) => t + x[0], 0), all = v.reduce((t, x) => t + x[1], 0);
        onP(0.02 + (work - 0.02) * (got / all), `מוריד את כלי הסרת הרקע (פעם אחת)… ${Math.round(got / 1048576)} מתוך ${Math.round(all / 1048576)} MB`);
        if (got >= all) startCut();
      },
    });
  } finally { clearInterval(creepT); }
  modelReady = true;
  onP(0.98, "מעצב רקע וצל…");
  const bmp = await createImageBitmap(cut);
  const t = document.createElement("canvas"); t.width = bmp.width; t.height = bmp.height;
  t.getContext("2d").drawImage(bmp, 0, 0);
  return cropToSubject(straighten(cropToSubject(t)));
}
// Crop a cut-out to the camera itself, ignoring stray specks the cut-out left behind,
// so the camera ends up exactly in the middle of the picture.
function cropToSubject(t) {
  const w = t.width, h = t.height, a = t.getContext("2d").getImageData(0, 0, w, h).data;
  const cols = new Uint32Array(w), rows = new Uint32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 128) { cols[x]++; rows[y]++; }
  const edge = (arr) => { const min = Math.max(2, Math.max(...arr) * 0.01); let i0 = arr.findIndex(v => v >= min), i1 = arr.length - 1; while (i1 > 0 && arr[i1] < min) i1--; return [i0, i1]; };
  const [x0, x1] = edge(cols), [y0, y1] = edge(rows);
  if (x0 < 0 || x1 <= x0 || y1 <= y0) throw new Error("no subject");
  const c = document.createElement("canvas"); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext("2d").drawImage(t, -x0, -y0);
  return c;
}
// Find the camera body and leave out thin parts like a wrist strap: shrink the shape until
// thin parts disappear, keep the biggest piece, grow it back. Works on a small copy for speed.
// Returns { mask, sw, sh, k (small/full scale), box: {x0,y0,x1,y1} in full-size pixels }.
function findBody(src) {
  const k = Math.min(1, 400 / Math.max(src.width, src.height));
  const sw = Math.max(1, Math.round(src.width * k)), sh = Math.max(1, Math.round(src.height * k));
  const sc = document.createElement("canvas"); sc.width = sw; sc.height = sh;
  sc.getContext("2d").drawImage(src, 0, 0, sw, sh);
  const a = sc.getContext("2d").getImageData(0, 0, sw, sh).data;
  const on = new Uint8Array(sw * sh);
  for (let i = 0; i < on.length; i++) on[i] = a[i * 4 + 3] > 128 ? 1 : 0;
  const r = Math.max(1, Math.round(Math.max(sw, sh) * 0.03));
  // all = true: keep a pixel only if its whole square is on (shrink). all = false: if any is on (grow).
  const pass = (m, all, horiz) => {
    const out = new Uint8Array(sw * sh), n = horiz ? sw : sh, lines = horiz ? sh : sw;
    for (let l = 0; l < lines; l++) {
      const at = i => horiz ? l * sw + i : i * sw + l;
      const pre = new Int32Array(n + 1);
      for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + m[at(i)];
      for (let i = 0; i < n; i++) {
        const lo = i - r, hi = i + r, sum = pre[Math.min(n, hi + 1)] - pre[Math.max(0, lo)];
        out[at(i)] = all ? (lo >= 0 && hi < n && sum === 2 * r + 1 ? 1 : 0) : (sum > 0 ? 1 : 0);
      }
    }
    return out;
  };
  const shrunk = pass(pass(on, true, true), true, false);
  // Biggest connected piece of what is left.
  const lab = new Int32Array(sw * sh); let bestLab = 0, bestN = 0, cur = 0;
  for (let i = 0; i < shrunk.length; i++) {
    if (!shrunk[i] || lab[i]) continue;
    cur++; let n = 0; const st = [i]; lab[i] = cur;
    while (st.length) {
      const j = st.pop(); n++;
      const x = j % sw, y = (j - x) / sw;
      for (const q of [x > 0 ? j - 1 : -1, x < sw - 1 ? j + 1 : -1, y > 0 ? j - sw : -1, y < sh - 1 ? j + sw : -1])
        if (q >= 0 && shrunk[q] && !lab[q]) { lab[q] = cur; st.push(q); }
    }
    if (n > bestN) { bestN = n; bestLab = cur; }
  }
  let mask;
  if (!bestN) mask = on;                                               // nothing thick: use the whole shape
  else {
    const piece = new Uint8Array(sw * sh);
    for (let i = 0; i < piece.length; i++) piece[i] = lab[i] === bestLab ? 1 : 0;
    const grown = pass(pass(piece, false, true), false, false);
    mask = new Uint8Array(sw * sh);
    for (let i = 0; i < mask.length; i++) mask[i] = grown[i] & on[i];
  }
  let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (mask[y * sw + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return { mask, sw, sh, k, box: { x0: 0, y0: 0, x1: src.width, y1: src.height } };
  return { mask, sw, sh, k, box: { x0: x0 / k, y0: y0 / k, x1: (x1 + 1) / k, y1: (y1 + 1) / k } };
}
// Level a tilted camera: find the turn (up to 20°) that fits it in the tightest box, and turn it by that.
function straighten(src) {
  const w = src.width, h = src.height;
  const { mask, sw, sh, k } = findBody(src);                          // the body only, so a strap doesn't confuse it
  const on = (x, y) => x >= 0 && y >= 0 && x < sw && y < sh && mask[y * sw + x];
  const pts = [];
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++)
    if (on(x, y) && (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1))) pts.push(x / k, y / k);   // outline only
  let best = 0, bestArea = Infinity;
  for (let d = -20; d <= 20; d += 0.25) {
    const r = d * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < pts.length; i += 2) {
      const X = pts[i] * co - pts[i + 1] * si, Y = pts[i] * si + pts[i + 1] * co;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
    const area = (x1 - x0) * (y1 - y0);
    if (area < bestArea - 1e-6 || (Math.abs(area - bestArea) < 1e-6 && Math.abs(d) < Math.abs(best))) { bestArea = area; best = d; }
  }
  if (Math.abs(best) < 0.5 || Math.abs(best) >= 19.9) return src;   // already straight, or not a clear box shape
  const r = best * Math.PI / 180, co = Math.abs(Math.cos(r)), si = Math.abs(Math.sin(r));
  const c = document.createElement("canvas"); c.width = Math.ceil(w * co + h * si); c.height = Math.ceil(w * si + h * co);
  const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high";
  ctx.translate(c.width / 2, c.height / 2); ctx.rotate(r); ctx.drawImage(src, -w / 2, -h / 2);
  return c;
}
function rotateCanvas(src) {   // 90° clockwise
  const c = document.createElement("canvas"); c.width = src.height; c.height = src.width;
  const ctx = c.getContext("2d"); ctx.translate(c.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(src, 0, 0);
  return c;
}
async function toImg(c, quality = 0.88) {
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", quality));
  const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(",")[1]); fr.readAsDataURL(blob); });
  return { data, url: URL.createObjectURL(blob), w: c.width, h: c.height };
}
function compose(cut) {
  // Size and center by the camera body (a strap may run off the edge), like the other cameras.
  const b = findBody(cut).box, bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const W = 1600, H = 1200, m = 0.04;                                 // m: margin kept free at the edges
  const kBody = Math.min(W * 0.66 / bw, H * 0.66 / bh);
  const kAll = Math.min(W * (1 - 2 * m) / cut.width, H * (1 - 2 * m) / cut.height);
  const k = Math.max(kBody * 0.8, Math.min(kBody, kAll));             // shrink a little so a strap fits, not too much
  const w = Math.round(cut.width * k), h = Math.round(cut.height * k);
  // The body always sits in the middle; a long strap may run off the edge.
  const x = Math.round(W / 2 - (b.x0 + bw / 2) * k), y = Math.round(H / 2 - (b.y0 + bh / 2) * k);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high";
  const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2);
  g.addColorStop(0, "rgb(237,236,231)"); g.addColorStop(0.8, "rgb(233,232,227)"); g.addColorStop(1, "rgb(226,225,220)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Soft shadows: draw the cut-out off-canvas so only its shadow lands on the picture.
  for (const [blur, dy, op] of [[90, 30, 0.3], [24, 8, 0.25]]) {
    ctx.save();
    ctx.shadowColor = `rgba(40,35,30,${op})`; ctx.shadowBlur = blur; ctx.shadowOffsetX = W * 2; ctx.shadowOffsetY = dy;
    ctx.drawImage(cut, x - W * 2, y, w, h);
    ctx.restore();
  }
  ctx.drawImage(cut, x, y, w, h);
  return toImg(c);
}
function addFile(path, img) { files[path] = { data: img.data, url: img.url }; removed.delete(path); }
function dropFile(path) {
  if (files[path]) delete files[path];
  else removed.add(path.replace(/\?.*$/, ""));
}

// ---------- Login ----------
function showLogin(msg = "") {
  $("#login").hidden = false;
  $("#app").hidden = $("#savebar").hidden = $("#logout").hidden = true;
  $("#loginMsg").textContent = msg;
}
async function sendCode() {
  $("#loginMsg").classList.remove("is-error");
  $("#loginMsg").textContent = "שולח…";
  try {
    await api("/code", { method: "POST", body: "{}" });
    $("#codeForm").hidden = false;
    $("#sendCode").hidden = true;
    $("#loginMsg").textContent = "הקוד נשלח למייל. בדוק גם בספאם.";
    $("#code").focus();
  } catch (err) {
    $("#loginMsg").classList.add("is-error");
    $("#loginMsg").textContent = err.message === "Too many codes this hour. Try again later." ? "נשלחו יותר מדי קודים בשעה האחרונה. נסה שוב מאוחר יותר." : "לא הצלחתי לשלוח קוד: " + err.message;
  }
}
$("#sendCode").addEventListener("click", sendCode);
$("#resend").addEventListener("click", sendCode);
$("#codeForm").addEventListener("submit", async e => {
  e.preventDefault();
  const msg = $("#loginMsg");
  msg.classList.remove("is-error");
  msg.textContent = "בודק…";
  try {
    const r = await api("/verify", { method: "POST", body: JSON.stringify({ code: $("#code").value }) });
    if (!r.ok) {
      msg.classList.add("is-error");
      msg.textContent = r.error === "wrong" ? "הקוד לא נכון. נסה שוב." : "הקוד פג תוקף. שלח קוד חדש.";
      return;
    }
    localStorage.setItem(TOKEN_KEY, r.token);
    $("#code").value = "";
    start();
  } catch (err) {
    msg.classList.add("is-error");
    msg.textContent = err.message;
  }
});
$("#logout").addEventListener("click", () => {
  if (changed() && !confirm("יש שינויים שלא נשמרו. לצאת בכל זאת?")) return;
  localStorage.removeItem(TOKEN_KEY);
  location.reload();
});

// ---------- Load ----------
async function loadHE() {
  try {
    const src = await (await fetch("i18n.js?t=" + Date.now())).text();
    const a = src.indexOf("const HE = {") + 11, b = src.indexOf("\n};", a) + 2;
    HE = new Function("return (" + src.slice(a, b) + ")")();
  } catch { HE = {}; }
}
async function start() {
  $("#login").hidden = true;
  $("#app").hidden = $("#savebar").hidden = $("#logout").hidden = false;
  $("#saveInfo").textContent = "טוען…";
  try {
    const [r] = await Promise.all([api("/load"), loadHE()]);
    site = r.site;
    site.texts = site.texts || {};
    site.shop = site.shop || {};
    portfolioDefaults();
    site.presets.pack = site.presets.pack || { price: 45, mood: "", mood_he: "", desc: "", desc_he: "" };
    loadReservations(false).then(() => site && renderCameras());
    original = JSON.stringify(site);
    files = {}; removed = new Set();
    renderAll();
    updateSaveBar();
  } catch (err) {
    if (err.message !== "login") toast("הטעינה נכשלה: " + err.message, true, 8000);
  }
}

// ---------- Tabs ----------
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
  document.querySelectorAll(".panel").forEach(p => (p.hidden = p.id !== "panel-" + b.dataset.tab));
}));
function renderAll() { renderCameras(); renderPhotos(); renderPresets(); renderTexts(); }

// ---------- Save bar ----------
const changed = () => site && (JSON.stringify(site) !== original || Object.keys(files).length || removed.size);
function updateSaveBar() {
  const c = changed();
  $("#savebar").classList.toggle("has-changes", !!c);
  $("#save").disabled = !c;
  $("#saveInfo").textContent = c ? `יש שינויים שלא נשמרו${Object.keys(files).length ? ` · ${Object.keys(files).length} תמונות חדשות` : ""}` : "הכל שמור";
}
document.addEventListener("input", e => { if (e.target.closest(".app")) setTimeout(updateSaveBar); });
document.addEventListener("change", e => { if (e.target.closest(".app")) setTimeout(updateSaveBar); });
window.addEventListener("beforeunload", e => { if (changed()) { e.preventDefault(); e.returnValue = ""; } });

$("#discard").addEventListener("click", () => {
  if (!changed() || !confirm("לבטל את כל השינויים שלא נשמרו?")) return;
  site = JSON.parse(original);
  files = {}; removed = new Set();
  renderAll(); updateSaveBar();
});

$("#save").addEventListener("click", async () => {
  const btn = $("#save");
  btn.disabled = true;
  $("#saveInfo").textContent = "שומר…";
  try {
    const clean = JSON.parse(JSON.stringify(site, (k, v) => (k === "_new" ? undefined : v)));   // drop editor-only marks
    const payload = {
      site: clean,
      files: Object.entries(files).map(([path, f]) => ({ path, data: f.data })),
      remove: [...removed],
      message: "Update site content from admin",
    };
    const body = JSON.stringify(payload);
    const mb = body.length / 1048576;
    Prog.open("שומר ומפרסם באתר", "שולח לשרת…");
    // 0–45%: sending · 45–55%: saving on GitHub · 55–100%: until the change shows on the site
    const r = await apiUpload("/save", body, fr => {
      if (fr < 1) Prog.set(45 * fr, `שולח לשרת… ${(mb * fr).toFixed(1)} מתוך ${mb.toFixed(1)} MB`);
      else Prog.toward(55, 4000 + mb * 1500, "שומר ב-GitHub…");
    });
    Prog.set(55);
    Prog.allowClose();
    site = clean;
    site.updated = r.updated;
    original = JSON.stringify(site);
    files = {}; removed = new Set();
    renderAll(); updateSaveBar();
    watchLive(r.updated);
  } catch (err) {
    if (err.message === "login") Prog.close();
    else Prog.fail("השמירה נכשלה: " + err.message + ". השינויים לא נמחקו, אפשר לנסות שוב.");
    updateSaveBar();
  }
});

// After saving: check the live site until the new content is there.
async function watchLive(updated) {
  Prog.toward(98, 75000, "נשמר. האתר מתעדכן (בדרך כלל דקה-שתיים)…");
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 5000));
    try {
      const txt = await (await fetch("https://yarintal.com/data/site.js?check=" + Date.now(), { cache: "no-store" })).text();
      if (txt.includes(`"updated": "${updated}"`)) {
        if ($("#prog").hidden) toast("השינויים כבר באתר ✓", false, 6000);
        else Prog.done("השינויים כבר באתר ✓", 0);
        return;
      }
    } catch {}
  }
  Prog.done("נשמר. האתר עוד מתעדכן, רענן אותו בעוד כמה דקות.", 0);
}

// =====================================================================
// Cameras
// =====================================================================
const TYPES = { digital: "מצלמה דיגיטלית", film: "מצלמת פילם", lens: "עדשה" };
// Bit reservations live on the server (not in the site file), so they work without "save".
let resv = {};                                   // camera id → reservation (name, phone, email, code, until, paid…)
let bitSettings = { bitPhone: "", holdHours: 3 };
async function loadReservations(rerender = true) {
  try {
    const r = await api("/reservations");
    resv = Object.fromEntries((r.list || []).map(x => [x.id, x]));
    bitSettings = r.settings || bitSettings;
  } catch (err) { if (err.message !== "login") console.warn("reservations:", err.message); }
  if (rerender && site) renderCameras();
}
const ilTime = ms => new Date(ms).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
function resvBox(c) {
  const r = resv[c.id];
  if (!r) return c.sold ? "" : `<div class="resv resv--none"><span>פנויה לשריון באתר</span>
      <button type="button" class="link" data-resv="manual">סימון כמשוריינת (שריון בטלפון / אינסטגרם)</button></div>`;
  const who = [r.name, r.phone && `<span dir="ltr">${esc(r.phone)}</span>`, r.email && `<a href="mailto:${esc(r.email)}" dir="ltr">${esc(r.email)}</a>`].filter(Boolean).map(x => x.startsWith("<") ? x : esc(x)).join(" · ");
  if (!r.paid) return `<div class="resv resv--wait">
      <strong>⏳ משוריינת, מחכה לתשלום בביט</strong>
      <span>${who}</span>
      <span>צריך להגיע: <b>₪${r.deposit}</b> עם הקוד <b>${esc(r.code)}</b> · עד ${ilTime(r.until)}. אם לא יגיע, השריון מתבטל לבד.</span>
      <span class="resv__btns"><button type="button" class="btn btn--small" data-resv="paid">✓ הכסף הגיע</button>
      <button type="button" class="btn btn--small btn--danger" data-resv="cancel">ביטול השריון</button></span></div>`;
  return `<div class="resv resv--paid">
      <strong>✓ משוריינת${r.manual ? " (ידנית)" : ", דמי השריון שולמו"}</strong>
      <span>${who || "—"}${r.paidAt ? ` · שולם ${ilTime(r.paidAt)}` : ""}${r.price ? ` · יתרה לגבייה באיסוף: <b>₪${r.price - (r.deposit || 0)}</b>` : ""}</span>
      <span class="resv__btns"><button type="button" class="btn btn--small" data-resv="pickup">נאספה, להעברה למלאי ישן</button>
      <button type="button" class="btn btn--small btn--danger" data-resv="cancel">ביטול השריון, חזרה למכירה</button></span></div>`;
}

function cameraCard(c, i, list) {
  const pics = c.imgs && c.imgs.length ? c.imgs : (c.img ? [c.img] : []);
  return `<div class="card${c._new ? " is-new" : ""}" data-list="${list}" data-i="${i}">
    <div class="card__head">
      <strong>${esc(c.name || "מצלמה חדשה")}</strong>
      ${list === "cameras"
        ? `<button type="button" class="btn btn--small btn--ghost" data-act="up" ${i === 0 ? "disabled" : ""}>↑</button>
           <button type="button" class="btn btn--small btn--ghost" data-act="down" ${i === site.cameras.length - 1 ? "disabled" : ""}>↓</button>
           <button type="button" class="btn btn--small btn--ghost" data-act="archive">העברה למלאי ישן</button>`
        : `<button type="button" class="btn btn--small btn--ghost" data-act="restore">החזרה למדף</button>`}
      <button type="button" class="btn btn--small btn--danger" data-act="delete">מחיקה</button>
    </div>
    ${list === "cameras" ? resvBox(c) : ""}
    <div class="fields">
      <label class="field">שם (באנגלית)<input dir="ltr" data-k="name" value="${esc(c.name)}"></label>
      <label class="field field--wide">שורת פרטים (באנגלית)<input dir="ltr" data-k="spec" value="${esc(c.spec)}"></label>
      <label class="field">מחיר בשקלים<input type="number" min="0" step="1" dir="ltr" data-k="price" value="${c.price ?? ""}" placeholder="ריק = מחיר לפי בקשה"></label>
      <label class="field">מחיר מדויק בדולרים (לא חובה)<input type="number" min="0" step="1" dir="ltr" data-k="priceUSD" value="${c.priceUSD ?? ""}" placeholder="אוטומטי לפי שער 3.0"></label>
      <label class="field">מצב (1–10)<input type="number" min="1" max="10" step="1" dir="ltr" data-k="condition" value="${c.condition ?? ""}"></label>
      <label class="field">סוג<select data-k="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${c.type === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <label class="check"><input type="checkbox" data-k="sold" ${c.sold ? "checked" : ""}> נמכרה (מוצג "Sold")</label>
    </div>
    <div class="pics">
      ${pics.map((p, k) => `<div class="pic" data-k="${k}">
        ${k === 0 ? `<span class="pic__main">ראשית</span>` : ""}
        <img src="${esc(imgSrc(p))}" alt="">
        <div class="pic__tools">
          <button type="button" data-pic="first" title="להפוך לראשית" ${k === 0 ? "disabled" : ""}>★</button>
          <button type="button" data-pic="left" title="הזזה" ${k === pics.length - 1 ? "disabled" : ""}>←</button>
          <button type="button" data-pic="rot" title="סיבוב">⟳</button>
          <button type="button" data-pic="del" title="מחיקה">✕</button>
        </div></div>`).join("")}
      <label class="addpic">+ הוספת תמונות<input type="file" accept="image/*" multiple data-addpics></label>
    </div>
  </div>`;
}

function renderCameras() {
  const s = site.shop;
  $("#panel-cameras").innerHTML = `
    <h2>הגדרות החנות</h2>
    <div class="card"><div class="fields">
      <label class="check"><input type="checkbox" id="showCameras" ${s.showCameras !== false ? "checked" : ""}> להציג מצלמות בעמוד DIGICAM</label>
      <label class="field">דמי שריון למצלמה (₪)<input type="number" min="0" step="1" dir="ltr" id="deposit" value="${s.deposit ?? 100}"></label>
      <label class="field">ביטול עם החזר עד (שעות לפני האיסוף)<input type="number" min="0" step="1" dir="ltr" id="cancelHours" value="${s.cancelHours ?? 24}"></label>
    </div></div>
    <h2>שריון בביט</h2>
    <div class="card">
      <p class="hint">הקונה ממלא שם, טלפון ומייל, והמצלמה מסומנת מיד "משוריין" באתר. הוא מקבל את המספר שלך ואת הסכום להעברה בביט. כשהכסף מגיע, לוחצים "הכסף הגיע" בכרטיס של המצלמה. המספר לא מופיע באתר, רק למי שמשריין.</p>
      <div class="fields">
        <label class="field">מספר הביט שלך<input dir="ltr" inputmode="tel" id="bitPhone" value="${esc(bitSettings.bitPhone)}" placeholder="050-0000000"></label>
        <label class="field">כמה שעות לשמור שריון עד שהכסף מגיע<input type="number" min="1" max="72" step="1" dir="ltr" id="holdHours" value="${bitSettings.holdHours}"></label>
      </div>
      <div class="row"><button type="button" class="btn btn--small" id="saveBit">שמירת הגדרות ביט</button>
        ${bitSettings.bitPhone ? `<span class="hint" style="margin:0">השריון באתר פעיל.</span>` : `<span class="hint" style="margin:0;color:var(--red)">בלי מספר, כפתור השריון לא מופיע באתר.</span>`}
        <button type="button" class="link" id="reloadResv">רענון סטטוס השריונים</button></div>
    </div>
    <h2>על המדף</h2>
    <p class="hint">הסדר כאן הוא הסדר באתר. תמונות מוקטנות אוטומטית. התמונה הראשונה היא הראשית.</p>
    <label class="check"><input type="checkbox" id="studioBg" ${studioOn() ? "checked" : ""}> רקע סטודיו אוטומטי לתמונות חדשות (מוריד את הרקע ושם את המצלמה על רקע בהיר עם צל, כמו שאר המצלמות)</label>
    <div class="row"><button type="button" class="btn" id="addCamera">+ מצלמה חדשה</button></div>
    ${site.cameras.map((c, i) => cameraCard(c, i, "cameras")).join("") || `<p class="hint">אין מצלמות על המדף.</p>`}
    <h2>מלאי ישן</h2>
    <p class="hint">מצלמות שלא מוצגות באתר. אפשר להחזיר אותן למדף.</p>
    ${(site.pastCameras || []).map((c, i) => cameraCard(c, i, "pastCameras")).join("") || `<p class="hint">ריק.</p>`}`;
}

$("#panel-cameras").addEventListener("input", e => {
  const t = e.target;
  if (t.id === "deposit" || t.id === "cancelHours") { site.shop[t.id] = t.value === "" ? undefined : Number(t.value); return; }
  if (t.id === "showCameras") { site.shop.showCameras = t.checked; return; }
  if (t.id === "studioBg") { localStorage.setItem(STUDIO_KEY, t.checked ? "on" : "off"); return; }
  const card = t.closest(".card[data-list]");
  if (!card || !t.dataset.k) return;
  const c = site[card.dataset.list][+card.dataset.i];
  const k = t.dataset.k;
  if (t.type === "checkbox") { if (t.checked) c[k] = true; else delete c[k]; }
  else if (t.type === "number") { if (t.value === "") { if (k === "price") c.price = null; else delete c[k]; } else c[k] = Number(t.value); }
  else c[k] = t.value;
  if (k === "name") card.querySelector(".card__head strong").textContent = t.value || "מצלמה חדשה";
});
$("#panel-cameras").addEventListener("change", e => { if (e.target.id === "showCameras") site.shop.showCameras = e.target.checked; });

$("#panel-cameras").addEventListener("click", async e => {
  if (e.target.id === "saveBit") {
    const phone = $("#bitPhone").value.trim();
    if (phone && phone.replace(/\D/g, "").length < 9) { toast("מספר הביט לא נראה תקין.", true); return; }
    try {
      const r = await api("/settings", { method: "POST", body: JSON.stringify({ bitPhone: phone, holdHours: $("#holdHours").value }) });
      bitSettings = r.settings; renderCameras();
      toast(phone ? "הגדרות הביט נשמרו. השריון באתר פעיל." : "המספר נמחק. כפתור השריון לא יופיע באתר.");
    } catch (err) { if (err.message !== "login") toast("לא נשמר: " + err.message, true); }
    return;
  }
  if (e.target.id === "reloadResv") { await loadReservations(); toast("הסטטוס עודכן."); return; }
  const rb = e.target.closest("[data-resv]");
  if (rb) {
    const card = rb.closest(".card[data-list]"), c = site[card.dataset.list][+card.dataset.i], r = resv[c.id], a = rb.dataset.resv;
    try {
      if (a === "paid") {
        if (!confirm(`לאשר שהגיעו ₪${r.deposit} בביט מ-${r.name} (קוד ${r.code})?\n\n${r.name} יקבל/תקבל מייל שהתשלום התקבל.`)) return;
        await api("/reservation", { method: "POST", body: JSON.stringify({ id: c.id, action: "paid" }) });
        toast("מעולה. נשלח לקונה מייל שהתשלום התקבל.");
      } else if (a === "cancel") {
        if (!confirm(r.paid && !r.manual ? `לבטל את השריון של ${r.name}? המצלמה תחזור למכירה באתר.\n\nאת דמי השריון (₪${r.deposit}) צריך להחזיר לו/לה בביט בעצמך.` : "לבטל את השריון? המצלמה תחזור למכירה באתר.")) return;
        await api("/reservation", { method: "POST", body: JSON.stringify({ id: c.id, action: "cancel" }) });
        toast("השריון בוטל. המצלמה שוב זמינה באתר.");
      } else if (a === "manual") {
        const name = prompt("למי שמורה המצלמה? (שם, לא חובה)", "");
        if (name === null) return;
        await api("/reservation", { method: "POST", body: JSON.stringify({ id: c.id, action: "manual", name, item: c.name, price: c.price }) });
        toast("המצלמה מסומנת \"משוריין\" באתר.");
      } else if (a === "pickup") {
        if (!confirm(`${c.name} נאספה? היא תעבור למלאי ישן ותסומן כנמכרה.\n\nכדי שתרד מהאתר צריך ללחוץ "שמירה ופרסום באתר".`)) return;
        c.sold = true;
        site.pastCameras = site.pastCameras || [];
        site.pastCameras.unshift(site.cameras.splice(+card.dataset.i, 1)[0]);
        renderCameras(); updateSaveBar();
        toast("הועברה למלאי ישן. עכשיו \"שמירה ופרסום באתר\".");
        return;
      }
      await loadReservations();
    } catch (err) { if (err.message !== "login") toast("לא הצליח: " + err.message, true); }
    return;
  }
  if (e.target.id === "addCamera") {
    site.cameras.unshift({ id: "cam-" + stamp(), name: "", spec: "", price: null, condition: 9, type: "digital", imgs: [], _new: true });
    renderCameras(); updateSaveBar();
    $("#panel-cameras .card[data-list='cameras'] input[data-k='name']").focus();
    return;
  }
  const card = e.target.closest(".card[data-list]");
  if (!card) return;
  const list = site[card.dataset.list], i = +card.dataset.i, c = list[i];
  const act = e.target.dataset.act, pic = e.target.dataset.pic;
  if (act === "up" || act === "down") { const j = act === "up" ? i - 1 : i + 1; [list[i], list[j]] = [list[j], list[i]]; }
  else if (act === "archive") { site.pastCameras = site.pastCameras || []; site.pastCameras.unshift(list.splice(i, 1)[0]); }
  else if (act === "restore") {
    site.cameras.push(list.splice(i, 1)[0]);
    if (resv[c.id]) api("/reservation", { method: "POST", body: JSON.stringify({ id: c.id, action: "cancel" }) }).then(() => loadReservations()).catch(() => {});
  }
  else if (act === "delete") {
    if (!confirm(`למחוק את "${c.name || "המצלמה"}" ואת התמונות שלה?`)) return;
    (c.imgs || (c.img ? [c.img] : [])).forEach(dropFile);
    list.splice(i, 1);
  } else if (pic) {
    const imgs = c.imgs && c.imgs.length ? c.imgs : (c.img ? [c.img] : []);
    const k = +e.target.closest(".pic").dataset.k;
    if (pic === "rot") { rotatePic(c, imgs, k); return; }
    if (pic === "first") imgs.unshift(imgs.splice(k, 1)[0]);
    else if (pic === "left") [imgs[k], imgs[k + 1]] = [imgs[k + 1], imgs[k]];
    else if (pic === "del") { if (!confirm("למחוק את התמונה?")) return; dropFile(imgs.splice(k, 1)[0]); }
    c.imgs = imgs; delete c.img;
  } else return;
  renderCameras(); updateSaveBar();
});

// ⟳ on a camera photo: a new studio photo turns the camera only; any other photo turns as a whole.
async function rotatePic(c, imgs, k) {
  const path = imgs[k].replace(/\?.*$/, "");
  try {
    let img, newPath = path;
    if (cutouts[path]) { cutouts[path] = rotateCanvas(cutouts[path]); img = await compose(cutouts[path]); }
    else {
      const bmp = await createImageBitmap(await (await fetch(imgSrc(imgs[k]))).blob());
      const src = document.createElement("canvas"); src.width = bmp.width; src.height = bmp.height;
      src.getContext("2d").drawImage(bmp, 0, 0);
      img = await toImg(rotateCanvas(src));
      if (!files[path]) { dropFile(imgs[k]); newPath = path.replace(/(-r\d{6}-[a-z0-9]{4})?\.jpg$/i, `-r${stamp()}.jpg`); }   // new name so phones don't show the old cached photo
    }
    addFile(newPath, img);
    imgs[k] = newPath; c.imgs = imgs; delete c.img;
  } catch (err) { console.warn(err); toast("לא הצלחתי לסובב את התמונה.", true); }
  renderCameras(); updateSaveBar();
}

$("#panel-cameras").addEventListener("change", async e => {
  if (!e.target.matches("[data-addpics]")) return;
  const card = e.target.closest(".card[data-list]");
  const c = site[card.dataset.list][+card.dataset.i];
  const base = slug(c.name || c.id);
  const useStudio = studioOn();
  const list = [...e.target.files], n = list.length;
  Prog.open(n > 1 ? `מעלה ${n} תמונות` : "מעלה תמונה");
  let fails = 0;
  for (const [i, f] of list.entries()) {
    const head = n > 1 ? `תמונה ${i + 1} מתוך ${n}: ` : "";
    const onP = (fr, words) => Prog.set((i + fr) / n * 100, head + words);
    try {
      let img;
      onP(0.01, "קורא את התמונה…");
      if (useStudio) {
        try { const cut = await cutout(f, onP); img = await compose(cut); var cutFor = cut; }
        catch (err) { console.warn(err); img = await shrink(f, 1600); fails++; }
      } else img = await shrink(f, 1600);
      onP(1, "מוכנה");
      const path = `assets/cameras/${base}-${stamp()}.jpg`;
      addFile(path, img);
      if (useStudio && cutFor) cutouts[path] = cutFor;
      cutFor = null;
      c.imgs = (c.imgs && c.imgs.length ? c.imgs : (c.img ? [c.img] : [])).concat(path);
      delete c.img;
    } catch { toast(`לא הצלחתי לקרוא את ${f.name}. נסה JPEG או PNG.`, true); }
  }
  e.target.value = "";
  renderCameras(); updateSaveBar();
  Prog.done((fails ? `ב-${fails} תמונות לא הצלחתי להוריד את הרקע, נשמרו המקוריות. ` : "") + "התמונות מוכנות. בדוק אותן ולחץ \"שמירה ופרסום באתר\".", fails ? 0 : 3000);
});

// =====================================================================
// Portfolio: categories, events (shoots) and photos
// =====================================================================
const DEFAULT_CATS = [
  { id: "street", name: "Street", name_he: "רחוב" },
  { id: "fashion", name: "Fashion", name_he: "אופנה" },
  { id: "events", name: "Events", name_he: "אירועים" },
];
const DEFAULT_PROJECTS = [
  { id: "zetss-vintage", category: "fashion", name: "Zetss Vintage", name_he: "", cover: "fashion-01.jpg", link: { text: "@zetss_vintage", href: "https://www.instagram.com/zetss_vintage/" } },
  { id: "ofir-18", category: "events", name: "Ofir's 18th", name_he: "", cover: "events-ofir-14.jpg" },
];
const SERIES = { fuji: "Fuji X100V", ricoh: "Ricoh GR", bw: "Ricoh GR · שחור-לבן", other: "אחר (לכתוב מצלמה)" };
let photoFilter = "all";      // category id, or "all"
let photoProject = "";        // event id, or "" for all
const catOf = p => p.category || "street";
const catName = id => { const c = site.categories.find(c => c.id === id); return c ? (c.name_he || c.name) : id; };
const prOf = id => site.projects.find(p => p.id === id);
const slugify = (s, taken) => {
  let base = String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "item";
  let id = base, n = 2;
  while (taken.includes(id)) id = `${base}-${n++}`;
  return id;
};
function portfolioDefaults() {
  if (!Array.isArray(site.categories) || !site.categories.length) site.categories = JSON.parse(JSON.stringify(DEFAULT_CATS));
  if (!Array.isArray(site.projects)) site.projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
}

function photoCard(p, i) {
  const prs = site.projects.filter(pr => pr.category === catOf(p));
  const pr = p.project && prOf(p.project);
  return `<div class="ph${p._new ? " is-new" : ""}" data-i="${i}">
    <div class="ph__img"><img src="${esc(imgSrc("photos/thumbs/" + p.file))}" data-full="${esc(imgSrc("photos/" + p.file))}" alt="" loading="lazy">${pr && pr.cover === p.file ? `<span class="ph__cover">תמונת השער</span>` : ""}</div>
    <div class="ph__tools">
      <button type="button" data-act="top" title="לראש הרשימה">⇡ לראש</button>
      <button type="button" data-act="up" title="אחורה">↑</button>
      <button type="button" data-act="down" title="קדימה">↓</button>
      ${pr && pr.cover !== p.file ? `<button type="button" data-act="cover" title="התמונה שמופיעה על כרטיס האירוע">★ שער</button>` : ""}
      <button type="button" data-act="del" class="del">מחיקה</button>
    </div>
    <div class="fields" style="grid-template-columns:1fr 1fr">
      <label class="field">קטגוריה<select data-k="category">${site.categories.map(c => `<option value="${esc(c.id)}" ${catOf(p) === c.id ? "selected" : ""}>${esc(c.name_he || c.name)}</option>`).join("")}</select></label>
      <label class="field">אירוע<select data-k="project"><option value="">ללא</option>${prs.map(x => `<option value="${esc(x.id)}" ${p.project === x.id ? "selected" : ""}>${esc(x.name_he || x.name)}</option>`).join("")}</select></label>
    </div>
    <label class="field">מקום (באנגלית)<input dir="ltr" data-k="place" value="${esc(p.place)}" placeholder="Tel Aviv, Israel"></label>
    <label class="field">מקום (בעברית)<input data-k="place_he" value="${esc(p.place_he)}" placeholder="תל אביב, ישראל"></label>
    <label class="field">מצלמה<select data-k="series">${Object.entries(SERIES).map(([k, v]) => `<option value="${k}" ${(p.series || "fuji") === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    ${p.series === "other" || p.camera ? `<label class="field">שם המצלמה<input dir="ltr" data-k="camera" value="${esc(p.camera)}"></label>` : ""}
  </div>`;
}

function catRow(c) {
  const n = site.photos.filter(p => catOf(p) === c.id).length, m = site.projects.filter(p => p.category === c.id).length;
  return `<div class="cat" data-cat="${esc(c.id)}">
    <label class="field">שם באנגלית<input dir="ltr" data-c="name" value="${esc(c.name)}"></label>
    <label class="field">שם בעברית<input data-c="name_he" value="${esc(c.name_he)}"></label>
    <span class="cat__count">${n} תמונות${m ? ` · ${m} אירועים` : ""}</span>
    <span class="cat__tools">
      <button type="button" class="btn btn--small btn--ghost" data-cact="left" title="להקדים">↑</button>
      <button type="button" class="btn btn--small btn--ghost" data-cact="right" title="לאחר">↓</button>
      <button type="button" class="btn btn--small btn--danger" data-cact="del">מחיקה</button>
    </span>
  </div>`;
}

function projectCard(pr) {
  const ph = site.photos.filter(p => p.project === pr.id);
  const cover = (pr.cover && ph.some(p => p.file === pr.cover)) ? pr.cover : ph[0] && ph[0].file;
  return `<div class="pr${photoProject === pr.id ? " is-open" : ""}" data-pr="${esc(pr.id)}">
    <div class="pr__img">${cover ? `<img src="${esc(imgSrc("photos/thumbs/" + cover))}" data-full="${esc(imgSrc("photos/" + cover))}" alt="">` : `<span>אין עדיין תמונות</span>`}</div>
    <div class="pr__body">
      <div class="fields" style="grid-template-columns:1fr 1fr">
        <label class="field">שם באנגלית<input dir="ltr" data-p="name" value="${esc(pr.name)}"></label>
        <label class="field">שם בעברית<input data-p="name_he" value="${esc(pr.name_he)}"></label>
        <label class="field">קטגוריה<select data-p="category">${site.categories.map(c => `<option value="${esc(c.id)}" ${pr.category === c.id ? "selected" : ""}>${esc(c.name_he || c.name)}</option>`).join("")}</select></label>
        <label class="field">קישור (לא חובה)<input dir="ltr" data-p="href" value="${esc(pr.link && pr.link.href)}" placeholder="https://instagram.com/…"></label>
      </div>
      <div class="pr__tools">
        <span class="pr__count">${ph.length} תמונות</span>
        <button type="button" class="btn btn--small" data-pact="show">${photoProject === pr.id ? "מציג את התמונות שלו ↓" : "התמונות שלו / הוספת תמונות"}</button>
        <button type="button" class="btn btn--small btn--danger" data-pact="del">מחיקת האירוע</button>
      </div>
    </div>
  </div>`;
}

function renderPhotos() {
  portfolioDefaults();
  if (photoFilter !== "all" && !site.categories.some(c => c.id === photoFilter)) photoFilter = "all";
  if (photoProject && !prOf(photoProject)) photoProject = "";
  const shown = site.photos.map((p, i) => [p, i]).filter(([p]) =>
    photoProject ? p.project === photoProject : (photoFilter === "all" || catOf(p) === photoFilter));
  const prs = site.projects.filter(p => photoFilter === "all" || p.category === photoFilter);
  const openPr = photoProject && prOf(photoProject);
  $("#panel-photos").innerHTML = `
    <details class="box" ${renderPhotos.catsOpen ? "open" : ""} id="catsBox">
      <summary><h2>קטגוריות <small>(הכפתורים מעל הגלריה: ${site.categories.map(c => esc(c.name_he || c.name)).join(" · ")})</small></h2></summary>
      <p class="hint">הסדר כאן הוא סדר הכפתורים באתר. הראשונה ברשימה נפתחת כשנכנסים לגלריה.</p>
      <div class="cats">${site.categories.map(catRow).join("")}</div>
      <form class="addrow" id="addCat">
        <label class="field">קטגוריה חדשה, שם באנגלית<input dir="ltr" name="name" required placeholder="Portraits"></label>
        <label class="field">שם בעברית<input name="name_he" placeholder="פורטרטים"></label>
        <button type="submit" class="btn">+ הוספת קטגוריה</button>
      </form>
    </details>

    <h2>אירועים וסשנים</h2>
    <p class="hint">אירוע הוא אלבום בתוך קטגוריה. באתר הוא מופיע ככרטיס עם תמונת שער, ובלחיצה נפתחות התמונות שלו.</p>
    <div class="prs">${prs.map(projectCard).join("") || `<p class="hint">אין אירועים${photoFilter !== "all" ? " בקטגוריה הזאת" : ""}.</p>`}</div>
    <form class="addrow" id="addProject">
      <label class="field">אירוע חדש, שם באנגלית<input dir="ltr" name="name" required placeholder="Dana's wedding"></label>
      <label class="field">שם בעברית<input name="name_he" placeholder="החתונה של דנה"></label>
      <label class="field">קטגוריה<select name="category">${site.categories.map(c => `<option value="${esc(c.id)}" ${(photoFilter === c.id || (photoFilter === "all" && c.id === "events")) ? "selected" : ""}>${esc(c.name_he || c.name)}</option>`).join("")}</select></label>
      <button type="submit" class="btn">+ יצירת אירוע</button>
    </form>

    <h2 id="photosHead">תמונות${openPr ? `: ${esc(openPr.name_he || openPr.name)}` : ""}</h2>
    <p class="hint">${site.photos.length} תמונות באתר. הסדר כאן הוא הסדר בעמוד הבית. תמונות חדשות נכנסות לראש הרשימה${openPr ? `, ישר לאירוע "${esc(openPr.name_he || openPr.name)}"` : photoFilter !== "all" ? `, לקטגוריה "${esc(catName(photoFilter))}"` : ""}.</p>
    <div class="filterbar">${[["all", "הכל"], ...site.categories.map(c => [c.id, c.name_he || c.name])].map(([k, v]) => `<button type="button" data-filter="${esc(k)}" aria-pressed="${!photoProject && photoFilter === k}">${esc(v)}</button>`).join("")}
      ${openPr ? `<button type="button" aria-pressed="true" data-clearpr>אירוע: ${esc(openPr.name_he || openPr.name)} ✕</button>` : ""}</div>
    <label class="drop" id="drop">גוררים לכאן תמונות, או לוחצים לבחירה<br><small>מוקטנות אוטומטית ל-2000 פיקסלים</small>
      <input type="file" accept="image/*" multiple id="addPhotos"></label>
    <div class="grid">${shown.map(([p, i]) => photoCard(p, i)).join("") || `<p class="hint">אין כאן תמונות עדיין.</p>`}</div>`;
}

async function addPhotos(list) {
  const imgsIn = [...list].filter(f => f.type.startsWith("image/") || /\.(jpe?g|png|heic|webp)$/i.test(f.name));
  if (!imgsIn.length) return;
  const n = imgsIn.length;
  const pr = photoProject && prOf(photoProject);
  const cat = pr ? pr.category : photoFilter !== "all" ? photoFilter : site.categories[0].id;
  Prog.open(n > 1 ? `מעלה ${n} תמונות` : "מעלה תמונה");
  const added = [];
  for (const [i, f] of imgsIn.entries()) {
    const head = n > 1 ? `תמונה ${i + 1} מתוך ${n}: ` : "";
    try {
      Prog.set(i / n * 100, head + "מקטין לגודל אתר…");
      const full = await shrink(f, 2000);
      Prog.set((i + 0.6) / n * 100, head + "מכין תמונה קטנה לגלריה…");
      const thumb = await shrink(f, 900, 0.82);
      const file = `photo-${stamp()}.jpg`;
      addFile(`photos/${file}`, full);
      addFile(`photos/thumbs/${file}`, thumb);
      const p = { file, w: full.w, h: full.h, series: "fuji", place: pr ? pr.name : "", place_he: pr ? (pr.name_he || "") : "", _new: true };
      if (cat !== "street") p.category = cat;
      if (pr) p.project = pr.id;
      added.push(p);
    } catch { toast(`לא הצלחתי לקרוא את ${f.name}. נסה JPEG או PNG.`, true); }
  }
  site.photos.unshift(...added);
  renderPhotos(); updateSaveBar();
  Prog.done(`${added.length} תמונות מוכנות. בדוק את הפרטים ולחץ "שמירה ופרסום באתר".`);
}

function deletePhotos(list) {
  for (const p of list) {
    site.photos.splice(site.photos.indexOf(p), 1);
    dropFile("photos/" + p.file); dropFile("photos/thumbs/" + p.file);
  }
}

$("#panel-photos").addEventListener("toggle", e => { if (e.target.id === "catsBox") renderPhotos.catsOpen = e.target.open; }, true);
$("#panel-photos").addEventListener("change", e => {
  if (e.target.id === "addPhotos") { addPhotos(e.target.files); return; }
  const card = e.target.closest(".ph");
  if (card && e.target.dataset.k) {
    setPhoto(card, e.target);
    if (["series", "category", "project"].includes(e.target.dataset.k)) { renderPhotos(); updateSaveBar(); }
  }
  const prc = e.target.closest(".pr");
  if (prc && e.target.dataset.p === "category") {
    const pr = prOf(prc.dataset.pr);
    pr.category = e.target.value;
    site.photos.filter(p => p.project === pr.id).forEach(p => { if (pr.category === "street") delete p.category; else p.category = pr.category; });
    renderPhotos(); updateSaveBar();
  }
});
$("#panel-photos").addEventListener("input", e => {
  const card = e.target.closest(".ph");
  if (card && e.target.dataset.k && e.target.tagName === "INPUT") setPhoto(card, e.target);
  const row = e.target.closest(".cat");
  if (row && e.target.dataset.c) site.categories.find(c => c.id === row.dataset.cat)[e.target.dataset.c] = e.target.value;
  const prc = e.target.closest(".pr");
  if (prc && e.target.dataset.p && e.target.tagName === "INPUT") {
    const pr = prOf(prc.dataset.pr), k = e.target.dataset.p, v = e.target.value.trim();
    if (k === "href") { if (v) pr.link = { text: v.replace(/^https?:\/\/(www\.)?/, "").replace(/^instagram\.com\/([^/?]+).*/, "@$1").replace(/\/$/, ""), href: /^https?:\/\//.test(v) ? v : "https://" + v }; else delete pr.link; }
    else pr[k] = e.target.value;
  }
});
function setPhoto(card, t) {
  const p = site.photos[+card.dataset.i], k = t.dataset.k;
  if (t.value === "" && k !== "place") delete p[k]; else p[k] = t.value;
  if (k === "category") {
    if (t.value === "street") delete p.category;
    if (p.project && (prOf(p.project) || {}).category !== t.value) delete p.project;
  }
  if (k === "project" && p.project) { const pr = prOf(p.project); if (pr.category === "street") delete p.category; else p.category = pr.category; }
  if (k === "series" && t.value !== "other") delete p.camera;
}
$("#panel-photos").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, name = f.name.value.trim(), name_he = f.name_he.value.trim();
  if (!name) return;
  if (f.id === "addCat") {
    const id = slugify(name, [...site.categories.map(c => c.id), "all"]);
    site.categories.push({ id, name, name_he });
    photoFilter = id; photoProject = "";
    toast(`הקטגוריה "${name_he || name}" נוספה. עכשיו אפשר להעלות אליה תמונות.`);
  } else if (f.id === "addProject") {
    const id = slugify(name, site.projects.map(p => p.id));
    site.projects.push({ id, category: f.category.value, name, name_he, cover: "" });
    photoFilter = f.category.value; photoProject = id;
    toast(`האירוע "${name_he || name}" נוצר. גרור אליו תמונות בתיבה למטה.`);
  }
  renderPhotos(); updateSaveBar();
  if (f.id === "addProject") $("#photosHead").scrollIntoView({ behavior: "smooth" });
});
$("#panel-photos").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.filter) { photoFilter = b.dataset.filter; photoProject = ""; renderPhotos(); return; }
  if (b.hasAttribute("data-clearpr")) { photoProject = ""; renderPhotos(); return; }

  // categories
  const row = b.closest(".cat");
  if (row && b.dataset.cact) {
    const C = site.categories, i = C.findIndex(c => c.id === row.dataset.cat), c = C[i];
    if (b.dataset.cact === "left" && i > 0) [C[i - 1], C[i]] = [C[i], C[i - 1]];
    else if (b.dataset.cact === "right" && i < C.length - 1) [C[i + 1], C[i]] = [C[i], C[i + 1]];
    else if (b.dataset.cact === "del") {
      if (C.length === 1) { toast("צריך להישאר לפחות קטגוריה אחת.", true); return; }
      const ph = site.photos.filter(p => catOf(p) === c.id), prs = site.projects.filter(p => p.category === c.id);
      if (!confirm(`למחוק את הקטגוריה "${c.name_he || c.name}"?` + (ph.length || prs.length ? `\n\nיימחקו איתה גם ${ph.length} תמונות${prs.length ? ` ו-${prs.length} אירועים` : ""}. כדי לשמור תמונות, קודם תעביר אותן לקטגוריה אחרת.` : ""))) return;
      deletePhotos(ph);
      site.projects = site.projects.filter(p => p.category !== c.id);
      C.splice(i, 1);
      toast(`הקטגוריה נמחקה. זה יעלה לאתר רק אחרי "שמירה ופרסום באתר".`);
    } else return;
    renderPhotos(); updateSaveBar(); return;
  }

  // events
  const prc = b.closest(".pr");
  if (prc && b.dataset.pact) {
    const pr = prOf(prc.dataset.pr);
    if (b.dataset.pact === "show") {
      photoProject = photoProject === pr.id ? "" : pr.id; photoFilter = pr.category;
      renderPhotos();
      if (photoProject) $("#photosHead").scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (b.dataset.pact === "del") {
      const ph = site.photos.filter(p => p.project === pr.id);
      if (!confirm(`למחוק את האירוע "${pr.name_he || pr.name}"${ph.length ? ` עם כל ${ph.length} התמונות שלו` : ""}?\n\nזה יעלה לאתר רק אחרי "שמירה ופרסום באתר".`)) return;
      deletePhotos(ph);
      site.projects.splice(site.projects.indexOf(pr), 1);
      if (photoProject === pr.id) photoProject = "";
      toast(`האירוע נמחק${ph.length ? ` עם ${ph.length} תמונות` : ""}.`);
      renderPhotos(); updateSaveBar(); return;
    }
  }

  // photos
  const card = b.closest(".ph");
  const act = b.dataset.act;
  if (!card || !act) return;
  const i = +card.dataset.i, L = site.photos;
  if (act === "top") L.unshift(L.splice(i, 1)[0]);
  else if (act === "up" && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]];
  else if (act === "down" && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
  else if (act === "cover") prOf(L[i].project).cover = L[i].file;
  else if (act === "del") {
    if (!confirm("למחוק את התמונה מהאתר?")) return;
    deletePhotos([L[i]]);
  } else return;
  renderPhotos(); updateSaveBar();
});
// Drag and drop
document.addEventListener("dragover", e => { const d = e.target.closest && e.target.closest("#drop"); if (d) { e.preventDefault(); d.classList.add("is-over"); } });
document.addEventListener("dragleave", e => { const d = e.target.closest && e.target.closest("#drop"); if (d) d.classList.remove("is-over"); });
document.addEventListener("drop", e => {
  const d = e.target.closest && e.target.closest("#drop");
  if (!d) return;
  e.preventDefault(); d.classList.remove("is-over");
  addPhotos(e.dataTransfer.files);
});

// =====================================================================
// Presets
// =====================================================================
function renderPresets() {
  const P = site.presets;
  const v = P.photoV || "1";
  $("#panel-presets").innerHTML = `
    <h2>מחירים</h2>
    <p class="hint">המחירים בדולרים. בעברית הם מוצגים בשקלים לפי שער 3.0. מייל ההזמנה מצרף קבצים רק אם שולם המחיר שמופיע כאן.</p>
    <div class="card"><div class="fields">
      <label class="field">עקומה אחת ($)<input type="number" min="1" step="1" dir="ltr" id="price" value="${P.price}"></label>
      <label class="field">הסט המלא ($)<input type="number" min="1" step="1" dir="ltr" id="bundlePrice" value="${P.bundlePrice}"></label>
      <label class="field">חבילת Film Looks ($)<input type="number" min="1" step="1" dir="ltr" id="packPrice" value="${P.pack.price}"></label>
    </div></div>
    <h2>הסט המלא</h2>
    <div class="card"><div class="fields">
      <label class="field">כותרת קטנה (אנגלית)<input dir="ltr" data-b="mood" value="${esc(P.bundle.mood)}"></label>
      <label class="field">כותרת קטנה (עברית)<input data-b="mood_he" value="${esc(P.bundle.mood_he)}"></label>
      <label class="field field--wide">תיאור (אנגלית)<textarea dir="ltr" data-b="desc">${esc(P.bundle.desc)}</textarea></label>
      <label class="field field--wide">תיאור (עברית)<textarea data-b="desc_he">${esc(P.bundle.desc_he)}</textarea></label>
    </div></div>
    <h2>חבילת Film Looks (25 לוקים)</h2>
    <div class="card"><div class="fields">
      <label class="field">כותרת קטנה (אנגלית)<input dir="ltr" data-p="mood" value="${esc(P.pack.mood)}"></label>
      <label class="field">כותרת קטנה (עברית)<input data-p="mood_he" value="${esc(P.pack.mood_he)}"></label>
      <label class="field field--wide">תיאור (אנגלית)<textarea dir="ltr" data-p="desc">${esc(P.pack.desc)}</textarea></label>
      <label class="field field--wide">תיאור (עברית)<textarea data-p="desc_he">${esc(P.pack.desc_he)}</textarea></label>
    </div></div>
    <h2>העקומות</h2>
    <p class="hint">"לפני" = התמונה בלי עריכה. "אחרי" = אותה תמונה עם העקומה. כדאי לייצא את שתיהן מ-Capture One באותו חיתוך.</p>
    ${P.curves.map((c, i) => `<div class="card" data-c="${i}">
      <div class="card__head"><strong>Film Curve ${c.roman}</strong></div>
      <div class="fields">
        <label class="field">כותרת קטנה (אנגלית)<input dir="ltr" data-k="mood" value="${esc(c.mood)}"></label>
        <label class="field">כותרת קטנה (עברית)<input data-k="mood_he" value="${esc(c.mood_he)}"></label>
        <label class="field field--wide">תיאור (אנגלית)<textarea dir="ltr" data-k="desc">${esc(c.desc)}</textarea></label>
        <label class="field field--wide">תיאור (עברית)<textarea data-k="desc_he">${esc(c.desc_he)}</textarea></label>
      </div>
      <div class="pics">
        <div class="pic"><img src="${esc(imgSrc(`photos/presets/film-curve-${c.n}-before.jpg?v=${v}`))}" alt=""><div class="pic__tools"><span>לפני</span></div>
          <label class="addpic" style="height:auto;padding:4px">החלפה<input type="file" accept="image/*" data-curvepic="before"></label></div>
        <div class="pic"><img src="${esc(imgSrc(`photos/presets/film-curve-${c.n}.jpg?v=${v}`))}" alt=""><div class="pic__tools"><span>אחרי</span></div>
          <label class="addpic" style="height:auto;padding:4px">החלפה<input type="file" accept="image/*" data-curvepic="after"></label></div>
      </div>
    </div>`).join("")}`;
}
$("#panel-presets").addEventListener("input", e => {
  const t = e.target, P = site.presets;
  if (t.id === "price" || t.id === "bundlePrice") { P[t.id] = Number(t.value) || P[t.id]; return; }
  if (t.id === "packPrice") { P.pack.price = Number(t.value) || P.pack.price; return; }
  if (t.dataset.p) { P.pack[t.dataset.p] = t.value; return; }
  if (t.dataset.b) { P.bundle[t.dataset.b] = t.value; return; }
  const card = t.closest("[data-c]");
  if (card && t.dataset.k) P.curves[+card.dataset.c][t.dataset.k] = t.value;
});
$("#panel-presets").addEventListener("change", async e => {
  const which = e.target.dataset.curvepic;
  if (!which || !e.target.files[0]) return;
  const c = site.presets.curves[+e.target.closest("[data-c]").dataset.c];
  try {
    Prog.open("מעלה תמונה", "מקטין לגודל אתר…");
    const img = await shrink(e.target.files[0], 1800);
    Prog.set(60, "מכין תמונה קטנה…");
    const name = `film-curve-${c.n}${which === "before" ? "-before" : ""}.jpg`;
    addFile(`photos/presets/${name}`, img);
    if (which === "after") addFile(`photos/thumbs/presets/film-curve-${c.n}.jpg`, await shrink(e.target.files[0], 600));
    site.presets.photoV = String((parseInt(site.presets.photoV, 10) || 1) + 1);   // browsers load the new photos
    renderPresets(); updateSaveBar();
    Prog.done("התמונה מוכנה. לחץ \"שמירה ופרסום באתר\".");
  } catch { Prog.fail("לא הצלחתי לקרוא את התמונה. נסה JPEG או PNG."); }
});

// =====================================================================
// Texts: the real site pages, click a text and type over it
// =====================================================================
const PAGES = [
  ["index.html", "דף הבית"], ["presets.html", "פריסטים"], ["shop.html", "חנות"], ["gear.html", "הציוד שלי"],
  ["contact.html", "צור קשר"], ["checkout.html", "קופה"], ["thanks.html", "תודה"],
];
const ED = { page: PAGES[0][0], lang: "en", width: "desktop", list: false };
window.ADMIN_EDIT = { lang: "en", texts: () => (site && site.texts) || {} };

const normT = s => String(s).replace(/ /g, " ").replace(/\s+/g, " ").trim();
const TEXT_BLOCKS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "LI", "DT", "DD", "LABEL", "BUTTON", "A", "FIGCAPTION", "BLOCKQUOTE", "SUMMARY", "LEGEND", "TD", "TH", "SMALL", "SPAN", "STRONG", "EM"]);
const INLINE = new Set(["A", "STRONG", "EM", "B", "I", "SPAN", "BR", "SMALL", "CODE", "SUP", "SUB", "U", "MARK"]);
const SKIP_T = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "SVG", "svg", "TITLE"]);
const inlineOnly = el => [...el.querySelectorAll("*")].every(c => INLINE.has(c.tagName));
const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && normT(n.nodeValue));
const staticKeys = {};    // page → Set of every text in the page's HTML file (the English originals)

async function pageKeys(page) {
  if (staticKeys[page]) return staticKeys[page];
  const set = new Set();
  try {
    const doc = new DOMParser().parseFromString(await (await fetch(page + "?t=" + Date.now())).text(), "text/html");
    const tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) { const t = normT(n.nodeValue); if (t) set.add(t); }
    doc.body.querySelectorAll("*").forEach(el => {
      if (TEXT_BLOCKS.has(el.tagName) && el.children.length && ownText(el) && inlineOnly(el)) set.add(normT(el.innerHTML));
    });
  } catch {}
  return (staticKeys[page] = set);
}

function renderTexts() {
  if (!$("#editFrame")) {
    $("#panel-texts").innerHTML = `
      <div class="ed__bar">
        <div class="ed__pages" role="group" aria-label="עמוד">${PAGES.map(([p, n]) => `<button type="button" data-page="${p}" aria-pressed="${p === ED.page}">${n}</button>`).join("")}</div>
        <div class="ed__opts">
          <div class="seg" role="group" aria-label="שפה"><button type="button" data-lang="en" aria-pressed="true">English</button><button type="button" data-lang="he" aria-pressed="false">עברית</button></div>
          <div class="seg" role="group" aria-label="מסך"><button type="button" data-width="desktop" aria-pressed="true">מחשב</button><button type="button" data-width="phone" aria-pressed="false">טלפון</button></div>
        </div>
      </div>
      <p class="hint ed__hint">לוחצים על טקסט בעמוד, כותבים, ולוחצים מחוץ לו. טקסט ששונה מסומן בצהוב. טקסט שלא מסומן במסגרת כשעוברים עליו (שם מצלמה, מחיר) משתנה בלשונית שלו. בסוף: <b>שמירה ופרסום באתר</b> למטה.</p>
      <div class="ed__stage" id="edStage"><iframe id="editFrame" title="תצוגת העמוד לעריכה"></iframe><div class="ed__loading" id="edLoading">טוען את העמוד…</div></div>
      <div class="tr" id="trBox" aria-live="polite"></div>
      <p class="ed__more"><button type="button" class="link" id="edList">טקסטים שלא רואים בעמוד (הודעות, שגיאות, מיילים): רשימה מלאה</button></p>
      <div id="textListWrap" hidden></div>`;
    $("#editFrame").addEventListener("load", wireFrame);
  }
  loadFrame();
  if (ED.list) renderTextList();
}

function loadFrame(keepScroll) {
  const f = $("#editFrame");
  if (!f || !site) return;
  let y = 0;
  try { if (keepScroll) y = f.contentWindow.scrollY; } catch {}
  ED.restoreY = y;
  ADMIN_EDIT.lang = ED.lang;
  $("#edLoading").hidden = false;
  f.src = ED.page + "?edit=" + Date.now();
}

async function wireFrame() {
  const f = $("#editFrame");
  let doc, win;
  try { doc = f.contentDocument; win = f.contentWindow; } catch { return; }
  if (!doc || !doc.body || win.location.href === "about:blank") return;
  const page = win.location.pathname.split("/").pop() || "index.html";
  const known = await pageKeys(page);
  await new Promise(r => setTimeout(r, 400));           // let the page draw its cards and translate
  const texts = site.texts;
  // what is on screen now → its English original (the key the site uses)
  const shown = new Map();
  if (ED.lang === "he") {
    for (const [k, v] of Object.entries(HE)) if (!shown.has(normT(v))) shown.set(normT(v), k);
    for (const [k, o] of Object.entries(texts)) if (o.he) shown.set(normT(o.he), k);
  } else {
    for (const [k, o] of Object.entries(texts)) if (o.en) shown.set(normT(o.en), k);
  }
  const isKey = k => known.has(k) || k in HE || k in texts;
  const keyFor = s => shown.get(s) ?? (isKey(s) ? s : null);

  const style = doc.createElement("style");
  style.textContent = `
    [data-ed] { cursor: text !important; border-radius: 2px; }
    [data-ed]:hover { outline: 2px dashed #DC0000 !important; outline-offset: 3px; }
    [data-ed].ed-changed { background: rgba(255, 214, 0, .35) !important; box-shadow: 0 0 0 3px rgba(255, 214, 0, .35); }
    [data-ed][contenteditable] { outline: 2px solid #DC0000 !important; outline-offset: 3px; background: #fff !important; color: #111 !important; }
    a, button, [role="button"], label { cursor: default !important; }`;
  doc.head.appendChild(style);

  const keys = new WeakMap();
  const mark = (el, k, html) => { keys.set(el, { k, html }); el.dataset.ed = ""; el.classList.toggle("ed-changed", !!texts[k]); };
  const tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let n;
  while ((n = tw.nextNode())) nodes.push(n);
  for (const node of nodes) {
    const t = normT(node.nodeValue), p = node.parentElement;
    if (!t || !p || p.closest("[data-ed], .lang, .footer__admin") || SKIP_T.has(p.tagName) || p.closest("svg")) continue;
    // a whole sentence with a link or bold inside, if the site knows it as one piece
    let best = null;
    for (let el = p, i = 0; el && el !== doc.body && i < 4; el = el.parentElement, i++) {
      if (!TEXT_BLOCKS.has(el.tagName) || !inlineOnly(el)) break;
      if (el.children.length && ownText(el)) { const k = keyFor(normT(el.innerHTML)); if (k) best = { el, k }; }
    }
    if (best) { mark(best.el, best.k, true); continue; }
    const k = keyFor(t);
    if (!k) continue;
    if (!p.children.length) mark(p, k, false);
    else {                                              // text next to an icon: wrap just the words
      const s = doc.createElement("span");
      node.replaceWith(s); s.appendChild(node);
      mark(s, k, false);
    }
  }

  const stop = e => { if (!e.target.closest || !e.target.closest("[contenteditable]")) { e.preventDefault(); e.stopPropagation(); } };
  ["submit", "mousedown", "pointerdown", "touchstart", "dblclick"].forEach(t => doc.addEventListener(t, e => {
    const act = doc.querySelector("[contenteditable]");
    if (act && t !== "submit" && !act.contains(e.target)) act.blur();
    if (t === "submit" || !e.target.closest || !e.target.closest("[data-ed]")) stop(e);
  }, true));
  doc.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest("[data-ed]");
    e.preventDefault(); e.stopPropagation();
    if (!el || el.isContentEditable) return;
    startEdit(el, keys.get(el), doc, e.clientX, e.clientY);
  }, true);
  doc.addEventListener("keydown", e => { if (!e.target.isContentEditable) { if (e.key === "Enter" || e.key === " ") e.preventDefault(); } }, true);

  if (ED.restoreY) win.scrollTo(0, ED.restoreY);
  $("#edLoading").hidden = true;
}

function startEdit(el, info, doc, x, y) {
  const before = info.html ? normT(el.innerHTML) : normT(el.textContent);
  el.contentEditable = info.html ? "true" : "plaintext-only";
  if (el.contentEditable !== "plaintext-only" && !info.html) el.contentEditable = "true";
  el.focus();
  // the cursor goes where the click was, like in any text box
  const sel = doc.getSelection();
  let r = doc.caretRangeFromPoint ? doc.caretRangeFromPoint(x, y) : null;
  if (!r && doc.caretPositionFromPoint) { const c = doc.caretPositionFromPoint(x, y); if (c) { r = doc.createRange(); r.setStart(c.offsetNode, c.offset); } }
  if (!r || !el.contains(r.startContainer)) { r = doc.createRange(); r.selectNodeContents(el); r.collapse(false); }
  sel.removeAllRanges(); sel.addRange(r);
  const onKey = e => {
    if (e.key === "Enter") { e.preventDefault(); el.blur(); }
    if (e.key === "Escape") { e.preventDefault(); info.html ? (el.innerHTML = before) : (el.textContent = before); el.blur(); }
  };
  const onPaste = e => { e.preventDefault(); doc.execCommand("insertText", false, e.clipboardData.getData("text/plain").replace(/\s+/g, " ")); };
  el.addEventListener("keydown", onKey);
  el.addEventListener("paste", onPaste);
  el.addEventListener("blur", () => {
    el.removeEventListener("keydown", onKey); el.removeEventListener("paste", onPaste);
    el.removeAttribute("contenteditable");
    let now = info.html ? normT(el.innerHTML.replace(/&nbsp;/g, " ").replace(/<br\s*\/?>/gi, " ")) : normT(el.textContent);
    if (!now) { info.html ? (el.innerHTML = before) : (el.textContent = before); toast("טקסט לא יכול להיות ריק. אם צריך להסתיר אותו, תגיד לי.", true); return; }
    if (now === before) return;
    setText(info.k, ED.lang, now);
    el.classList.toggle("ed-changed", !!site.texts[info.k]);
    autoTranslate(info.k, ED.lang, now);
    // the same text elsewhere on this page changes with it
    doc.querySelectorAll("[data-ed]").forEach(o => { if (o !== el && normT(info.html ? o.innerHTML : o.textContent) === before) { info.html ? (o.innerHTML = el.innerHTML) : (o.textContent = el.textContent); o.classList.toggle("ed-changed", !!site.texts[info.k]); } });
    updateSaveBar();
    if (ED.list) renderTextList();
  }, { once: true });
}

function setText(k, lang, value) {
  const o = { ...(site.texts[k] || {}) };
  const def = lang === "en" ? k : (HE[k] ?? k);
  if (normT(value) === normT(def)) delete o[lang]; else o[lang] = value;
  if (Object.keys(o).length) site.texts[k] = o; else delete site.texts[k];
}

$("#panel-texts").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.page) { ED.page = b.dataset.page; $("#panel-texts").querySelectorAll("[data-page]").forEach(x => x.setAttribute("aria-pressed", x === b)); loadFrame(); }
  else if (b.dataset.lang) { ED.lang = b.dataset.lang; $("#panel-texts").querySelectorAll("[data-lang]").forEach(x => x.setAttribute("aria-pressed", x === b)); loadFrame(true); }
  else if (b.dataset.width) { ED.width = b.dataset.width; $("#panel-texts").querySelectorAll("[data-width]").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#edStage").classList.toggle("is-phone", ED.width === "phone"); }
  else if (b.id === "edList") { ED.list = !ED.list; $("#textListWrap").hidden = !ED.list; if (ED.list) renderTextList(); }
  else if (b.matches("[data-reset]")) { delete site.texts[b.closest(".txt").dataset.key]; renderTextList(); updateSaveBar(); loadFrame(true); }
});

// ---------- The full list (texts that aren't on a page: messages, errors, emails) ----------
let textQuery = "";
function textRows() {
  const keys = [...new Set([...Object.keys(HE), ...Object.keys(site.texts)])];
  const q = textQuery.trim().toLowerCase();
  return keys.filter(k => {
    if (!q) return true;
    const o = site.texts[k] || {};
    return [k, HE[k], o.en, o.he].some(s => s && String(s).toLowerCase().includes(q));
  });
}
function renderTextList() {
  const rows = textRows();
  const max = 120;
  $("#textListWrap").innerHTML = `
    <p class="hint">השורה הקטנה היא הנוסח המקורי. טקסט עם קישורים מכיל קוד (&lt;a …&gt;): לשנות רק את המילים, בלי לגעת בסימנים.</p>
    <input type="search" class="search" id="textSearch" placeholder="חיפוש טקסט, למשל: shipping או איסוף" value="${esc(textQuery)}">
    <p class="hint">${rows.length} טקסטים${rows.length > max ? ` · מוצגים ${max} הראשונים, צמצמו בחיפוש` : ""} · ${Object.keys(site.texts).length} שונו</p>
    <div id="textList">${rows.slice(0, max).map(k => {
      const o = site.texts[k] || {};
      return `<div class="txt${site.texts[k] ? " is-changed" : ""}" data-key="${esc(k)}">
        <div class="txt__key" title="${esc(k)}">${esc(k)}</div>
        <textarea dir="ltr" data-lang="en" aria-label="English">${esc(o.en ?? k)}</textarea>
        <textarea data-lang="he" aria-label="עברית">${esc(o.he ?? HE[k] ?? "")}</textarea>
        ${site.texts[k] ? `<button type="button" class="link txt__reset" data-reset>חזרה לנוסח המקורי</button>` : ""}
      </div>`;
    }).join("")}</div>`;
}
$("#panel-texts").addEventListener("input", e => {
  if (e.target.id === "textSearch") {
    textQuery = e.target.value;
    clearTimeout(renderTextList.t);
    renderTextList.t = setTimeout(() => { renderTextList(); const s = $("#textSearch"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }, 250);
    return;
  }
  const row = e.target.closest(".txt");
  if (!row) return;
  const k = row.dataset.key;
  setText(k, "en", row.querySelector('[data-lang="en"]').value);
  setText(k, "he", row.querySelector('[data-lang="he"]').value);
  row.classList.toggle("is-changed", !!site.texts[k]);
  clearTimeout(renderTextList.f);
  renderTextList.f = setTimeout(() => loadFrame(true), 1200);
});

$("#panel-texts").addEventListener("change", e => {
  const ta = e.target.closest(".txt textarea");
  if (!ta) return;
  autoTranslate(ta.closest(".txt").dataset.key, ta.dataset.lang, ta.value);
});

// ---------- One edit, both languages: the other language is translated automatically ----------
// The translation is saved right away (so the two languages never drift apart), and shown in a box
// where it can be corrected or undone.
const LANG_NAME = { en: "אנגלית", he: "עברית" };
const shownText = (k, lang) => { const o = site.texts[k] || {}; return o[lang] ?? (lang === "en" ? k : (HE[k] ?? k)); };
async function autoTranslate(k, from, value) {
  const to = from === "he" ? "en" : "he";
  const prev = (site.texts[k] || {})[to];                     // undefined = the original wording
  const id = "tr" + Math.random().toString(36).slice(2, 8);
  const box = $("#trBox");
  if (!box) return;
  box.querySelectorAll(".tr__item").forEach(x => { if (x.dataset.key === k) x.remove(); });
  const item = document.createElement("div");
  item.className = "tr__item is-busy"; item.id = id; item.dataset.key = k;
  item.innerHTML = `<p class="tr__title">מתרגם ל${LANG_NAME[to]}…</p><p class="tr__src">${esc(value)}</p>`;
  box.prepend(item);
  let out;
  try {
    const r = await api("/admin/translate", { method: "POST", body: JSON.stringify({ text: value, from, reference: shownText(k, to) }) });
    if (!r.text) throw new Error(r.error || "translate");
    out = r.text;
  } catch (err) {
    if (err.message === "login") return;
    item.classList.remove("is-busy"); item.classList.add("is-error");
    item.innerHTML = `<p class="tr__title">התרגום ל${LANG_NAME[to]} לא הצליח. ה${LANG_NAME[to]} נשארה כמו שהייתה.</p><p class="tr__src">${esc(value)}</p>
      <div class="tr__btns"><button type="button" class="btn btn--small" data-tr-retry>לנסות שוב</button><button type="button" class="link" data-tr-close>סגירה</button></div>`;
    item.querySelector("[data-tr-retry]").onclick = () => autoTranslate(k, from, value);
    item.querySelector("[data-tr-close]").onclick = () => item.remove();
    return;
  }
  if (!item.isConnected) return;                              // a newer edit of the same text took over
  setText(k, to, out);
  updateSaveBar();
  afterTextChange(to);
  item.classList.remove("is-busy");
  item.innerHTML = `<p class="tr__title">✓ נשמר גם ב${LANG_NAME[to]}. אפשר לתקן כאן:</p>
    <textarea class="tr__out" rows="2" ${to === "en" ? 'dir="ltr"' : 'dir="rtl"'}>${esc(out)}</textarea>
    <div class="tr__btns"><button type="button" class="btn btn--small" data-tr-ok>אישור</button><button type="button" class="link" data-tr-undo>ביטול התרגום (להשאיר את ה${LANG_NAME[to]} הקודמת)</button></div>`;
  const ta = item.querySelector("textarea");
  ta.addEventListener("input", () => { setText(k, to, ta.value); updateSaveBar(); clearTimeout(item.t); item.t = setTimeout(() => afterTextChange(to), 900); });
  item.querySelector("[data-tr-ok]").onclick = () => item.remove();
  item.querySelector("[data-tr-undo]").onclick = () => {
    const o = { ...(site.texts[k] || {}) };
    if (prev === undefined) delete o[to]; else o[to] = prev;
    if (Object.keys(o).length) site.texts[k] = o; else delete site.texts[k];
    updateSaveBar(); afterTextChange(to); item.remove();
  };
}
function afterTextChange(lang) {
  const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest("#textList");
  if (ED.list && !typing) renderTextList();
  const editing = (() => { try { return $("#editFrame").contentDocument.querySelector("[contenteditable]"); } catch { return null; } })();
  if (ED.lang === lang && !editing) loadFrame(true);       // the preview shows the language that just changed
}

// ---------- Go ----------
if (localStorage.getItem(TOKEN_KEY)) start(); else showLogin();

// =====================================================================
// Click a photo to see it big
// =====================================================================
document.addEventListener("click", e => {
  const img = e.target.closest(".pic img, .ph img, .pr__img img");
  if (!img) return;
  $("#zoomImg").src = img.dataset.full || img.src;
  $("#zoom").hidden = false;
});
$("#zoom").addEventListener("click", () => { $("#zoom").hidden = true; $("#zoomImg").removeAttribute("src"); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#zoom").hidden) $("#zoom").click(); });
