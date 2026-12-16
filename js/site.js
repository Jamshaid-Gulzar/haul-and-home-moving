/* Haul & Home Moving Co. — home page behaviour */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const q = new URLSearchParams(location.search);
// arriving from another page with a #section: the preloader plays as usual, then we scroll there
const INHASH = /^#[\w-]+$/.test(location.hash) ? location.hash : "";
// truck preloader on every load/reload; only when we arrive by clicking one of our own links does the
// yellow wipe play instead (the <head> script marks that case with html.from-nav)
const FROMNAV = document.documentElement.classList.contains("from-nav");
const NOINTRO = q.has("nointro") || FROMNAV;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = () => innerWidth <= 640;
const money = n => "$" + Math.round(n).toLocaleString("en-US");
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
scrollTo(0, 0);
addEventListener("beforeunload", () => scrollTo(0, 0));
addEventListener("load", () => {
  scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true, force: true });
  if (INHASH && (NOINTRO || RM) && $(INHASH)) setTimeout(() => { ScrollTrigger.refresh(); goTo(INHASH); }, 500);
});
/* page change: yellow wipe over the page before leaving for another page */
const pgx = $("#pgx");
addEventListener("pageshow", e => { if (e.persisted && pgx) pgx.classList.remove("out"); });
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || !pgx || RM || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
  const href = a.getAttribute("href");
  if (/^(#|tel:|mailto:|sms:)/.test(href) || a.origin !== location.origin) return;
  e.preventDefault();
  pgx.classList.add("out");
  try { sessionStorage.setItem("hh-nav", "1"); } catch (err) {}
  setTimeout(() => { location.href = a.href; }, 520);
});

gsap.registerPlugin(ScrollTrigger);

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!RM && window.Lenis) {
  lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
function goTo(target) {
  const el = typeof target === "string" ? $(target) : target;
  if (!el) return;
  const st = ScrollTrigger.getAll().find(s => s.pin && s.trigger === el);
  const y = (st ? st.start : el.getBoundingClientRect().top + scrollY) - (el.id === "top" ? 0 : 64);
  const dist = Math.abs(y - scrollY), dur = Math.min(3, .9 + dist / 3500);
  // while a link is scrolling the page, the hero's step-snapping stays out of the way
  navLock = true; clearTimeout(navT); navT = setTimeout(() => { navLock = false; }, dur * 1000 + 400);
  if (lenis) lenis.scrollTo(Math.max(0, y), { duration: dur, easing: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 });
  else scrollTo({ top: y, behavior: "smooth" });
}
let navLock = false, navT;
document.addEventListener("click", e => {
  const a = e.target.closest("a[data-go], a[href^='#']");
  if (!a) return;
  const href = a.getAttribute("href");
  if (!href || href === "#") return;
  e.preventDefault();
  closeMenu();
  if (a.dataset.svc) presetService(a.dataset.svc);
  if (href === "#book") { openBooking(e); return; }
  goTo(href === "#top" ? document.body : href);
});

/* ---------- toast ---------- */
const toastEl = $("#toast"); let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2600); }
// desktop: tel/mailto copy the value instead of opening nothing
document.addEventListener("click", e => {
  const a = e.target.closest("a[href^='tel:'],a[href^='mailto:']");
  if (!a || matchMedia("(pointer:coarse)").matches) return;
  e.preventDefault();
  const v = a.getAttribute("href").replace(/^(tel|mailto):/, "");
  navigator.clipboard?.writeText(v).then(() => toast("Copied " + v), () => toast(v));
});

/* ---------- header + mobile menu ---------- */
const hd = $("#hd"), burger = $("#burger"), mnav = $("#mnav"), mbar = $("#mbar");
let lastY = 0;
function onScroll() {
  const y = scrollY;
  hd.classList.toggle("solid", y > 30);
  hd.classList.toggle("hide", y > 500 && y > lastY && !mnav.classList.contains("open"));
  lastY = y;
}
addEventListener("scroll", onScroll, { passive: true });
function closeMenu() { mnav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); mnav.setAttribute("aria-hidden", "true"); document.body.classList.remove("locked"); lenis?.start(); }
burger.addEventListener("click", () => {
  const open = !mnav.classList.contains("open");
  if (!open) return closeMenu();
  mnav.classList.add("open"); burger.setAttribute("aria-expanded", "true"); mnav.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked"); lenis?.stop();
  gsap.from($$("a", mnav), { y: 30, opacity: 0, stagger: .05, duration: .5, delay: .15, ease: "power3.out" });
});
addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
// active nav link
$$(".nav a[href^='#']").forEach(a => {   // only in-page links; the menu also holds page links and a tel: link
  const href = a.getAttribute("href"); if (href.length < 2) return;
  const sec = $(href);
  if (sec) ScrollTrigger.create({ trigger: sec, start: "top 50%", end: "bottom 50%", onToggle: s => a.classList.toggle("on", s.isActive) });
});
// mobile bar hides over sections that already have their own main action
["#hero", "#quote", ".ft2"].forEach(s => ScrollTrigger.create({ trigger: s, start: s === "#hero" ? "top top" : "top 85%", end: "bottom 15%", onToggle: st => mbar.classList.toggle(`h-${s.replace(/\W/g, "")}`, st.isActive) }));
ScrollTrigger.addEventListener("refresh", () => {});
setInterval(() => mbar.classList.toggle("hide", /\bh-/.test(mbar.className) || scrollY < 300), 250);

