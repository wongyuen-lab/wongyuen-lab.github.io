// CSS only hides [data-reveal] when this is set
document.documentElement.classList.add("js");

// ---- Matchbox (About): hover opens it, the Operator panel floats up ----
const box = document.getElementById("home-box");
const matchbox = document.getElementById("matchbox");
const panel = document.getElementById("operator");
let lastPointer = "mouse";
let closeTimer;

function setBox(open) {
  box.classList.toggle("is-open", open);
  matchbox.setAttribute("aria-expanded", String(open));
}
box.addEventListener("pointerenter", (e) => {
  if (e.pointerType === "mouse") { clearTimeout(closeTimer); setBox(true); }
});
box.addEventListener("pointerleave", (e) => {
  if (e.pointerType === "mouse") { closeTimer = setTimeout(() => setBox(false), 250); }
});
matchbox.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; });
matchbox.addEventListener("click", (e) => {
  if (e.detail > 0 && lastPointer === "mouse") return; // mouse is handled by hover
  setBox(!box.classList.contains("is-open"));
});
panel.addEventListener("click", (e) => { if (e.target.closest("a")) setBox(false); });
box.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) setBox(true); });
box.addEventListener("focusout", (e) => { if (!box.contains(e.relatedTarget)) setBox(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setBox(false); });
document.addEventListener("pointerdown", (e) => { if (!box.contains(e.target)) setBox(false); });

// ---- Lily: real bloom frames, scrubbed smoothly (bud -> open in ~3s) ----
const lily = document.getElementById("lily");
const canvas = document.getElementById("lily-canvas");
const ctx = canvas.getContext("2d");
const COLS = 7, FW = 420, FH = 391, FRAMES = 49, START = 2;
const sheet = new Image();
let lp = 0, ltarget = 0, lraf = 0, lprev = 0, lilyPointer = "mouse";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function drawLily() {
  const k = lp * lp * (3 - 2 * lp);               // gentle ease in/out
  const f = START + Math.round((0.35 * lp + 0.65 * k) * (FRAMES - 1 - START));
  ctx.clearRect(0, 0, FW, FH);
  ctx.drawImage(sheet, (f % COLS) * FW, Math.floor(f / COLS) * FH, FW, FH, 0, 0, FW, FH);
  lily.style.setProperty("--p", (0.35 * lp + 0.65 * k).toFixed(3));
}
function tick(t) {
  const dt = Math.min((t - lprev) / 1000, 0.05); lprev = t;
  const speed = ltarget > lp ? 1 / 3 : 1 / 2;      // open 3s, close 2s
  lp += Math.sign(ltarget - lp) * Math.min(Math.abs(ltarget - lp), speed * dt);
  drawLily();
  lraf = lp === ltarget ? 0 : requestAnimationFrame(tick);
}
function bloom(open) {
  ltarget = open ? 1 : 0;
  if (reduceMotion) { lp = ltarget; drawLily(); return; }
  if (!lraf) { lprev = performance.now(); lraf = requestAnimationFrame(tick); }
}
sheet.onload = drawLily;
sheet.src = "images/lily-bloom-sheet.webp";
const lilyHit = lily.querySelector(".lily-hit");
lilyHit.addEventListener("pointerdown", (e) => { lilyPointer = e.pointerType; });
lilyHit.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") bloom(true); });
lilyHit.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") bloom(false); });
lilyHit.addEventListener("click", (e) => { if (e.detail > 0 && lilyPointer === "mouse") return; bloom(ltarget === 0); });
lily.addEventListener("focus", () => { if (lily.matches(":focus-visible")) bloom(true); });
lily.addEventListener("blur", () => bloom(false));

// ---- Polaroid stack shuffle: top photo slides out right, tucks under the pile ----
const stack = document.getElementById("stack");
const shots = [...stack.querySelectorAll(".shot")];
const SLOTS = [            // rotation + small x/y offset (in %) for each place in the pile
  { x: 0,    y: 0,    r: -1.5 },
  { x: 3,    y: -1.8, r: 4 },
  { x: -3.2, y: -3.4, r: -5 },
  { x: 4.6,  y: -5,   r: 7 },
  { x: -4.2, y: -6.4, r: -8.5 },
];
const slot = (i) => SLOTS[Math.min(i, SLOTS.length - 1)];
const tf = (s) => `translate(${s.x}%, ${s.y}%) rotate(${s.r}deg)`;
let order = shots.slice();                       // order[0] is the top photo
let shuffling = false;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function settle() {
  order.forEach((el, i) => { el.style.transform = tf(slot(i)); el.style.zIndex = order.length - i; });
}
function shuffle() {
  if (shuffling || order.length < 2) return;
  shuffling = true;
  const D = calm ? 1 : 1000;
  const top = order[0], rest = order.slice(1), n = order.length;
  const anims = [];
  anims.push(top.animate([
    { transform: tf(slot(0)), offset: 0, easing: "cubic-bezier(.3,.7,.3,1)" },
    { transform: "translate(120%, -4%) rotate(18deg)", offset: 0.42, easing: "cubic-bezier(.5,0,.3,1)" },
    { transform: tf(slot(n - 1)), offset: 1 },
  ], { duration: D, fill: "forwards" }));
  rest.forEach((el, i) => {                      // the others move up one place at the same time
    anims.push(el.animate([{ transform: tf(slot(i + 1)) }, { transform: tf(slot(i)) }],
      { duration: D * 0.7, delay: D * 0.18, easing: "cubic-bezier(.22,.8,.3,1)", fill: "both" }));
  });
  setTimeout(() => {                              // while it is out to the side, send it to the bottom
    top.style.zIndex = 0;
    rest.forEach((el, i) => { el.style.zIndex = n - i; });
  }, D * 0.42);
  Promise.all(anims.map((a) => a.finished)).then(() => {
    order = rest.concat(top);
    settle();
    anims.forEach((a) => a.cancel());
    shuffling = false;
  }).catch(() => { shuffling = false; });
}
settle();
stack.addEventListener("click", shuffle);
stack.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shuffle(); } });
// a missing photo falls back to the silhouette
stack.querySelectorAll(".pol-photo img").forEach((img) => {
  const hide = () => { img.hidden = true; };
  if (img.complete && img.naturalWidth === 0) hide();
  img.addEventListener("error", hide);
});

