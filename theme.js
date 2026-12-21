"use strict";

(() => {
  const key = "study-tracker-theme";
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let choice;
  let toggle;
  try {
    const saved = localStorage.getItem(key);
    if (saved === "dark" || saved === "light") choice = saved;
  } catch {
    // The switch still works while the page is open if storage is blocked.
  }

  function applyTheme() {
    const dark = choice ? choice === "dark" : systemTheme.matches;
    root.dataset.theme = dark ? "dark" : "light";
    themeColor.content = dark ? "#14111e" : "#f6f5fa";
    toggle?.setAttribute("aria-checked", String(dark));
  }

  applyTheme();
  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.getElementById("theme-toggle");
    toggle.addEventListener("click", () => {
      choice = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme();
      try {
        localStorage.setItem(key, choice);
      } catch {
        // Keep the selected theme for the current page.
      }
    });
    toggle.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;
      const bounds = toggle.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      toggle.style.setProperty("--track-x", `${x * 5}px`);
      toggle.style.setProperty("--track-y", `${y * 4}px`);
    });
    applyTheme();
  });
  systemTheme.addEventListener("change", applyTheme);
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    choice = ["light", "dark"].includes(event.newValue) ? event.newValue : undefined;
    applyTheme();
  });
})();
