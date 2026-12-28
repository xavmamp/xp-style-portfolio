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
  if (heading) frag.append(el("h2", "", heading + ":"));
  if (text) frag.append(multiline(text));
  return frag;
}

function editField(labelText, value, onInput, multiline = false) {
  const label = el("label", "edit-field", labelText);
  const input = el(multiline ? "textarea" : "input");
  input.value = value;
  input.addEventListener("input", () => {
    input.setCustomValidity("");
    onInput(input.value);
  });
  label.append(input);
  return label;
}

function cleanValue(value) {
  return value.trim() ? value : "";
}

function moveItem(items, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return;
  [items[index], items[target]] = [items[target], items[index]];
}

function moveButtons(items, index, label, rerender) {
  const wrapper = el("div", "move-actions");
  [
    ["Move up", "up", -1],
    ["Move down", "down", 1],
  ].forEach(([text, word, direction]) => {
    const button = el("button", "edit-action", text);
    button.type = "button";
    button.disabled = !items[index + direction];
    button.setAttribute("aria-label", `Move ${label} ${index + 1} ${word}`);
    button.addEventListener("click", () => {
      moveItem(items, index, direction);
      rerender(index + direction, direction);
    });
    wrapper.append(button);
  });
  return wrapper;
}

function focusMoveButton(box, direction) {
  const [up, down] = box.querySelectorAll(":scope > .move-actions button");
  const [same, other] = direction === -1 ? [up, down] : [down, up];
  (same.disabled ? other : same).focus();
}

function cleanSections(sections) {
  return sections
    .map((section) => ({
      ...section,
      heading: cleanValue(section.heading),
      text: cleanValue(section.text),
    }))
    .filter((section) => section.heading || section.text);
}

