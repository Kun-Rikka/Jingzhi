const assert = require("node:assert/strict");
const test = require("node:test");
require("../data/cases");
require("../data/review.generated");
require("../src/model");
require("../src/experiment");
const { groups, evaluate, compare } = JZ.experiment;

test("原题、新题族使用同一训练集，混淆矩阵保留错判与未判定", () => {
  assert.deepEqual(JZ.reviewCases, require("../data/review-cases.json"));
  for (const [group, hits, unknown] of [["original", 7, 1], ["review", 6, 0]]) {
    const result = evaluate(group);
    assert.deepEqual([result.training, result.rows.length, result.correct, result.unknown],
      [27, 9, hits, unknown]);
    for (const { near } of result.rows) {
      for (const n of near) {
        assert.ok(JZ.cases.includes(n.item) && n.item.set === "train");
        assert.ok(Math.abs(n.evidence.reduce((sum, t) => sum + t.weight, 0) - n.score) < 1e-12);
        assert.ok(n.evidence.every((t, i, list) => !i || t.weight <= list[i - 1].weight));
      }
    }
  }
  assert.equal(evaluate("review").matrix.extreme.bounds, 3);
  assert.equal(evaluate("original").matrix.bounds.unknown, 1);
});

test("改写实验不改变原题、训练集或两组评估", () => {
  const before = evaluate("review");
  const query = groups.review.items[1];
  const result = compare(query, "", "");
  assert.equal(result.before.topic, "bounds");
  assert.equal(result.after.topic, null);
  assert.equal(result.after.near.length, 0);
  assert.deepEqual(evaluate("review"), before);
  assert.equal(JZ.cases.length, 36);
  assert.equal(JZ.model.evaluate().correct, 7);
});
