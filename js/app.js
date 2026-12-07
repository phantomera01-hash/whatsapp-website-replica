/* ==========================================================================
   WhatsApp replica — interactions
   Mini-header, full-screen mobile menu, dropdowns, blog carousel,
   reveal-on-scroll, smooth anchors, language picker, footer year.
   ========================================================================== */

(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Compact mini-header (appears after hero) ---------- */
  var miniHeader = document.querySelector("[data-mini-header]");
  var hero = document.querySelector("[data-hero]");
  function onScroll() {
    if (!miniHeader) return;
    var past = hero
      ? window.scrollY > hero.offsetTop + hero.offsetHeight - 80
      : window.scrollY > 600;
    var show = past && !document.body.classList.contains("no-scroll");
    miniHeader.classList.toggle("is-visible", show);
    miniHeader.setAttribute("aria-hidden", show ? "false" : "true");
    var links = miniHeader.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      if (show) links[i].removeAttribute("tabindex");
      else links[i].setAttribute("tabindex", "-1");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Desktop dropdowns ---------- */
  var dropdowns = Array.prototype.slice.call(
    document.querySelectorAll("[data-dropdown]")
  );

  function closeDropdown(dd) {
    dd.classList.remove("is-open");
    var btn = dd.querySelector("[data-dropdown-btn]");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
  function openDropdown(dd) {
    dropdowns.forEach(function (other) {
      if (other !== dd) closeDropdown(other);
    });
    dd.classList.add("is-open");
    var btn = dd.querySelector("[data-dropdown-btn]");
    if (btn) btn.setAttribute("aria-expanded", "true");
  }
  function closeAllDropdowns() {
    dropdowns.forEach(closeDropdown);
  }

  dropdowns.forEach(function (dd) {
    var btn = dd.querySelector("[data-dropdown-btn]");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (dd.classList.contains("is-open")) closeDropdown(dd);
      else openDropdown(dd);
    });
    dd.addEventListener("mouseenter", function () {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        openDropdown(dd);
      }
    });
    dd.addEventListener("mouseleave", function () {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        closeDropdown(dd);
      }
    });
  });

  document.addEventListener("click", closeAllDropdowns);

  /* ---------- Full-screen mobile menu ---------- */
  var menuToggle = document.querySelector("[data-menu-toggle]");
  var menu = document.querySelector("[data-menu]");
  var menuClose = document.querySelector("[data-menu-close]");

  function openMenu() {
    if (!menu) return;
    menu.classList.add("is-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    closeAllDropdowns();
    onScroll();
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("is-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    onScroll();
  }

  if (menuToggle) menuToggle.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);

  // Close menu when a link inside is tapped
  if (menu) {
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAllDropdowns();
      closeMenu();
      closeLang();
    }
  });

  // Expandable Features group inside the menu
  var groups = Array.prototype.slice.call(
    document.querySelectorAll("[data-menu-group]")
  );
  groups.forEach(function (g) {
    var head = g.querySelector("[data-menu-group-head]");
    if (!head) return;
    head.addEventListener("click", function () {
      var open = g.classList.toggle("is-open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Blog carousel ---------- */
  var track = document.querySelector("[data-blog-track]");
  var prevBtn = document.querySelector("[data-blog-prev]");
  var nextBtn = document.querySelector("[data-blog-next]");
  var counter = document.querySelector("[data-blog-counter]");

  if (track && prevBtn && nextBtn) {
    var cards = Array.prototype.slice.call(track.children);
    var index = 0;

    function cardStep() {
      if (cards.length < 2) return 0;
      return cards[1].offsetLeft - cards[0].offsetLeft;
    }
    function maxIndex() {
      var visible = track.parentElement.clientWidth;
      var total = track.scrollWidth;
      var step = cardStep() || 1;
      return Math.max(0, Math.ceil((total - visible) / step));
    }
    function render() {
      var max = maxIndex();
      index = Math.min(Math.max(index, 0), max);
      track.style.transform = "translateX(" + -index * cardStep() + "px)";
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === max;
      if (counter) {
        counter.textContent =
          "Slide " + (max === 0 ? max + 1 : index + 1) + " of " + (max + 1);
      }
    }

    prevBtn.addEventListener("click", function () {
      index -= 1;
      render();
    });
    nextBtn.addEventListener("click", function () {
      index += 1;
      render();
    });
    window.addEventListener("resize", render);
    // render after fonts/layout settle
    window.addEventListener("load", render);
    render();
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(
    document.querySelectorAll(".reveal")
  );
  if ("IntersectionObserver" in window && !prefersReduced) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Smooth anchor offset (accounts for mini-header) ---------- */
  var anchors = Array.prototype.slice.call(
    document.querySelectorAll('a[href^="#"]')
  );
  anchors.forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset =
        miniHeader && miniHeader.classList.contains("is-visible") ? 72 : 16;
      var top =
        target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: prefersReduced ? "auto" : "smooth",
      });
    });
  });

  /* ---------- Footer year ---------- */
  var yearEls = document.querySelectorAll("[data-year]");
  yearEls.forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Language selector ---------- */
  var langBtn = document.querySelector("[data-lang-btn]");
  var langMenu = document.querySelector("[data-lang-menu]");
  function closeLang() {
    if (!langMenu || !langBtn) return;
    langMenu.classList.remove("is-open");
    langBtn.setAttribute("aria-expanded", "false");
  }
  if (langBtn && langMenu) {
    langBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = langMenu.classList.toggle("is-open");
      langBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", closeLang);
    langMenu.addEventListener("click", function (e) {
      var opt = e.target.closest("[data-lang]");
      if (opt) {
        var label = langBtn.querySelector("[data-lang-label]");
        if (label) label.textContent = opt.getAttribute("data-lang");
        closeLang();
      }
    });
  }
})();
