/* Runs in <head> before the page paints: applies a saved light/dark choice
   and marks that JavaScript is on (used for the case-study fallback). */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    // dark (the original palette) is the default; only a saved "light" changes it
    if (localStorage.getItem("theme") === "light") root.setAttribute("data-theme", "light");
  } catch (e) { /* storage blocked: follow the system setting */ }
})();
