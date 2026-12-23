/* Joshua Franco portfolio: small, dependency-free behaviour. */
(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- theme toggle (dark is the default, like the original site) ---------- */
  var themeBtn = $("#theme-toggle");

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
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
      if (next === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      try { localStorage.setItem("theme", next); } catch (e) { /* not saved, still applied */ }
      syncThemeButton();
    });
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

  // open a case study or a course from a shared link such as /#applykit or /#course-isqs-4350
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    if (el.tagName === "DIALOG") openCase(id, null);
    else if (el.tagName === "DETAILS") el.open = true;
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  /* ---------- courses: open or close every class at once ---------- */
  var courses = $$("details.course");
  var courseToggle = $("#courses-toggle");

  function allCoursesOpen() {
    return courses.length > 0 && courses.every(function (d) { return d.open; });
  }
  function syncCourseToggle() {
    if (!courseToggle) return;
    var open = allCoursesOpen();
    courseToggle.textContent = open ? "Close all courses" : "Open all courses";
    courseToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (courseToggle && courses.length) {
    courseToggle.addEventListener("click", function () {
      var open = !allCoursesOpen();
      courses.forEach(function (d) { d.open = open; });
      syncCourseToggle();
    });
    courses.forEach(function (d) { d.addEventListener("toggle", syncCourseToggle); });
    syncCourseToggle();
  }

  // a printout shows every course, then the page goes back to how it was
  var openedForPrint = [];
  window.addEventListener("beforeprint", function () {
    openedForPrint = courses.filter(function (d) { return !d.open; });
    openedForPrint.forEach(function (d) { d.open = true; });
  });
  window.addEventListener("afterprint", function () {
    openedForPrint.forEach(function (d) { d.open = false; });
    openedForPrint = [];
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

  /* ---------- hero: typed roles ---------- */
  var typedEl = $(".typed");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typedEl && !reduceMotion) {
    var words = (typedEl.getAttribute("data-words") || "").split("|").filter(Boolean);
    var w = 0, n = words[0] ? words[0].length : 0, deleting = true;
    var tick = function () {
      var word = words[w];
      if (deleting) {
        n -= 1;
        typedEl.textContent = word.slice(0, Math.max(n, 0));
        if (n <= 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 350); }
        return setTimeout(tick, 45);
      }
      n += 1;
      typedEl.textContent = words[w].slice(0, n);
      if (n >= words[w].length) { deleting = true; return setTimeout(tick, 2000); }
      return setTimeout(tick, 95);
    };
    if (words.length > 1) setTimeout(tick, 2200);
  }

  /* ---------- footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
