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

  var hasIO = "IntersectionObserver" in window;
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


  /* palavras do título do topo entram uma a uma */
  var wrapWords = function (node, cls, start) {
    var i = start;
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
          var w = document.createElement("span");
          w.className = cls; w.textContent = t; w.style.setProperty("--i", i++);
          frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1) {
        var inner = n.classList.contains("grad") ? cls + " grad" : cls;
        n.classList.remove("grad");
        i = wrapWords(n, inner, i);
      }
    });
    return i;
  };
  var h1 = document.querySelector(".hero h1");
  if (h1) wrapWords(h1, "w", 0);

  /* manifesto: cada palavra acende num trecho da rolagem */
  var man = document.querySelector(".manifesto-text");
  if (man) {
    var total = wrapWords(man, "w", 0);
    [].slice.call(man.querySelectorAll(".w")).forEach(function (w, k) {
      var st = 12 + (k / total) * 38;
      w.style.setProperty("--s", st.toFixed(1) + "%");
      w.style.setProperty("--e", (st + 6).toFixed(1) + "%");
    });
  }

  /* menu: o texto rola para cima ao passar o mouse */
  [].slice.call(document.querySelectorAll(".nav a:not(.btn)")).forEach(function (a) {
    var t = a.textContent;
    a.textContent = "";
    var r = document.createElement("span"); r.className = "roll";
    var s1 = document.createElement("span"); s1.textContent = t;
    var s2 = document.createElement("span"); s2.textContent = t; s2.setAttribute("aria-hidden", "true");
    r.appendChild(s1); r.appendChild(s2); a.appendChild(r);
  });

  /* foco de luz que acompanha o mouse nos cartões e nos pontos do topo */
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (fine) {
    var pend = null, ev = null;
    document.addEventListener("pointermove", function (e) {
      ev = e;
      if (pend) return;
      pend = requestAnimationFrame(function () {
        pend = null;
        var card = ev.target.closest && ev.target.closest(".spot");
        if (card) {
          var r = card.getBoundingClientRect();
          card.style.setProperty("--mx", (ev.clientX - r.left) + "px");
          card.style.setProperty("--my", (ev.clientY - r.top) + "px");
        }
        var hero = ev.target.closest && ev.target.closest(".hero");
        if (hero) {
          var h = hero.getBoundingClientRect();
          hero.style.setProperty("--hx", (ev.clientX - h.left) + "px");
          hero.style.setProperty("--hy", (ev.clientY - h.top) + "px");
        }
      });
    }, { passive: true });
  }

  /* o cursor do técnico: mostra sozinho como o seletor funciona,
     para assim que a pessoa toca nele e pode ser pausado */
  var counter = document.querySelector(".counter");
  if (counter && !reduce && hasIO) {
    var rc = counter.querySelector(".rc");
    var dbtn = counter.querySelector(".demo-btn");
    var order = ["f1", "f4", "f6", "f3"];
    var step = 0, timer = null, visible = false, paused = false, stopped = false;
    var place = function (el) {
      var c = counter.getBoundingClientRect(), r = el.getBoundingClientRect();
      rc.style.setProperty("--rx", Math.round(r.left - c.left + r.width * 0.62) + "px");
      rc.style.setProperty("--ry", Math.round(r.top - c.top + r.height * 0.55) + "px");
      rc.classList.toggle("flip", (r.left - c.left + r.width * 0.62) > c.width - 150);
    };
    var tick = function () {
      timer = null;
      if (stopped || paused || !visible || document.hidden) return;
      var id = order[step % order.length]; step++;
      var lab = counter.querySelector('label[for="' + id + '"]');
      var inp = document.getElementById(id);
      if (!lab || !inp) return;
      place(lab);
      timer = setTimeout(function () {
        if (stopped || paused) return;
        rc.classList.remove("click"); void rc.offsetWidth; rc.classList.add("click");
        inp.checked = true;
        timer = setTimeout(tick, 4200);
      }, 1000);
    };
    var run = function () { if (!timer && !stopped && !paused && visible) timer = setTimeout(tick, 400); };
    var halt = function () { if (timer) { clearTimeout(timer); timer = null; } };
    var stop = function () { stopped = true; halt(); counter.classList.remove("demo-on", "demo-paused"); };
    setTimeout(function () {
      if (stopped) return;
      counter.classList.add("demo-on");
      var first = counter.querySelector('label[for="f3"]');
      if (first) { place(first); }
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) run(); else halt();
      }, { threshold: 0.4 }).observe(counter);
    }, 2200);
    counter.addEventListener("change", stop);
    counter.addEventListener("pointerdown", function (e) { if (!e.target.closest(".demo-btn")) stop(); });
    if (dbtn) dbtn.addEventListener("click", function () {
      paused = !paused;
      counter.classList.toggle("demo-paused", paused);
      dbtn.textContent = paused ? "Retomar demonstração" : "Pausar demonstração";
      if (paused) halt(); else run();
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) halt(); else run(); });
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
