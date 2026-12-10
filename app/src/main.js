import { defaultCv } from "./data.js";
console.log(defaultCv);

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