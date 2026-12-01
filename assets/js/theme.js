/* Runs in <head> before the page paints: applies a saved light/dark choice
   and marks that JavaScript is on (used for the case-study fallback). */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  } catch (e) { /* storage blocked: follow the system setting */ }
})();