// ---- Scroll reveal: same fade / rise / scale-up for every section ----
const io = new IntersectionObserver((entries) => {
  let n = 0;
  entries.filter((en) => en.isIntersecting).forEach((en) => {
    en.target.style.setProperty("--d", n++ * 110);   // soft stagger within a batch
    en.target.classList.add("is-visible");
    io.unobserve(en.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

// ---- One scrolling site: Home -> Page 2 -> Page 3 -> Page 4, plates open their details in place ----
const ROUTES = {
  home: { top: true }, "page-2": { page: "page-2" }, "page-3": { page: "page-3" }, contact: { page: "contact" },
  "learning-journey": { page: "page-2", detail: "learning-journey" }, academics: { page: "page-2", detail: "academics" },
  reflection: { page: "page-3", detail: "reflection" },
  "course-summary": { page: "page-3", detail: "course-summary" },
  "source-acknowledgement": { page: "page-3", detail: "source-acknowledgement" },
};
const pageEls = [...document.querySelectorAll(".page[data-page]")];
function replay(root) {            // re-run the reveal animation for what just appeared
  root.querySelectorAll("[data-reveal]").forEach((el) => { el.classList.remove("is-visible"); io.observe(el); });
}
let first = true;
function lookup(name) {            // fixed routes, or any generated .detail[data-route] (e.g. talks)
  if (ROUTES[name]) return ROUTES[name];
  const d = name && [...document.querySelectorAll(".detail[data-route]")].find((x) => x.dataset.route === name);
  const pg = d && d.closest(".page[data-page]");
  return pg ? { page: pg.id, detail: name } : null;
}
function route() {
  const r = lookup(location.hash.slice(1));
  if (!r) { first = false; return; }
  pageEls.forEach((p) => {                                  // every page shows its plates unless one was opened
    const det = p.id === r.page ? r.detail || null : null;
    const wasDetail = [...p.querySelectorAll(".detail")].some((d) => !d.hidden);
    const list = p.querySelector(".page-list");
    if (list) list.hidden = !!det;
    p.querySelectorAll(".detail").forEach((d) => { d.hidden = d.dataset.route !== det; });
    if (p.id === r.page || wasDetail) replay(p);
  });
  const target = r.top ? null : document.getElementById(r.page);
  requestAnimationFrame(() => {
    if (target) target.scrollIntoView({ behavior: first ? "auto" : "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: first ? "auto" : "smooth" });
    first = false;
  });
}
window.addEventListener("hashchange", route);
route();

// ---- header: solid once you leave the hero, nav follows the page you are on ----
const header = document.getElementById("site-header");
const spy = [["home", document.getElementById("home")], ...["page-2", "page-3", "contact"].map((id) => [id, document.getElementById(id)])];
let ticking = false;
function onScroll() {
  ticking = false;
  header.classList.toggle("is-solid", window.scrollY > window.innerHeight * 0.5);
  let active = "home";
  spy.forEach(([id, el]) => { if (el.getBoundingClientRect().top <= window.innerHeight * 0.4) active = id; });
  document.querySelectorAll("[data-route-link]").forEach((a) => {
    if (a.closest(".pager")) return;
    if (a.dataset.routeLink === active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
