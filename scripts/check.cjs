const { spawnSync } = require("node:child_process");
const { readdirSync } = require("node:fs");
const path = require("node:path");
const cwd = path.resolve(__dirname, "..");
function run(...args) {
  console.log("\n> node", args.join(" "));
  const result = spawnSync(process.execPath, args, { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
run("scripts/sync-review.cjs", "--check");
run("--test", ...readdirSync(path.join(cwd, "tests"))
  .filter(name => name.endsWith(".test.cjs")).map(name => "tests/" + name));
run("scripts/evaluate.cjs");
run("scripts/review.cjs");
if (process.argv.includes("--ui")) {
  run("tests/browser.cjs");
  run("tests/interactive.cjs");
}
