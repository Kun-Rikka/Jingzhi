const test = require("node:test"),
  assert = require("node:assert/strict");
for (const mod of [
  "data/cases",
  "data/checks",
  "src/model",
  "src/lessons",
  "src/store",
])
  require("../" + mod);
const { cases, lessons, model, trial, store } = JZ;
test("按类别分层留出，测试文本没有进入近邻", () => {
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  assert.equal(new Set(cases.map((c) => c.code)).size, cases.length);
  for (const id in lessons) {
    const group = cases.filter((s) => s.topic === id);
    assert.equal(group.filter((s) => s.set === "train").length, 9);
    assert.equal(group.filter((s) => s.set === "test").length, 3);
  }
  const res = model.evaluate();
  assert.equal(res.rows.length, 9);
  for (const row of res.rows)
    assert(
      row.near.every(
        (x) => x.item.set === "train" && x.item.id !== row.item.id,
      ),
    );
  const changed = cases.map((t) =>
    t.set === "test"
      ? { ...t, topic: "never-train-on-this", expected: "trap" }
      : t,
  );
  assert.deepEqual(
    model.evaluate(changed).rows.map((r) => r.topic),
    res.rows.map((r) => r.topic),
  );
  const s = cases[0];
  assert.deepEqual(
    model.fit()({ ...s, actual: "a", expected: "b", topic: "wrong" }),
    model.fit()(s),
  );
});
test("未见词与平票交给学生", () => {
  assert.equal(model.fit()({ title: "", code: "" }).topic, null);
  const a = Object.keys(lessons).map((topic) => ({
    topic,
    set: "train",
    title: "相同",
    code: "n=1",
  }));
  assert.equal(model.fit(a)(a[0]).topic, null);
});
test("补丁可以过原题，过不了反例", () => {
  const p = trial("extreme", "patch");
  assert(p.demo.pass);
  assert(!p.counter.pass);
  assert.equal(p.hidden.length, 0);
  assert.equal(p.counter.value, -100);
  assert.equal(p.counter.expected, -105);
  assert.deepEqual(JZ.trace("bounds", "stop", 1).steps, ["a[0]"]);
  assert.equal(JZ.trace("division", "old", [-3, 2]).value, -1);
});
for (const [id, rule] of Object.entries({
  extreme: "first",
  bounds: "stop",
  division: "cast",
})) {
  test(id + " 规则独立验收与 48 小时复测", () => {
    const s = store.fresh();
    const l = store.lesson(s, id);
    const answers = lessons[id];
    assert.equal(JZ.check(id, rule).length, 3);
    assert(JZ.check(id, rule).every((t) => t.pass));
    for (const [r] of answers.rules)
      assert.equal(trial(id, r).pass, r === rule);
    store.attempt(s, id, "old");
    assert.equal(l.rule, "old");
    store.attempt(s, id, rule);
    assert.equal(l.phase, 2);
    l.phase = 3;
    assert.equal(
      store.submit(s, id, answers.quiz.right, 10000, 10).pass,
      false,
    );
    const o = store.submit(s, id, answers.quiz.right, answers.quiz.value, 20);
    assert(o.pass && !o.first);
    assert.equal(l.due, 20 + 48 * 3600000);
    assert.throws(() => store.submit(s, id, 0, 0, l.due - 1), /尚未/);
    const r = store.submit(
      s,
      id,
      answers.later.right,
      answers.later.value,
      l.due,
    );
    assert(r.pass && r.first && l.phase === 5);
    assert.throws(() => store.submit(s, id, 0, 0, 99));
    assert.equal(s.log.filter((e) => e.kind === "quiz" && e.first).length, 1);
  });
}
test("修改标准答案不会改变规则执行的返回值", () => {
  const key = JZ.checks.division[0],
    hold = key[1];
  try {
    key[1] = 999;
    const x = trial("division", "cast");
    assert(!x.pass);
    assert.equal(x.hidden[0].value, 3.75);
  } finally {
    key[1] = hold;
  }
});
test("D 独立复核：9 组隐藏题答案与手算一致", () => {
  const manual = {
    extreme: [
      [[-9], -9],
      [[-301, -200, -404], -200],
      [[3, 3, -1, 7], 7],
    ],
    bounds: [
      [2, "a[0] → a[1]"],
      [4, "a[0] → a[1] → a[2] → a[3]"],
      [7, "a[0] → a[1] → a[2] → a[3] → a[4] → a[5] → a[6]"],
    ],
    division: [
      [[15, 4], 3.75],
      [[-3, 2], -1.5],
      [[8, 2], 4],
    ],
  };
  assert.deepEqual(JZ.checks, manual);
  const good = { extreme: "first", bounds: "stop", division: "cast" },
    oldPass = { extreme: 1, bounds: 0, division: 1 },
    patchPass = { extreme: 2, bounds: 0, division: 1 };
  for (const id of Object.keys(manual)) {
    assert(JZ.check(id, good[id]).every((t) => t.pass));
    assert.equal(
      JZ.check(id, "old").filter((t) => t.pass).length,
      oldPass[id],
      id + " 旧规则隐藏题通过数",
    );
    assert.equal(
      JZ.check(id, "patch").filter((t) => t.pass).length,
      patchPass[id],
      id + " 易混淆改法隐藏题通过数",
    );
  }
});
test("D 验收：重试不覆盖首答，未满 48 小时不能复测", () => {
  for (const [id, rule] of Object.entries({
    extreme: "first",
    bounds: "stop",
    division: "cast",
  })) {
    const s = store.fresh(),
      l = store.lesson(s, id),
      q = lessons[id].quiz,
      later = lessons[id].later;
    store.attempt(s, id, rule, 1000);
    l.phase = 3;
    const wrongQuiz = store.submit(
      s,
      id,
      (q.right + 1) % q.opts.length,
      q.value + 1,
      2000,
    );
    assert(wrongQuiz.first && !wrongQuiz.pass);
    assert.equal(l.phase, 3);
    const quizFirst = s.log.find(
      (e) => e.id === id && e.kind === "quiz" && e.first,
    );
    const due = 3000 + 48 * 3600000;
    const quizPass = store.submit(s, id, q.right, q.value, 3000);
    assert(!quizPass.first && quizPass.pass);
    assert.equal(l.phase, 4);
    assert.equal(l.due, due);
    assert.deepEqual(
      s.log.find((e) => e.id === id && e.kind === "quiz" && e.first),
      quizFirst,
    );
    assert.equal(
      s.log.filter((e) => e.id === id && e.kind === "quiz" && e.first).length,
      1,
    );
    assert.throws(
      () => store.submit(s, id, later.right, later.value, due - 1),
      /尚未/,
    );
    assert.equal(l.phase, 4);
    const wrongReview = store.submit(
      s,
      id,
      (later.right + 1) % later.opts.length,
      later.value + 1,
      due,
    );
    assert(wrongReview.first && !wrongReview.pass);
    assert.equal(l.phase, 4);
    const reviewFirst = s.log.find(
      (e) => e.id === id && e.kind === "review" && e.first,
    );
    const reviewPass = store.submit(s, id, later.right, later.value, due + 1000);
    assert(!reviewPass.first && reviewPass.pass);
    assert.equal(l.phase, 5);
    assert.deepEqual(
      s.log.find((e) => e.id === id && e.kind === "review" && e.first),
      reviewFirst,
    );
    assert.equal(
      s.log.filter((e) => e.id === id && e.kind === "review" && e.first)
        .length,
      1,
    );
    assert.throws(
      () => store.submit(s, id, later.right, later.value, due + 2000),
      /请先通过教学验收/,
    );
  }
});
