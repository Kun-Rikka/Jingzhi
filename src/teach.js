(function (J) {
  const { ic, esc, btn, date, lessons, bai, store } = J;
  function track(l) {
    return `<ol class="steps">${["发现问题", "教给小白", "小白验收", "独立挑战", "48 小时复测"].map((x, i) => `<li ${l.phase === i ? 'aria-current="step"' : ""} class="${l.phase > i ? "done" : l.phase === i ? "here" : ""}"><b>${l.phase > i ? ic("check", 14) : i + 1}</b>${x}</li>`).join("")}</ol>`;
  }
  function snippet(s) {
    return `<div class="code"><div class="file"><span>练习片段.c</span><span>C</span></div><pre>${s.code.map((v, i) => `<code class="${i === s.highlight ? "wrong" : ""}"><em>${i + 1}</em>${esc(v).replace(/\b(int|double|for|if)\b/g, "<strong>$1</strong>")}</code>`).join("")}</pre></div>`;
  }
  function run(t, title) {
    return `<section class="trace"><div class="flex"><b>${esc(title)}</b><span class="badge ${t.pass ? "teal" : "orange"}">${t.pass ? "通过" : "未通过"}</span></div><p>${esc(t.label)}</p><div class="stepsmall">${t.steps.map((v) => `<span>${esc(v)}</span>`).join("")}</div><small>小白算出 ${esc(t.value)}　应为 ${esc(t.expected)}</small></section>`;
  }
  function exam(s, l, later) {
    const q = later ? s.later : s.quiz;
    return `<div class="panel exam"><span class="over">${later ? "48 小时独立复测" : "轮到你了"}</span><h2>${esc(q.text)}</h2>
 <form id="exam">${q.opts.map((v, i) => `<label class="option"><input type="radio" name="pick" value="${i}" required>${esc(v)}</label>`).join("")}
 <label class="field">${esc(q.calc)}<input type="number" name="calc" step="any" placeholder="输入数字" required></label>
 <button class="solid">提交答案 ${ic("next", 17)}</button></form></div>`;
  }
  function workshop(id) {
    return btn("workshop:" + id, ic("lab", 16) + " 自己试一组输入", "text tryout");
  }
  function teach(state, id) {
    const l = store.lesson(state, id),
      s = lessons[id],
      r = J.trace(id, "old", s.demo),
      tr = l.last ? J.trial(id, l.last) : null;
    const head = `<h1 class="sr">${s.title} · 教学台</h1><div class="flex">${btn("nav:home", ic("back", 17) + " 返回学习台", "text")}<span>${J.chip(id)}　<span class="muted">第 ${l.round} 轮</span></span></div>${track(l)}`;
    const before = `<div class="panel"><span class="over">小白的作业</span><h2>${esc(s.goal)}</h2>${snippet(s)}${run(r, "原来的计算过程")}${workshop(id)}</div>`;
    if (l.phase === 0)
      return (
        head +
        `<div class="twocol">${before}<div class="panel ask">${bai}<h2>“${esc(s.why)}”</h2><p>先看高亮行和计算过程，再用自己的话解释原因。选一条规则教给小白，看看它能否经受住反例。</p>${btn("phase:1", "我来教你 " + ic("next"), "solid")}</div></div>`
      );
    if (l.phase === 1)
      return (
        head +
        `<div class="twocol">${tr ? `<div class="panel"><span class="over">试算结果</span><h2>${esc(s.tips[l.last])}</h2>${run(tr.demo, "原题")}${run(tr.counter, "再试一组输入")}${workshop(id)}</div>` : before}
 <div class="panel"><h2>用你的话教小白</h2><form id="teach"><label class="field">为什么会错？你会怎么改？<textarea name="note" placeholder="说明哪种输入会出错。可另起一行，用「做法：」写出你的规则。" required minlength="4" maxlength="600">${esc(l.note)}</textarea></label>
 <div class="suggestion">
  ${btn("suggest", ic("sparks", 16) + " 从解释匹配规则", "text")}
  <div id="proposal" role="status"><small>选用本地文字匹配，或直接选卡。只执行你确认的规则。</small></div>
 </div>
 <h3>教它哪条规则？</h3>${s.rules.map(([key, title, src]) => `<label class="option"><input type="radio" name="rule" value="${key}" required ${key === l.last ? "checked" : ""}><span>${esc(title)}<code>${esc(src)}</code></span></label>`).join("")}
 <div class="actions"><button class="solid">${tr ? "再教一次" : "试试这条规则"} ${ic("next", 17)}</button>${btn("phase:0", "回看原题", "text")}</div></form></div></div>`
      );
    if (l.phase === 2)
      return (
        head +
        `<div class="panel"><div class="flex"><div><span class="over">小白的规则已更新</span><h2>3 道新题全部通过</h2></div>${btn("phase:3", "换我答题 " + ic("next"), "solid")}</div>
 <p>同一组输入，原规则通过 ${J.check(id, "old").filter((t) => t.pass).length} / 3，新规则通过 3 / 3。</p>
 <p>采用规则　${esc(s.rules.find((a) => a[0] === l.rule)[1])}</p><blockquote>${esc(l.note)}</blockquote>
 <div class="three">${tr.hidden.map((t, i) => run(t, "验收 " + (i + 1))).join("")}</div>
 <p class="muted">这只是小白的成绩。接下来你要用同一个思路独立解决另一道题。</p></div>`
      );
    const o = l.outcome;
    if ((l.phase === 3 || (l.phase === 4 && Date.now() >= l.due)) && !o)
      return head + exam(s, l, l.phase === 4);
    if (o && !o.pass) {
      const q = o.kind === "review" ? s.later : s.quiz;
      return (
        head +
        `<div class="panel exam"><span class="over">${o.first ? "首答已记录" : "重试已记录"}</span><h2>再检查一下${!o.right ? "规则" : "计算结果"}</h2><p>${esc(q.reason)}</p>
 ${runCheck(o)}${btn("retry", "再答一次", "solid")}</div>`
      );
    }
    if (l.phase === 4 && Date.now() >= l.due) return head + exam(s, l, true);
    return (
      head +
      `<div class="panel exam finish">${bai}<h2>${l.phase === 5 ? "复测通过，完成一轮学习" : "独立挑战通过！"}</h2>
 <p>${esc((l.phase === 5 ? s.later : s.quiz).reason)}</p><p>${l.phase === 5 ? "这轮结果已保存，可在学习画像中查看首答记录。" : "复测将在 " + date(l.due) + " 开放，届时用另一道题验证记忆。"}</p>
 <div class="actions">${btn("nav:profile", "查看学习画像", "solid")}${btn("nav:home", "回到学习台")}${l.phase === 5 ? btn("newRound", "开始新一轮") : ""}</div></div>`
    );
  }
  function runCheck(o) {
    return `<p>选项${o.right ? "正确" : "需要修改"}，数值${o.calc ? "正确" : "需要修改"}。重试不会覆盖首次成绩。</p>`;
  }
  J.teach = teach;
})(globalThis.JZ);
