/* ========================================
   UNJED-BENIN - Page Projets : carrousels de photos
   - Défilement automatique (5 s par défaut, réglable avec data-interval)
   - Flèches, points, clavier (← → Début Fin), balayage tactile
   - Pause : au survol, au focus, onglet masqué, carrousel hors écran,
     et bouton Pause/Lecture (obligatoire en accessibilité)
   - Respecte « réduire les animations » : aucun défilement automatique
   - Libellés FR/EN (suit la langue du site via l'événement unjed:lang)
   ======================================== */
(function () {
  "use strict";

  var TEXT = {
    fr: { prev: "Photo précédente", next: "Photo suivante", pause: "Mettre le défilement en pause", play: "Reprendre le défilement", go: "Afficher la photo", of: "sur" },
    en: { prev: "Previous photo", next: "Next photo", pause: "Pause the slideshow", play: "Resume the slideshow", go: "Show photo", of: "of" }
  };
  function lang() { return document.documentElement.getAttribute("lang") === "en" ? "en" : "fr"; }
  var reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var canHover = !!(window.matchMedia && window.matchMedia("(hover: hover)").matches);

  function Carousel(root) {
    var viewport = root.querySelector(".carousel-viewport");
    var slides = Array.prototype.slice.call(root.querySelectorAll(".carousel-slide"));
    var n = slides.length;
    if (!viewport || n === 0) return;

    var prevBtn = root.querySelector(".carousel-btn.prev");
    var nextBtn = root.querySelector(".carousel-btn.next");
    var toggleBtn = root.querySelector(".carousel-pause");
    var dotsBox = root.querySelector(".carousel-dots");
    var counter = root.querySelector(".carousel-count");
    var interval = parseInt(root.getAttribute("data-interval"), 10) || 5000;

    var index = 0;
    var timer = null;
    var userPaused = reducedMotion; // choix explicite de l'utilisateur (ou préférence système)
    var hovering = false, focusing = false, inView = false;

    // Un seul slide : pas de navigation
    if (n < 2) {
      [prevBtn, nextBtn, toggleBtn, dotsBox, counter].forEach(function (el) { if (el) el.hidden = true; });
    }

    var dots = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "carousel-dot";
      b.addEventListener("click", function () { go(i, true); });
      if (dotsBox) dotsBox.appendChild(b);
      return b;
    });

    function paintLabels() {
      var t = TEXT[lang()];
      if (prevBtn) prevBtn.setAttribute("aria-label", t.prev);
      if (nextBtn) nextBtn.setAttribute("aria-label", t.next);
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-label", userPaused ? t.play : t.pause);
        toggleBtn.classList.toggle("is-paused", userPaused);
      }
      var rootLabel = root.getAttribute(lang() === "en" ? "data-label-en" : "data-label-fr");
      if (rootLabel) root.setAttribute("aria-label", rootLabel);
      slides.forEach(function (s, i) { s.setAttribute("aria-label", (i + 1) + " " + t.of + " " + n); });
      dots.forEach(function (d, i) { d.setAttribute("aria-label", t.go + " " + (i + 1) + " " + t.of + " " + n); });
    }

    function paintState() {
      slides.forEach(function (s, i) {
        var active = i === index;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach(function (d, i) {
        var active = i === index;
        d.classList.toggle("is-active", active);
        if (active) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
      });
      if (counter) counter.textContent = (index + 1) + " / " + n;
      // Prépare la photo suivante pour éviter un blanc pendant le fondu
      var nextImg = slides[(index + 1) % n].querySelector("img");
      if (nextImg && nextImg.getAttribute("loading") === "lazy") nextImg.setAttribute("loading", "eager");
    }

    function mayPlay() {
      return n > 1 && inView && !userPaused && !hovering && !focusing && !document.hidden;
    }
    function schedule() {
      window.clearTimeout(timer);
      timer = null;
      if (mayPlay()) timer = window.setTimeout(function () { go(index + 1, false); }, interval);
    }
    function go(i, fromUser) {
      index = (i + n) % n;
      paintState();
      schedule(); // chaque photo reçoit toute sa durée d'affichage
      if (fromUser) return;
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { go(index - 1, true); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(index + 1, true); });
    if (toggleBtn) toggleBtn.addEventListener("click", function () {
      userPaused = !userPaused;
      paintLabels();
      schedule();
    });

    // Clavier (sur la zone d'image focalisable)
    viewport.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, true); }
      else if (e.key === "Home") { e.preventDefault(); go(0, true); }
      else if (e.key === "End") { e.preventDefault(); go(n - 1, true); }
    });

    // Balayage tactile (le défilement vertical de la page reste possible : touch-action: pan-y)
    var sx = 0, sy = 0, tracking = false;
    viewport.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    viewport.addEventListener("touchend", function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + (dx < 0 ? 1 : -1), true);
    }, { passive: true });

    // Pauses automatiques
    if (canHover) {
      root.addEventListener("mouseenter", function () { hovering = true; schedule(); });
      root.addEventListener("mouseleave", function () { hovering = false; schedule(); });
    }
    root.addEventListener("focusin", function () { focusing = true; schedule(); });
    root.addEventListener("focusout", function () { focusing = false; schedule(); });
    document.addEventListener("visibilitychange", schedule);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        schedule();
      }, { threshold: 0.35 }).observe(root);
    } else {
      inView = true;
    }

    document.addEventListener("unjed:lang", paintLabels);
    paintLabels();
    paintState();
    schedule();
  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-carousel]"), Carousel);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