/* ---------- split headings into words ---------- */
$$(".hx").forEach(h => {
  const walk = node => {
    [...node.childNodes].forEach(n => {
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
  };
  walk(h);
});
function revealHeads(scope, immediate) {
  $$(".hx", scope).forEach(h => {
    const words = $$(".w>span", h);
    const tw = { yPercent: 110, rotate: 4, duration: .9, stagger: .06, ease: "power4.out" };
    if (immediate) gsap.from(words, { ...tw, delay: .1 });
    else gsap.from(words, { ...tw, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
  });
}

/* =========================================================
   1. HERO — three real photos, wiped by scroll
   ========================================================= */
const hsSteps = $$("#hsSteps li");
const LIVE = [["Truck 12 · Loading at 1420 Elm St.", "7:52 AM"], ["Truck 12 · I-70 W, 41 mi to go", "7:46 PM"], ["Truck 12 · Unloading at 88 Aspen Ct.", "Day 2 · 9:30 AM"]];
let liveI = 0, heroTxtI = 0;
// headline + paragraph for each stage: words slide out upward, new ones rise in
const hVars = $$("#hh .hv"), lVars = $$("#ll .lv");
hVars.forEach((v, k) => { if (k) gsap.set($$(".w>span", v), { yPercent: 110 }); });
lVars.forEach((v, k) => { if (k) gsap.set(v, { autoAlpha: 0 }); });
let txtTl = null;
function swapHeroText(i) {
  const prev = heroTxtI; heroTxtI = i;
  if (txtTl) txtTl.kill();
  txtTl = gsap.timeline();
  hVars.forEach((v, k) => {
    const w = $$(".w>span", v);
    gsap.killTweensOf(w);
    if (k === prev && k !== i) txtTl.fromTo(w, { yPercent: gsap.getProperty(w[0], "yPercent") }, { yPercent: -110, rotate: -3, duration: .32, stagger: .025, ease: "power2.in" }, 0).set(w, { yPercent: 110 });
    else if (k !== i) gsap.set(w, { yPercent: 110, rotate: 0 });
  });
  txtTl.fromTo($$(".w>span", hVars[i]), { yPercent: 110, rotate: 4 }, { yPercent: 0, rotate: 0, duration: .7, stagger: .05, ease: "power4.out", immediateRender: true }, .15);
  lVars.forEach((v, k) => {
    gsap.killTweensOf(v);
    if (k === prev && k !== i) txtTl.to(v, { autoAlpha: 0, y: -12, filter: "blur(4px)", duration: .28, ease: "power2.in" }, 0);
    else if (k !== i) gsap.set(v, { autoAlpha: 0 });
  });
  txtTl.fromTo(lVars[i], { autoAlpha: 0, y: 16, filter: "blur(4px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: .55, ease: "power3.out", immediateRender: false }, .22);
  hVars.forEach((v, k) => v.setAttribute("aria-hidden", k === i ? "false" : "true"));
  lVars.forEach((v, k) => v.setAttribute("aria-hidden", k === i ? "false" : "true"));
}
function setStage(i, p) {
  hsSteps.forEach((s, k) => { s.classList.toggle("on", k <= i); s.style.setProperty("--p", (k < i ? 100 : k === i ? p * 100 : 0) + "%"); });
  if (i !== heroTxtI) swapHeroText(i);
  if (i !== liveI) {
    liveI = i;
    const t = $("#hsLiveT"), c = $("#hsLiveC");
    gsap.to([t, c], { opacity: 0, y: -6, duration: .15, overwrite: true, onComplete: () => { t.textContent = LIVE[i][0]; c.textContent = LIVE[i][1]; gsap.fromTo([t, c], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .3 }); } });
  }
}
const heroState = window.heroState = window.heroState || { p: 0 };
function buildHero() {
  const tl = gsap.timeline({ defaults: { ease: "none" } });
  tl.to(heroState, { p: 1, duration: 3.4 });
  return tl;
}
const heroTl = buildHero();
heroTl.eventCallback("onUpdate", () => {
  const p = heroState.p;
  if (p < .4) setStage(0, p / .4); else if (p < .82) setStage(1, (p - .4) / .42); else setStage(2, Math.min(1, (p - .82) / .18));
});
heroTl.pause();
let heroST;
// the hero plays in three steps: packed -> loaded -> driven and unloaded.
// a small scroll inside the hero glides on to the next step by itself.
const HERO_STOPS = [0, .14, .43, 1];
function setupHeroPin() {
  // phones: no pinned scroll story, the hero is a normal first screen (first scene, scrolls away like any section)
  if (mobile()) { heroTl.pause(0); return; }
  let dir = 1, gliding = false;
  heroST = ScrollTrigger.create({
    trigger: "#hero", start: "top top", end: () => "+=" + (mobile() ? 1.4 : 1.8) * innerHeight,
    pin: true, scrub: .6, animation: heroTl, anticipatePin: 1,
    onUpdate: st => { if (!gliding) dir = st.direction; }
  });
  ScrollTrigger.addEventListener("scrollEnd", () => {
    if (!heroST || gliding || navLock) return;
    const p = heroST.progress;
    if (p <= 0 || p >= 1 || HERO_STOPS.some(s => Math.abs(s - p) < .004)) return;
    const target = dir > 0 ? HERO_STOPS.find(s => s > p) : [...HERO_STOPS].reverse().find(s => s < p);
    const y = heroST.start + target * (heroST.end - heroST.start);
    const dur = Math.abs(target - p) > .3 ? 2.4 : 1.3;
    gliding = true;
    const done = () => { gliding = false; };
    if (lenis) lenis.scrollTo(y, { duration: dur, easing: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, onComplete: done });
    else { scrollTo({ top: y, behavior: "smooth" }); setTimeout(done, dur * 1000); }
  });
}
// first photo settles in like a camera move
function heroKenBurns() { gsap.fromTo(".s1 .kb", { scale: 1.18 }, { scale: 1, duration: 2.6, ease: "power3.out" }); }

/* hero ZIP form */
$("#zipForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = $("#zFrom").value.trim(), t = $("#zTo").value.trim(), err = $("#zipErr");
  if (!/^\d{5}$/.test(f) || !/^\d{5}$/.test(t)) { err.textContent = "Please enter two 5-digit ZIP codes."; gsap.fromTo("#zipForm", { x: -8 }, { x: 0, duration: .4, ease: "elastic.out(1,.3)" }); return; }
  err.textContent = "";
  $("#bFrom").value = f; $("#bTo").value = t;
  const long = f.slice(0, 3) !== t.slice(0, 3) && !(isDenver(f) && isDenver(t));
  setMode(long ? "long" : "local");
  if (long) { const mi = Math.min(2000, Math.max(100, Math.round(Math.abs(+f - +t) / 40 / 50) * 50 || 900)); $("#qtMiles").value = mi; updMiles(); }
  toast(long ? "Long-distance move: add your items" : "Local move: add your items");
  goTo("#quote");
});
$$("#zFrom,#zTo").forEach(i => i.addEventListener("input", () => { i.value = i.value.replace(/\D/g, "").slice(0, 5); }));
const isDenver = z => /^80[0-6]/.test(z);

/* =========================================================
   2. SERVICES — our truck rides; services roll past underneath
   ========================================================= */
const svState = window.svState = window.svState || { p: 0 };
function setupServices() {
  const track = $("#svTrack"), big = $(".sv-big"), ground = $("#svGround"), cols = $$(".sv-col"), num = $("#svN");
  const rigs = [$("#svTruck")];
  const truck = () => rigs[0];
  const svWheels = $$(".sv-wheel");
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  // the truck drives from its start spot to the right edge (same margin on both sides)
  const drive = () => { const t = truck(); gsap.set(rigs, { x: 0 }); const l = t.getBoundingClientRect().left; return Math.max(0, innerWidth - t.offsetWidth - 2 * l); };
  const tl = gsap.timeline({ defaults: { ease: "none" } });
  tl.to(svState, { p: 1, duration: 1 }, 0)
    .fromTo(track, { x: 0 }, { x: () => -dist(), duration: 1 }, 0)
    .fromTo(rigs, { x: 0 }, { x: () => drive(), duration: 1, ease: "power1.inOut" }, 0)
    .fromTo(big, { x: () => innerWidth * .35 }, { x: () => -(big.scrollWidth - innerWidth * .95), duration: 1 }, 0);
  tl.eventCallback("onUpdate", () => { mark(); gsap.set(svWheels, { rotation: svState.p * 2600 }); });
  const mark = () => {
    // a service lights up once the front of the truck reaches it
    const line = truck().getBoundingClientRect().right;
    let n = 0;
    cols.forEach(c => { const on = c.getBoundingClientRect().left < line - 20; c.classList.toggle("on", on); if (on) n++; });
    num.textContent = String(Math.max(1, n)).padStart(2, "0");
    ground.style.setProperty("--road", (-svState.p * 2600) + "px");
  };
  ScrollTrigger.create({
    trigger: "#services", start: "top top", end: () => "+=" + Math.max(innerHeight * 1.6, dist() * 1.2),
    pin: ".sv-pin", scrub: .7, animation: tl, invalidateOnRefresh: true, anticipatePin: 1, onRefresh: mark
  });
  $("#svTruck")?.addEventListener("load", () => ScrollTrigger.refresh());
  gsap.from(".sv-intro > *", { y: 30, opacity: 0, stagger: .1, duration: .8, ease: "power3.out", scrollTrigger: { trigger: "#services", start: "top 70%", once: true } });
}

/* =========================================================
   3. PRICE — three simple choices, one live price
   ========================================================= */
const QS = {
  studio: { name: "Studio", truck: "10 ft", crew: 2, hrs: [2, 3], long: 1290, perMi: .9, pack: 180, book: "Studio" },
  1: { name: "1 bedroom", truck: "16 ft", crew: 2, hrs: [3, 4], long: 1690, perMi: 1.1, pack: 260, book: "1 bedroom" },
  2: { name: "2 bedrooms", truck: "16 ft", crew: 3, hrs: [4, 6], long: 2290, perMi: 1.5, pack: 420, book: "2 bedroom" },
  3: { name: "3 bedrooms", truck: "20 ft", crew: 3, hrs: [6, 8], long: 3190, perMi: 2, pack: 640, book: "3 bedroom" },
  4: { name: "4+ bedrooms", truck: "26 ft", crew: 4, hrs: [7, 10], long: 4190, perMi: 2.6, pack: 880, book: "4+ bedroom" },
  office: { name: "Office", truck: "26 ft", crew: 4, hrs: [6, 9], long: 4490, perMi: 2.6, pack: 950, book: "Office" }
};
let qsSize = "2", mode = "local", estimateText = "", lastPrice = 0;
const priceEl = $("#qtPrice");
function setMode(m) {
  mode = m;
  $$(".qs-mode button").forEach(b => { const on = b.dataset.mode === m; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
  $("#qsMiles").hidden = m !== "long";
  calc();
}
function updMiles() { $("#qtMilesV").textContent = (+$("#qtMiles").value).toLocaleString() + " miles"; calc(); }
$$(".qs-mode button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
$("#qtMiles").addEventListener("input", updMiles);
$$(".qs-tile").forEach(t => t.addEventListener("click", () => {
  qsSize = t.dataset.size;
  $$(".qs-tile").forEach(x => x.classList.toggle("on", x === t));
  gsap.fromTo($("svg", t), { scale: .7, rotate: -10 }, { scale: 1, rotate: 0, duration: .5, ease: "back.out(2.5)" });
  calc();
}));
$$(".qs-extras input").forEach(i => i.addEventListener("change", calc));
function calc() {
  const S = QS[qsSize], extras = $$(".qs-extras input:checked").map(i => i.value);
  let lo, hi, time;
  if (mode === "local") {
    const rate = 129 + (S.crew - 2) * 45;
    lo = rate * S.hrs[0]; hi = rate * S.hrs[1]; time = `${S.hrs[0]}–${S.hrs[1]} hrs`;
  } else {
    const mi = +$("#qtMiles").value;
    lo = S.long + mi * S.perMi; hi = lo * 1.12; time = `${Math.max(1, Math.ceil(mi / 450))}–${Math.max(2, Math.ceil(mi / 450) + 1)} days`;
  }
  if (extras.includes("Packing")) { lo += S.pack; hi += S.pack * 1.15; }
  if (extras.includes("Piano")) { lo += 295; hi += 295; }
  lo = Math.round(lo / 10) * 10; hi = Math.round(hi / 10) * 10;
  $("#qsTruck").textContent = S.truck;
  $("#qtCrew").textContent = S.crew + " movers";
  $("#qtTime").textContent = time;
  $("#qtRange").textContent = `up to ${money(hi)} · fixed when you book${extras.includes("Storage") ? " · storage 1st month free" : ""}`;
  const o = { v: lastPrice };
  gsap.to(o, { v: lo, duration: .6, ease: "power2.out", onUpdate: () => priceEl.textContent = money(o.v) });
  gsap.fromTo(".qs-card", { "--glow": 1 }, { "--glow": 0, duration: .9 });
  lastPrice = lo;
  estimateText = `${S.name}, ${S.truck} truck, ${S.crew} movers · ${money(lo)} – ${money(hi)} (${mode === "local" ? "local" : $("#qtMiles").value + " mi"})${extras.length ? " + " + extras.join(", ") : ""}`;
}
$("#qtBook").addEventListener("click", e => {
  e.preventDefault();
  const est = $("#bEst"); est.hidden = false; est.innerHTML = `YOUR ESTIMATE · <b>${estimateText}</b>`;
  $("#bSize").value = QS[qsSize].book; $("#bSize").dispatchEvent(new Event("change"));
  $$(".qs-extras input:checked").forEach(i => { const cb = $(`#bSvc input[value="${i.value}"]`); if (cb) cb.checked = true; });
  openBooking(e);
});
calc();
gsap.from(".qs-tile", { y: 24, opacity: 0, stagger: .05, duration: .6, ease: "power3.out", scrollTrigger: { trigger: ".qs-tiles", start: "top 85%", once: true } });
gsap.from(".qs-card", { y: 50, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: ".qs-card", start: "top 88%", once: true } });

/* =========================================================
   4. MOVING DAY — the truck drives a road, stops light up
   ========================================================= */
const STOPS = [
  ["7:45 AM", "Your crew lead calls", "A heads-up call with names, faces and the exact arrival time."],
  ["8:00 AM", "Floors and doors covered", "Runners, door jamb pads and banister wrap go on before anything moves."],
  ["9:00 AM", "Wrap, pad, label", "Every piece of furniture gets padded. Every box gets scanned into your inventory."],
  ["11:30 AM", "Loaded and signed", "You walk the empty home with your crew lead and sign the inventory."],
  ["12:15 PM", "On the road", "You get a live GPS link. Same truck, same crew, no warehouse stop."],
  ["2:30 PM", "Placed room by room", "Boxes go to the right room. Beds and tables are rebuilt."],
  ["4:00 PM", "Final walk-through", "Nothing left on the truck, nothing scratched. Then you pay, not before."]
];
const HRS = [7.75, 8, 9, 11.5, 12.25, 14.5, 16];
const fmtTime = h => { const H = Math.floor(h), M = Math.round((h - H) * 60) % 60, ap = H >= 12 ? "PM" : "AM"; return `${((H + 11) % 12) + 1}:${String(M).padStart(2, "0")}<small>${ap}</small>`; };
function setupDay() {
  const stage = $("#d2Stage"), marks = $("#d2Marks"), truck = $("#d2Truck"), asphalt = $("#d2Asphalt"), road = $(".d2-road");
  const ALT = ["Crew lead in the cab calling ahead", "Floors and furniture protected", "A box being taped and labelled", "Movers loading the truck", "The truck on the highway", "Movers carrying boxes into the new home", "Keys handed over at the end"];
  stage.insertAdjacentHTML("beforeend", STOPS.map(([t, h], i) => `<figure class="ph" data-i="${i}"><span class="ph-tape"></span><div class="ph-img"><img src="img/step-${i + 1}.jpg" alt="${ALT[i]}" width="1000" height="750" loading="lazy"></div><figcaption><b>0${i + 1}</b><span>${h}</span><i>${t}</i></figcaption></figure>`).join(""));
  marks.innerHTML = STOPS.map(([t], i) => `<div class="d2-mark" data-i="${i}"><i></i><b>${t}</b></div>`).join("");
  $("#d2Prog").innerHTML = STOPS.map(() => "<i></i>").join("");
  const cards = $$(".ph", stage), mk = $$(".d2-mark", marks), ticks = $$("#d2Prog i"), floor = $(".d2-floor", stage);
  const tN = $("#d2N"), tT = $("#d2T"), tTitle = $("#d2Title"), tDesc = $("#d2Desc");
  const N = STOPS.length;
  const frontY = p => { const H = road.clientHeight; return H * (.9 - .8 * p); };
  const place = () => mk.forEach((m, i) => { m.style.top = frontY(i / N + .02) + "px"; });
  // a pile of photos: each step's photo lands on top, the last two stay visible underneath
  const TILT = [-3, 2.4, -1.6, 2.8, -2.4, 1.8, -1.2];
  const pose = (k, i) => {
    const d = i - k;
    if (d < 0) return { x: 160, y: 260, rotate: 14, scale: 1.04, opacity: 0, filter: "brightness(1)" };
    if (d > 2) return { x: -d * 16, y: d * 10, rotate: TILT[k], scale: .9, opacity: 0, filter: "brightness(.9)" };
    return { x: -d * 22, y: d * 12, rotate: TILT[k] - d * 1.5, scale: 1 - d * .035, opacity: 1, filter: `brightness(${1 - d * .06})` };
  };
  cards.forEach((c, k) => gsap.set(c, { ...pose(k, 0), zIndex: k + 1 }));
  const split = str => str.split(" ").map(w => `<span class="w"><span>${w}</span></span>`).join(" ");
  let cur = 0;
  function show(i) {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1, old = cards[cur], nu = cards[i];
    gsap.killTweensOf(cards); gsap.killTweensOf(floor);
    cards.forEach((c, k) => {
      if (k === i && dir > 0) {
        // the new photo is dealt onto the pile: it swings in, overshoots a touch and settles
        gsap.fromTo(c, { x: 180, y: 220, rotate: 16, scale: 1.08, opacity: 0, filter: "brightness(1)" },
          { ...pose(k, i), duration: 1, ease: "expo.out" });
      } else if (k === cur && dir < 0) {
        // scrolling back lifts the top photo off the pile
        gsap.to(c, { x: 200, y: -240, rotate: 12, opacity: 0, duration: .6, ease: "power3.in" });
      } else {
        gsap.to(c, { ...pose(k, i), duration: .7, ease: "power3.out" });
      }
    });
    gsap.fromTo(floor, { scaleX: .85, opacity: .5 }, { scaleX: 1, opacity: 1, duration: .8, ease: "expo.out" });
    // text: number, title words and description slide in
    tN.textContent = String(i + 1).padStart(2, "0"); tT.textContent = STOPS[i][0];
    tTitle.innerHTML = split(STOPS[i][1]); tDesc.textContent = STOPS[i][2];
    gsap.fromTo($$(".w>span", tTitle), { yPercent: 110 * dir }, { yPercent: 0, duration: .7, stagger: .05, ease: "power4.out" });
    gsap.fromTo([tDesc, tN], { y: 14 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .06, ease: "power3.out" });
    cur = i;
  }
  const roadImg = new Image(); roadImg.onload = () => road.classList.add("photo"); roadImg.src = "img/road-top.jpg";
  function progress(p) {
    const i = Math.min(N - 1, Math.floor(p * N));
    const th = truck.offsetHeight;
    gsap.set(truck, { y: frontY(p) - 4 });
    road.style.setProperty("--road", (p * 2600) + "px");
    mk.forEach((m, k) => m.classList.toggle("on", k <= i));
    ticks.forEach((t, k) => t.classList.toggle("on", k <= i));
    show(i);
    const f = p * N - i, h = HRS[i] + ((HRS[i + 1] ?? HRS[i] + .5) - HRS[i]) * Math.min(1, f);
    $("#dayTime").innerHTML = fmtTime(h);
    $("#dayOdo").textContent = (p * 18.9).toFixed(1).padStart(5, "0");
  }
  place(); progress(0);
  ScrollTrigger.create({
    trigger: "#day", start: "top top", end: () => "+=" + innerHeight * 4.2, pin: ".d2-pin", scrub: .5, anticipatePin: 1,
    onUpdate: st => progress(st.progress), onRefresh: st => { place(); progress(st.progress); }
  });
  // the box tilts a little toward the cursor
  if (matchMedia("(pointer:fine)").matches) {
    stage.addEventListener("pointermove", e => { const r = stage.getBoundingClientRect(); gsap.to(stage, { rotationY: ((e.clientX - r.left) / r.width - .5) * 12, rotationX: -((e.clientY - r.top) / r.height - .5) * 8, duration: .6, ease: "power2.out", transformPerspective: 1600 }); });
    stage.addEventListener("pointerleave", () => gsap.to(stage, { rotationY: 0, rotationX: 0, duration: .9, ease: "elastic.out(1,.5)" }));
  }
}

/* =========================================================
   6. CREW — shipping labels
   ========================================================= */
const CREW = [
  ["Marcus Reed", "Crew lead", "2014", "3,400+", "Pianos & antiques", "Class A · Lead", "HH-0142"],
  ["Diego Alvarez", "Packing lead", "2018", "2,100+", "Kitchens & fragile", "Class P · Packing", "HH-0287"],
  ["Dev Patel", "CDL driver", "2016", "1.1M safe mi", "Long distance", "CDL-B · Driver", "HH-0198"],
  ["Jordan Kim", "Mover", "2021", "900+", "Furniture assembly", "Class M · Mover", "HH-0451"]
];
$("#labels").className = "ids";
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
// cards are dealt in, then the seals stamp on
gsap.fromTo(".idc", { y: 90, rotateX: 25, opacity: 0, transformPerspective: 1200 }, { y: 0, rotateX: 0, opacity: 1, duration: 1, stagger: .12, ease: "power3.out",
  scrollTrigger: { trigger: "#labels", start: "top 80%", once: true }, clearProps: "transform,opacity",
  onComplete: () => gsap.fromTo(".idc-seal", { scale: 2.4, opacity: 0, rotate: 0 }, { scale: 1, opacity: 1, rotate: -10, duration: .45, stagger: .12, ease: "back.out(2)" }) });
// hover: holographic shine follows the cursor, card tilts toward it
if (matchMedia("(pointer:fine)").matches) $$(".idc").forEach(card => {
  const inner = $(".idc-in", card);
  card.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    card.style.setProperty("--mx", nx * 100 + "%"); card.style.setProperty("--my", ny * 100 + "%");
    gsap.to(inner, { rotationY: (nx - .5) * 16, rotationX: -(ny - .5) * 12, y: -8, transformPerspective: 1000, duration: .4, ease: "power2.out" });
  });
  card.addEventListener("pointerleave", () => gsap.to(inner, { rotationY: 0, rotationX: 0, y: 0, duration: .9, ease: "elastic.out(1,.5)" }));
});

/* =========================================================
   7. FRAGILE — wrap, box, stamp
   ========================================================= */
function setupFragile() {
  const cmp = $("#f2Cmp"), handle = $(".f2-handle", cmp), before = $(".f2-before", cmp), after = $(".f2-after", cmp);
  if (!cmp) return;
  // until a real "before" photo exists, show the same photo desaturated on that side
  const sameSrc = () => before.currentSrc && after.currentSrc && before.naturalWidth && before.naturalWidth === after.naturalWidth && before.naturalHeight === after.naturalHeight;
  const markSame = () => { if (sameSrc()) fetch(before.currentSrc, { method: "HEAD" }).then(r1 => fetch(after.currentSrc, { method: "HEAD" }).then(r2 => { if (r1.headers.get("content-length") === r2.headers.get("content-length")) before.classList.add("same"); })).catch(() => {}); };
  before.complete ? markSame() : before.addEventListener("load", markSame);
  const st = { pos: 100 };
  const items = $$(".f2-list li");
  const setPos = v => {
    st.pos = Math.max(0, Math.min(100, v)); cmp.style.setProperty("--pos", st.pos + "%"); handle.setAttribute("aria-valuenow", Math.round(st.pos));
    const done = (100 - st.pos) / 100;   // 0 = all "before", 1 = all packed
    items.forEach((li, k) => li.classList.toggle("on", done > (k + .5) / items.length * .92));
  };
  setPos(100);
  // scrolling wipes the photo from "before" to "packed"; the section holds still while it happens
  // phones: no pin (the text is taller than the screen); the photo wipes while it scrolls through view
  const wipeST = mobile()
    ? { trigger: cmp, start: "top 75%", end: "bottom 35%", scrub: .6 }
    : { trigger: "#fragile", start: "top top", end: () => "+=" + innerHeight * 1.2, pin: true, scrub: .6, anticipatePin: 1 };
  gsap.timeline({ scrollTrigger: wipeST })
    .to(st, { pos: 0, ease: "none", duration: 1, onUpdate: () => setPos(st.pos) });
  gsap.from(cmp, { clipPath: "inset(10% 10% 10% 10% round 24px)", opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: cmp, start: "top 80%", once: true } });
  gsap.from(".f2-list li", { x: -30, opacity: 0, stagger: .1, duration: .7, ease: "power3.out", scrollTrigger: { trigger: ".f2-list", start: "top 85%", once: true } });
  // guarantee numbers count up
  $$(".f2-stat b").forEach(b => {
    const to = +b.dataset.to, dec = +(b.dataset.dec || 0), pre = b.dataset.pre || "", suf = b.dataset.suf || "", o = { v: 0 };
    const fmt = v => b.dataset.fmt === "k" ? pre + Math.round(v).toLocaleString("en-US") : pre + v.toFixed(dec) + suf;
    gsap.to(o, { v: to, duration: 1.8, ease: "power3.out", onUpdate: () => b.textContent = fmt(o.v), scrollTrigger: { trigger: b, start: "top 88%", once: true } });
  });
  gsap.from(".f2-stat", { y: 40, opacity: 0, stagger: .12, duration: .8, ease: "power3.out", scrollTrigger: { trigger: ".f2-stats", start: "top 88%", once: true } });
}

/* =========================================================
   8. REVIEWS — receipts with drawn signatures
   ========================================================= */
const REV = [
  ["Priya S.", "Capitol Hill → Wash Park", 54, "Nov 22", "They wrapped my grandmother's china better than I ever could. Two hours faster than they quoted, and the price didn't change by a dollar.", "M10 40 C 20 5, 30 5, 34 30 S 50 50, 60 20 S 80 10, 90 34 L 110 22 C 120 14, 130 40, 150 24"],
  ["The Okafor family", "Aurora → Austin, TX", 212, "Oct 30", "Same truck, same three guys from Colorado to Texas. The GPS link meant I knew exactly when to get the keys. Nothing broke.", "M8 34 C 14 10, 36 8, 30 34 C 26 50, 50 44, 58 26 C 64 14, 74 18, 76 32 C 80 48, 100 18, 112 26 S 140 36, 160 18"],
  ["Daniel M.", "LoDo → Boulder", 88, "Oct 12", "Marcus took my piano down three flights like it was a pillow. Booked in 5 minutes on the site, they called back in 10.", "M12 30 L 30 12 L 34 42 C 40 20, 52 20, 56 34 S 70 44, 80 26 C 86 16, 96 22, 98 34 C 104 46, 120 20, 140 30"],
  ["Hannah & Theo", "Highlands → Lakewood", 131, "Sep 28", "Floors covered, beds rebuilt, every box in the right room. We ordered pizza at 3pm in a finished house.", "M10 36 C 18 14, 28 14, 30 36 M 30 26 L 48 26 M 48 12 C 46 30, 50 44, 56 40 C 70 30, 74 18, 86 30 S 110 44, 122 22 S 146 30, 158 26"],
  ["Rosa G.", "Denver → Phoenix, AZ", 176, "Sep 9", "They held our things in storage for 2 weeks while the new place closed, for free. Delivered the day we got the keys.", "M10 40 C 10 10, 40 10, 34 30 C 30 40, 20 40, 30 44 C 44 48, 52 20, 64 30 C 72 38, 80 30, 86 24 S 106 40, 120 30 S 140 14, 156 30"],
  ["Office of Kessler Law", "Office · 22 desks", 340, "Aug 16", "Moved our office on a Saturday. Monday at 8am every computer was plugged in and labelled. Wonderful.", "M8 30 L 20 14 L 22 42 M 22 28 L 38 14 M 26 30 L 40 44 C 52 20, 60 22, 66 34 S 82 44, 92 24 C 100 12, 114 30, 126 28 S 150 22, 160 30"]
];
// reviews ride on a convoy of our trucks that never stops (hover to pause and read)
const rvTrack = $("#rvTrack");
const truckHTML = ([n, route, items, date, txt]) => `<article class="rvt">
  <div class="rvt-body"><img src="img/pl-truck.webp" alt="" width="1222" height="471">
    <div class="rvt-box"><span class="rvt-stripes" aria-hidden="true"><i></i><i></i></span>
      <div class="rvt-txt"><p class="rvt-stars" aria-label="5 out of 5 stars">★★★★★ <small>5.0</small></p><q>${txt}</q>
        <p class="rvt-by"><b>${n}</b><span>${route} · ${date}</span></p></div></div></div>
  <img class="rvt-wheel rear" src="img/pl-wheel-rear.webp" alt=""><img class="rvt-wheel front" src="img/pl-wheel-front.webp" alt="">
</article>`;
rvTrack.innerHTML = REV.map(truckHTML).join("") + REV.map(truckHTML).join("").replace(/<article class="rvt">/g, '<article class="rvt" aria-hidden="true">');
gsap.from("#rvRoad", { opacity: 0, y: 40, duration: 1, ease: "power3.out", scrollTrigger: { trigger: "#rvRoad", start: "top 85%", once: true } });

/* =========================================================
   FAQ — smooth accordion, one open at a time
   ========================================================= */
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
gsap.from(".fq", { y: 30, opacity: 0, stagger: .07, duration: .7, ease: "power3.out", scrollTrigger: { trigger: "#faqList", start: "top 82%", once: true } });
gsap.from(".faq-card", { y: 40, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: ".faq-card", start: "top 90%", once: true } });

/* =========================================================
   Entrance animations shared by every section: labels, intros and CTAs
   ========================================================= */
// a plain IntersectionObserver (independent of pinned sections), so these can never get stuck hidden
const revealIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$("main > section:not(.hero):not(.svc2)").forEach(sec => {
  $$(":scope .kick, :scope .sec-head .sub, :scope .crew-cta, :scope .rv-cta, :scope .bk-perks li, :scope .bk-call", sec)
    .filter(el => !el.closest(".faq-card"))
    .forEach((el, k) => { el.classList.add("rv-in"); el.style.transitionDelay = (k % 4) * .07 + "s"; revealIO.observe(el); });
});
// backup for fast jumps (nav links): anything already above the bottom of the screen is shown
let revealRaf = 0;
addEventListener("scroll", () => { if (revealRaf) return; revealRaf = requestAnimationFrame(() => { revealRaf = 0; $$(".rv-in:not(.in)").forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .92) el.classList.add("in"); }); }); }, { passive: true });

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

