(function (J) {
  const { ic, btn, esc, date, lessons, model, chip, download, csv } = J;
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
  const topics = Object.keys(lessons);
  const label = (id) => lessons[id]?.title || "未判定";
  let group = "original", cell = "all";
  function chooseGroup(id) {
    group = id;
    cell = "all";
  }
  function chooseCell(id) {
    cell = id;
  }
  const cellId = (r) => r.item.topic + "-" + (r.topic || "unknown");
  function visible(r) {
    if (cell === "all") return true;
    if (cell === "errors") return r.topic !== r.item.topic;
    return cell === cellId(r);
  }
  function matrixView(matrix) {
    const cols = topics.concat("unknown");
    return `<div class="matrix"><table><caption>横向看每类题被模型分到了哪里，点数字筛选</caption>
      <thead><tr><th scope="col"><span>标注 ↓</span> <span>预测 →</span></th>${cols.map((t) => `<th scope="col">${label(t)}</th>`).join("")}</tr></thead>
      <tbody>${topics.map((a) => `<tr><th scope="row">${label(a)}</th>${cols.map((b) => {
        const value = matrix[a][b] || 0, key = a + "-" + b;
        const desc = `标注为${label(a)}，预测为${label(b)}，${value}题`;
        return `<td>${value ? btn("cell:" + key, value, a === b ? "hit" : "miss",
          `aria-label="${desc}" aria-pressed="${cell === key}"`) : "0"}</td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function votes(result) {
    const tally = topics.filter((t) => result.votes[t])
      .map((t) => `${label(t)} ${result.votes[t]} 票`).join(" · ");
    return `<div class="ballot"><b>${label(result.topic)}</b><small>${tally || "没有正相似度的近邻"}</small></div>`;
  }
  function lab() {
    const { rows, correct, unknown, matrix, training } = J.experiment.evaluate(group);
    const wrong = rows.length - correct - unknown;
    const filtered = rows.filter(visible);
    const heading = cell === "all" ? "全部" : cell === "errors" ? "错判与未判定"
      : cell.split("-").map(label).join(" → ");
    const tabs = Object.entries(J.experiment.groups).map(([id, g]) =>
      btn("group:" + id, g.name + " · " + g.items.length, "tab", `aria-pressed="${id === group}"`)).join("");
    const highlight = group === "review" ? "review-02" : "extreme-11";
    const hint = group === "review" ? "同一段代码省略遍历后，三票还会都投给循环边界吗？"
      : "求最低成绩的题没有除法，为什么两票投给整数除法？";
    return `<section class="panel">
      <div class="flex"><div class="tabs">${tabs}</div>${btn("modelcsv", ic("download", 16) + " 导出本组 CSV", "ghost small")}</div>
      <div class="analysis"><div>
        <span class="over">${ic("target", 16)} ${J.experiment.groups[group].name}命中</span>
        <div class="scoreline">${correct}<small> / ${rows.length} 题</small></div>
        <div class="scorebar" aria-hidden="true">${[correct, wrong, unknown].map(n => `<i style="flex:${n}"></i>`).join("")}</div>
        <div class="key"><span>命中 ${correct}</span><span>错判 ${wrong}</span><span>未判定 ${unknown}</span></div>
        <p>同一批 ${training} 道训练题，两组自编题分别测试。未判定也计入分母，不能用来估计真实学生的准确率。</p>
      </div>${matrixView(matrix)}</div>
      <details><summary>模型怎样判断？</summary><p>提取题意和代码中的词与相邻记号，按 TF-IDF 加权，比较余弦相似度。最相近的 3 个正分案例各投一票，至少两票相同才给建议。相似度不等于正确概率。两组测试题都不参与建索引。</p></details>
    </section>
    <div class="callout flex"><div><b>${ic("bulb", 18)} 动手改写</b><p>${hint}</p></div>
       ${btn("remix:" + highlight, "试一试 " + ic("next", 16), "solid small")}</div>
    <section class="panel" id="inspection" tabindex="-1"><div class="flex"><h2>逐题复核</h2>
      <div class="tabs">${btn("cell:all","全部","tab",`aria-pressed="${cell === "all"}"`)}
      ${btn("cell:errors","只看失误","tab",`aria-pressed="${cell === "errors"}"`)}</div></div>
      <p>${heading} · ${filtered.length} 题</p>
      ${filtered.map((r) => {
        const matched = r.topic === r.item.topic;
        return `<details class="eval"><summary><span>${esc(r.item.title)}</span><span class="badge ${matched ? "teal" : "orange"}">${!r.topic ? "未判定" : matched ? "命中" : "错判"}</span></summary>
          <div class="flex"><small>${esc(r.item.id)}　标注为${label(r.item.topic)}</small>
          ${btn("remix:" + r.item.id, ic("edit", 16) + " 改写再测", "text")}</div>
          <pre class="single">${esc(r.item.code)}</pre>
          <small>输入 ${esc(r.item.input)}　原结果 ${esc(r.item.actual)}　期望 ${esc(r.item.expected)}</small>
          ${votes(r)}${neighbors(r.near)}</details>`;
      }).join("")}</section>`;
  }
  function neighbors(near) {
    return near.map(({item, score, evidence}) =>
      `<div class="neighbor"><div class="flex">${chip(item.topic)}<b>${esc(item.title)}</b>
        <small>相似度 ${(score * 100).toFixed(1)}%</small></div><code>${esc(item.code)}</code>
        <details><summary>哪些词贡献最大？</summary><p>每一项是两边归一化权重的乘积。全部相加得到相似度 ${score.toFixed(6)}，显示前 6 项。</p>
        <div class="evidence">${evidence.slice(0, 6).map(({term, weight}) =>
          `<span><code>${esc(term)}</code> +${weight.toFixed(4)}</span>`).join("")}</div></details>
      </div>`).join("") || "<p>没有足够相似的记录，请自行选择。</p>";
  }
  const findItem = (id) => J.experiment.groups[group].items.find((c) => c.id === id);
  function remixForm(id) {
    const item = findItem(id);
    return `<p>只改待匹配的文本，看看投票如何变化。不会运行 C 代码、保存改写或修改测试结果。</p>
      <form id="remix" data-id="${id}">
      <label class="field">题意<input name="title" maxlength="80" value="${esc(item.title)}"></label>
      <label class="field">代码片段<textarea name="code" rows="4" maxlength="2500" spellcheck="false">${esc(item.code)}</textarea></label>
      <div class="flex"><button class="solid">${ic("play",16)} 重新预测</button>
      ${id === "review-02" ? btn("shorten", "试着省略循环", "text") : ""}
      ${btn("remix:" + id, "恢复原文", "text")}</div></form>
      <div id="prediction" role="status"><h3>原始预测</h3>${votes(model.fit()(item))}</div>`;
  }
  function predictRemix(id, title, code) {
    const {before, after} = J.experiment.compare(findItem(id), title, code);
    return `<h3>改写前</h3>${votes(before)}<h3>改写后</h3>${votes(after)}
      <p>改动可能改变题意。这里只比较文本匹配结果，不给改写后的题打分。</p>${neighbors(after.near)}`;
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
      group === "review" ? "jingzhi-review.csv" : "jingzhi-evaluation.csv",
      csv([
        ["id", "label", "prediction", "match", "neighbors"],
        ...J.experiment
          .evaluate(group)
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
    chooseGroup,
    chooseCell,
    remixForm,
    predictRemix,
    summary,
    profile,
    neighbors,
    exportLog,
    exportModel,
  });
})(globalThis.JZ);
