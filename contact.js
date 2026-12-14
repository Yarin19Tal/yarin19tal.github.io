// Contact form.
// "Send" posts the message to the order-emails worker, which emails it to Yarin (Reply-To: the visitor).
// If that fails, the visitor is shown the email address to write to directly.
const TO = "yarintal.digicam@gmail.com";
const FORM_ENDPOINT = PAYPAL.notifyUrl.replace(/\/ipn$/, "/contact");

const form = document.getElementById("contactForm");
const err = document.getElementById("formError");
const done = document.getElementById("formDone");

form.addEventListener("submit", async e => {
  e.preventDefault();
  const fields = [...form.querySelectorAll("input:not(.hp), textarea")];
  let ok = true;
  fields.forEach(f => {
    const bad = !f.value.trim() || (f.type === "email" && !f.checkValidity());
    f.classList.toggle("is-invalid", bad);
    f.setAttribute("aria-invalid", bad);
    if (bad) ok = false;
  });
  err.hidden = ok;
  if (!ok) { fields.find(f => f.classList.contains("is-invalid")).focus(); return; }

  const d = Object.fromEntries(new FormData(form));
  const btn = form.querySelector(".cform__send");
  btn.disabled = true; btn.textContent = T("Sending…");
  done.hidden = true;
  try {
    const r = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...d, lang: typeof LANG === "string" ? LANG : "en" }),
    });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.ok) throw new Error(res.error || "send");
    form.reset();
    err.hidden = true;
    done.textContent = T("Thank you. Your message was sent, I'll get back to you soon.");
    done.hidden = false;
  } catch (e) {
    err.textContent = e.message === "limit"
      ? T("Too many messages for now. Please email {to} directly.", { to: TO })
      : T("Couldn't send right now. Please email {to} directly.", { to: TO });
    err.hidden = false;
  } finally {
    btn.disabled = false; btn.textContent = T("Send");
  }
});

// Clear the red border as soon as a field is fixed
form.addEventListener("input", e => {
  if (e.target.value.trim()) { e.target.classList.remove("is-invalid"); e.target.removeAttribute("aria-invalid"); }
});
