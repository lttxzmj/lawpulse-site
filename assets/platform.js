/* global document, window, navigator, URL */
// 只在当前页面选择展示的入口。不要将系统或架构写入链接、埋点或持久存储。
(function () {
  "use strict";
  var root = document.documentElement;
  var hints = navigator.userAgentData;
  var ua = navigator.userAgent || "";
  var touchMac = /Macintosh|MacIntel/.test(ua + navigator.platform) && navigator.maxTouchPoints > 1;
  var mobile =
    touchMac || (hints && hints.mobile) || /Mobile|Android|iPhone|iPad|iPod|HarmonyOS/i.test(ua);
  var win = /Windows NT 10\.0/.test(ua);
  var mac = /Macintosh/.test(ua);
  var heading = document.querySelector("header.site[data-page]");
  var group = document.querySelector(".entry-grid");
  var guide = document.querySelector("[data-windows-guide]");
  var compact = window.matchMedia("(max-width:760px), (pointer:coarse)");
  var facts = {};
  var chosen = false;
  if (mobile) root.classList.add("mobile-device");

  function target() {
    if (mobile || compact.matches) return "web";
    if (
      win &&
      !/Windows NT 10\.0; ARM|ARM64/i.test(ua) &&
      (!facts.architecture || facts.architecture === "x86") &&
      (!facts.bitness || facts.bitness === "64")
    )
      return "win";
    if (mac && facts.architecture === "arm" && facts.bitness === "64") return "mac";
    if (mac && !facts.architecture) return "check";
    return "web";
  }

  function render() {
    var platform = target();
    if (group && !chosen) {
      var main = group.querySelector("[data-recommended]");
      var others = group.querySelector("[data-alternatives]");
      var card = group.querySelector(
        '[data-entry="' + (platform === "check" ? "mac" : platform) + '"]',
      );
      if (!main.contains(card)) {
        others.appendChild(main.firstElementChild);
        main.appendChild(card);
      }
      group.querySelector("[data-confirm-chip]").hidden = platform !== "check";
      group.querySelector("[data-download]").hidden = platform === "check";
      group.querySelector("[data-chip-tip]").hidden = platform === "mac" || platform === "check";
      others.querySelector("summary").textContent =
        platform !== "web" ? "其他版本" : mac && !mobile ? "查看 Mac 版与其他版本" : "查看电脑版本";
    }
    var report = document.querySelector(".continue .desktop");
    if (report) {
      report.querySelector("[data-download]").hidden = platform !== "mac";
      report.querySelector("[data-win-guide]").hidden = platform !== "win";
      report.querySelector("[data-options]").textContent =
        platform === "web" || platform === "check" ? "选择电脑版本" : "其他版本";
    }
    if (guide) {
      var unsupported = win && !mobile && !compact.matches && platform === "web";
      guide.classList.toggle("incompatible", unsupported);
      guide.querySelector("[data-compatibility]").hidden = !unsupported;
    }
    if (!heading) return;
    // 阅读页不请求处理器信息。保留原始来源、入口及无脚本手动选择路径。
    var top = heading.querySelector(".get-app");
    var macLink = document.querySelector(".cta [data-download]");
    var winLink = document.querySelector('.cta [data-action="choose"]:not(.get-options)');
    if (!top || !macLink || !winLink) return;
    var options = heading.querySelector(".get-options");
    top.href = platform === "win" ? winLink.href : options.href;
    var url = new URL(top.href);
    url.searchParams.set("ctx", heading.dataset.page + ".top");
    top.href = url.href;
    top.textContent = platform === "win" ? "选择 Windows 版本" : "下载桌面版";
    macLink.hidden = true;
    winLink.hidden = platform !== "win";
    var end = document.querySelector(".cta .get-options");
    end.classList.toggle("show-options", platform !== "win");
    end.textContent = mobile || compact.matches ? "电脑端选项" : "选择电脑版本";
  }
  if (group) {
    function lock() {
      chosen = true;
    }
    group.querySelector("[data-confirm-chip]").addEventListener("click", function () {
      lock();
      this.hidden = true;
      group.querySelector("[data-chip-tip]").hidden = false;
      var link = group.querySelector("[data-download]");
      link.hidden = false;
      link.focus({ preventScroll: true });
    });
    group.addEventListener("pointerdown", lock);
    group.addEventListener("focusin", lock);
    // 浏览器切换设备布局时恢复适配，避免把隐藏的桌面卡留在推荐位。
    compact.addEventListener("change", function () {
      chosen = false;
      render();
    });
  } else if (heading || guide) {
    compact.addEventListener("change", render);
  }
  render();
  if (
    mobile ||
    heading ||
    (!group && !guide) ||
    (!win && !mac) ||
    !hints ||
    typeof hints.getHighEntropyValues !== "function"
  )
    return;
  Promise.resolve()
    .then(function () {
      return hints.getHighEntropyValues(["architecture", "bitness"]);
    })
    .then(function (info) {
      if (!info || chosen) return;
      facts = info;
      render();
    })
    .catch(function () {
      /* 浏览器未提供，保留手动入口。 */
    });
})();
