/* global window, location, navigator, URL, URLSearchParams, fetch, document, IntersectionObserver, clearTimeout, setTimeout */
// 静态内容的公开编号由生成器写入。点击读最终目标，Mac、Windows 指引与安装包分开。
(function () {
  "use strict";
  if (location.origin !== "https://lawpulse.leisuremaking.cn") return;
  var host = "https://lawpulse-data-1256098921.cos.ap-beijing.myqcloud.com";
  var channels = [
    "site",
    "win-guide",
    "blog",
    "law-pages",
    "case-pages",
    "law-updates",
    "gazette",
    "appinn",
    "v2ex",
    "llms",
    "other",
  ];
  var sources = {
    laws: "law-pages",
    updates: "law-updates",
    law: "law-pages",
    article: "law-pages",
    cases: "case-pages",
    guiding: "case-pages",
    gazettes: "gazette",
    gazette: "gazette",
    tutorials: "blog",
    tutorial: "blog",
  };
  var header = document.querySelector("header[data-page]");
  var query = new URLSearchParams(location.search);
  var from = header ? header.dataset.source : query.get("from");
  var page = header && header.dataset.page;
  var previous = query.get("ctx");
  function valid(ctx) {
    var parts = /^([a-z]+)\.[a-f0-9]{16}\.(brand|top|end|page)$/.exec(ctx);
    return !!parts && sources[parts[1]] === from;
  }
  if (header) {
    // 教程目录保留原有的正文返回链接，一并归入品牌入口。
    document
      .querySelectorAll('main .meta a[href="https://lawpulse.leisuremaking.cn/"]')
      .forEach(function (a) {
        a.href = header.querySelector(".brand").href;
        a.dataset.entry = "brand";
        a.dataset.action = "home";
      });
  } else {
    if (
      !valid(previous) ||
      previous.endsWith(".page") ||
      query.getAll("from").length !== 1 ||
      query.getAll("ctx").length !== 1
    )
      previous = null;
    // 跨设备仅续传有效渠道和已校验的公开页面编号。
    if (query.getAll("from").length === 1 && channels.includes(from)) {
      document.querySelectorAll("[data-copy-link]").forEach(function (button) {
        var guide = location.pathname === "/windows.html";
        var destination = new URL(guide ? "/windows.html" : "/#get", location.origin);
        destination.searchParams.set("from", from);
        if (previous) destination.searchParams.set("ctx", previous);
        button.dataset.continueUrl = destination.href;
      });
    }
    if (previous) {
      // 首页脚本已经按系统切换目标。只续传至官网和下载服务器的指定链接。
      document.querySelectorAll("a[href]").forEach(function (a) {
        var u = new URL(a.href);
        if (u.origin === location.origin && /^\/app\/?$/.test(u.pathname))
          a.relList.add("noreferrer");
        if (
          (u.origin === host && a.matches("[data-download],[data-download-win]")) ||
          (u.origin === location.origin &&
            /^\/(?:windows\.html|index\.html)?$/.test(u.pathname) &&
            !a.getAttribute("href").startsWith("#"))
        ) {
          if (u.searchParams.get("from") === "app-update") return;
          u.searchParams.set("from", from);
          u.searchParams.set("ctx", previous);
          a.href = u.href;
        }
      });
    }
  }
  if (navigator.webdriver) return;
  function send(data) {
    try {
      fetch(host + "/metrics/download-click-v1.gif?" + new URLSearchParams(data), {
        mode: "no-cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        keepalive: true,
      }).catch(function () {});
    } catch {
      // 统计和导航互相独立。
    }
  }
  function signal(action, ctx) {
    if (valid(ctx)) send({ signal: action, from: from, ctx: ctx });
  }
  // 只在指定公开页面上计数。动态交互在动作完成时通知，不读取文本和文件名。
  var supporting = /^\/(privacy|terms|changelog)\.html$/.test(location.pathname);
  var pageSlot = header
    ? "content"
    : location.pathname === "/windows.html"
      ? "guide"
      : /^\/(index\.html)?$/.test(location.pathname)
        ? "page"
        : supporting
          ? "nav"
          : null;
  var source =
    !header && query.getAll("from").length > 1
      ? "other"
      : !header && !query.has("from")
        ? pageSlot === "guide"
          ? "win-guide"
          : "site"
        : channels.includes(from)
          ? from
          : "other";
  var actions = [
    "view",
    "demo",
    "start",
    "review",
    "draft",
    "laws",
    "switch",
    "material",
    "edit",
    "save",
    "cite",
    "note",
    "preview",
    "word",
    "tracked",
    "clean",
    "txt",
    "apply",
    "undo",
    "mask",
    "web",
    "choose",
    "options",
    "select",
    "copy",
    "copy_fail",
    "pricing",
    "purchase",
  ];
  var places = [
    "page",
    "nav",
    "hero",
    "mobile",
    "entry",
    "demo",
    "report",
    "pricing",
    "footer",
    "guide",
    "content",
  ];
  function flow(action, place, ctx) {
    if (!pageSlot || from === "app-update" || !actions.includes(action) || !places.includes(place))
      return;
    var params = { flow: action, slot: place, from: source };
    if (ctx && valid(ctx)) params.ctx = ctx;
    send(params);
  }
  if (pageSlot && !header) {
    var opened = false,
      started = false;
    function openPage() {
      if (opened || document.hidden) return;
      opened = true;
      flow("view", pageSlot, previous);
    }
    if (!supporting) {
      document.addEventListener("visibilitychange", openPage);
      openPage();
    }
    window.lawpulseFlow = function (action, place) {
      flow(action, place, previous);
    };
    if (pageSlot === "page") {
      // 试改按钮会代点编辑键，只有用户发起的一次互动计入开始试用。
      function begin(event) {
        if (
          started ||
          !event.isTrusted ||
          document.hidden ||
          !event.target.closest(
            "#start-edit,[data-file],#workbench button,#workbench input,#workbench textarea,#workbench summary",
          )
        )
          return;
        started = true;
        flow("start", "demo", previous);
      }
      document.addEventListener(
        "click",
        function (event) {
          if (!event.isTrusted || document.hidden) return;
          if (event.target.closest("#start-edit")) flow("demo", "hero", previous);
          if (event.target.closest("[data-confirm-chip],[data-alternatives]:not([open]) > summary"))
            flow("options", "entry", previous);
          begin(event);
        },
        true,
      );
      document.addEventListener(
        "keydown",
        function (e) {
          if (
            ["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key) &&
            e.target.closest("[data-wb-tab]")
          )
            begin(e);
        },
        true,
      );
    }
  }
  function slot(a) {
    if (a.closest('[data-slot="report"]')) return "report";
    if (a.closest("[data-entry]") && header) return "content";
    if (a.matches(".nav-download")) return "nav";
    if (a.matches(".hero-download")) return "hero";
    if (a.matches("[data-alt-download]")) return "alternate";
    if (a.matches(".entry-btn")) return "entry";
    if (a.matches(".pricing-download")) return "pricing";
    if (a.closest(".final-download")) return "footer";
    return "guide";
  }
  function record(event) {
    if (
      !event.isTrusted ||
      event.defaultPrevented ||
      event.button !== (event.type === "click" ? 0 : 1)
    )
      return;
    var a = event.target.closest("a[href]");
    if (!a) return;
    var u = new URL(a.href);
    var group = header && a.closest("[data-entry]");
    var ctx = group ? page + "." + group.dataset.entry : previous;
    if (u.origin === location.origin && pageSlot) {
      var groupSlot = a.closest("[data-slot]");
      var place = header ? "content" : groupSlot ? groupSlot.dataset.slot : pageSlot;
      if (a.dataset.flow === "demo" || a.getAttribute("href") === "#workbench")
        flow("demo", place, ctx);
      else if (/^\/app\/?$/.test(u.pathname)) flow("web", place, ctx);
      else if (u.hash === "#get") flow("options", place, ctx);
      else if (u.pathname === "/windows.html" && pageSlot !== "guide") flow("choose", place, ctx);
      else if (a.getAttribute("href") === "#pricing") flow("pricing", place, ctx);
      else if (/^\/pay\/?$/.test(u.pathname)) flow("purchase", place, ctx);
    }
    if (u.origin === location.origin && ctx) {
      if (/^\/app\/?$/.test(u.pathname)) signal("web", ctx);
      else if (u.pathname === "/windows.html" || a.dataset.action === "choose")
        signal("choose", ctx);
      else if (header && a.dataset.action === "home") signal("home", ctx);
      return;
    }
    if (u.origin !== host || !a.matches("[data-download],[data-download-win]")) return;
    var file = /^\/(download|preview)\/LawPulse-\d+\.\d+\.\d+-(arm64\.dmg|x64\.exe)$/.exec(
      u.pathname,
    );
    if (!file || (file[1] === "preview" && file[2] !== "x64.exe")) return;
    var channel = u.searchParams.get("from");
    if (channel === "app-update") return;
    var target = file[1] === "preview" ? "preview" : file[2] === "x64.exe" ? "windows" : "mac";
    var params = {
      target: target,
      slot: slot(a),
      from: channels.includes(channel) ? channel : "other",
    };
    if (ctx && valid(ctx) && u.searchParams.get("ctx") === ctx && channel === from)
      params.ctx = ctx;
    send(params);
  }
  window.addEventListener("click", record);
  window.addEventListener("auxclick", record);
  if (!header || !valid(page + ".page")) return;
  var viewed = false,
    active = false,
    elapsed = false,
    read = false,
    timer;
  var exposed = new Set();
  function checkRead() {
    if (!read && active && elapsed && !document.hidden) {
      read = true;
      signal("read", page + ".page");
    }
  }
  function interact(e) {
    if (e.isTrusted && !document.hidden) {
      active = true;
      checkRead();
    }
  }
  ["wheel", "touchmove", "pointerdown", "keydown"].forEach(function (type) {
    window.addEventListener(type, interact, { passive: true });
  });
  var observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          function (entries) {
            entries.forEach(function (e) {
              var pos = e.target.dataset.entry;
              if (
                !document.hidden &&
                e.isIntersecting &&
                e.intersectionRatio >= 0.5 &&
                !exposed.has(pos)
              ) {
                exposed.add(pos);
                signal("seen", page + "." + pos);
                observer.unobserve(e.target);
              }
            });
          },
          { threshold: 0.5 },
        );
  function visible() {
    if (observer) observer.disconnect();
    clearTimeout(timer);
    if (document.hidden) return;
    if (!viewed) {
      viewed = true;
      signal("view", page + ".page");
    }
    if (!elapsed)
      timer = setTimeout(function () {
        elapsed = true;
        checkRead();
      }, 10000);
    if (observer)
      document.querySelectorAll("[data-entry]").forEach(function (el) {
        if (!exposed.has(el.dataset.entry)) observer.observe(el);
      });
  }
  document.addEventListener("visibilitychange", visible);
  visible();
})();
