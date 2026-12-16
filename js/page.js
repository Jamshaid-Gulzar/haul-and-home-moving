/* Haul & Home Moving Co. — inner pages (About, Services, Contact) */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(pointer:fine)").matches && !RM;
const PAGE = document.body.dataset.page;
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const INHASH = location.hash;
gsap.registerPlugin(ScrollTrigger);

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!RM && window.Lenis) {
  lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
function goTo(target, instant) {
  const el = typeof target === "string" ? $(target) : target;
  if (!el) return;
  const st = ScrollTrigger.getAll().find(s => s.pin && s.trigger === el);
  const y = Math.max(0, (st ? st.start : el.getBoundingClientRect().top + scrollY) - (el === document.body ? 0 : 84));
  const dur = Math.min(2.4, .9 + Math.abs(y - scrollY) / 3500);
  if (lenis) lenis.scrollTo(y, instant ? { immediate: true, force: true } : { duration: dur, easing: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 });
  else scrollTo({ top: y, behavior: instant ? "auto" : "smooth" });
}
const samePage = a => a.origin === location.origin && a.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "");

/* page change: a yellow panel wipes over before we leave, and wipes away on arrival (CSS) */
const pgx = $("#pgx");
function leaveTo(url) {
  if (RM || !pgx) { location.href = url; return; }
  pgx.classList.add("out");
  try { sessionStorage.setItem("hh-nav", "1"); } catch (err) {}
  setTimeout(() => { location.href = url; }, 520);
}
addEventListener("pageshow", e => { if (e.persisted && pgx) pgx.classList.remove("out"); });

document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download")) return;
  const href = a.getAttribute("href");
  if (/^(tel|mailto|sms):/.test(href) || href === "#") return;
  if (href === "#book") { e.preventDefault(); closeMenu(); if (a.dataset.svc) presetService(a.dataset.svc); openBooking(e); return; }
  if (href.startsWith("#") || (samePage(a) && a.hash)) {
    e.preventDefault(); closeMenu();
    const h = href.startsWith("#") ? href : a.hash;
    goTo(h === "#top" ? document.body : h);
    return;
  }
  if (a.origin === location.origin) { e.preventDefault(); closeMenu(); leaveTo(a.href); }
});

/* ---------- toast ---------- */
const toastEl = $("#toast"); let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2600); }
document.addEventListener("click", e => {
  const a = e.target.closest("a[href^='tel:'],a[href^='mailto:'],a[href^='sms:']");
  if (!a || matchMedia("(pointer:coarse)").matches) return;
  e.preventDefault();
  const v = a.getAttribute("href").replace(/^(tel|mailto|sms):/, "").replace(/\?.*$/, "");
  navigator.clipboard?.writeText(v).then(() => toast("Copied " + v), () => toast(v));
});

/* ---------- header + mobile menu ---------- */
const hd = $("#hd"), burger = $("#burger"), mnav = $("#mnav"), mbar = $("#mbar");
let lastY = 0;
addEventListener("scroll", () => {
  const y = scrollY;
  hd.classList.toggle("solid", y > 30);
  hd.classList.toggle("hide", y > 500 && y > lastY && !mnav.classList.contains("open"));
  mbar.classList.toggle("hide", y < 300 || y + innerHeight > document.documentElement.scrollHeight - 700);
  lastY = y;
}, { passive: true });
mbar.classList.add("hide");
function closeMenu() { mnav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); mnav.setAttribute("aria-hidden", "true"); if (!bkOpen) { document.body.classList.remove("locked"); lenis?.start(); } }
burger.addEventListener("click", () => {
  if (mnav.classList.contains("open")) return closeMenu();
  mnav.classList.add("open"); burger.setAttribute("aria-expanded", "true"); mnav.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked"); lenis?.stop();
  gsap.from($$("a", mnav), { y: 30, opacity: 0, stagger: .05, duration: .5, delay: .15, ease: "power3.out" });
});
addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

