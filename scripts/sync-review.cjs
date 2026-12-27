// file:// 下不能依靠 fetch 读取 JSON。保留 B 的原文件为唯一数据源。
const fs = require("node:fs");
const path = require("node:path");
const target = path.join(__dirname, "../data/review.generated.js");
const cases = require("../data/review-cases.json");
const content = `// 由 node scripts/sync-review.cjs 生成，请改 review-cases.json。
globalThis.JZ.reviewCases = ${JSON.stringify(cases, null, 2)};
`;
if (process.argv.includes("--check")) {
  if (!fs.existsSync(target) || fs.readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== content) {
    console.error("新题族与离线副本不一致，请执行 node scripts/sync-review.cjs");
    process.exitCode = 1;
  }
} else fs.writeFileSync(target, content);
