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
