// 用临时浏览器配置、模拟时钟验证复测。不会修改真实学习进度。
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const path = require("node:path"),
  url = require("node:url").pathToFileURL(
    path.resolve(__dirname, "../index.html"),
  ).href;
(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    headless: true,
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1376, height: 920 } });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().startsWith("http")) errors.push(r.url());
    });
    const click = (a) =>
        p
          .locator('[data-act="' + a + '"]')
          .first()
          .click(),
      txt = () => p.innerText("#page");
    const quiz = async (idx, n) => {
      await p.check('[name=pick][value="' + idx + '"]');
      await p.fill("[name=calc]", String(n));
      await p.click("#exam button");
    };
    await p.goto(url);
    await click("guide");
    await p.keyboard.press("Escape");
    await click("sample");
    await p.click("#entry .solid");
    assert.equal(await p.inputValue("select"), "extreme");
    await p.click("#confirm .solid");
    await p.reload();
    await click("nav:book");
    assert.match(await txt(), /最高气温/);
    await click("add");
    await p.fill("[name=title]", "自编题");
    await p.fill("[name=code]", "<b>不要解析这段文本</b>");
    await p.click("#entry .solid");
    await p.selectOption("select", "division");
    await p.click("#confirm .solid");
    assert.match(await txt(), /<b>不要/);
    await p.locator(".record").first().locator("[data-act^=remove]").click();
    await p.click("dialog .caution");
    assert.equal(await p.locator(".record").count(), 1);
    for (const [id, rule, i, v] of [
      ["extreme", "first", 1, 18],
      ["bounds", "stop", 2, 8],
      ["division", "cast", 0, 0.375],
    ]) {
      await click("nav:home");
      await click("open:" + id);
      await click("phase:1");
      await p.fill("[name=note]", "重做时要注意测试条件。");
      await p.check("[value=patch]");
      await p.click("#teach .solid");
      assert.match(await txt(), /未通过/);
      await p.reload();
      assert.equal(await p.inputValue("textarea"), "重做时要注意测试条件。");
      await p.check("[value=" + rule + "]");
      await p.click("#teach .solid");
      assert.match(await txt(), /3 道新题全部通过/);
      await click("phase:3");
      await quiz(i, 99);
      await click("retry");
      await quiz(i, v);
      assert.match(await txt(), /独立挑战通过/);
    }
    await click("nav:profile");
    assert.match(await txt(), /0 \/ 3/);
    const get = async (act) => {
      const wait = p.waitForEvent("download");
      await click(act);
      return fs.readFileSync(await (await wait).path(), "utf8");
    };
    const log = await get("logcsv");
    assert(!log.includes("测试条件") && !log.includes("最高气温"));
    assert.equal(log.split("\n").length, 13);
    await click("nav:lab");
    assert.equal((await get("modelcsv")).split("\n").length, 10);
    await p.clock.setFixedTime(new Date(Date.now() + 49 * 3600 * 1000));
    await click("nav:home");
    await click("open:extreme");
    await quiz(0, -22);
    assert.match(await txt(), /复测通过/);
    await click("nav:profile");
    await click("reset");
    await click("wipe");
    assert.match(await txt(), /录入错题/);
    await p.setViewportSize({ width: 390, height: 820 });
    for (const id of ["home", "profile", "lab", "book"]) {
      await click("nav:" + id);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        id,
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS: local/offline navigation, classification, human correction, three lessons, persistence, time simulation, CSV and reset.",
    );
  } finally {
    await browser.close();
  }
})();
