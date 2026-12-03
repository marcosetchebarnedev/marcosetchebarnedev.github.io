document.documentElement.classList.add("js");

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#menu-principal");

function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.dataset.open = String(open);
}

menu.addEventListener("click", () => toggleMenu(menu.getAttribute("aria-expanded") !== "true"));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    menu.focus();
  }
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) toggleMenu(false);
});

const languageLink = document.querySelector(".language-switch a");
if (languageLink) {
  const syncLanguageSection = () => { languageLink.hash = window.location.hash; };
  syncLanguageSection();
  window.addEventListener("hashchange", syncLanguageSection);
}

const backToTop = document.querySelector(".back-top");
if (backToTop) {
  const updateBackToTop = () => {
    const viewport = document.documentElement;
    const pageHeight = viewport.scrollHeight - backToTop.getBoundingClientRect().height;
    backToTop.hidden = pageHeight <= viewport.clientHeight + 1;
  };

  updateBackToTop();
  window.addEventListener("resize", updateBackToTop);
  new ResizeObserver(() => requestAnimationFrame(updateBackToTop)).observe(document.body);
}