/* footer: CTA card tilts a little toward the cursor */
if (matchMedia("(pointer:fine)").matches) {
  const ftc = $(".ft2-cta");
  ftc?.addEventListener("pointermove", e => { const r = ftc.getBoundingClientRect(); gsap.to(ftc, { rotationY: ((e.clientX - r.left) / r.width - .5) * 6, rotationX: -((e.clientY - r.top) / r.height - .5) * 6, transformPerspective: 1200, duration: .5 }); });
  ftc?.addEventListener("pointerleave", () => gsap.to(ftc, { rotationY: 0, rotationX: 0, duration: .8, ease: "elastic.out(1,.5)" }));
}

/* ---------- generic reveals ---------- */
$$(".ft2-cta, .ft2-grid > div").forEach(el =>
  gsap.from(el, { y: 30, opacity: 0, duration: .8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
gsap.from(".ft-word", { yPercent: 40, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".ft-word", start: "top 95%", once: true } });

/* ---------- order matters: pins top to bottom ---------- */
setupHeroPin();
setupServices();
setupDay();
setupFragile();
ScrollTrigger.sort();
$$("main > section:not(.hero)").forEach(sec => revealHeads(sec));
let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => ScrollTrigger.refresh(), 250); });

/* =========================================================
   PRELOADER
   ========================================================= */
