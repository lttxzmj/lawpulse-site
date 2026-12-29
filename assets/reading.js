/* global document, location, window */
(function () {
  "use strict";
  var menu = document.querySelector(".more");
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  document.addEventListener("click", function (event) {
    if (!menu.contains(event.target)) menu.open = false;
  });

  var doc = document.querySelector("main.doc");
  var sections = Array.from(doc.querySelectorAll("h2"));
  if (!sections.length) return;
  var chapters = document.createElement("details");
  chapters.className = "chapters";
  var summary = document.createElement("summary");
  summary.textContent = doc.classList.contains("history") ? "版本目录" : "本页目录";
  var links = document.createElement("nav");
  links.setAttribute("aria-label", summary.textContent);
  chapters.append(summary, links);
  var wide = window.matchMedia("(min-width:961px)");
  function resize() {
    chapters.open = wide.matches;
  }
  resize();
  wide.addEventListener("change", resize);
  sections.forEach(function (title, i) {
    if (!title.id) title.id = "section-" + (i + 1);
    var link = document.createElement("a");
    link.href = "#" + title.id;
    link.textContent = title.textContent
      .split("（")[0]
      .replace(/^[一二三四五六七八九十]+、/, "")
      .split("：")[0];
    link.addEventListener("click", function () {
      if (!wide.matches) chapters.open = false;
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    });
    links.append(link);
  });
  doc.before(chapters);
  function highlight() {
    if (!chapters.open) return;
    var index = sections.length - 1;
    while (index >= 0 && sections[index].getBoundingClientRect().top > 135) index--;
    var current = links.querySelector("[aria-current]");
    var next = links.children[index];
    if (current === next) return;
    if (current) current.removeAttribute("aria-current");
    if (next) next.setAttribute("aria-current", "location");
  }
  if (location.hash) {
    var dest = document.getElementById(location.hash.slice(1));
    if (dest) dest.scrollIntoView();
  }
  highlight();
  document.addEventListener("scroll", highlight, { passive: true });
})();
