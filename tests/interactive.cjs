const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 850 }, offline: true });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (!/^(file|blob|data):/.test(r.url())) errors.push(r.url());
    });
    p.on("requestfailed", (r) => errors.push(r.url()));
    const act = (name) => p.locator(`[data-act="${name}"]`).first();
    const click = (name) => act(name).click();
    const close = () => p.keyboard.press("Escape");
    const stored = () => p.evaluate(() => localStorage.getItem("jingzhi:1"));
    const fits = async (section) => assert.equal(
      await p.evaluate(() => {
        const d = document.querySelector("dialog");
        return document.documentElement.scrollWidth <= innerWidth &&
          (!d.open || d.scrollWidth <= d.clientWidth);
      }), true, section);
    await p.goto(pathToFileURL(path.resolve(__dirname, "../index.html")).href);

    // 工坊中的试算和搜索均不落盘。
    await act("workshop:extreme").focus();
    await p.keyboard.press("Enter");
    await p.selectOption("#workshop select", "patch");
    await click("seek");
    assert.match(await p.innerText("#trial"), /101 组/);
    await click("step:1");
    assert.match(await p.innerText(".stepvalue"), /与 -101/);
    await click("step:-1");
    await p.selectOption("#workshop select", "first");
    await click("seek");
    assert.match(await p.innerText("#trial"), /无法证明/);
    await p.fill("[name=values]", "<b>文本</b>");
    await p.click("#workshop .solid");
    assert.match(await p.innerText("#trial"), /整数/);
    await close();
    assert.equal(await stored(), null);

    await click("nav:lab");
    await click("group:review");
    await click("cell:extreme-bounds");
    assert.equal(await p.locator(".eval").count(), 3);
    await p.locator(".eval > summary").nth(1).click();
    await p.locator(".eval[open] .neighbor summary").first().click();
    assert.ok(await p.locator(".eval[open] .evidence").first().isVisible());
    await p.locator('.eval[open] [data-act="remix:review-02"]').click();
    await click("shorten");
    assert.match(await p.innerText("#prediction"), /循环边界 3 票[\s\S]*极值初始化 2 票/);
    await p.fill("#remix [name=code]", "<svg onload=alert(123)>");
    await p.click("#remix .solid");
    assert.equal(await p.locator("#prediction [onload]").count(), 0);
    await close();
    const [file] = await Promise.all([p.waitForEvent("download"), click("modelcsv")]);
    const rows = fs.readFileSync(await file.path(), "utf8").trim().split("\n");
    assert.equal(file.suggestedFilename(), "jingzhi-review.csv");
    assert.equal(rows.length, 10);
    assert.equal(rows.filter(line => line.includes('"extreme","bounds"')).length, 3);
    assert.equal(await stored(), null);

    for (const width of [320, 390, 768, 900, 1440]) {
      await p.setViewportSize({width, height: 800});
      for (const name of ["home", "lab", "profile", "book"]) {
        await click("nav:" + name);
        await fits(name + width);
      }
      await click("nav:lab");
      await click("group:review");
      await click("remix:review-02");
      await click("shorten");
      await fits("remix" + width);
      await close();
      await click("nav:home");
      await click("workshop:extreme");
      await fits("workshop" + width);
      await close();
    }

    // 跨版本恢复：最小 v1 存档应无迁移、无丢失。
    await p.evaluate(() => localStorage.setItem("jingzhi:1", JSON.stringify({
      version: 1, records: [], log: [], lessons: {
        extreme: { rule: "old", phase: 1, note: "我上次没写完", round: 1 },
      },
    })));
    await p.reload();
    await p.setViewportSize({width: 320, height: 730});
    await click("open:extreme");
    assert.equal(await p.inputValue("[name=note]"), "我上次没写完");
    await p.fill("[name=note]", "不能从零开始。\n做法：把初值换成负一百");
    await click("suggest");
    assert.equal(await p.locator("[name=rule]:checked").count(), 0);
    await click("accept:patch");
    assert.equal(await p.inputValue("[name=rule]:checked"), "patch");
    assert.deepEqual(JSON.parse(await stored()).log, []);
    await p.click("#teach .solid");
    await fits("teaching 320");
    assert.match(await p.innerText("#page"), /未通过/);
    await p.fill("[name=note]", "不要把初值换成负一百");
    await click("suggest");
    assert.equal(await p.locator("[data-act^='accept:']").count(), 0);
    await p.fill("[name=note]", "先用第一个数初始化");
    await click("suggest");
    await click("accept:first");
    await p.click("#teach .solid");
    assert.match(await p.innerText("#page"), /3 道新题全部通过/);
    assert.deepEqual(JSON.parse(await stored()).log.map(e => e.kind), ["teach","teach"]);
    assert.deepEqual(errors, []);
    console.log("PASS: offline workshop, suggestion consent, v1 save, review, CSV, 320–1440 px.");
  } finally {
    await browser.close();
  }
})();
