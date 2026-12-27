(function (J) {
  const lessons = {
    extreme: {
      title: "极值初始化",
      icon: "chart",
      color: "purple",
      desc: "求最值时，该从哪个数开始比？",
      headline: "最大的数，怎么会是 0？",
      prompt:
        "小白在三个负数里找最大值，却选了数组里根本没有的 0。你能教它一个更可靠的办法吗？",
      goal: "找出非空整数数组里的最大值。",
      why: "明明有三个数，我怎么一个都没选中？",
      unit: "当前最大值",
      code: [
        "int a[] = {-8, -3, -6};",
        "int best = 0;",
        "for (int i = 0; i < 3; i++) {",
        "    if (a[i] > best) best = a[i];",
        "}",
      ],
      highlight: 1,
      demo: [-8, -3, -6],
      counter: [-120, -105],
      rules: [
        ["patch", "把起点调低到 −100", "int best = -100;"],
        ["first", "用数组首元素，随后从第二项比起", "int best = a[0];"],
        ["old", "保留 0，只在发现更大值时更新", "int best = 0;"],
        [
          "skipLast",
          "首元素作初值，却只比较到倒数第二项",
          "int best = a[0]; /* 随后 i < n - 1 */",
        ],
      ],
      tips: {
        patch: "这组数都小于 −100。先想想，起点可不可以直接从输入里拿？",
        old: "全为负数时，每次比较都保留 0，可它并不在数组里。",
        skipLast:
          "首元素已经参与后，省掉的这一次究竟是重复比较，还是一个尚未见过的新元素？请用只有两项的数组列出实际比较的下标。",
      },
      quiz: {
        text: "换个方向，找最低价格。非空数组为 {12, 7, 19}。哪段初始化适用于任何非空价格数组？",
        opts: [
          "从 0 开始比较",
          "用第一个价格，从第二项开始比较",
          "把最低价格固定初始化为 10",
        ],
        right: 1,
        reason:
          "最小值也应从真实元素中选择。若所有价格都大于 10，固定的 10 会出错。",
        calc: "同样的方法，{23, 18, 31} 的最低价是几？",
        value: 18,
      },
      later: {
        text: "找本周最高气温，数组至少有一天。哪种做法对只有一天也有效？",
        opts: [
          "先取第一天气温，剩余天数逐一比较",
          "一律从 −20 开始",
          "先取第二天气温",
        ],
        right: 0,
        reason: "第一天一定存在，第二天未必存在，极寒天气也可能低于 −20。",
        calc: "若三天为 −25、−27、−22，最高值是多少？",
        value: -22,
      },
    },
    bounds: {
      title: "循环边界",
      icon: "brackets",
      color: "teal",
      desc: "让循环恰好访问每一个元素。",
      headline: "第 4 个元素，真的存在吗？",
      prompt:
        "数组明明只有三项，小白却准备再往前走一步。帮它分清数组长度和最后一个下标。",
      goal: "从下标 0 开始，恰好访问非空数组中的每一项。",
      why: "长度是 3，为什么不能访问 a[3]？",
      unit: "访问下标",
      code: [
        "int a[3] = {4, 7, 1};",
        "for (int i = 0; i <= 3; i++) {",
        '    printf("%d ", a[i]);',
        "}",
      ],
      highlight: 1,
      demo: 3,
      counter: 1,
      rules: [
        ["old", "从 0 出发，包含 n", "i <= n"],
        ["patch", "在最后一项之前停下", "i < n - 1"],
        ["stop", "碰到 n 就停下", "i < n"],
        ["fixedThree", "把本轮数组长度 3 直接写进循环", "i < 3"],
      ],
      tips: {
        patch: "少走了一次。只有一个元素时，连下标 0 都不会访问。",
        old: "长度是元素个数。从 0 数起，第 n 个元素的下标只有 n − 1。",
        fixedThree:
          "把 n = 1 代入这条规则，卡片里的数字 3 会自己变成 1 吗？请逐项写下它仍会访问的下标，再检查这些下标是否都存在。",
      },
      quiz: {
        text: "for (int p = 0; p < size; ++p) 从头打印数组。当 size = 5，最后一次合法访问是？",
        opts: ["a[5]", "a[3]", "a[4]"],
        right: 2,
        reason: "合法下标从 0 到 size − 1，总计 size 项。",
        calc: "若 size = 9，最后的合法下标是多少？",
        value: 8,
      },
      later: {
        text: "要从尾到头访问非空数组，下标应该从哪个位置开始？",
        opts: ["n", "n − 1", "n + 1"],
        right: 1,
        reason: "方向改变不会改变合法下标范围。",
        calc: "若有 13 项，第一次应访问哪个下标？",
        value: 12,
      },
    },
    division: {
      title: "整数除法",
      icon: "divide",
      color: "orange",
      desc: "小数部分究竟在哪一步丢失了？",
      headline: "5 除以 2，为什么只剩 2？",
      prompt:
        "小白明明用了 double，半分却消失了。带它逐步检查运算和赋值的先后顺序。",
      goal: "用两个整数计算带小数的商，除数非零。",
      why: "我用了 double 来接收，怎么还是没有小数？",
      unit: "运算结果",
      code: [
        "int total = 5, n = 2;",
        "double avg = total / n;",
        'printf("%.1f", avg);',
      ],
      highlight: 1,
      demo: [5, 2],
      counter: [7, 4],
      rules: [
        ["cast", "在除法前转换一个操作数", "(double)total / n"],
        ["patch", "等除完以后再转换", "(double)(total / n)"],
        ["old", "直接把整数商赋给 double", "double avg = total / n;"],
        [
          "scale10",
          "先乘 10 做整数除法，再除以 10.0",
          "total * 10 / n / 10.0",
        ],
      ],
      tips: {
        patch: "括号里的整数除法先执行。转换已经截断的商，无法找回小数部分。",
        old: "等号右边的两个操作数都是整数，先得到整数商，才会给 double 变量赋值。",
        scale10:
          "70 / 4 得到整数 17 时，哪一部分已经丢失了？如果原来的商有两位小数，最后再除以 10.0 能把丢失的部分找回来吗？",
      },
      quiz: {
        text: "int ok = 3, total = 8; 要计算小数形式的通过率，哪种写法正确？",
        opts: [
          "(double)ok / total",
          "(double)(ok / total)",
          "ok / total * 1.0",
        ],
        right: 0,
        reason: "除法发生前需有浮点操作数。先做整数除法再转换会丢失小数。",
        calc: "正确计算的 3 / 8 用小数表示是多少？",
        value: 0.375,
      },
      later: {
        text: "两人平分 7 元，下面哪个表达式得到正确结果？",
        opts: ["7 / 2", "(double)(7 / 2)", "7 / 2.0"],
        right: 2,
        reason: "2.0 是浮点数，参与除法时会保留小数。",
        calc: "按同样方法将 19 元平分给 4 人，每人多少元？",
        value: 4.75,
      },
    },
  };
  function trace(id, rule, input) {
    let steps = [],
      value,
      expected,
      label;
    if (id === "extreme") {
      let best = rule === "patch" ? -100 : 0;
      if (rule === "first" || rule === "skipLast") best = input[0];
      steps.push("起点 " + best);
      input.forEach((v, i) => {
        if (
          (i === 0 && (rule === "first" || rule === "skipLast")) ||
          (rule === "skipLast" && i === input.length - 1)
        )
          return;
        best = Math.max(best, v);
        steps.push("与 " + v + " 比 → " + best);
      });
      value = best;
      expected = Math.max(...input);
      label = "{ " + input.join(", ") + " }";
    } else if (id === "bounds") {
      let end = input + 1;
      if (rule === "stop") end = input;
      if (rule === "patch") end = input - 1;
      if (rule === "fixedThree") end = 3;
      label = "n = " + input;
      for (let i = 0; i < end; i++)
        steps.push("a[" + i + "]" + (i >= input ? " 越界" : ""));
      value = steps.length ? steps.join(" → ") : "未访问";
      if (!steps.length) steps.push(value);
      expected = Array.from({ length: input }, (_, i) => "a[" + i + "]").join(
        " → ",
      );
    } else {
      const [a, b] = input;
      expected = a / b;
      label = a + " / " + b;
      if (rule === "scale10") {
        const scaled = a * 10,
          whole = Math.trunc(scaled / b);
        value = whole / 10;
        steps.push(
          "先算 " + a + " × 10 = " + scaled,
          "整数除法 " + scaled + " / " + b + " = " + whole,
          "再除以 10.0，存入 double 为 " + value,
        );
      } else {
        value = rule === "cast" ? Number(a) / b : Math.trunc(a / b);
        steps.push(
          rule === "cast" ? "先把 " + a + " 转成浮点数" : "先做整数除法",
          "商为 " + value,
          "存入 double 为 " + value,
        );
      }
    }
    return { steps, value, expected, label, pass: value === expected };
  }
  function check(id, rule) {
    return J.checks[id].map(([input, expected]) => {
      const attempt = trace(id, rule, input);
      return { ...attempt, expected, pass: attempt.value === expected };
    });
  }
  function trial(id, rule) {
    const lesson = lessons[id];
    if (!lesson?.rules.some((r) => r[0] === rule)) throw Error("未知规则");
    const demo = trace(id, rule, lesson.demo),
      counter = trace(id, rule, lesson.counter);
    const hidden = demo.pass && counter.pass ? check(id, rule) : [];
    return {
      demo,
      counter,
      hidden,
      pass: hidden.length === 3 && hidden.every((t) => t.pass),
    };
  }
  function grade(id, later, index, value) {
    const quiz = lessons[id][later ? "later" : "quiz"];
    const right = index === quiz.right,
      calc = String(value).trim() !== "" && Number(value) === quiz.value;
    return { right, calc, pass: right && calc };
  }
  J.lessons = lessons;
  J.check = check;
  J.trace = trace;
  J.trial = trial;
  J.grade = grade;
})((globalThis.JZ ??= {}));
