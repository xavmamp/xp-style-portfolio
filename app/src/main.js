import { defaultCv } from "./data.js";
import { load, save } from "./storage.js";

// ---------- helpers ----------
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function multiline(text) {
  const p = el("p");
  text.split("\n").forEach((line, i) => {
    if (i > 0) p.append(document.createElement("br"));
    p.append(line);
  });
  return p;
}

function joinParts(parts) {
  return parts.filter(Boolean).join(" · ");
}

function bulletList(items, className) {
  const ul = el("ul", className);
  items.forEach((item) => ul.append(el("li", "", item)));
  return ul;
}

function subsection(heading, text) {
  const frag = document.createDocumentFragment();
  frag.append(el("h2", "", heading + ":"), multiline(text));
  return frag;
}

// ---------- one render function per tab ----------
function renderGeneral(data) {
  const page = document.getElementById("general");
  page.replaceChildren(el("h1", "", data.name));
  if (data.role) page.append(el("p", "subtitle", data.role));
  data.sections.forEach((s) => page.append(subsection(s.heading, s.text)));
}

function renderExperience(data) {
  const page = document.getElementById("experience");
  page.replaceChildren();
  data.jobs.forEach((job) => {
    const box = el("div", "job");
    box.append(el("h3", "", job.title));
    const meta = joinParts([job.company, job.location, job.dates]);
    if (meta) box.append(el("p", "meta", meta));
    if (job.bullets.length) box.append(bulletList(job.bullets));
    page.append(box);
  });
}

function renderEducation(data) {
  const page = document.getElementById("education");
  page.replaceChildren();
  data.degrees.forEach((degree) => {
    const box = el("div", "job");
    box.append(el("h3", "", degree.name));
    const meta = joinParts([degree.college, degree.location, degree.dates]);
    if (meta) box.append(el("p", "meta", meta));
    degree.sections.forEach((s) => box.append(subsection(s.heading, s.text)));
    if (degree.coursework.length) {
      box.append(
        el("h2", "", "Relevant coursework:"),
        bulletList(degree.coursework, "cols")
      );
    }
    page.append(box);
  });
}

function renderSkills(data) {
  const page = document.getElementById("skills");
  const dl = el("dl", "skills");
  data.categories.forEach((cat) => {
    dl.append(el("dt", "", cat.name), el("dd", "", cat.skills.join(" · ")));
  });
  page.replaceChildren(dl);
}

function renderAll(cv) {
  renderGeneral(cv.general);
  renderExperience(cv.experience);
  renderEducation(cv.education);
  renderSkills(cv.skills);
}

const saved = load(defaultCv);
const working = structuredClone(saved);
renderAll(working);

// ---------- tab switching (unchanged) ----------
const tabs = document.querySelectorAll(".tab");
const pages = document.querySelectorAll(".page");

function showTab(tab) {
  tabs.forEach((t) => t.classList.remove("active"));
  tab.classList.add("active");

  pages.forEach((page) => {
    page.hidden = page.id !== tab.dataset.tab;
  });

  const row = tab.parentElement;
  const isTopRow = row === document.querySelector(".tab-row");
  if (isTopRow) {
    row.nextElementSibling.after(row);
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => showTab(tab));
});
