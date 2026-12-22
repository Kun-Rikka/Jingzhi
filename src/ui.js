(function (J) {
  const paths = {
    home: "M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
    book: "M6 3h14v18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 15a3 3 0 0 1 3-3h14M8 7h7m-7 4h4",
    stats: "M3 3v17h18M8 15v-4m5 4V6m5 9V9",
    lab: "M9 3h6m-5 0v7l-6 9q-1 2 1 2h14q2 0 1-2l-6-9V3M8 14h8",
    help: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1",
    plus: "M5 12h14M12 5v14",
    next: "M4 12h16m-6-6 6 6-6 6",
    back: "M20 12H4m6-6-6 6 6 6",
    right: "M9 5l7 7-7 7",
    check: "M4 12l5 5L20 6",
    close: "M6 6l12 12M18 6 6 18",
    chart: "M4 19h16M6 15v-5m6 5V4m6 11v-8",
    brackets: "M8 4H4v16h4M16 4h4v16h-4M10 15l4-6",
    divide:
      "M4 12h16M11 6a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
    download: "M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5",
    clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
    sparks: "M10 4l2.3 6L18 12l-5.7 2.3L10 20l-2-5.7L2 12l6-2ZM19 2v6m-3-3h6",
    reset: "M4 4v6h6M4 10a8 8 0 1 1 1 8",
    user: "M8 8a4 4 0 1 1 8 0 4 4 0 1 1-8 0M5 20v-1a7 6 0 0 1 14 0v1",
    play: "M7 4l12 8-12 8Z",
    save: "M4 4h13l3 3v13H4ZM8 4v6h8V4M8 20v-6h8v6",
    pin: "M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M12 8v8m-4-4h8",
    folder: "M3 5h7l2 2h9v12H3ZM3 10h18",
  };
  const ic = (name, size = 19) =>
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="' +
    paths[name] +
    '"/></svg>';
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (s) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[s],
    );
  const date = (v) =>
    new Date(v).toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  const btn = (action, text, cls = "ghost", meta = "") =>
    '<button type="button" class="' +
    cls +
    '" data-act="' +
    action +
    '" ' +
    meta +
    ">" +
    text +
    "</button>";
  const chip = (id) =>
    '<span class="badge ' +
    J.lessons[id].color +
    '">' +
    J.lessons[id].title +
    "</span>";
  const icon = (id) =>
    '<span class="tile ' +
    J.lessons[id].color +
    '">' +
    ic(J.lessons[id].icon, 24) +
    "</span>";
  const bai = '<img class="bai" alt="拿着笔记本的小白" src="assets/bai.svg">';
  function download(filename, text, type = "text/csv;charset=utf-8") {
    const blob = new Blob([type.startsWith("text/csv") ? "\uFEFF" : "", text], {
        type,
      }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1800);
  }
  const csv = (rows) =>
    rows
      .map((row) =>
        row
          .map((x) => '"' + String(x ?? "").replaceAll('"', '""') + '"')
          .join(","),
      )
      .join("\r\n");
  Object.assign(J, { ic, esc, date, btn, icon, chip, bai, download, csv });
})(globalThis.JZ);