/* ---------- headings: words rise in ---------- */
$$(".hx").forEach(h => {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "w";
        const i = document.createElement("span"); i.textContent = part; w.appendChild(i); frag.appendChild(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(h);
});
$$(".hx").forEach(h => {
  const words = $$(".w>span", h);
  const tw = { yPercent: 110, rotate: 4, duration: .9, stagger: .06, ease: "power4.out" };
  if (h.closest(".phx")) gsap.from(words, { ...tw, delay: .35 });
  else gsap.from(words, { ...tw, scrollTrigger: { trigger: h, start: "top 86%", once: true } });
});

/* ---------- entrance: anything marked data-rv fades up when it enters ---------- */
const revealIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$("[data-rv]").forEach(el => {
  el.classList.add("rv-in");
  const parent = el.parentElement, sibs = parent ? [...parent.children].filter(c => c.hasAttribute("data-rv")) : [];
  el.style.transitionDelay = (Math.max(0, sibs.indexOf(el)) % 6) * .08 + "s";
  revealIO.observe(el);
});
let revealRaf = 0;
addEventListener("scroll", () => { if (revealRaf) return; revealRaf = requestAnimationFrame(() => { revealRaf = 0; $$(".rv-in:not(.in)").forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .92) el.classList.add("in"); }); }); }, { passive: true });
// page hero: kicker, text, buttons and stats come in after the headline
gsap.from(".phx [data-in]", { y: 28, opacity: 0, duration: .9, stagger: .08, delay: .55, ease: "power3.out", clearProps: "transform,opacity" });
// count-ups
$$("[data-count]").forEach(el => {
  const end = +el.dataset.count, dec = (el.dataset.count.split(".")[1] || "").length, pre = el.dataset.pre || "", suf = el.dataset.suf || "";
  const o = { v: 0 }, fmt = v => pre + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
  el.textContent = fmt(0);
  gsap.to(o, { v: end, duration: 1.8, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); }, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
});
// photos inside .px drift a little slower than the page
if (!RM) $$(".px img").forEach(img => gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: img.closest(".px"), start: "top bottom", end: "bottom top", scrub: true } }));
// big outline words in the page heroes slide sideways on scroll
$$(".phx-word").forEach(w => gsap.to(w, { xPercent: -12, ease: "none", scrollTrigger: { trigger: w.closest(".phx"), start: "top top", end: "bottom top", scrub: true } }));

/* =========================================================
   10. BOOK — shipping label form
   ========================================================= */
function presetService(name) {
  const map = { "Full packing": "Packing", "Packing": "Packing", "Storage": "Storage", "Piano & specialty": "Piano" };
  const v = map[name];
  const cb = v && $(`#bSvc input[value="${v}"]`); if (cb) cb.checked = true;
  if (name === "Office moves") $("#bSize").value = "Office";
  $("#bSize").dispatchEvent(new Event("change"));
}
const today = new Date(); today.setDate(today.getDate() + 1);
$("#bDate").min = today.toISOString().slice(0, 10);
/* branded home-size dropdown */
const sel = $("#bSize"), ddBtn = $("#ddBtn"), ddList = $("#ddList"), ddTxt = $("#ddTxt");
const DD_NOTE = { "Studio": "≈ 15 boxes", "1 bedroom": "≈ 25 boxes", "2 bedroom": "≈ 40 boxes", "3 bedroom": "≈ 60 boxes", "4+ bedroom": "≈ 85 boxes", "Office": "up to 20 desks", "Other": "storage, piano, single items…" };
const ddOther = $("#bSizeOther");
ddList.innerHTML = [...sel.options].filter(o => o.value || o.textContent !== "Choose…").filter(o => o.textContent !== "Choose…").map(o => `<li role="option" data-v="${o.textContent}" tabindex="-1"><b>${o.textContent}</b><small>${DD_NOTE[o.textContent] || ""}</small></li>`).join("");
const ddItems = $$("li", ddList);
function ddSync() {
  const v = sel.value;
  // the chosen size keeps its box estimate next to it, so the guest sees what it means
  ddTxt.innerHTML = v ? `${v}${v !== "Other" ? `<small class="dd-tag">${DD_NOTE[v]}</small>` : ""}` : "Choose…";
  const showOther = v === "Other";
  if (showOther && ddOther.hidden) { ddOther.hidden = false; gsap.from(ddOther, { y: -6, opacity: 0, duration: .3, ease: "power3.out" }); }
  if (!showOther) { ddOther.hidden = true; ddOther.value = ""; }
  ddBtn.classList.toggle("set", !!v); ddItems.forEach(li => li.setAttribute("aria-selected", li.dataset.v === sel.value)); }