function cleanCv(cv) {
  const cleaned = structuredClone(cv);
  cleaned.general.role = cleanValue(cleaned.general.role);
  cleaned.general.sections = cleanSections(cleaned.general.sections);
  cleaned.experience.jobs.forEach((job) => {
    job.company = cleanValue(job.company);
    job.location = cleanValue(job.location);
    job.dates = cleanValue(job.dates);
    job.bullets = job.bullets.filter((bullet) => bullet.trim());
  });
  cleaned.education.degrees.forEach((degree) => {
    degree.college = cleanValue(degree.college);
    degree.location = cleanValue(degree.location);
    degree.dates = cleanValue(degree.dates);
    degree.sections = cleanSections(degree.sections);
    degree.coursework = degree.coursework.filter((course) => course.trim());
  });
  cleaned.skills.categories.forEach((category) => {
    category.name = cleanValue(category.name);
    category.skills = category.skills.filter((skill) => skill.trim());
  });
  cleaned.skills.categories = cleaned.skills.categories.filter(
    (category) => category.name || category.skills.length
  );
  return cleaned;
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
      const move = moveButtons(data.sections, index, "section", (newIndex, direction) => {
        renderGeneral(data);
        const moved = page.querySelectorAll(".edit-section")[newIndex];
        const [up, down] = moved.querySelectorAll(".move-actions button");
        const same = direction === -1 ? up : down;
        const other = direction === -1 ? down : up;
        (same.disabled ? other : same).focus();
      });
      box.append(heading, text, move, remove);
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
  if (isEditing) {
    data.jobs.forEach((job, jobIndex) => {
      const box = el("div", "edit-section edit-job");
      const fields = [
        ["Title (required)", "title"],
        ["Company", "company"],
        ["Location", "location"],
        ["Dates", "dates"],
      ];
      fields.forEach(([label, key]) => {
        const field = editField(label, job[key], (value) => {
          job[key] = value;
        });
        if (key === "title") field.querySelector("input").required = true;
        box.append(field);
      });

      job.bullets.forEach((bullet, bulletIndex) => {
        const row = el("div", "edit-bullet");
        const field = editField(`Bullet ${bulletIndex + 1}`, bullet, (value) => {
          job.bullets[bulletIndex] = value;
        });
        const remove = el("button", "edit-action", "Remove bullet");
        remove.type = "button";
        remove.setAttribute("aria-label", `Remove bullet ${bulletIndex + 1} from job ${jobIndex + 1}`);
        remove.addEventListener("click", () => {
          job.bullets.splice(bulletIndex, 1);
          renderExperience(data);
          page.querySelectorAll(".add-bullet")[jobIndex].focus();
        });
        row.append(field, remove);
        box.append(row);
      });

      const addBullet = el("button", "edit-action add-bullet", "Add bullet");
      addBullet.type = "button";
      addBullet.addEventListener("click", () => {
        job.bullets.push("");
        renderExperience(data);
        const bullets = page.querySelectorAll(".edit-job")[jobIndex].querySelectorAll(".edit-bullet input");
        bullets[bullets.length - 1].focus();
      });
      const removeJob = el("button", "edit-action", "Remove job");
      removeJob.type = "button";
      removeJob.setAttribute("aria-label", `Remove job ${jobIndex + 1}`);
      removeJob.addEventListener("click", () => {
        data.jobs.splice(jobIndex, 1);
        renderExperience(data);
        page.querySelector(".add-job").focus();
      });
      const move = moveButtons(data.jobs, jobIndex, "job", (newIndex, direction) => {
        renderExperience(data);
        const moved = page.querySelectorAll(".edit-job")[newIndex];
        const [up, down] = moved.querySelectorAll(".move-actions button");
        const same = direction === -1 ? up : down;
        const other = direction === -1 ? down : up;
        (same.disabled ? other : same).focus();
      });
      box.append(addBullet, move, removeJob);
      page.append(box);
    });

    const addJob = el("button", "edit-action add-job", "Add job");
    addJob.type = "button";
    addJob.addEventListener("click", () => {
      data.jobs.push({ title: "", company: "", location: "", dates: "", bullets: [] });
      renderExperience(data);
      const jobs = page.querySelectorAll(".edit-job");
      jobs[jobs.length - 1].querySelector("input").focus();
    });
    page.append(addJob);
    return;
  }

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
  if (isEditing) {
    data.degrees.forEach((degree, degreeIndex) => {
      const box = el("div", "edit-section edit-degree");
      const fields = [
        ["Degree name (required)", "name"],
        ["College", "college"],
        ["Location", "location"],
        ["Dates", "dates"],
      ];
      fields.forEach(([label, key]) => {
        const field = editField(label, degree[key], (value) => {
          degree[key] = value;
        });
        if (key === "name") field.querySelector("input").required = true;
        box.append(field);
      });

      degree.sections.forEach((section, sectionIndex) => {
        const row = el("div", "edit-section degree-section");
        const heading = editField("Heading", section.heading, (value) => {
          section.heading = value;
        });
        const text = editField("Text", section.text, (value) => {
          section.text = value;
        }, true);
        const remove = el("button", "edit-action", "Remove section");
        remove.type = "button";
        remove.setAttribute("aria-label", `Remove section ${sectionIndex + 1} from degree ${degreeIndex + 1}`);
        remove.addEventListener("click", () => {
          degree.sections.splice(sectionIndex, 1);
          renderEducation(data);
          page.querySelectorAll(".add-degree-section")[degreeIndex].focus();
        });
        const move = moveButtons(degree.sections, sectionIndex, "section", (newIndex, direction) => {
          renderEducation(data);
          const box = page.querySelectorAll(".edit-degree")[degreeIndex];
          focusMoveButton(box.querySelectorAll(".degree-section")[newIndex], direction);
        });
        row.append(heading, text, move, remove);
        box.append(row);
      });

      const addSection = el("button", "edit-action add-degree-section", "Add section");
      addSection.type = "button";
      addSection.addEventListener("click", () => {
        degree.sections.push({ heading: "", text: "" });
        renderEducation(data);
        const sections = page.querySelectorAll(".edit-degree")[degreeIndex].querySelectorAll(".degree-section");
        sections[sections.length - 1].querySelector("input").focus();
      });
      box.append(addSection, el("h2", "", "Relevant coursework:"));

      const coursework = el("div", "edit-coursework");
      degree.coursework.forEach((course, courseIndex) => {
        const row = el("div", "coursework-item");
        const field = editField(`Course ${courseIndex + 1}`, course, (value) => {
          degree.coursework[courseIndex] = value;
        });
        const remove = el("button", "edit-action", "Remove course");
        remove.type = "button";
        remove.setAttribute("aria-label", `Remove course ${courseIndex + 1} from degree ${degreeIndex + 1}`);
        remove.addEventListener("click", () => {
          degree.coursework.splice(courseIndex, 1);
          renderEducation(data);
          page.querySelectorAll(".add-course")[degreeIndex].focus();
        });
        row.append(field, remove);
        coursework.append(row);
      });
      box.append(coursework);

      const actions = el("div", "degree-actions");
      const addCourse = el("button", "edit-action add-course", "Add course");
      addCourse.type = "button";
      addCourse.addEventListener("click", () => {
        degree.coursework.push("");
        renderEducation(data);
        const courses = page.querySelectorAll(".edit-degree")[degreeIndex].querySelectorAll(".coursework-item input");
        courses[courses.length - 1].focus();
      });
      const removeDegree = el("button", "edit-action", "Remove degree");
      removeDegree.type = "button";
      removeDegree.setAttribute("aria-label", `Remove degree ${degreeIndex + 1}`);
      removeDegree.addEventListener("click", () => {
        data.degrees.splice(degreeIndex, 1);
        renderEducation(data);
        page.querySelector(".add-degree").focus();
      });
      actions.append(addCourse, removeDegree);
      const move = moveButtons(data.degrees, degreeIndex, "degree", (newIndex, direction) => {
        renderEducation(data);
        focusMoveButton(page.querySelectorAll(".edit-degree")[newIndex], direction);
      });
      box.append(move, actions);
      page.append(box);
    });

    const addDegree = el("button", "edit-action add-degree", "Add degree");
    addDegree.type = "button";
    addDegree.addEventListener("click", () => {
      data.degrees.push({ name: "", college: "", location: "", dates: "", sections: [], coursework: [] });
      renderEducation(data);
      const degrees = page.querySelectorAll(".edit-degree");
      degrees[degrees.length - 1].querySelector("input").focus();
    });
    page.append(addDegree);
    return;
  }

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
  if (isEditing) {
    page.replaceChildren();
    data.categories.forEach((category, categoryIndex) => {
      const box = el("div", "edit-section edit-category");
      const name = editField("Category", category.name, (value) => {
        category.name = value;
      });
      box.append(name);

      category.skills.forEach((skill, skillIndex) => {
        const row = el("div", "edit-skill");
        const field = editField(`Skill ${skillIndex + 1}`, skill, (value) => {
          category.skills[skillIndex] = value;
        });
        const remove = el("button", "edit-action", "Remove skill");
        remove.type = "button";
        remove.setAttribute("aria-label", `Remove skill ${skillIndex + 1} from category ${categoryIndex + 1}`);
        remove.addEventListener("click", () => {
          category.skills.splice(skillIndex, 1);
          renderSkills(data);
          page.querySelectorAll(".add-skill")[categoryIndex].focus();
        });
        row.append(field, remove);
        box.append(row);
      });

      const actions = el("div", "skill-actions");
      const addSkill = el("button", "edit-action add-skill", "+");
      addSkill.type = "button";
      addSkill.setAttribute("aria-label", `Add skill to category ${categoryIndex + 1}`);
      addSkill.addEventListener("click", () => {
        category.skills.push("");
        renderSkills(data);
        const skills = page.querySelectorAll(".edit-category")[categoryIndex].querySelectorAll(".edit-skill input");
        skills[skills.length - 1].focus();
      });
      const removeCategory = el("button", "edit-action", "Remove category");
      removeCategory.type = "button";
      removeCategory.setAttribute("aria-label", `Remove category ${categoryIndex + 1}`);
      removeCategory.addEventListener("click", () => {
        data.categories.splice(categoryIndex, 1);
        renderSkills(data);
        page.querySelector(".add-category").focus();
      });
      actions.append(addSkill, removeCategory);
      const move = moveButtons(data.categories, categoryIndex, "category", (newIndex, direction) => {
        renderSkills(data);
        focusMoveButton(page.querySelectorAll(".edit-category")[newIndex], direction);
      });
      box.append(move, actions);
      page.append(box);
    });

    const addCategory = el("button", "edit-action add-category", "Add category");
    addCategory.type = "button";
    addCategory.addEventListener("click", () => {
      data.categories.push({ name: "", skills: [] });
      renderSkills(data);
      const categories = page.querySelectorAll(".edit-category");
      categories[categories.length - 1].querySelector("input").focus();
    });
    page.append(addCategory);
    return;
  }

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

let saved = load(defaultCv);
let working = structuredClone(saved);
let isEditing = false;
let editSnapshot = "";
let appWindow;
let isClosing = false;
renderAll(working);

const panel = document.querySelector(".panel");
const editButton = document.querySelector(".edit-button");
const okButton = document.getElementById("ok");
const cancelButton = document.getElementById("cancel");
const applyButton = document.getElementById("apply");
const closeWarning = document.getElementById("close-warning");

editButton.addEventListener("click", () => {
  isEditing = true;
  editSnapshot = JSON.stringify(working);
  editButton.hidden = isEditing;
  okButton.disabled = true;
  cancelButton.disabled = false;
  applyButton.disabled = true;
  renderAll(working);
  const generalPage = document.getElementById("general");
  if (!generalPage.hidden) {
    generalPage.querySelector("input").focus();
  } else {
    document.querySelector(".tab.active").focus();
  }
});

function exitEditMode() {
  isEditing = false;
  editSnapshot = "";
  renderAll(working);
  editButton.hidden = isEditing;
  okButton.disabled = false;
  cancelButton.disabled = true;
  applyButton.disabled = true;
  editButton.focus();
}

function updateApplyState() {
  if (isEditing) {
    applyButton.disabled = JSON.stringify(working) === editSnapshot;
  }
}

panel.addEventListener("input", updateApplyState);
panel.addEventListener("click", updateApplyState);

cancelButton.addEventListener("click", () => {
  working = structuredClone(saved);
  exitEditMode();
});

function validateWorking() {
  let tab = "general";
  let field = document.getElementById("general").querySelector("input");
  let message = "Enter a name.";

  if (working.general.name.trim()) {
    const jobIndex = working.experience.jobs.findIndex((job) => !job.title.trim());
    const degreeIndex = working.education.degrees.findIndex((degree) => !degree.name.trim());
    if (jobIndex !== -1) {
      tab = "experience";
      field = document.querySelectorAll(".edit-job")[jobIndex].querySelector("input");
      message = "Enter a job title.";
    } else if (degreeIndex !== -1) {
      tab = "education";
      field = document.querySelectorAll(".edit-degree")[degreeIndex].querySelector("input");
      message = "Enter a degree name.";
    } else {
      return true;
    }
  }

  showTab(document.querySelector(`[data-tab="${tab}"]`));
  field.setCustomValidity(message);
  field.reportValidity();
  return false;
}

applyButton.addEventListener("click", () => {
  if (!validateWorking()) return;
  working = cleanCv(working);
  exitEditMode();
});

function saveWorking() {
  const candidate = isEditing ? cleanCv(working) : working;
  if (!save(candidate)) {
    window.alert("Could not save your CV. Your changes are still open.");
    return false;
  }
  working = candidate;
  saved = structuredClone(candidate);
  if (isEditing) exitEditMode();
  return true;
}

async function destroyWindow() {
  if (isClosing) return;
  isClosing = true;
  try {
    await appWindow.destroy();
  } catch (error) {
    isClosing = false;
    console.error("Could not close the window.", error);
    window.alert("Could not close the window. Please try again.");
  }
}

okButton.addEventListener("click", () => {
  if (isClosing) return;
  if (saveWorking()) void destroyWindow();
});

closeWarning.addEventListener("close", () => {
  if (closeWarning.returnValue === "no") {
    void destroyWindow();
  } else if (closeWarning.returnValue === "yes") {
    if (isEditing && !validateWorking()) return;
    if (saveWorking()) void destroyWindow();
  }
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

async function initializeWindow() {
  try {
    appWindow = window.__TAURI__.window.getCurrentWindow();
    await appWindow.onCloseRequested((event) => {
      event.preventDefault();
      if (isClosing || closeWarning.open) return;
      if (JSON.stringify(working) === JSON.stringify(saved)) {
        void destroyWindow();
      } else {
        closeWarning.returnValue = "";
        closeWarning.showModal();
      }
    });
    editButton.disabled = false;
    okButton.disabled = false;
  } catch (error) {
    console.error("Could not initialize window controls.", error);
    window.alert("Could not initialize window controls. Editing and saving are unavailable.");
  }
}

void initializeWindow();
