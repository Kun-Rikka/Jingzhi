(function (J) {
  const train = J.cases.filter((c) => c.set === "train");
  const groups = {
    original: { name: "原留出题", items: J.cases.filter((c) => c.set === "test") },
    review: { name: "新题族", items: J.reviewCases },
  };
  function evaluate(group) {
    const { items } = groups[group];
    if (!items.every((item) => item.set === "test")) throw Error("评估集中包含非测试题");
    const result = J.model.evaluate(train.concat(items));
    const matrix = {};
    for (const { item, topic } of result.rows) {
      const row = (matrix[item.topic] ??= {});
      const key = topic || "unknown";
      row[key] = (row[key] || 0) + 1;
    }
    return { ...result, matrix, training: train.length };
  }
  // 仅改变待查询文本。永远不把改写的题目加入索引或计入评估。
  const predict = J.model.fit(train);
  function compare(item, title, code) {
    return { before: predict(item), after: predict({ title, code }) };
  }
  J.experiment = { groups, evaluate, compare };
})(globalThis.JZ);