function ddOpen(o) {
  ddList.hidden = !o; ddBtn.setAttribute("aria-expanded", o);
  if (o) { gsap.fromTo(ddList, { y: -8, opacity: 0, scale: .97 }, { y: 0, opacity: 1, scale: 1, duration: .28, ease: "power3.out" }); gsap.from(ddItems, { x: -10, opacity: 0, stagger: .03, duration: .25 }); (ddItems.find(li => li.dataset.v === sel.value) || ddItems[0]).focus(); }
}
ddBtn.addEventListener("click", () => ddOpen(ddList.hidden));
ddItems.forEach(li => {
  // preventDefault: the list lives inside a <label>, whose default click action would re-press #ddBtn and reopen the list
  li.addEventListener("click", e => { e.preventDefault(); sel.value = li.dataset.v; sel.dispatchEvent(new Event("input")); ddSync(); ddOpen(false); sel.closest("label").classList.remove("bad"); (sel.value === "Other" ? ddOther : ddBtn).focus(); });
  li.addEventListener("keydown", e => {
    const k = ddItems.indexOf(li);
    if (e.key === "ArrowDown") { e.preventDefault(); ddItems[Math.min(ddItems.length - 1, k + 1)].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); ddItems[Math.max(0, k - 1)].focus(); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); li.click(); }
    if (e.key === "Escape") { ddOpen(false); ddBtn.focus(); }
  });
});
sel.addEventListener("change", ddSync); ddSync();
/* branded date picker */
const dIn = $("#bDate"), dpBtn = $("#dpBtn"), dpPop = $("#dpPop"), dpGrid = $("#dpGrid"), dpTxt = $("#dpTxt");
const minD = new Date(dIn.min + "T00:00");
let view = new Date(minD.getFullYear(), minD.getMonth(), 1);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function dpRender() {
  $("#dpMonth").textContent = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const first = view.getDay(), days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  let html = "";
  for (let i = 0; i < first; i++) html += "<span></span>";
  for (let d = 1; d <= days; d++) {
    const dt = new Date(view.getFullYear(), view.getMonth(), d), v = iso(dt), off = dt < minD, busy = dt.getDay() === 0 || dt.getDay() === 6 || d >= days - 1;
    html += `<button type="button" data-v="${v}" ${off ? "disabled" : ""} class="${busy ? "busy" : ""}${v === dIn.value ? " on" : ""}">${d}</button>`;
  }
  dpGrid.innerHTML = html;
  $(".dp-nav[data-d='-1']").disabled = view <= new Date(minD.getFullYear(), minD.getMonth(), 1);
}
function dpOpen(o) {
  dpPop.hidden = !o; dpBtn.setAttribute("aria-expanded", o);
  if (o) { dpRender(); gsap.fromTo(dpPop, { y: -8, opacity: 0, scale: .97 }, { y: 0, opacity: 1, scale: 1, duration: .3, ease: "power3.out" }); }
}
dpBtn.addEventListener("click", () => dpOpen(dpPop.hidden));
$$(".dp-nav").forEach(b => b.addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.d, 1); dpRender(); gsap.from(dpGrid, { x: 14 * +b.dataset.d, opacity: 0, duration: .25 }); }));
dpGrid.addEventListener("click", e => {
  e.preventDefault(); // same <label> issue as the dropdown
  const b = e.target.closest("button[data-v]"); if (!b) return;
  dIn.value = b.dataset.v; dIn.closest("label").classList.remove("bad");
  dpTxt.textContent = new Date(b.dataset.v + "T00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  dpBtn.classList.add("set"); dpRender(); setTimeout(() => dpOpen(false), 160);
});
document.addEventListener("click", e => {
  if (!e.target.closest(".dp")) dpOpen(false);
  if (!e.target.closest(".dd")) { if (!ddList.hidden) ddOpen(false); }
});
addEventListener("keydown", e => { if (e.key === "Escape") { if (!dpPop.hidden) dpOpen(false); } });
const lbl = $("#lbl");
lbl.addEventListener("submit", e => {
  e.preventDefault();
  const req = ["bFrom", "bTo", "bDate", "bSize", "bName", "bPhone"];
  let bad = [];
  req.forEach(id => { const el = $("#" + id); const ok = el.value.trim() && (id !== "bPhone" || el.value.replace(/\D/g, "").length >= 10) && (id !== "bDate" || el.value >= el.min) && (id !== "bSize" || el.value !== "Other" || ddOther.value.trim()); el.closest("label").classList.toggle("bad", !ok); if (!ok) bad.push(id === "bSize" ? (el.value === "Other" ? ddOther : ddBtn) : el); });
  if (bad.length) {
    $("#bErr").textContent = bad.some(b => b.id === "bPhone" && b.value) ? "Please check the phone number (10 digits)." : bad.some(b => b.id === "bDate" && b.value) ? "Please choose a date from tomorrow on." : "Please fill in the highlighted boxes.";
    gsap.fromTo(lbl, { x: -10 }, { x: 0, duration: .5, ease: "elastic.out(1,.3)" }); bad[0].focus(); return;
  }
  $("#bErr").textContent = "";
  const no = "HH-" + Math.floor(10000 + Math.random() * 89999);
  $("#dName").textContent = $("#bName").value.trim().split(/\s+/)[0];
  $("#dNo").textContent = no; $("#dPhone").textContent = $("#bPhone").value.trim();
  lbl.dataset.no = no;
  gsap.timeline()
    .to(".seal-tape", { scaleX: 1, duration: .45, ease: "power3.inOut" })
    .fromTo(".seal-stamp", { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: .28, ease: "back.out(3)" }, "+=.05")
    .to(lbl, { x: 5, duration: .05, yoyo: true, repeat: 3 })
    .add(() => loadAndDrive(), "+=.35")
    .add(() => { $("#done").hidden = false; }, "+=2.5")
    .fromTo("#done", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: .6, ease: "power3.inOut" })
    .from("#done > *", { y: 20, opacity: 0, stagger: .08, duration: .4 }, "-=.2");
});
$$("#lbl input,#lbl select").forEach(el => el.addEventListener("input", () => el.closest("label")?.classList.remove("bad")));
$("#dAgain").addEventListener("click", () => {
  lbl.reset(); $("#bEst").hidden = true;
  gsap.set(lbl, { clearProps: "transform,opacity" }); resetTruck(); ddSync(); dpTxt.textContent = "Pick a date"; dpBtn.classList.remove("set");
  gsap.set(".seal-tape", { scaleX: 0 }); gsap.set(".seal-stamp", { opacity: 0 });
  gsap.to("#done", { clipPath: "inset(100% 0 0 0)", duration: .5, ease: "power3.inOut", onComplete: () => { $("#done").hidden = true; } });
});
$("#dIcs").addEventListener("click", () => {
  const d = $("#bDate").value.replace(/-/g, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Haul and Home//Move//EN", "BEGIN:VEVENT", `UID:${lbl.dataset.no}@haulandhome.com`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:Moving day with Haul & Home (${lbl.dataset.no})`, `DESCRIPTION:Crew arrives 8:00 AM. Questions? (720) 555-0186`, `LOCATION:${$("#bFrom").value.replace(/,/g, "\\,")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "moving-day.ics"; a.click();
  toast("Calendar file downloaded");
});

/* ---------- booking popup ---------- */
const bkm = $("#bookModal"), bkPanel = $(".bkm-panel", bkm), bkTruck = $("#bkmTruck");
let bkOpen = false, lastFocus = null;
function openBooking(e) {
  if (bkOpen) return; bkOpen = true; lastFocus = document.activeElement;
  bkm.hidden = false; document.body.classList.add("locked"); lenis?.stop();
  const x = e && e.clientX ? e.clientX : innerWidth / 2, y = e && e.clientY ? e.clientY : innerHeight / 2;
  const r = bkPanel.getBoundingClientRect(), ox = x - r.left, oy = y - r.top;
  gsap.timeline()
    .fromTo(".bkm-bg", { opacity: 0 }, { opacity: 1, duration: .4, ease: "power2.out" })
    .fromTo(bkPanel, { clipPath: `circle(0px at ${ox}px ${oy}px)` }, { clipPath: `circle(${Math.hypot(r.width, r.height) * 1.05}px at ${ox}px ${oy}px)`, duration: .8, ease: "power3.inOut" }, 0)
    .from(".bkm-side > *", { y: 26, opacity: 0, stagger: .06, duration: .6, ease: "power3.out", clearProps: "transform,opacity" }, .4)
    .from(".bkm-panel .lbl", { y: 60, rotate: 3, opacity: 0, duration: .8, ease: "back.out(1.4)", clearProps: "transform,opacity" }, .45)
    .from(bkTruck, { x: -260, duration: 1, ease: "power3.out" }, .5)
    .add(() => $("#bFrom").focus({ preventScroll: true }), .9);
  bkTruck.classList.add("drive"); setTimeout(() => bkTruck.classList.remove("drive"), 1400);
}
function closeBooking() {
  if (!bkOpen) return;
  const r = bkPanel.getBoundingClientRect(), xb = $(".bkm-x", bkm).getBoundingClientRect();
  const ox = xb.left + xb.width / 2 - r.left, oy = xb.top + xb.height / 2 - r.top;
  gsap.timeline({ onComplete: () => { bkm.hidden = true; bkOpen = false; document.body.classList.remove("locked"); lenis?.start(); lastFocus?.focus?.({ preventScroll: true }); } })
    .to(bkPanel, { clipPath: `circle(0px at ${ox}px ${oy}px)`, duration: .55, ease: "power3.in" })
    .to(".bkm-bg", { opacity: 0, duration: .3 }, "-=.2");
}
$$("[data-close]", bkm).forEach(el => el.addEventListener("click", closeBooking));
addEventListener("keydown", e => { if (e.key === "Escape" && bkOpen) closeBooking(); });
function loadAndDrive() {
  // the sealed label shrinks into a parcel and flies into the truck, then the truck leaves
  const lr = lbl.getBoundingClientRect(), tr = bkTruck.getBoundingClientRect();
  const dx = tr.left + tr.width * .38 - (lr.left + lr.width / 2), dy = tr.top + tr.height * .35 - (lr.top + lr.height / 2);
  gsap.timeline()
    .to(lbl, { scale: .5, rotate: -6, duration: .35, ease: "power2.in" })
    .to(lbl, { x: dx, y: dy, scale: .05, rotate: 10, opacity: 0, duration: .7, ease: "power2.in" })
    .to(bkTruck, { y: -6, duration: .12, yoyo: true, repeat: 1 })
    .add(() => { bkTruck.classList.add("drive"); $(".bkm-ready").innerHTML = "<i></i>On its way. See you on moving day!"; })
    .to(bkTruck, { x: () => bkPanel.clientWidth + 80, duration: 1.3, ease: "power2.in" }, "+=.15");
}
function resetTruck() {
  bkTruck.classList.remove("drive");
  $(".bkm-ready").innerHTML = "<i></i>Truck 12 is ready for your move";
  gsap.fromTo(bkTruck, { x: -260 }, { x: 0, duration: 1, ease: "power3.out" });
}

/* ---------- footer ---------- */
if (matchMedia("(pointer:fine)").matches) {
  const ftc = $(".ft2-cta");
  ftc?.addEventListener("pointermove", e => { const r = ftc.getBoundingClientRect(); gsap.to(ftc, { rotationY: ((e.clientX - r.left) / r.width - .5) * 6, rotationX: -((e.clientY - r.top) / r.height - .5) * 6, transformPerspective: 1200, duration: .5 }); });
  ftc?.addEventListener("pointerleave", () => gsap.to(ftc, { rotationY: 0, rotationX: 0, duration: .8, ease: "elastic.out(1,.5)" }));
}
$$(".ft2-cta, .ft2-grid > div").forEach(el =>
  gsap.from(el, { y: 30, opacity: 0, duration: .8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
gsap.from(".ft-word", { yPercent: 40, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".ft-word", start: "top 95%", once: true } });
const ftw = $(".ft-word");
if (ftw) {
  ftw.innerHTML = [...ftw.textContent].map(ch => ch === " " ? " " : `<span class="ch">${ch === "&" ? "&amp;" : ch}</span>`).join("");
  ftw.addEventListener("pointerenter", () => gsap.fromTo($$(".ch", ftw), { y: 0 }, { y: -18, duration: .22, stagger: .035, yoyo: true, repeat: 1, ease: "power2.out", overwrite: true }));
}

/* ---------- magnetic buttons + generic tilt ---------- */
const tilt = (el, max, lift = 0) => {
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
    el.style.setProperty("--mx", (nx + .5) * 100 + "%"); el.style.setProperty("--my", (ny + .5) * 100 + "%");
    gsap.to(el, { rotationY: nx * max, rotationX: -ny * max, y: -lift, transformPerspective: 900, duration: .4, ease: "power2.out" });
  });
  el.addEventListener("pointerleave", () => gsap.to(el, { rotationY: 0, rotationX: 0, y: 0, duration: .8, ease: "elastic.out(1,.5)" }));
};
if (FINE) {
  let magBtn = null;
  const release = b => gsap.to(b, { x: 0, y: 0, duration: .7, ease: "elastic.out(1,.4)" });
  document.addEventListener("pointermove", e => {
    const b = e.target.closest(".btn");
    if (magBtn && magBtn !== b) release(magBtn);
    magBtn = b;
    if (!b) return;
    const r = b.getBoundingClientRect();
    gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .2, y: (e.clientY - r.top - r.height / 2) * .32, duration: .35, ease: "power3.out" });
  });
  tilt($("#lbl"), 6);
  $$("[data-tilt]").forEach(el => tilt(el, +el.dataset.tilt || 6, 6));
}