/* =========================================================
   Micro-interactions: magnetic buttons, hero parallax, tilts
   ========================================================= */
const FINE = matchMedia("(pointer:fine)").matches && !RM;
if (FINE) {
  // buttons lean toward the cursor, then spring back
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
  document.addEventListener("pointerleave", () => { if (magBtn) release(magBtn); magBtn = null; });

  // hero photo drifts with the mouse, text moves the other way
  const tx = gsap.quickTo(".hero-txt", "x", { duration: 1.2, ease: "power3.out" }), ty = gsap.quickTo(".hero-txt", "y", { duration: 1.2, ease: "power3.out" });
  $("#hero").addEventListener("pointermove", e => {
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    tx(nx * 8); ty(ny * 6);
  });
  $("#hero").addEventListener("pointerleave", () => { tx(0); ty(0); });

  // 3D tilt for crew labels and the booking label
  const tilt = (el, max) => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      gsap.to(el, { rotationY: nx * max, rotationX: -ny * max, transformPerspective: 900, duration: .4, ease: "power2.out" });
    });
    el.addEventListener("pointerleave", () => gsap.to(el, { rotationY: 0, rotationX: 0, duration: .8, ease: "elastic.out(1,.5)" }));
  };
  tilt($("#lbl"), 6);

  // receipts: signature re-signs on hover
  $$(".rc").forEach(rc => rc.addEventListener("pointerenter", () => {
    const p = $(".rc-sig path", rc); if (!p) return;
    const L = p.getTotalLength();
    gsap.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1, ease: "power1.inOut", overwrite: true });
  }));
}
// route map: every city gets a slow radar pulse
$$(".city").forEach((g, i) => {
  const c = $("circle", g); if (!c) return;
  const p = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  p.setAttribute("cx", c.getAttribute("cx")); p.setAttribute("cy", c.getAttribute("cy")); p.setAttribute("r", c.getAttribute("r"));
  p.setAttribute("class", "pulse"); p.style.animationDelay = (i * .35 % 2.4) + "s";
  g.insertBefore(p, c);
});
// footer wordmark: letters hop one after another on hover
const ftw = $(".ft-word");
if (ftw) {
  ftw.innerHTML = [...ftw.textContent].map(ch => ch === " " ? " " : `<span class="ch">${ch === "&" ? "&amp;" : ch}</span>`).join("");
  ftw.addEventListener("pointerenter", () => gsap.fromTo($$(".ch", ftw), { y: 0 }, { y: -18, duration: .22, stagger: .035, yoyo: true, repeat: 1, ease: "power2.out", overwrite: true }));
}

