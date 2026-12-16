/* =========================================================
   Industry talks  —  edit THIS file to add / change a talk.
   - experience: write your text between the quotes (empty = "coming soon")
   - photos: slides are optional; if a file is missing the panel simply hides
   - links: leave "" to hide a button
   ========================================================= */
const TALKS = [
  {
    id: "talk-1",
    title: "Industry Talk: Creative Thinking",
    date: "3 November 2026",
    speaker: "Dr Zahari Othman",
    role: "Director, Center for Teaching Thinking & Innovation (CenT-TI)",
    cover: "images/talks/talk1-poster.jpg",
    experience: `On 3 November, I attended an industry talk titled Creative Thinking, delivered by Dr. Zahari Othman and organized by Faculty of Computing, UTM. The talk on Creative Thinking and Metacognitive Learning gave me a better understanding of how we think, learn and solve problems. This session also helped me understand that creative thinking is not simply about generating new ideas, but also about finding useful and effective solutions to real-world problems.
One of the most important things I learned was the difference between cognition and metacognition. Cognition refers to the process of thinking, understanding, remembering and processing information. On the other hand, metacognition means thinking about our own thinking.
Personally, this session reminded me that learning is not just about getting the correct answers or completing assignments. It is also about understanding how we approach problems and recognising whether our methods are effective. I realised that I should become more reflective in my learning process instead of repeating the same mistake.`,
    photos: [
      { src: "images/talks/talk1-poster.jpg", caption: "Event poster" },
      { src: "images/talks/talk1-talk.jpg", caption: "During the talk" },
      { src: "images/talks/talk1-group.jpg", caption: "Group photo" },
      { src: "images/talks/talk1-slide1", caption: "Slide 1", optional: true },
      { src: "images/talks/talk1-slide2", caption: "Slide 2", optional: true },
      { src: "images/talks/talk1-slide3", caption: "Slide 3", optional: true },
    ],
    links: [
      { label: "Group PDF (GitHub)", href: "https://github.com/wongyuen-lab/SCST1133-Assignment-1-/blob/main/S03-G8.pdf" },
      { label: "LinkedIn post", href: "https://www.linkedin.com/feed/update/urn:li:activity:7531958794122170368/" },
      { label: "Group PDF (file on this site)", href: "files/talk1-group-report.pdf" },
    ],
  },
  {
    id: "talk-2",
    title: "Industry Talk: ORTECH",
    date: "24 November 2026",
    speaker: "Muhammad Haziq",
    role: "Manager, Analytics Engineering, ORTECH",
    cover: "images/talks/talk2-poster.jpg",
    experience: `On 24 November, I attended Industry Talk 2, titled Case Study: ORTECH, delivered by Muhammad Haziq. Through this talk, I learned that an analytics project involves much more than just creating a dashboard. A successful project should focus on understanding the client’s business problems and identifying what decisions the data solution should support. I also learned that an analytics project consists of eight major stages: Engage, Award, Kickoff, Discover, Plan, Build, Validate, and Close. Each stage plays an important role in ensuring that the project is completed properly.
Another important thing I learned was the difference between activities, deliverables, milestones, and acceptance. For example, conducting a workshop is an activity, while a requirements document is a deliverable. A milestone represents an important checkpoint, whereas acceptance confirms that the agreed criteria have been met, so completing a task does not necessarily mean the work has been officially approved by the client. I also gained a better understanding of the importance of communication and planning. Before building a solution, the project team must discover the client’s requirements, identify reliable data sources, understand user needs, and clarify the project scope. If requirements change after approval, the impact on cost, time, scope, and quality must be considered, and testing, User Acceptance Testing (UAT), user training, and proper handover are necessary before a project can be officially closed.
Overall, this industry talk helped me understand how analytics projects are managed in a real working environment. Previously, I mainly thought that the most important part of an analytics project was developing the technical solution. However, I now realize that understanding business needs, managing expectations, communicating with stakeholders, and following a proper project process are equally important. I believe these lessons will help me improve my problem-solving, communication, and project management skills, which will be useful in my future career.`,
    photos: [
      { src: "images/talks/talk2-poster.jpg", caption: "Event poster" },
      { src: "images/talks/talk2-slide1", caption: "Slide 1", optional: true },
      { src: "images/talks/talk2-slide2", caption: "Slide 2", optional: true },
      { src: "images/talks/talk2-slide3", caption: "Slide 3", optional: true },
    ],
    links: [],
  },
];