/* =========================================================
   ABOUT
   ========================================================= */
if (PAGE === "about") {
  // team: the same licence cards as the home page
  const CREW = [
    ["Marcus Reed", "Crew lead", "2014", "3,400+", "Pianos & antiques", "Class A · Lead", "HH-0142"],
    ["Diego Alvarez", "Packing lead", "2018", "2,100+", "Kitchens & fragile", "Class P · Packing", "HH-0287"],
    ["Dev Patel", "CDL driver", "2016", "1.1M safe mi", "Long distance", "CDL-B · Driver", "HH-0198"],
    ["Jordan Kim", "Mover", "2021", "900+", "Furniture assembly", "Class M · Mover", "HH-0451"]
  ];
  $("#labels").innerHTML = CREW.map(([n, r, y, m, s, cl, id], i) => `<article class="idc" tabindex="0">
  <div class="idc-in">
    <div class="idc-top"><span class="idc-logo"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#FFC21A"/><path d="M9 20.5L20 11l11 9.5V31H9z" fill="#12161B"/><rect x="17" y="23" width="6" height="8" rx="1" fill="#FFC21A"/></svg>HAUL &amp; HOME</span><span class="idc-kind">CERTIFIED MOVER ID</span></div>
    <div class="idc-body">
      <div class="idc-ph"><img src="img/crew-${i + 1}.jpg?v=4" alt="${n}, ${r}" width="600" height="600" loading="lazy"><span class="idc-ghost"><img src="img/crew-${i + 1}.jpg?v=4" alt="" loading="lazy"></span></div>
      <div class="idc-info">
        <p class="idc-id">ID <b>${id}</b></p>
        <h3>${n}</h3>
        <p class="idc-role">${r}</p>
        <dl>
          <div><dt>Since</dt><dd>${y}</dd></div>
          <div><dt>Moves</dt><dd>${m}</dd></div>
          <div class="wide"><dt>Specialty</dt><dd>${s}</dd></div>
          <div class="wide"><dt>Class</dt><dd>${cl}</dd></div>
        </dl>
      </div>
      <span class="idc-chip" aria-hidden="true"></span>
    </div>
    <div class="idc-foot"><span class="idc-sig">${n.split(" ")[0]} ${n.split(" ")[1][0]}.</span><span class="idc-bc" aria-hidden="true"></span></div>
    <span class="idc-seal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>Background<br>checked</span>
    <span class="idc-holo" aria-hidden="true"></span>
  </div>
</article>`).join("");
  gsap.fromTo(".idc", { y: 90, rotateX: 25, opacity: 0, transformPerspective: 1200 }, { y: 0, rotateX: 0, opacity: 1, duration: 1, stagger: .12, ease: "power3.out",
    scrollTrigger: { trigger: "#labels", start: "top 80%", once: true }, clearProps: "transform,opacity",
    onComplete: () => gsap.fromTo(".idc-seal", { scale: 2.4, opacity: 0, rotate: 0 }, { scale: 1, opacity: 1, rotate: -10, duration: .45, stagger: .12, ease: "back.out(2)" }) });
  if (FINE) $$(".idc").forEach(card => {
    const inner = $(".idc-in", card);
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", nx * 100 + "%"); card.style.setProperty("--my", ny * 100 + "%");
      gsap.to(inner, { rotationY: (nx - .5) * 16, rotationX: -(ny - .5) * 12, y: -8, transformPerspective: 1000, duration: .4, ease: "power2.out" });
    });
    card.addEventListener("pointerleave", () => gsap.to(inner, { rotationY: 0, rotationX: 0, y: 0, duration: .9, ease: "elastic.out(1,.5)" }));
  });

  // the road so far: the section pins and the years roll past our truck (desktop); a plain list on phones
  const road = $("#abRoad"), track = $("#abTrack"), truck = $("#abTruck"), stops = $$(".ab-stop", track);
  const mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", () => {
    // travel until the last card (2026) has fully passed the truck's nose, not just the screen edge
    const dist = () => { const last = stops[stops.length - 1]; return last.offsetLeft + 60 - (truck.offsetLeft + truck.offsetWidth * .55); };
    const st = { p: 0 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: road, start: "top top", end: () => "+=" + dist() * 1.18, pin: true, scrub: .6, invalidateOnRefresh: true,
      onUpdate: s => {
        st.p = s.progress;
        $$(".ab-wheel", truck).forEach(w => { w.style.transform = `rotate(${s.progress * 2400}deg)`; });
        const tx = truck.getBoundingClientRect(), cx = tx.left + tx.width * .55;
        stops.forEach(sp => { const r = sp.getBoundingClientRect(); sp.classList.toggle("on", r.left < cx); });
        $("#abYear").textContent = (stops.filter(s => s.classList.contains("on")).pop() || stops[0]).dataset.y;
      } } });
    tl.to(track, { x: () => -dist(), ease: "none", duration: 1 }).to({}, { duration: .18 }); // short hold on "Your move, next."
    return () => { stops.forEach(s => s.classList.remove("on")); };
  });
  // phones: a vertical road; its line fills with yellow as you scroll and each year lights up when reached
  mm.add("(max-width: 899px)", () => {
    let line = $(".ab-mline", track);
    if (!line) { track.insertAdjacentHTML("afterbegin", '<span class="ab-mline" aria-hidden="true"><i></i></span>'); line = $(".ab-mline", track); }
    const fit = () => { const a = stops[0], b = stops[stops.length - 1]; line.style.top = (a.offsetTop + 38) + "px"; line.style.height = (b.offsetTop - a.offsetTop) + "px"; };
    fit(); ScrollTrigger.addEventListener("refreshInit", fit);
    const fill = gsap.fromTo($("i", line), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: line, start: "top 60%", end: "bottom 60%", scrub: .4 } });
    const sts = stops.map(sp => ScrollTrigger.create({ trigger: sp, start: "top+=38 60%", onEnter: () => sp.classList.add("on"), onLeaveBack: () => sp.classList.remove("on") }));
    return () => { ScrollTrigger.removeEventListener("refreshInit", fit); fill.scrollTrigger?.kill(); fill.kill(); sts.forEach(t => t.kill()); line.remove(); stops.forEach(sp => sp.classList.remove("on")); };
  });

  // the founder's note signature writes itself
  const sig = $(".ab-sig path");
  if (sig) { const L = sig.getTotalLength(); gsap.fromTo(sig, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2, ease: "power1.inOut", scrollTrigger: { trigger: sig, start: "top 85%", once: true } }); }
}

