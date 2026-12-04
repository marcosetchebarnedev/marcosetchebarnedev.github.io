(() => {
  const key = "portfolio-theme";
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  let choice;
  let button;

  const validTheme = value => value === "light" || value === "dark" ? value : null;
  try {
    choice = validTheme(window.localStorage.getItem(key));
  } catch {
    choice = null;
  }

  function updateTheme() {
    const dark = (choice ?? (systemTheme.matches ? "dark" : "light")) === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    button?.setAttribute("aria-pressed", String(dark));
  }

  updateTheme();
  systemTheme.addEventListener("change", updateTheme);
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    choice = validTheme(event.newValue);
    updateTheme();
  });

  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector(".theme-toggle");
    if (!button) return;

    updateTheme();
    button.hidden = false;
    button.addEventListener("click", () => {
      choice = root.dataset.theme === "dark" ? "light" : "dark";
      updateTheme();
      try {
        window.localStorage.setItem(key, choice);
      } catch {
        // The current page still changes theme when storage is unavailable.
      }
    });
  });
})();
