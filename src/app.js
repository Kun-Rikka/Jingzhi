(function (J) {
  const $ = (id) => document.getElementById(id),
    { lessons, model, store, ic, btn, esc, date, chip, icon, bai } = J;
  const ids = Object.keys(lessons),
    classify = model.fit();
  let state = store.load(),
    page = "home",
    topic = "extreme",
    filter = "all",
    draft = null,
    timer;
  const menu = {
    home: ["学习台", "home", "从一道错题开始，把你的思路讲给小白听。"],
    book: ["错题本", "book", "记录没想通的代码，找到反复出现的错误。"],
    profile: ["学习画像", "stats", "把小白的进步和你的独立表现分开看。"],
    lab: ["实验室", "lab", "看看分类器学到了什么，又在哪里犯了错。"],
  };
  function sidebar() {
    $("sidebar").innerHTML =
      `<button class="brand" data-act="nav:home"><svg width="40" height="40" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="13" fill="#0a725b"/><path d="M8 21Q8 14 15 14H25Q32 14 32 21V23Q32 30 25 30H15Q8 30 8 23Z" stroke="white" stroke-width="2.4"/><path d="M16 20v4m8-4v4M20 14v-4" stroke="white" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="9" r="2.5" fill="#ffc553"/></svg><span>镜知<small>JINGZHI</small></span></button>
 <section><div class="navlabel">学习空间</div><nav>${Object.entries(menu)
   .map(([id, [title, s]]) =>
     btn(
       "nav:" + id,
       ic(s, 21) + title,
       "navbtn " + (id === (page === "teach" ? "home" : page) ? "active" : ""),
     ),
   )
   .join("")}</nav></section>
 <div class="bottom">${btn("guide", ic("help") + " 使用指南", "navbtn")}<div class="account"><span class="avatar">${ic("user", 20)}</span><div>本地学习者<small>进度保存在浏览器</small></div></div></div>`;
  }
  function heading() {
    const [title, , desc] = menu[page];
    return `<header class="flex"><div><h1>${title}</h1><p>${desc}</p></div>${btn(page === "lab" ? "guide" : "add", page === "lab" ? ic("help") + " 实验说明" : ic("plus") + " 录入错题", "solid")}</header>`;
  }
  function recommended() {
    return (
      ids.find((t) => {
        const l = state.lessons[t];
        return l?.phase === 4 && l.due <= Date.now();
      }) ||
      ids.find((t) => state.lessons[t]?.phase < 4) ||
      state.records.map((r) => r.id).find((t) => !state.lessons[t]) ||
      ids.find((t) => !state.lessons[t]) ||
      "extreme"
    );
  }
  function home() {
    const id = recommended(),
      s = lessons[id],
      l = state.lessons[id];
    const action = !l
      ? "开始教学"
      : l.phase === 4 && Date.now() >= l.due
        ? "开始复测"
        : l.phase >= 4
          ? "查看成绩"
          : "继续学习";
    return `<section class="hero"><div class="pitch"><div class="ribbon">${ic("sparks", 16)} ${l ? "继续练习" : "推荐练习"} <span></span> C 语言</div>
 <h2>${s.headline}</h2><p>${s.prompt}</p>${btn("open:" + id, action + ic("next"), "start")}</div><div class="drawing">${bai}</div></section>
 <div class="sectionHead"><h2>练习专题</h2><small>已通过独立挑战　${ids.filter((k) => state.lessons[k]?.phase >= 4).length} / 3</small></div>
 <div class="three">${ids
   .map((k) => {
     const item = lessons[k],
       stage = state.lessons[k]?.phase || 0;
     return btn(
       "open:" + k,
       `<div class="flex">${icon(k)}<small class="${stage >= 4 ? "green" : ""}">${J.summary(state, k)}</small></div><h3>${item.title}</h3><p>${item.desc}</p><div class="cardfoot"><div class="meter">${[0, 1, 2, 3].map((n) => `<i class="${stage > n ? "on" : ""}"></i>`).join("")}</div>${ic("next")}</div>`,
       "course",
     );
   })
   .join("")}</div>
 <div class="sectionHead"><h2>最近错题</h2>${btn("nav:book", "全部错题 " + ic("right", 15), "text")}</div>
 ${state.records.length ? list(state.records.slice(0, 3)) : `<div class="first"><span class="tile teal">${ic("book", 23)}</span><div><b>把自己的错题交给小白</b><p>粘贴一段 C 代码，看看它和哪些错误相似。</p></div>${btn("sample", "试用示例 " + ic("next", 16), "text")}</div>`}`;
  }
  function list(rows) {
    return `<div class="records">${rows.map((o) => `<div class="record"><div class="flex"><b>${esc(o.title)}</b>${chip(o.id)}</div><pre>${esc(o.code)}</pre><div class="flex"><small>${date(o.at)}　${o.demo ? "示例" : "手动录入"}　模型${o.prediction ? "建议 " + lessons[o.prediction].title : "未判定"}</small><div class="actions">${btn("remove:" + o.uid, "移除", "text muted")}${btn("open:" + o.id, "去教学 " + ic("next", 16), "text")}</div></div></div>`).join("")}</div>`;
  }
  function book() {
    const rows = state.records.filter(
      (r) => filter === "all" || filter === r.id,
    );
    return `<div class="flex filters"><div class="actions">${["all", ...ids].map((t) => btn("filter:" + t, t === "all" ? "全部" : lessons[t].title, t === filter ? "solid small" : "ghost small")).join("")}</div>${btn("sample", "试用示例", "text")}</div>${rows.length ? list(rows) : `<div class="panel empty">${bai}<h2>还没有这类错题</h2><p>录入错题后，先检查推荐错因，再保存到自己的错题本。</p>${btn("add", "录入第一道题", "solid")}</div>`}`;
  }
  function save() {
    if (!store.save(state))
      $("notice").textContent = "当前浏览器无法保存，请在关闭前导出学习记录。";
  }
  function toast(msg) {
    clearTimeout(timer);
    $("toast").textContent = msg;
    $("toast").hidden = false;
    timer = setTimeout(() => ($("toast").hidden = true), 2600);
  }
  const dialog = $("dialog");
  function modal(title, html) {
    dialog.innerHTML = `<div class="flex"><h2 id="modalTitle">${title}</h2>${btn("close", ic("close"), "iconbtn", 'aria-label="关闭弹窗"')}</div>${html}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  const example = {
    title: "寻找一周里的最高气温",
    code: "int best = 0;\nfor (int i = 0; i < n; i++) {\n    if (a[i] > best) best = a[i];\n}",
    demo: true,
  };
  function enter(src = {}) {
    draft = null;
    modal(
      "录入错题",
      `<p>只在本机做文本匹配，不上传或执行代码。请先删去姓名和学号。</p><form id="entry" data-demo="${!!src.demo}">
 <label class="field">题目简述<input name="title" required maxlength="80" placeholder="例如，找出最高气温" value="${esc(src.title)}"></label><label class="field">出错的 C 语言代码<textarea rows="6" name="code" placeholder="粘贴关键的几行即可" required maxlength="2500">${esc(src.code)}</textarea></label><div class="flex">${btn("sample", "填入示例", "text")}<button class="solid">分析错因 ${ic("next", 17)}</button></div></form>`,
    );
  }
  function diagnose(x) {
    draft = x;
    const res = classify(x),
      k = res.topic;
    draft.prediction = k;
    modal(
      "确认错因",
      `<p>${k ? "近邻投票建议 <b>" + lessons[k].title + "</b>。" : "没有形成多数票，请自行判断。"} 相似度不代表正确概率。</p>
 ${J.neighbors(res.near)}
 <form id="confirm"><label class="field">你认为是哪种错误？
 <select name="id" required><option value="">请选择</option>${ids.map((id) => `<option value="${id}" ${id === k ? "selected" : ""}>${lessons[id].title}</option>`).join("")}</select></label>
 <small>只支持这三种错因，其他题可以返回编辑或关闭。确认后进入同类练习。</small>
 <div class="flex foot">${btn("edit", "返回编辑", "text")}<button class="solid">确认并保存</button></div></form>`,
    );
  }
  function guide() {
    modal(
      "镜知使用指南",
      `<p>把常犯的 C 语言错误教给小白。你需要解释问题、选择规则，再独立做一题。</p>
 <h3>01　从哪里开始？</h3><p>从学习台直接选专题，或录入一段出错的代码。分类器会从 27 条自编训练题里找近邻。先由你确认，才会写入画像。</p>
 <h3>02　小白真的学到了什么？</h3><p>输入说明后选一张规则卡。小白会执行有限的一组规则，先接受反例挑战，通过后再跑三道隐藏题。文字只做复盘，系统不会自动评价解释质量。</p>
 <h3>03　如何检验自己的理解？</h3><p>通过独立挑战后，48 小时再来做一道新题。重试不会抹掉首答。学习画像可导出匿名记录，实验室里可以对比两组各 9 题的结果，点矩阵里的数字复核误判，也可以改写题意看投票如何变化。</p>
 <h3>04　数据存在哪里？</h3><p>同一浏览器、同一打开地址保存进度。共用电脑时请导出后清空本机进度。移除错题不影响已经完成的教学记录。</p>
 <div class="foot">${btn("close", "知道了", "solid")}</div>`,
    );
  }
  function render(scroll = true) {
    sidebar();
    $("page").innerHTML =
      page === "teach"
        ? J.teach(state, topic)
        : heading() +
          { home, book, profile: () => J.profile(state), lab: J.lab }[page]();
    if (scroll) {
      $("page").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function navigate(p) {
    page = p;
    try {
      if (p === "teach") sessionStorage.setItem("jingzhi:lesson", topic);
      else sessionStorage.removeItem("jingzhi:lesson");
    } catch {}
    render();
  }
  function ask(title, body, action) {
    modal(
      title,
      `<p>${body}</p><div class="actions foot">${btn("close", "取消")}${btn(action, "确认", "solid caution")}</div>`,
    );
  }
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const [a, v] = el.dataset.act.split(":");
    if (a === "workshop") {
      const rule = $("teach")?.elements.rule.value || state.lessons[v]?.last || "old";
      modal("反例工坊 · " + lessons[v].title, J.workshop.form(v, rule));
      return J.workshop.run($("workshop"));
    }
    if (a === "seek") return J.workshop.run($("workshop"), true);
    if (a === "step") return;
    if (a === "close") return dialog.close();
    if (a === "nav") {
      filter = "all";
      return navigate(v);
    }
    if (a === "open") {
      topic = v;
      store.lesson(state, topic);
      save();
      return navigate("teach");
    }
    if (a === "group") {
      J.chooseGroup(v);
      render(false);
      return document.querySelector('[data-act="group:' + v + '"]').focus();
    }
    if (a === "cell") {
      J.chooseCell(v);
      render(false);
      $("inspection").focus({ preventScroll: true });
      return $("inspection").scrollIntoView({ block: "start" });
    }
    if (a === "remix") return modal("改写再测", J.remixForm(v));
    if (a === "shorten") {
      $("remix").elements.code.value = "int gap=1; if(d<gap) gap=d;";
      return $("remix").requestSubmit();
    }
    if (a === "add") return enter();
    if (a === "guide") return guide();
    if (a === "sample") return enter(example);
    if (a === "edit") return enter(draft);
    if (a === "filter") {
      filter = v;
      return render(false);
    }
    if (a === "remove")
      return ask(
        "移除这条错题？",
        "将从错题本和画像统计中移除。教学记录会保留。",
        "delete:" + v,
      );
    if (a === "delete") {
      state.records = state.records.filter((r) => String(r.uid) !== v);
      dialog.close();
      save();
      return render(false);
    }
    if (a === "reset")
      return ask(
        "清空本机进度？",
        "将删除本浏览器中的错题、教学和测验记录。此操作不可撤销。",
        "wipe",
      );
    if (a === "wipe") {
      state = store.fresh();
      save();
      dialog.close();
      return navigate("home");
    }
    if (a === "logcsv") return J.exportLog(state);
    if (a === "modelcsv") return J.exportModel();
    if (page !== "teach" || !["phase", "retry", "newRound"].includes(a)) return;
    const l = state.lessons[topic];
    if (a === "phase") {
      l.phase = Number(v);
      if (l.phase === 0) l.last = null;
    }
    if (a === "retry") l.outcome = null;
    if (a === "newRound") {
      state.lessons[topic] = {
        round: l.round + 1,
        phase: 0,
        note: "",
        rule: "old",
      };
    }
    save();
    render();
  });
  document.addEventListener("input", (e) => {
    if (e.target.form?.id === "workshop") $("trial").textContent = "";
    if (e.target.name === "note" && page === "teach") {
      state.lessons[topic].note = e.target.value;
      save();
    }
  });
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target,
      d = Object.fromEntries(new FormData(f));
    if (f.id === "workshop") return J.workshop.run(f);
    if (f.id === "remix") {
      $("prediction").innerHTML = J.predictRemix(f.dataset.id, d.title, d.code);
      $("prediction").scrollIntoView({ block: "nearest" });
      return;
    }
    if (f.getAttribute("id") === "entry") {
      if (!d.title.trim() || !d.code.trim())
        return modal(
          "需要题意和代码",
          "<p>请补充有效内容。</p>" + btn("add", "重新填写", "solid"),
        );
      return diagnose({
        title: d.title.trim(),
        code: d.code.trim(),
        demo: f.dataset.demo === "true" && d.code.trim() === example.code,
      });
    }
    if (f.getAttribute("id") === "confirm") {
      const at = Date.now();
      state.records.unshift({ ...draft, id: d.id, uid: at, at });
      dialog.close();
      save();
      filter = "all";
      navigate("book");
      toast("已保存，可点击「去教学」开始同类练习。");
      return;
    }
    if (f.getAttribute("id") === "teach") {
      if (d.note.trim().length < 4) {
        toast("请至少写 4 个字，说明错误原因。");
        return;
      }
      state.lessons[topic].note = d.note.trim();
      store.attempt(state, topic, d.rule);
    }
    if (f.getAttribute("id") === "exam")
      store.submit(state, topic, Number(d.pick), d.calc);
    save();
    render();
  });
  // 只在当前标签页刷新时恢复上一次的教学位置，新打开时仍显示学习台。
  try {
    const active = sessionStorage.getItem("jingzhi:lesson");
    if (
      performance.getEntriesByType("navigation")[0]?.type === "reload" &&
      ids.includes(active) &&
      state.lessons[active]
    ) {
      topic = active;
      page = "teach";
    }
  } catch {}
  render(false);
})(globalThis.JZ);