/* =========================================================
   ONE SERVICE PAGE
   ========================================================= */
if (PAGE === "service") {
  // included items tick in one by one, steps draw their connecting road
  gsap.from(".si-i", { y: 30, opacity: 0, stagger: .07, duration: .7, ease: "power3.out", scrollTrigger: { trigger: ".si-grid", start: "top 82%", once: true } });
  gsap.fromTo(".st-line i", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".st-grid", start: "top 75%", end: "bottom 60%", scrub: .5 } });
  gsap.from(".st", { y: 40, opacity: 0, stagger: .12, duration: .8, ease: "power3.out", scrollTrigger: { trigger: ".st-grid", start: "top 80%", once: true } });
  // FAQ: the same truck reveal as the home page
  const fqs = $$(".fq");
  // each answer gets a little road: when a question opens, our truck drives across and the answer appears behind it
  fqs.forEach(d => { const a = $(".fq-a", d); a.insertAdjacentHTML("afterbegin", '<div class="fq-road" aria-hidden="true"><img class="fq-truck" src="img/truck-side-sm.webp" alt=""></div>'); });
  function fqToggle(d, open) {
    const a = $(".fq-a", d), p = $("p", a), truck = $(".fq-truck", a), road = $(".fq-road", a);
    gsap.killTweensOf([a, p, truck]);
    if (open) {
      d.open = true;
      const w = road.offsetWidth || 600;
      gsap.timeline()
        .fromTo(a, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: .45, ease: "power3.out" })
        .set(p, { clipPath: "inset(0% 100% 0% 0%)" }, 0)
        .fromTo(truck, { x: -110 }, { x: w + 20, duration: 1.15, ease: "power2.inOut" }, .15)
        .fromTo(p, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "power2.inOut" }, .22)
        .set(p, { clearProps: "clipPath" });
    } else {
      gsap.to(a, { height: 0, opacity: 0, duration: .35, ease: "power2.inOut", onComplete: () => { d.open = false; gsap.set(a, { clearProps: "height,opacity" }); } });
    }
    d.classList.toggle("on", open);
  }
  fqs.forEach(d => $("summary", d).addEventListener("click", e => {
    e.preventDefault();
    const open = !d.classList.contains("on");
    fqs.forEach(o => { if (o !== d && o.classList.contains("on")) fqToggle(o, false); });
    fqToggle(d, open);
  }));
  // the first answer opens (with its truck) when the FAQ comes into view
  ScrollTrigger.create({ trigger: "#faqList", start: "top 70%", once: true, onEnter: () => fqToggle(fqs[0], true) });
  // other services: cards lean toward the cursor
  if (FINE) $$(".os-card").forEach(c => tilt(c, 6, 6));
}