/* ---------- renderer (no need to touch below) ---------- */
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const EXT = [".jpg", ".jpeg", ".png", ".webp"];
  const grid = document.getElementById("talk-grid");
  let host = document.getElementById("d-academics");
  if (!grid || !host) return;

  grid.innerHTML = TALKS.map((t, i) => `
    <a class="card plate-link talk-card" href="#${t.id}" data-reveal tabindex="0">
      <span class="talk-cover"><img src="${esc(t.cover)}" alt="Poster for ${esc(t.title)}" loading="lazy"></span>
      <span class="label plate-no">TALK ${String(i + 1).padStart(2, "0")}</span>
      <h3>${esc(t.title)}</h3>
      <p class="talk-meta">${esc(t.date)} · ${esc(t.speaker)}</p>
      <span class="label plate-open">OPEN THIS PAGE ↗</span>
    </a>`).join("");

  TALKS.forEach((t, i) => {
    const a = document.createElement("article");
    a.className = "detail talk-detail";
    a.id = "d-" + t.id;
    a.dataset.route = t.id;
    a.hidden = true;
    const exp = (t.experience || "").trim();
    const links = (t.links || []).filter((l) => l.href);
    a.innerHTML = `
      <a class="back" href="#academics" data-hover>← BACK TO ACADEMICS</a>
      <p class="section-label" data-reveal>PAGE 02 / INDUSTRY TALK ${String(i + 1).padStart(2, "0")}</p>
      <h2 class="section-title" data-reveal>${esc(t.title)}</h2>
      <p class="talk-byline label" data-reveal>${esc(t.date)} · ${esc(t.speaker)}${t.role ? " — " + esc(t.role) : ""}</p>
      <div class="card-group talk-body">
        <article class="card talk-exp" data-reveal tabindex="0">
          <h3>My experience</h3>
          ${exp ? exp.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("") : `<p class="talk-empty">Experience coming soon.</p>`}
        </article>
      </div>
      <div class="panels" data-reveal aria-label="Photos from ${esc(t.title)}"></div>
      ${links.length ? `<div class="card-group talk-links" data-reveal><article class="card" tabindex="0"><h3>Links &amp; files</h3><ul class="link-rows">${links.map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener" data-hover><span>${esc(l.label)}</span><span class="label">OPEN ↗</span></a></li>`).join("")}</ul></article></div>` : ""}
      <a class="back back-bottom" href="#academics" data-hover>↑ RETURN TO ACADEMICS</a>`;
    host.after(a);
    host = a;

    const row = a.querySelector(".panels");
    t.photos.forEach((p) => {
      const fig = document.createElement("figure");
      fig.className = "panel";
      fig.tabIndex = 0;
      const img = new Image();
      img.alt = p.caption;
      img.decoding = "async";
      const tries = p.optional ? EXT.map((e) => p.src + e) : [p.src];   // slide photos: try .jpg/.jpeg/.png/.webp
      let n = 0;
      img.onerror = () => { if (++n < tries.length) img.src = tries[n]; else fig.remove(); };
      img.src = tries[0];
      const cap = document.createElement("figcaption");
      cap.className = "label";
      cap.textContent = p.caption;
      fig.append(img, cap);
      fig.addEventListener("click", () => {          // tap / click opens a panel (touch screens)
        row.querySelectorAll(".panel.is-open").forEach((o) => o !== fig && o.classList.remove("is-open"));
        fig.classList.toggle("is-open");
      });
      row.append(fig);
    });
    if (matchMedia("(hover: none)").matches) row.firstElementChild?.classList.add("is-open");
  });
})();