function intro() {
  const heroIn = () => { heroKenBurns(); gsap.from([".hero-kick", ".ll", ".zip", ".trust", ".hs-live", ".hs-steps li", ".hd"], { y: 30, opacity: 0, duration: 1, stagger: .07, ease: "power3.out", clearProps: "transform,opacity" }); };
  if (NOINTRO || RM) { document.documentElement.classList.add("no-intro"); $("#pl").remove(); if (!RM) heroKenBurns(); return; }
  lenis?.stop(); document.body.classList.add("locked");
  // truck drives in, parks (logo paints on), then leaves once the page has loaded
  const pl = $("#pl"), bar = $("#plBar"), truck = $("#plTruck");
  $$(".lp-name span", pl).forEach((sp, i) => { sp.style.animationDelay = (.25 + i * .05) + "s"; });
  const PARK = 1250, LEAVE = 2700, t0 = performance.now();
  let loaded = document.readyState === "complete", gone = false;
  addEventListener("load", () => { loaded = true; });
  setTimeout(() => { loaded = true; }, 6000);
  setTimeout(() => { truck.style.animation = "none"; truck.style.transform = "translateX(0)"; pl.classList.add("parked"); }, PARK);
  // the bar fills on the compositor (transform), so main-thread work can't make it stutter
  requestAnimationFrame(() => { bar.style.transition = "transform " + (LEAVE / 1000) + "s cubic-bezier(.3,.1,.3,1)"; bar.style.transform = "scaleX(.92)"; });
  const waitLeave = setInterval(() => { if (loaded && performance.now() - t0 >= LEAVE) { clearInterval(waitLeave); leave(); } }, 100);
  function leave() {
    if (gone) return; gone = true;
    bar.style.transition = "transform .3s ease-out"; bar.style.transform = "scaleX(1)";
    pl.classList.add("leaving");
    setTimeout(() => {
      pl.classList.add("exit");
      document.body.classList.remove("locked"); lenis?.start();
      revealHeads($("#hh"), true); heroIn();
      if (INHASH && $(INHASH)) setTimeout(() => goTo(INHASH), 400);
    }, 450);
    setTimeout(() => pl.remove(), 1300);
  }
}
if (NOINTRO || RM) { revealHeads($("#hh"), true); }
document.fonts.ready.then(() => { ScrollTrigger.refresh(); });
intro();
})();
