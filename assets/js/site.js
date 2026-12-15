(function () {
  "use strict";
  // menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-navigation");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll(".sub-toggle").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.parentElement;
      var open = li.classList.toggle("open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav && nav.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });

  // header: pin the white menu bar, let the green bar scroll away (same as the live site)
  var head = document.getElementById("masthead");
  var util = head && head.querySelector(".utility");
  if (head && util) {
    var setUh = function () { head.style.setProperty("--uh", util.offsetHeight + "px"); };
    setUh();
    window.addEventListener("resize", setUh);
    window.addEventListener("load", setUh);
  }

  // home slideshow
  var slider = document.querySelector("[data-slider]");
  if (slider) {
    var slides = slider.querySelectorAll(".slide");
    var dots = slider.querySelectorAll(".dot");
    var pause = slider.querySelector(".sl-pause");
    var i = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var show = function (n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-on", k === i); s.setAttribute("aria-hidden", k === i ? "false" : "true"); });
      dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    };
    var play = function () { stop(); timer = setInterval(function () { show(i + 1); }, 6000); pause.setAttribute("aria-pressed", "false"); pause.setAttribute("aria-label", "Pause slideshow"); };
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    slider.querySelector(".sl-prev").addEventListener("click", function () { show(i - 1); });
    slider.querySelector(".sl-next").addEventListener("click", function () { show(i + 1); });
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); }); });
    pause.addEventListener("click", function () {
      if (timer) { stop(); pause.setAttribute("aria-pressed", "true"); pause.setAttribute("aria-label", "Play slideshow"); } else { play(); }
    });
    slider.addEventListener("focusin", stop);
    show(0);
    if (!reduce) play(); else { pause.setAttribute("aria-pressed", "true"); pause.setAttribute("aria-label", "Play slideshow"); }
  }

  // site search
  var main = document.querySelector("[data-search]");
  if (main) {
    var form = main.querySelector("[data-search-form]");
    var input = main.querySelector("#q");
    var status = main.querySelector(".search-status");
    var list = main.querySelector(".search-results");
    var root = main.getAttribute("data-root") || "";
    var index = null;
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var run = function () {
      var q = input.value.trim().toLowerCase();
      list.innerHTML = "";
      if (!q) { status.textContent = ""; return; }
      var words = q.split(/\s+/);
      var hits = index.filter(function (p) {
        var t = (p.t + " " + p.x).toLowerCase();
        return words.every(function (w) { return t.indexOf(w) !== -1; });
      });
      status.textContent = hits.length ? hits.length + " result" + (hits.length === 1 ? "" : "s") : "Sorry, but nothing matched your search terms. Please try again with some different keywords.";
      hits.slice(0, 50).forEach(function (p) {
        var t = p.x, k = t.toLowerCase().indexOf(words[0]);
        var snip = t.slice(Math.max(0, k - 80), k + 160);
        var li = document.createElement("li");
        li.innerHTML = '<a href="' + esc(root + p.u) + '">' + esc(p.t) + "</a><br>" + esc((k > 80 ? "… " : "") + snip + " …");
        list.appendChild(li);
      });
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (index) { run(); return; }
      status.textContent = "Searching…";
      fetch(main.getAttribute("data-index")).then(function (r) { return r.json(); }).then(function (d) { index = d; run(); })
        .catch(function () { status.textContent = "Search is not available right now."; });
    });
    var m = /[?&]s=([^&]+)/.exec(location.search);
    if (m) { input.value = decodeURIComponent(m[1].replace(/\+/g, " ")); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); }
  }
})();
