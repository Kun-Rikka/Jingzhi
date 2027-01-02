// 仅用于离线复核。两组题共用原训练集，互不参与建索引。
const assert = require("node:assert/strict");
require("../data/cases");
require("../src/model");
const review = require("../data/review-cases.json");
const { cases, model } = JZ;
const train = cases.filter((c) => c.set === "train");
const regression = cases.filter((c) => c.set === "test");
const topics = [...new Set(train.map((c) => c.topic))];

// 这批自编题每个题族只取一题。题意是否同源仍需人工复核。
const all = cases.concat(review);
assert.equal(new Set(all.map((c) => c.id)).size, all.length, "题号重复");
assert.equal(
  new Set(all.map((c) => c.code.replace(/\s/g, ""))).size,
  all.length,
  "代码重复",
);
assert.equal(new Set(review.map((c) => c.family)).size, review.length, "题族重复");
for (const c of review) {
  assert(c.family && topics.includes(c.topic), c.id);
  assert.equal(c.source, "自编", c.id);
  assert.equal(c.set, "test", c.id);
}
for (const topic of topics) {
  for (const group of [regression, review])
    assert.equal(group.filter((c) => c.topic === topic).length, 3, topic);
}

function report(name, group) {
  const { rows, correct, unknown } = model.evaluate(train.concat(group));
  console.log(name, "训练", train.length, "测试", rows.length);
  console.table(
    topics.map((topic) => {
      const part = rows.filter((r) => r.item.topic === topic);
      const hits = part.filter((r) => r.topic === topic).length;
      const missed = part.filter((r) => !r.topic).length;
      return {
        专题: topic,
        题数: part.length,
        命中: hits,
        错判: part.length - hits - missed,
        未判定: missed,
      };
    }),
  );
  console.log("命中", correct, "错判", rows.length - correct - unknown, "未判定", unknown);
  for (const { item, topic, near, votes } of rows) {
    if (item.topic === topic) continue;
    console.log(item.id, item.topic, "→", topic ?? "未判定", votes);
    const query = new Set(model.terms(item));
    for (const n of near) {
      const shared = [...new Set(model.terms(n.item))].filter((w) => query.has(w));
      console.log(" ", n.item.id, n.score.toFixed(6), shared.join("、"));
    }
  }
}

report("原留出题", regression);
report("新题族", review);
