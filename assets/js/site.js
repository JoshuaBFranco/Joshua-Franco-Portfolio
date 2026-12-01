/* Joshua Franco portfolio: small, dependency-free behaviour. */
(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- theme toggle ---------- */
  var themeBtn = $("#theme-toggle");
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set === "light" || set === "dark") return set;
    return media && media.matches ? "dark" : "light";
  }
  function syncThemeButton() {
    if (!themeBtn) return;
    var next = currentTheme() === "dark" ? "light" : "dark";
    themeBtn.setAttribute("aria-label", "Switch to " + next + " theme");
    themeBtn.setAttribute("title", "Switch to " + next + " theme");
    themeBtn.dataset.mode = currentTheme();
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* not saved, still applied */ }
      syncThemeButton();
    });
    if (media && media.addEventListener) media.addEventListener("change", syncThemeButton);
    syncThemeButton();
  }

  /* ---------- top bar: border on scroll + mobile menu ---------- */
  var topbar = $(".topbar");
  function onScroll() { if (topbar) topbar.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuBtn = $("#menu-toggle");
  var nav = $("#site-nav");
  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* ---------- highlight the section in view ---------- */
  var navLinks = $$('#site-nav a[href^="#"]');
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        var link = byId[entry.target.id];
        if (link) link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    // the hero has no nav link: when it's in view, nothing is highlighted
    var hero = document.getElementById("top");
    if (hero) spy.observe(hero);
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- schedule: place the "Today" line ---------- */
  var gantt = $(".gantt");
  var todayLine = $(".today");
  if (gantt && todayLine) {
    var year = Number(gantt.getAttribute("data-year")) || 2026;
    var now = new Date();
    if (now.getFullYear() !== year) {
      todayLine.hidden = true;
    } else {
      var start = new Date(year, 0, 1).getTime();
      var end = new Date(year + 1, 0, 1).getTime();
      var months = ((now.getTime() - start) / (end - start)) * 12;
      gantt.style.setProperty("--today", months.toFixed(3));
      todayLine.hidden = false;
    }
  }

  /* ---------- case-study dialogs ---------- */
  var lastTrigger = null;
  var supportsDialog = typeof HTMLDialogElement === "function";

  function openCase(id, trigger) {
    var dlg = document.getElementById(id);
    if (!dlg || dlg.tagName !== "DIALOG") return false;
    if (!supportsDialog || typeof dlg.showModal !== "function") return false;
    lastTrigger = trigger || document.activeElement;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    if (history.replaceState) history.replaceState(null, "", "#" + id);
    return true;
  }

  function closeCase(dlg) {
    if (dlg && dlg.open) dlg.close();
  }

  $$("dialog.case").forEach(function (dlg) {
    dlg.addEventListener("close", function () {
      if (history.replaceState && location.hash === "#" + dlg.id) {
        history.replaceState(null, "", location.pathname + location.search);
      }
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    });
    // click on the dimmed area outside the panel closes it
    dlg.addEventListener("click", function (e) {
      if (e.target !== dlg) return;
      var r = dlg.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeCase(dlg);
    });
    $$("[data-close]", dlg).forEach(function (btn) {
      btn.addEventListener("click", function (e) { e.preventDefault(); closeCase(dlg); });
    });
  });

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest ? e.target.closest("[data-case]") : null;
    if (!trigger) return;
    var id = trigger.getAttribute("data-case");
    if (openCase(id, trigger)) e.preventDefault();
  });

  // open a case study from a shared link such as /#applykit
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === "DIALOG") openCase(id, null);
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  /* ---------- project register filters ---------- */
  var filters = $$(".filter");
  var rows = $$(".register > li");
  var countEl = $("#register-count");
  var emptyEl = $("#register-empty");

  function applyFilter(key) {
    var shown = 0;
    rows.forEach(function (li) {
      var tags = (li.getAttribute("data-tags") || "").split(" ");
      var match = key === "all" || tags.indexOf(key) !== -1;
      li.hidden = !match;
      if (match) shown += 1;
    });
    filters.forEach(function (f) { f.setAttribute("aria-pressed", f.getAttribute("data-filter") === key ? "true" : "false"); });
    if (countEl) countEl.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects");
    if (emptyEl) emptyEl.hidden = shown !== 0;
  }
  filters.forEach(function (f) {
    f.addEventListener("click", function () { applyFilter(f.getAttribute("data-filter")); });
  });

  /* ---------- copy email ---------- */
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var label = btn.textContent;
      function done(msg) {
        btn.textContent = msg;
        setTimeout(function () { btn.textContent = label; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done("Copied"); }, function () { done("Press Ctrl+C"); });
      } else {
        done("Press Ctrl+C");
      }
    });
  });

  /* ---------- footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
