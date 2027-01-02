const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/model");
require("../src/lessons");
require("../data/rule-phrases");
require("../src/rule-match");

test("说法库自检，每个短句能取回自己的规则卡，包括错误卡", () => {
  for (const [id, bank] of Object.entries(JZ.rulePhrases)) {
    for (const [key, phrases] of Object.entries(bank)) {
      assert.ok(JZ.lessons[id].rules.some(([k]) => k === key));
      for (const phrase of phrases) assert.equal(JZ.suggest(id, phrase)?.key, key, phrase);
    }
  }
});

test("单独提取做法，含糊、否定或多指令时交给人", () => {
  assert.equal(JZ.suggest("extreme", "有负数时用零不对。\n做法：先用第一个数初始化").key, "first");
  assert.equal(JZ.suggest("bounds", "做法：循环条件用 i < n-1").key, "patch");
  for (const note of ["", "不要把初值换成负一百", "想想该怎么处理", "从第一个数开始比较还是零",
    "做法：从第一个数开始比较。做法：保留零作为起点"]) {
    assert.equal(JZ.suggest("extreme", note), null);
  }
  assert.equal(JZ.suggest("bounds", "让循环只访问小于n的下标")?.key === "old", false);
  assert.equal(JZ.suggest("division", "先转成浮点数再做除法").key, "cast");
});
