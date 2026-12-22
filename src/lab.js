(function (J) {
  const { ic, btn, esc, date, lessons, model, cases, chip, download, csv } = J;
  const counts = (a, cond) => a.filter(cond).length;
  function summary(state, id) {
    const l = state.lessons[id];
    if (!l) return "未开始";
    if (l.phase === 4) return Date.now() >= l.due ? "待复测" : "等待复测";
    return ["查看原题", "教学中", "小白通过", "待挑战", "等待复测", "已完成"][
      l.phase
    ];
  }
  function profile(state) {
    const quiz = state.log.filter((e) => e.first && e.kind === "quiz"),
      review = state.log.filter((e) => e.first && e.kind === "review");
    const totals = [
      ["已确认错题", state.records.length],
      [
        "小白通过专题",
        counts(Object.values(state.lessons), (l) => l.phase >= 2) + " / 3",
      ],
      ["本人首答通过", counts(quiz, (e) => e.pass) + " / " + quiz.length],
      ["复测首答通过", counts(review, (e) => e.pass) + " / " + review.length],
    ];
    return `<div class="metrics">${totals.map(([k, v]) => `<div class="panel"><small>${k}</small><strong>${v}</strong></div>`).join("")}</div>
 <div class="panel"><h2>错因分布</h2><p>仅统计在本机确认过的错题。学习次数和错题量不代表能力。</p>
 ${Object.keys(lessons)
   .map((id) => {
     const n = counts(state.records, (r) => r.id === id),
       l = state.lessons[id];
     return `<div class="stat"><div>${chip(id)}　<b>${n} 题</b></div><div><div class="bar"><i style="width:${(n * 100) / (state.records.length || 1)}%"></i></div><small>${l?.phase === 4 ? "复测开放时间 " + date(l.due) : summary(state, id)}</small></div>${btn("open:" + id, "查看练习 " + ic("right", 14), "text")}</div>`;
   })
   .join("")}</div>
 <div class="panel"><div class="flex"><h2>学习记录</h2>${btn("logcsv", ic("download", 16) + " 导出匿名 CSV", "ghost small")}</div><p>保留本机的每一次尝试。导出内容不含错题原文和你的解释。</p>
 ${
   state.log.length
     ? `<div class="scroll"><table><thead><tr><th>时间</th><th>专题</th><th>轮次</th><th>环节</th><th>结果</th></tr></thead><tbody>${state.log
         .slice()
         .reverse()
         .map(
           (e) =>
             `<tr><td>${date(e.at)}</td><td>${lessons[e.id].title}</td><td>${e.round}</td><td>${{ teach: "教小白", quiz: "独立挑战", review: "48 小时复测" }[e.kind]} ${e.kind === "teach" ? "" : e.first ? "· 首答" : "· 重试"}</td><td>${e.pass ? "通过" : "需修正"}</td></tr>`,
         )
         .join("")}</tbody></table></div>`
     : '<div class="empty">完成一次教学后，这里会显示尝试记录。</div>'
 }</div>
 <div class="flex"><small>学习记录保存在当前浏览器，切换设备或更改打开路径可能无法读取。</small>${btn("reset", "清空本机进度", "text danger")}</div>`;
  }
  function lab() {
    const { rows, correct, unknown } = model.evaluate();
    const training = cases.filter((s) => s.set === "train");
    return `<div class="panel"><div class="flex"><h2>错因识别实验</h2>${btn("modelcsv", ic("download", 16) + " 导出评估表", "ghost small")}</div><p>仅使用自编的 C 语言案例，真实错题不参与训练。结果用于检查原型，不能推断真实课程准确率。</p>
 <div class="metrics inset">${[
   ["训练案例", training.length],
   ["测试案例", rows.length],
   ["首次命中", correct + " / " + rows.length],
   ["无法判定", unknown],
 ]
   .map(
     ([name, val]) =>
       `<div><small>${name}</small><strong>${val}</strong></div>`,
   )
   .join("")}</div>
 <details><summary>模型怎样判断？</summary><p>从训练题意、代码提取字词和相邻记号，按 TF-IDF 加权。与训练案例比较余弦相似度，只取最相似的 3 条正分记录。至少两票一致才提示错因，否则交给人判断。</p><p>留出题仅用于评估。未判断也计入分母。相似度衡量文本接近程度，不等于分类正确的概率。</p></details></div>
 <div class="panel"><h2>逐题复核</h2><p>展开任一项，查看错误代码和影响判断的近邻。</p>
 ${rows
   .map(
     (
       r,
     ) => `<details class="eval"><summary><span>${esc(r.item.title)}</span><span class="badge ${r.item.topic === r.topic ? "teal" : "orange"}">${r.topic ? (r.item.topic === r.topic ? "命中" : "错判") : "未判定"}</span></summary>
 <p>人工标注　${lessons[r.item.topic].title}　模型判断　${lessons[r.topic]?.title || "无法确定"}</p><pre class="single">${esc(r.item.code)}</pre>
 ${neighbors(r.near)}</details>`,
   )
   .join("")}</div>
 <div class="panel"><h2>如何验证学习效果？</h2><p>请把模型分类、小白的规则验收与真人独立首答分开。可以用“学习画像”导出的记录检查首答和 48 小时后的新题，重试另列。小规模对照实验请参阅仓库中的实验手册。</p></div>`;
  }
  function neighbors(near) {
    return near.length
      ? near
          .map(
            (n) =>
              `<div class="neighbor"><div class="flex">${chip(n.item.topic)}<b>${esc(n.item.title)}</b><small>相似度 ${(n.score * 100).toFixed(1)}%</small></div><code>${esc(n.item.code)}</code></div>`,
          )
          .join("")
      : "<p>没有足够相似的记录，请自行选择。</p>";
  }
  function exportLog(state) {
    download(
      "jingzhi-progress.csv",
      csv([
        [
          "time_utc",
          "topic",
          "round",
          "step",
          "first",
          "passed",
          "rule",
          "hidden_passed",
        ],
        ...state.log.map((e) => [
          new Date(e.at).toISOString(),
          e.id,
          e.round,
          e.kind,
          e.first,
          e.pass,
          e.rule,
          e.passed,
        ]),
      ]),
    );
  }
  function exportModel() {
    download(
      "jingzhi-evaluation.csv",
      csv([
        ["id", "label", "prediction", "match", "neighbors"],
        ...model
          .evaluate()
          .rows.map((r) => [
            r.item.id,
            r.item.topic,
            r.topic || "unknown",
            r.topic === r.item.topic,
            r.near.map((x) => x.item.id).join(" "),
          ]),
      ]),
    );
  }
  Object.assign(J, {
    lab,
    summary,
    profile,
    neighbors,
    exportLog,
    exportModel,
  });
})(globalThis.JZ);
