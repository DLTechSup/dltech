(function () {
  "use strict";
  window.__dltReady = true;

  /* entrada do título do topo: espera a fonte carregar para não "pular" */
  var root = document.documentElement;
  var go = function () { root.classList.add("go"); };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { window.requestAnimationFrame(go); });
    setTimeout(go, 1200);
  } else { go(); }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* menu do celular */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("menu");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });
  }

  var hasIO = "IntersectionObserver" in window;

  /* cabeçalho ganha sombra ao rolar */
  var top = document.querySelector(".top");
  if (top) {
    var onScroll = function () { top.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* entrada dos blocos ao rolar, em cascata dentro do mesmo grupo */
  var items = [].slice.call(document.querySelectorAll("[data-reveal]"));
  items.forEach(function (el) {
    var p = el.parentElement;
    p.__n = (p.__n || 0);
    el.style.setProperty("--d", Math.min(p.__n, 5) * 90 + "ms");
    p.__n++;
  });
  if (reduce || !hasIO) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* história do atendimento: o passo no meio da tela troca a cena */
  var stage = document.querySelector(".story-stage");
  var steps = [].slice.call(document.querySelectorAll(".story-step"));
  if (stage && steps.length) {
    var setStep = function (n) {
      stage.setAttribute("data-step", n);
      steps.forEach(function (s) { s.classList.toggle("is-on", s.getAttribute("data-step") === n); });
    };
    if (hasIO) {
      var so = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setStep(en.target.getAttribute("data-step")); });
      }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
      steps.forEach(function (s) { so.observe(s); });
    }
    steps.forEach(function (s) {
      s.addEventListener("click", function () { setStep(s.getAttribute("data-step")); });
    });
  }

  /* números contam quando aparecem */
  var nums = [].slice.call(document.querySelectorAll("[data-count]"));
  if (nums.length && hasIO && !reduce) {
    nums.forEach(function (el) { el.textContent = "0"; });
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = +el.getAttribute("data-count"), t0 = null, dur = 1400;
        var tick = function (t) {
          if (!t0) t0 = t;
          var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
          el.textContent = String(Math.round(end * e));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { co.observe(el); });
  }

  /* barra de WhatsApp no celular: some enquanto o botão principal já está na tela */
  var bar = document.querySelector(".wa-bar");
  if (bar && "IntersectionObserver" in window) {
    var seen = new Set();
    var watch = [].slice.call(document.querySelectorAll("[data-hide-bar]"));
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target);
      });
      bar.classList.toggle("hide", seen.size > 0);
    }, { rootMargin: "0px 0px -90px 0px", threshold: 0 });
    watch.forEach(function (el) { io2.observe(el); });
  }
})();
