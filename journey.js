/* =========================================================
   Learning Journey — SCST1133 topics 1–15, connected.
   Edit THIS file to add what you learned:
   - notes: write between the quotes (empty = "Notes coming soon.").
            Don't type a straight double quote (") inside; use ' or “ ” instead.
   - links: topic numbers this topic connects to (hover a plate to see them light up)
   - theme: the course theme I filed the topic under — change it if you disagree
   ========================================================= */
const BASE = "https://drshahizan.github.io/scst1133/";
const TOPICS = [
  { n: 1, clo: 1, theme: "Foundations", title: "Introduction to Computer and System", does: "Hardware, software, operating systems, networks and system thinking.", page: "topic-01", links: [2, 3], notes: "" },
  { n: 2, clo: 1, theme: "Tools", title: "Digital Tools", does: "GitHub, video creation, Google Stitch and Figma.", page: "topic-02", links: [1, 15], notes: "" },
  { n: 3, clo: 1, theme: "Foundations", title: "Introduction to Data Engineering", does: "The discipline, its history, lifecycle and future.", page: "topic-03", links: [4, 9, 14], notes: "" },
  { n: 4, clo: 1, theme: "Data Landscape", title: "Data Collection, Design Thinking and the Data Landscape", does: "Gathering methods, design thinking and types of data.", page: "topic-04", links: [3, 10, 15], notes: "" },
  { n: 5, clo: 1, theme: "Industry", title: "Data Engineering Ecosystem", does: "People, processes, responsibilities, data and technology.", page: "topic-05", links: [3, 7], notes: "" },
  { n: 6, clo: 1, theme: "Industry", title: "Industry Visit", does: "", links: [5, 7], notes: "" },
  { n: 7, clo: 2, theme: "Industry", title: "Career Opportunities and Industry Talk", does: "Data roles, skills, salaries, industry talks and your career plan.", page: "topic-07", links: [5, 11], notes: "", talks: true },
  { n: 8, clo: 0, theme: "", title: "Mid-Semester Break", does: "", rest: true },
  { n: 9, clo: 2, theme: "Lifecycle", title: "Data Engineering Lifecycle", does: "", links: [3, 10, 12], notes: "" },
  { n: 10, clo: 3, theme: "Acquisition", title: "Data Acquisition and Ingestion", does: "Sources, batch and streaming, CDC, APIs, reliability, Lambda, Kappa and medallion architectures, and a live open-data lab.", page: "topic-10", links: [4, 9], notes: "" },
  { n: 11, clo: 3, theme: "Industry", title: "Industry Talk", does: "", links: [7, 6], notes: "", talks: true },
  { n: 12, clo: 3, theme: "Lifecycle", title: "Data Management", does: "", links: [9, 13], notes: "" },
  { n: 13, clo: 3, theme: "Governance and Ethics", title: "Data Governance and Ethics", does: "Governance roles, data quality, lineage, security, Malaysia's PDPA and data ethics.", page: "topic-13", links: [12, 14], notes: "" },
  { n: 14, clo: 3, theme: "Emerging Areas", title: "Quantum Computing in Data Engineering", does: "Qubits, quantum and data, post-quantum security, hybrid pipelines and a browser lab.", page: "topic-14", links: [13, 10], notes: "" },
  { n: 15, clo: 3, theme: "Design Thinking", title: "Design Thinking Project Presentation", does: "", links: [2, 4], notes: "" },
];

(function () {
  const grid = document.getElementById("journey-grid");
  if (!grid) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const by = Object.fromEntries(TOPICS.map((t) => [t.n, t]));

  grid.innerHTML = TOPICS.map((t) => {
    const tag = [t.clo ? "CLO" + t.clo : "", t.theme.toUpperCase()].filter(Boolean).join(" · ");
    if (t.rest) return `<article class="card journey-rest" id="theme-${t.n}" data-theme="${t.n}" data-reveal tabindex="0">
      <h3>Topic ${t.n}: ${esc(t.title)}</h3></article>`;
    const n = (t.notes || "").trim();
    return `<article class="card" id="theme-${t.n}" data-theme="${t.n}" data-reveal tabindex="0">
      ${tag ? `<span class="label journey-no">${esc(tag)}</span>` : ""}
      <h3>Topic ${t.n}: ${esc(t.title)}</h3>
      ${t.does ? `<p class="journey-do">${esc(t.does)}</p>` : ""}
      <p class="journey-notes${n ? "" : " is-empty"}">${n ? esc(n) : "Notes coming soon."}</p>
      <div class="journey-links"><span class="label">CONNECTS TO</span>${t.links.map((k) => `<button type="button" class="journey-chip" data-go="${k}">Topic ${k}</button>`).join("")}${t.talks ? `<a class="journey-chip" href="#academics">My industry talks ↗</a>` : ""}${t.page ? `<a class="journey-chip" href="${BASE + t.page}/index.html" target="_blank" rel="noopener">Course page ↗</a>` : ""}</div>
    </article>`;
  }).join("");

  const cards = [...grid.querySelectorAll(".card")];
  function focus(id) {
    const t = id && by[id];
    cards.forEach((c) => c.classList.toggle("is-on", !!t && !t.rest && (+c.dataset.theme === +id || (t.links || []).includes(+c.dataset.theme))));
    grid.classList.toggle("is-focus", !!t && !t.rest);
  }
  cards.forEach((c) => {
    c.addEventListener("pointerenter", () => focus(+c.dataset.theme));
    c.addEventListener("pointerleave", () => focus(null));
    c.addEventListener("focus", () => focus(+c.dataset.theme));
    c.addEventListener("blur", () => focus(null));
  });
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (!b) return;
    const t = document.getElementById("theme-" + b.dataset.go);
    t.scrollIntoView({ behavior: "smooth", block: "center" });
    t.focus({ preventScroll: true });
  });
})();
