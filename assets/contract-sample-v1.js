/* global window */
// 仅处理固定示例的条款。审查意见、笔记与合同正文分开，ZIP 封装复用首页的 makeSampleDocx。
(function () {
  "use strict";

  function normalize(text) {
    // XML 1.0 不接受孤立代理项及大多数控制字符。使用可见占位符，避免静默拼接相邻文字。
    return text
      .replace(/\r\n?/g, "\n")
      .replace(/[^\t\n\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "\ufffd");
  }

  function run(text, size, bold, deleted) {
    var tag = deleted ? "w:delText" : "w:t";
    var content = text
      .split(/([\n\t])/)
      .map(function (part) {
        if (part === "\n") return "<w:br/>";
        if (part === "\t") return "<w:tab/>";
        if (!part) return "";
        var escaped = part.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return "<" + tag + ' xml:space="preserve">' + escaped + "</" + tag + ">";
      })
      .join("");
    return (
      '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="宋体"/>' +
      (bold ? "<w:b/>" : "") +
      '<w:sz w:val="' +
      size +
      '"/></w:rPr>' +
      content +
      "</w:r>"
    );
  }

  function paragraph(runs, center, keepNext) {
    return (
      "<w:p><w:pPr>" +
      (keepNext ? "<w:keepNext/>" : "") +
      '<w:spacing w:after="160" w:line="360" w:lineRule="auto"/>' +
      (center ? '<w:jc w:val="center"/>' : "") +
      "</w:pPr>" +
      runs +
      "</w:p>"
    );
  }

  window.lawpulseChangeParts = function (before, after) {
    const a = Array.from(before),
      b = Array.from(after);
    let head = 0,
      tail = 0;
    while (head < a.length && a[head] === b[head]) head++;
    while (tail < Math.min(a.length, b.length) - head && a.at(-1 - tail) === b.at(-1 - tail))
      tail++;
    return [
      a.slice(0, head),
      a.slice(head, a.length - tail),
      b.slice(head, b.length - tail),
      a.slice(a.length - tail),
    ].map((chars) => chars.join(""));
  };
  window.lawpulseContractXml = function (title, clauses, tracked) {
    if (!title || !clauses.length) throw new Error("缺少示例合同或条款");
    var stamp = new Date().toISOString();
    var id = 0;
    function change(kind, value) {
      if (!value) return "";
      return (
        "<w:" +
        kind +
        ' w:id="' +
        ++id +
        '" w:author="法脉" w:date="' +
        stamp +
        '">' +
        run(value, 24, false, kind === "del") +
        "</w:" +
        kind +
        ">"
      );
    }
    var body = paragraph(run(normalize(title) + " · 条款节选", 32, true), true, true);
    body += paragraph(run("虚构示例，仅展示部分条款，请勿用于签署。", 21), true, true);
    clauses.forEach(function (clause, index) {
      var original = normalize(clause.original);
      var chosen = clause.selected ? normalize(clause.revision) : original;

      let runs = run(chosen, 24);
      if (tracked && original !== chosen) {
        const [start, removed, added, end] = window.lawpulseChangeParts(original, chosen);
        runs =
          (start ? run(start, 24) : "") +
          change("del", removed) +
          change("ins", added) +
          (end ? run(end, 24) : "");
      }
      body += paragraph(run(index + 1 + "．" + normalize(clause.name), 26, true), false, true);
      body += paragraph(runs, false, false);
    });
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
      body +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>' +
      "</w:sectPr></w:body></w:document>"
    );
  };
})();
