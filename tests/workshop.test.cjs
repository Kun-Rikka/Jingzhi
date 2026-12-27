const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/lessons");
require("../src/workshop");
const { search, parse } = JZ.workshop;

test("试算限制输入规模、除零与异常数值", () => {
  assert.deepEqual(parse("extreme", "-30，-31, 0  -2"), [-30, -31, 0, -2]);
  assert.equal(parse("bounds", "1"), 1);
  assert.deepEqual(parse("division", "-1,2"), [-1, 2]);
  for (const [id, text] of [
    ["division","7,0"], ["division","7"], ["division","7, 1.5"],
    ["bounds","9"], ["bounds","0"], ["bounds","1e2"], ["bounds","NaN"],
    ["extreme",""], ["extreme","12345"], ["extreme","1 2 3 4 5 6 7 8 9"],
  ]) assert.throws(() => parse(id, text));
});

test("搜索用公开规则试算，不依赖隐藏验收表", () => {
  for (const [id, valid] of Object.entries({ extreme: "first", bounds: "stop", division: "cast" })) {
    for (const rule of ["old", "patch"]) {
      const {input} = search(id, rule);
      assert.equal(JZ.trace(id, rule, input).pass, false);
      assert.equal(JZ.trace(id, valid, input).pass, true);
    }
    assert.equal(search(id, valid).input, null);
  }
  assert.equal(search("extreme", "patch").count, 101);
});
