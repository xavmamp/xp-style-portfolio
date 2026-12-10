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

function editField(labelText, value, onInput, multiline = false) {
  const label = el("label", "edit-field", labelText);
  const input = el(multiline ? "textarea" : "input");
  input.value = value;
  input.addEventListener("input", () => onInput(input.value));
  label.append(input);
  return label;
}

// ---------- one render function per tab ----------
function renderGeneral(data) {
  const page = document.getElementById("general");
  if (isEditing) {
    const name = editField("Name (required)", data.name, (value) => {
      data.name = value;
    });
    name.querySelector("input").required = true;
    const role = editField("Role", data.role, (value) => {
      data.role = value;
    });
    page.replaceChildren(name, role);

    data.sections.forEach((section, index) => {
      const box = el("div", "edit-section");
      const heading = editField("Heading", section.heading, (value) => {
        section.heading = value;
      });
      const text = editField("Text", section.text, (value) => {
        section.text = value;
      }, true);
      const remove = el("button", "edit-action", "Remove section");
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove section ${index + 1}`);
      remove.addEventListener("click", () => {
        data.sections.splice(index, 1);
        renderGeneral(data);
        page.querySelector(".add-section").focus();
      });
      box.append(heading, text, remove);
      page.append(box);
    });

    const add = el("button", "edit-action add-section", "Add section");
    add.type = "button";
    add.addEventListener("click", () => {
      data.sections.push({ heading: "", text: "" });
      renderGeneral(data);
      const fields = page.querySelectorAll(".edit-section input");
      fields[fields.length - 1].focus();
    });
    page.append(add);
    return;
  }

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
let working = structuredClone(saved);
let isEditing = false;
renderAll(working);

const editButton = document.querySelector(".edit-button");
const okButton = document.getElementById("ok");
const cancelButton = document.getElementById("cancel");
const applyButton = document.getElementById("apply");

editButton.addEventListener("click", () => {
  isEditing = true;
  editButton.hidden = isEditing;
  okButton.disabled = true;
  cancelButton.disabled = false;
  applyButton.disabled = true;
  renderGeneral(working.general);
  const generalPage = document.getElementById("general");
  if (!generalPage.hidden) {
    generalPage.querySelector("input").focus();
  } else {
    document.querySelector(".tab.active").focus();
  }
});

cancelButton.addEventListener("click", () => {
  working = structuredClone(saved);
  isEditing = false;
  renderAll(working);
  editButton.hidden = isEditing;
  okButton.disabled = false;
  cancelButton.disabled = true;
  applyButton.disabled = true;
  editButton.focus();
});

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
