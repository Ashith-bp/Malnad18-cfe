/* Motion and gallery: hero slideshow, scroll reveals, auto-scrolling estate gallery with lightbox.
   Everything respects the "reduce motion" setting and the page still works without this file. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  if (!reduce) root.classList.add("js-motion");

  /* ---- header turns compact once the page scrolls ---- */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      if ((window.scrollY || 0) > 24) root.setAttribute("data-scrolled", ""); else root.removeAttribute("data-scrolled");
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---- hero slideshow ---- */
  var hero = document.querySelector("[data-slider]");
  if (hero) {
    var slides = [].slice.call(hero.querySelectorAll(".slide"));
    var dots = hero.querySelector(".slide-dots");
    var label = hero.querySelector(".slide-label");
    var btn = hero.querySelector(".slide-pause");
    var cur = 0, timer = null, playing = !reduce, DUR = 6500;
    slides.forEach(function (s, i) {
      var d = document.createElement("button"); d.type = "button"; d.className = "dot";
      d.setAttribute("aria-label", "Show photo " + (i + 1) + ": " + (s.getAttribute("data-label") || ""));
      d.addEventListener("click", function () { go(i); restart(); });
      dots.appendChild(d);
    });
    var dotEls = [].slice.call(dots.children);
    function show(i) {
      slides.forEach(function (s, k) { s.classList.toggle("on", k === i); });
      dotEls.forEach(function (d, k) { d.classList.toggle("on", k === i); d.style.setProperty("--dur", DUR + "ms"); d.setAttribute("aria-current", k === i ? "true" : "false"); });
      if (label) label.textContent = slides[i].getAttribute("data-label") || "";
      cur = i;
    }
    function go(i) { show((i + slides.length) % slides.length); }
    function tick() { go(cur + 1); }
    function start() { if (!playing || timer) return; timer = setInterval(tick, DUR); hero.classList.add("playing"); }
    function stop() { clearInterval(timer); timer = null; hero.classList.remove("playing"); }
    function restart() { stop(); start(); }
    if (btn) btn.addEventListener("click", function () {
      playing = !playing; btn.setAttribute("aria-pressed", String(!playing));
      btn.textContent = playing ? "Pause" : "Play";
      if (playing) start(); else stop();
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    show(0); start();
  }

  /* ---- reveal on scroll (small and quick). Also picks up elements the page adds later. ---- */
  var io = null;
  if (!reduce && "IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  }
  function watch() {
    [].slice.call(document.querySelectorAll("[data-reveal]:not([data-rv])")).forEach(function (el) {
      el.setAttribute("data-rv", "");
      if (!io) { el.classList.add("in"); return; }
      var sibs = el.parentNode ? [].slice.call(el.parentNode.children).filter(function (c) { return c.hasAttribute("data-reveal"); }) : [el];
      el.style.setProperty("--d", Math.min(sibs.indexOf(el), 4) * 90 + "ms");
      io.observe(el);
    });
  }
  watch();
  if (io && "MutationObserver" in window) new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });

  /* ---- estate gallery: slow auto-scroll, pause on hover, click for large photo ---- */
  var gal = document.querySelector("[data-gallery]");
  if (gal) {
    var track = gal.querySelector(".gal-track");
    var items = [].slice.call(track.querySelectorAll("a"));
    if (!reduce) items.forEach(function (a) { var c = a.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; track.appendChild(c); });
    else gal.classList.add("static");
    var box = null, idx = 0, lastFocus = null;
    function open(i) {
      idx = (i + items.length) % items.length; lastFocus = document.activeElement;
      if (!box) {
        box = document.createElement("div"); box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Estate photos");
        box.innerHTML = '<button class="lb-close" aria-label="Close">Close</button><button class="lb-prev" aria-label="Previous photo">&#8249;</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-next" aria-label="Next photo">&#8250;</button>';
        document.body.appendChild(box);
        box.addEventListener("click", function (e) { if (e.target === box) close(); });
        box.querySelector(".lb-close").addEventListener("click", close);
        box.querySelector(".lb-prev").addEventListener("click", function () { open(idx - 1); });
        box.querySelector(".lb-next").addEventListener("click", function () { open(idx + 1); });
        var sx = null;
        box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
        box.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) open(idx + (dx < 0 ? 1 : -1)); sx = null; });
      }
      var a = items[idx];
      box.querySelector("img").src = a.getAttribute("href"); box.querySelector("img").alt = a.getAttribute("data-alt") || "";
      box.querySelector("figcaption").textContent = a.getAttribute("data-alt") || "";
      box.classList.add("open"); document.body.style.overflow = "hidden"; box.querySelector(".lb-close").focus();
    }
    function close() { if (!box) return; box.classList.remove("open"); document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
    track.addEventListener("click", function (e) {
      var a = e.target.closest("a"); if (!a) return; e.preventDefault();
      var n = items.indexOf(a); if (n < 0) n = items.indexOf(items.filter(function (x) { return x.getAttribute("href") === a.getAttribute("href"); })[0]);
      open(n);
    });
    document.addEventListener("keydown", function (e) {
      if (!box || !box.classList.contains("open")) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowRight") open(idx + 1); else if (e.key === "ArrowLeft") open(idx - 1);
    });
  }
})();

/* ---- hero video: plays only when allowed, fades in over the poster ---- */
(function () {
  "use strict";
  var v = document.getElementById("heroVid");
  if (!v) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conn = navigator.connection || {};
  if (reduce || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")) return;   // stay on the still photo
  v.addEventListener("playing", function () { v.classList.add("on"); });
  var p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay refused: the photo stays */ });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause(); }); }, { threshold: 0.05 }).observe(v);
  }
})();
