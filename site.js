// Editorial print concept, direction D: menu disclosures and section name, enlarged pictures, ink on arrival.
// All progressive enhancement: without this file the page reads complete,
// and pictures open as files.
(function () {
  "use strict";

  var hasIO = "IntersectionObserver" in window;

  /* ---------- Projects and Coursework Projects disclosures (no menu roles, by design) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".mastnav__item"), function (item) {
    var trigger = item.querySelector("[data-projects-trigger]");
    var panel = item.querySelector("[data-projects-dropdown]");
    var setOpen = function (open) {
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      panel.classList.toggle("is-open", open);
    };
    trigger.addEventListener("click", function () {
      setOpen(trigger.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && trigger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        trigger.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!trigger.contains(e.target) && !panel.contains(e.target)) setOpen(false);
    });
    item.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !item.contains(e.relatedTarget)) setOpen(false);
    });
  });

  /* ---------- Once the page has opened, load the pictures further down too: on a slow connection, a page saved as a PDF lost them ---------- */
  window.addEventListener("load", function () {
    Array.prototype.forEach.call(document.querySelectorAll("img[loading=lazy]"), function (img) { img.loading = "eager"; });
  });

  /* ---------- Enlarged pictures: over the dimmed page, with a way back. Without this the link opens the file. ---------- */
  var zoom;
  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest(".fig__zoom");
    if (!link || !window.HTMLDialogElement || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (!zoom) {
      zoom = document.createElement("dialog");
      zoom.className = "zoom";
      zoom.setAttribute("aria-label", "Enlarged picture");
      zoom.innerHTML = '<p class="zoom__bar"><a class="textlink" href="">Open the full-size file</a><button class="btn" type="button">Close</button></p><img alt="">';
      zoom.addEventListener("click", function (ev) {
        if (ev.target === zoom || ev.target.closest("button")) zoom.close();
      });
      document.body.appendChild(zoom);
    }
    var big = new Image(); // a new one each time: a reused one shows the last picture until the next has loaded
    zoom.querySelector("img").replaceWith(big);
    big.src = zoom.querySelector("a").href = link.href;
    big.alt = link.querySelector("img").alt;
    zoom.showModal();
    zoom.querySelector("button").focus();
  });

  if (!hasIO) {
    document.documentElement.classList.remove("js");
    return;
  }

  /* ---------- The menu bar stays in view (CSS); here it names the section on screen ---------- */
  var bar = document.querySelector(".masthead");
  var label = bar && bar.querySelector(".folioline__tag .folioline__more");
  var flag = document.querySelector(".flag");
  if (flag && bar) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle("is-past", !entries[0].isIntersecting);
    }, { rootMargin: "-52px 0px 0px 0px" }).observe(flag);
  }
  if (label) {
    var resting = label.innerHTML;
    var sections = Array.prototype.slice.call(document.querySelectorAll("[data-section], main section[aria-labelledby]:not(.colophon)"));
    var visible = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[sections.indexOf(e.target)] = e.isIntersecting; });
      var now = sections[visible.indexOf(true)];
      if (!now) { label.innerHTML = resting; return; }
      label.textContent = "\u00b7 " + (now.getAttribute("data-section") ||
        document.getElementById(now.getAttribute("aria-labelledby")).firstChild.textContent.trim());
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Dated build sequence: the step being read lights its part on the picture ---------- */
  var build = document.querySelector(".build");
  if (build) {
    var each = function (selector, on) {
      Array.prototype.forEach.call(build.querySelectorAll(selector), function (e) { e.classList.toggle("is-on", on(e)); });
    };
    var show = function (step) {
      each(".build__step", function (e) { return e === step; });
      each(".build__view", function (e) { return e.getAttribute("data-view") === step.getAttribute("data-view"); });
      each(".build__mark", function (e) { return e.getAttribute("data-part") === step.getAttribute("data-part"); });
    };
    var stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) show(e.target); });
    }, { rootMargin: "-60% 0px -39% 0px" }); // below the pinned picture on phones
    build.classList.add("is-live");
    show(build.querySelector(".build__step"));
    Array.prototype.forEach.call(build.querySelectorAll(".build__step"), function (s) { stepIO.observe(s); });
  }

  /* ---------- Step-by-step history: a numbered strip picks the step, and each field test plays its drawing ---------- */
  var log = document.querySelector(".log");
  if (log) {
    var steps = Array.prototype.slice.call(log.querySelectorAll(".log__step"));
    var tries = Array.prototype.slice.call(log.querySelectorAll(".try"));
    var add = function (tag, cls, html, parent) {
      var e = document.createElement(tag);
      e.className = cls; e.innerHTML = html; parent.appendChild(e);
      return e;
    };
    var list = log.querySelector(".log__steps"), at = 0;
    var strip = add("ol", "log__marks", "", log), tools = add("div", "log__bar", "", log);
    strip.setAttribute("aria-label", "Steps");
    log.insertBefore(strip, list); log.insertBefore(tools, list);
    var marks = steps.map(function (s, i) {
      var b = add("button", "log__mark" + (s.dataset.test ? " is-test" : ""),
        '<span class="log__dot">' + (i + 1) + '</span> <span class="log__name">' + s.dataset.name + "</span>", add("li", "", "", strip));
      b.type = "button";
      b.setAttribute("aria-label", (i + 1) + " " + s.dataset.name); // phones show only the number
      b.addEventListener("click", function () { go(i); });
      return b;
    });
    var swing = function (t, on) {
      t.classList.toggle("is-playing", on);
      var b = t.querySelector(".try__play");
      if (b) b.firstChild.data = on ? "Stop" : "Play";
    };
    var go = function (i) {
      at = (i + steps.length) % steps.length;
      steps.forEach(function (s, n) { s.classList.toggle("is-on", n === at); });
      marks.forEach(function (m, n) { if (n === at) m.setAttribute("aria-current", "step"); else m.removeAttribute("aria-current"); });
      tries.forEach(function (t) {
        var on = t.dataset.try === steps[at].dataset.test;
        t.classList.toggle("is-on", on);
        swing(t, on);
      });
      count.textContent = "Step " + (at + 1) + " of " + steps.length;
    };
    [["Previous", -1], ["Next", 1]].forEach(function (d) {
      var b = add("button", "", d[0], tools);
      b.type = "button";
      b.addEventListener("click", function () { go(at + d[1]); });
    });
    var count = add("span", "", "", tools);
    count.setAttribute("aria-live", "polite");
    strip.addEventListener("keydown", function (e) {
      var by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by) return;
      e.preventDefault(); go(at + by); marks[at].focus();
    });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) tries.forEach(function (t) {
      var b = add("button", "try__play", 'Play<span class="sr"> the drawing of field test ' + t.dataset.try + "</span>", t);
      b.type = "button";
      b.addEventListener("click", function () {
        if (t.classList.contains("is-playing")) return swing(t, false);
        go(steps.indexOf(log.querySelector('.log__step[data-test="' + t.dataset.try + '"]')));
      });
      t.addEventListener("animationend", function () { swing(t, false); }); // the fourth never ends, so it swings until stopped
    });
    log.classList.add("is-live");
    go(0);
  }

  /* ---------- Ink on arrival: the pen circle, the hang into No. 01 ----------
     CSS only hides these under html.js with motion allowed, so they are drawn by default. */
  var inkIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("is-drawn");
        inkIO.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -20% 0px" });
  Array.prototype.forEach.call(
    document.querySelectorAll(".pen__circle, .opener--hung"),
    function (m) { inkIO.observe(m); }
  );
})();
