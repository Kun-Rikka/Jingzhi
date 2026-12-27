(function (J) {
  const { esc, ic, btn, lessons, trace } = J;
  const help = {
    extreme: "输入 1 到 8 个整数，求最大值",
    bounds: "输入数组长度 n，范围为 1 到 8",
    division: "依次输入被除数和除数，除数不能为 0",
  };
  function parse(id, text) {
    const parts = text.trim().split(/[,，\s]+/);
    if (parts.some((v) => !/^[+-]?\d+$/.test(v) || Math.abs(Number(v)) > 9999))
      throw Error("请输入 −9999 到 9999 之间的整数，用逗号或空格隔开。");
    const values = parts.map(Number);
    if (id === "extreme" && values.length <= 8) return values;
    if (id === "bounds" && values.length === 1 && values[0] >= 1 && values[0] <= 8) return values[0];
    if (id === "division" && values.length === 2 && values[1] !== 0) return values;
    throw Error(help[id] + "。");
  }

  // 从小规模整数输入中找出第一条能推翻当前规则的例子，不读取验收或测验答案。
  function* candidates(id) {
    if (id === "extreme") {
      for (let n = 1; n <= 128; n++) yield [-n, -n - 2];
    } else if (id === "bounds") {
      for (let n = 1; n <= 8; n++) yield n;
    } else {
      for (let n = 1; n <= 10; n++)
        for (let d = 1; d <= 8; d++) yield [n, d];
    }
  }
  function search(id, rule) {
    let count = 0;
    for (const input of candidates(id)) {
      count++;
      if (!trace(id, rule, input).pass) return { count, input };
    }
    return { count, input: null };
  }
  const format = (x) => Array.isArray(x) ? x.join(", ") : String(x);
  function form(id, rule) {
    const s = lessons[id];
    return `<p>换一组输入，看看这条规则还成立吗？试算不记分，也不会改变教学进度。</p>
    <form id="workshop" data-id="${id}">
      <label class="field">小白要执行的规则<select name="strategy">${s.rules.map(([key, name]) =>
        `<option value="${key}" ${key === rule ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>
      <label class="field">${help[id]}<input name="values" required maxlength="90" value="${format(s.demo)}" autocomplete="off"></label>
      <div class="actions"><button class="solid">${ic("play", 16)} 试算</button>
      ${btn("seek", ic("search", 16) + " 帮我找反例")}</div>
    </form><div id="trial" role="status"></div>`;
  }
  function step(result, index) {
    const last = result.steps.length - 1;
    return `<div class="flex"><small>第 ${index + 1} / ${last + 1} 步</small>
      <div class="actions">
       ${btn("step:-1", ic("back", 16), "iconbtn", 'aria-label="上一步"' + (index === 0 ? " disabled" : ""))}
       ${btn("step:1", ic("next", 16), "iconbtn", 'aria-label="下一步"' + (index === last ? " disabled" : ""))}
      </div></div><div class="stepvalue">${esc(result.steps[index])}</div>`;
  }
  function run(form, auto = false) {
    const id = form.dataset.id, rule = form.elements.strategy.value;
    const values = form.elements.values, output = document.getElementById("trial");
    let note = "", input;
    if (auto) {
      const found = search(id, rule);
      if (found.input === null) {
        output.innerHTML = `<p>试了 ${found.count} 组输入，暂没找到反例。有限次通过无法证明规则对所有输入成立。</p>`;
        return;
      }
      input = found.input;
      note = `第 ${found.count} 组输入推翻了这条规则。`;
      values.value = format(input);
    } else {
      try {
        input = parse(id, values.value);
      } catch (e) {
        output.textContent = e.message;
        values.focus();
        return;
      }
    }
    const result = trace(id, rule, input);
    output.innerHTML = `<section class="trace"><div class="flex"><b>${esc(result.label)}</b>
      <span class="badge ${result.pass ? "teal" : "orange"}">${result.pass ? "本例通过" : "找到反例"}</span></div>
      <p>${esc(note)}小白算出 <b>${esc(result.value)}</b>，应为 <b>${esc(result.expected)}</b>。</p>
      <div id="stepper">${step(result, 0)}</div></section>`;
    let index = 0;
    const bar = output.querySelector("#stepper");
    bar.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      index += Number(button.dataset.act.split(":")[1]);
      bar.innerHTML = step(result, index);
      const same = bar.querySelector(`[data-act="${button.dataset.act}"]`);
      (same.disabled ? bar.querySelector("button:enabled") : same)?.focus();
    });
  }
  J.workshop = { parse, search, form, run };
})(globalThis.JZ);
