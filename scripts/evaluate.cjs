require("../data/cases");
require("../src/model");
const { rows, correct, unknown } = JZ.model.evaluate();
console.table(
  rows.map((r) => ({
    id: r.item.id,
    label: r.item.topic,
    prediction: r.topic || "unknown",
    neighbors: r.near.map((n) => n.item.id).join(", "),
  })),
);
console.log(
  "训练",
  JZ.cases.filter((c) => c.set === "train").length,
  "留出",
  rows.length,
  "命中",
  correct,
  "错判",
  rows.length - correct - unknown,
  "未判定",
  unknown,
);