/* =========================================================
   CONTACT
   ========================================================= */
if (PAGE === "contact") {
  // open / closed right now, on Denver time
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Denver" }));
  const day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  const open = day !== 0 ? h >= 7 && h < 20 : false;
  $$("[data-open]").forEach(el => {
    el.classList.toggle("shut", !open);
    $("b", el).textContent = open ? "Open now" : "Closed now";
    $("span", el).textContent = open ? `until 8pm · replies in about 15 min` : (day === 6 && h >= 20 || day === 0 ? "back Monday 7am · leave a note below" : "back at 7am · leave a note below");
  });
  $$(".hrs li").forEach(li => li.classList.toggle("today", +li.dataset.d === day));

  // topic dropdown (same branded style as the booking label)
  const tSel = $("#cTopic"), tBtn = $("#tBtn"), tList = $("#tList"), tTxt = $("#tTxt");
  const TOPICS = [["Get a quote", "price & dates"], ["Change my booking", "date, time, address"], ["Storage", "vaults & access"], ["Damage claim", "we answer in 24h"], ["Join the crew", "we're hiring"], ["Something else", ""]];
  tSel.innerHTML = `<option value="">Choose…</option>` + TOPICS.map(([t]) => `<option>${t}</option>`).join("");
  tList.innerHTML = TOPICS.map(([t, n]) => `<li role="option" data-v="${t}" tabindex="-1"><b>${t}</b><small>${n}</small></li>`).join("");
  const tItems = $$("li", tList);
  const tSync = () => { tTxt.textContent = tSel.value || "Choose a topic"; tBtn.classList.toggle("set", !!tSel.value); tItems.forEach(li => li.setAttribute("aria-selected", li.dataset.v === tSel.value)); };
  const tOpen = o => { tList.hidden = !o; tBtn.setAttribute("aria-expanded", o); if (o) { gsap.fromTo(tList, { y: -8, opacity: 0, scale: .97 }, { y: 0, opacity: 1, scale: 1, duration: .28, ease: "power3.out" }); gsap.from(tItems, { x: -10, opacity: 0, stagger: .03, duration: .25 }); (tItems.find(li => li.dataset.v === tSel.value) || tItems[0]).focus(); } };
  tBtn.addEventListener("click", e => { e.preventDefault(); tOpen(tList.hidden); });
  tItems.forEach(li => {
    li.addEventListener("click", e => { e.preventDefault(); tSel.value = li.dataset.v; tSel.closest(".cf-f").classList.remove("bad"); tSync(); tOpen(false); tBtn.focus(); });
    li.addEventListener("keydown", e => {
      const k = tItems.indexOf(li);
      if (e.key === "ArrowDown") { e.preventDefault(); tItems[Math.min(tItems.length - 1, k + 1)].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); tItems[Math.max(0, k - 1)].focus(); }
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); li.click(); }
      if (e.key === "Escape") { tOpen(false); tBtn.focus(); }
    });
  });
  document.addEventListener("click", e => { if (!e.target.closest(".cf-dd") && !tList.hidden) tOpen(false); });
  // ?topic=careers etc. preselects the topic (used by "Join the crew" links)
  const want = { careers: "Join the crew", storage: "Storage", quote: "Get a quote", claim: "Damage claim", booking: "Change my booking" }[new URLSearchParams(location.search).get("topic")];
  if (want) tSel.value = want;
  tSync();

  // preferred reply chips
  $$(".cf-pref button").forEach(b => b.addEventListener("click", () => { $$(".cf-pref button").forEach(x => x.setAttribute("aria-pressed", x === b)); }));

  // send: the note folds into an envelope, drops into a box, the box gets taped shut
  const cf = $("#cf");
  $$("input,textarea", cf).forEach(el => el.addEventListener("input", () => el.closest(".cf-f")?.classList.remove("bad")));
  cf.addEventListener("submit", e => {
    e.preventDefault();
    const bad = [];
    const chk = (el, ok) => { el.closest(".cf-f").classList.toggle("bad", !ok); if (!ok) bad.push(el.id === "cTopic" ? tBtn : el); };
    chk($("#cName"), $("#cName").value.trim().length > 1);
    const reach = $("#cReach").value.trim();
    chk($("#cReach"), /\S+@\S+\.\S+/.test(reach) || reach.replace(/\D/g, "").length >= 10);
    chk(tSel, !!tSel.value);
    chk($("#cMsg"), $("#cMsg").value.trim().length > 4);
    if (bad.length) { $("#cErr").textContent = "Please fill in the highlighted fields."; gsap.fromTo(cf, { x: -10 }, { x: 0, duration: .5, ease: "elastic.out(1,.3)" }); bad[0].focus(); return; }
    $("#cErr").textContent = "";
    $("#cfWho").textContent = $("#cName").value.trim().split(/\s+/)[0];
    const pref = $(".cf-pref [aria-pressed='true']")?.textContent || "Call";
    $("#cfHow").textContent = pref === "Email" ? "an email" : pref === "Text" ? "a text" : "a call";
    const sent = $("#cfSent"), fields = $(".cf-fields");
    gsap.timeline()
      .to(fields, { opacity: 0, y: -10, duration: .3 })
      // the note's place is taken by the parcel, at the same height, so nothing jumps and no gap is left
      .add(() => { sent.style.minHeight = fields.offsetHeight + "px"; cf.classList.add("sent"); sent.hidden = false; gsap.set(".cfs-txt > *", { opacity: 0, y: 20 }); })
      .fromTo(".cfs-env", { y: -140, rotate: -14, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: .7, ease: "bounce.out" })
      .to(".cfs-env", { y: 70, scale: .55, opacity: 0, duration: .45, ease: "power2.in" }, "+=.15")
      // the open box squashes a little as the note lands, then it is shown closed and taped
      .to(".cfs-open", { scaleY: .94, duration: .12, yoyo: true, repeat: 1, transformOrigin: "50% 100%" })
      .to(".cfs-open", { opacity: 0, duration: .3 }, "+=.05")
      .fromTo(".cfs-closed", { opacity: 0, scale: .96, y: -6 }, { opacity: 1, scale: 1, y: 0, duration: .45, ease: "back.out(2)" }, "<")
      .fromTo(".cfs-stamp", { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, rotate: -8, duration: .3, ease: "back.out(3)" })
      .to(".cfs-txt > *", { y: 0, opacity: 1, stagger: .08, duration: .45, ease: "power3.out" }, "+=.15");
  });
  $("#cfAgain").addEventListener("click", () => {
    cf.reset(); tSync();
    $$(".cf-pref button").forEach((x, k) => x.setAttribute("aria-pressed", k === 0));
    gsap.set([".cfs-env", ".cfs-open", ".cfs-closed", ".cfs-stamp", ".cfs-txt > *"], { clearProps: "all" });
    $("#cfSent").hidden = true; cf.classList.remove("sent");
    gsap.fromTo(".cf-fields", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 });
  });
}

/* ---------- arrive: honour #anchors from other pages ---------- */
addEventListener("load", () => {
  ScrollTrigger.refresh();
  if (INHASH && $(INHASH)) setTimeout(() => goTo(INHASH), 450); else { scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true, force: true }); }
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => ScrollTrigger.refresh(), 250); });
})();
