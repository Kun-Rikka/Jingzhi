# 四个人的第一周与第二周

> 以下是初版分工与任务起点，已交付内容和候选版接力方式以 [最新交接记录](HANDOFF.md) 为准。B 的首批复核已见 [PR #5](https://github.com/Kun-Rikka/Jingzhi/pull/5)。不要重复认领同一分支。

成员分配是建议。先认领 GitHub Issue，再从 main 切自己的分支。每人交 9 个去标识或自编案例（每类 3 个），交叉复核另一人的标签。提交候选题先放单独文件，B 统一去重和划分，不直接覆盖 v0.1.0 的基线。报告各写本人做过的部分。

## 新同学的第一个小时

接受仓库邀请后，在自己的电脑上执行以下命令。也可以用 GitHub Desktop 克隆，然后点 Current Branch → New Branch。下面以 B 为例。

```sh
git clone https://github.com/Kun-Rikka/Jingzhi.git
cd Jingzhi
git switch -c b/paired-cases
```

1. 双击 index.html，先故意教一个错误规则。截图保留「原题通过、反例失败」。
2. 阅读 [README](../README.md)、[AGENTS.md](../AGENTS.md) 和自己的 Issue。把下方任务与最新进展一起给自己的 AI，先让它解释计划。
3. 安装了 Node.js 的同学运行 `node scripts/check.cjs`。没有安装也能参与题目设计与网页试用。
4. 提交前看 `git status` 和 `git diff`。在自己的分支只添加本次修改的文件，写清改动和测试，然后推送并在 GitHub 新建 Pull Request。例如 B 修改了自己的复核笔记：

```sh
git add docs/model-review.md
git commit -m "记录错因识别误判的原因与复现步骤"
git push -u origin b/paired-cases
```

PR 中写上对应的 Closes #2。找另一位同学检查，合并后再开始下一项。新任务先切回 main 并运行 `git pull --ff-only`。不要把自己的 AI 授权给不认识的仓库或把密钥放进代码。

## 可直接复制给 AI 的开工提示

### A　产品与教学　[任务 #1](https://github.com/Kun-Rikka/Jingzhi/issues/1)

建议分支 `a/teaching`，可由发起人承担。

> 先读 README.md、AGENTS.md、src/lessons.js 和测试。请向我解释极值题的执行过程，再为三个专题各设计一条新误解。每条给出能通过的输入和会失败的反例，先让我手算验证。把确认的教学内容接到规则卡和轨迹，别改独立判分标准。交付前列出所有改动、测试结果和一分钟试讲词。

### B　数据与分类　[任务 #2](https://github.com/Kun-Rikka/Jingzhi/issues/2)

首轮分支 `b/error-analysis` 已有交付。下面是原始任务，下一轮先查 [交接记录](HANDOFF.md)。

> 阅读 AGENTS.md 和 docs/ARCHITECTURE.md。先跑现有评估，解释 extreme-11 和 bounds-12 的近邻、投票、相似度以及为什么会出错。写 docs/model-review.md。再提一个用新数据检验改动的方案，别针对留出题调参。把每次实验的训练数、独立测试数、命中、错判、未判定写入复核笔记，教我如何重跑。

### C　界面与体验　[任务 #3](https://github.com/Kun-Rikka/Jingzhi/issues/3)

建议分支 `c/first-lesson`。

> 看 AGENTS.md、src/app.js、src/teach.js 和 styles/app.css。以首次打开网页的大一同学为对象，检查哪里会误解说明文字和规则卡的作用，改善教学与失败反馈。不要改变规则、答案或 CSV 字段。用桌面和宽 390 像素的视口检查，确保键盘可操作、刷新不丢进度，并告诉我如何现场演示。

### D　独立测试与试用　[任务 #4](https://github.com/Kun-Rikka/Jingzhi/issues/4)

建议分支 `d/review-study`。

> 阅读 AGENTS.md、docs/EXPERIMENT.md 和 data/checks.js，不依赖小白的实现，逐题算出正确答案。检查旧规则、反例、首答保留和 48 小时延迟。再起草前测、即时、复测各 2 道难度接近但表面不同的题，评分依据与题面分开。只提供空白记录表，不生成真人结果。

## 两周里程碑

| 时间 | 共同目标 | 可以验收的证据 |
| --- | --- | --- |
| 第 1–2 天 | 每人亲自跑一轮，确认分支、主问题和职责 | 每人能解释一个原题通过但反例失败的例子 |
| 第 3–5 天 | 复核分类、独立题、交互草图，收集候选案例 | 样例表、基线结果、试用题及明确的测试划分 |
| 第 6–9 天 | 合并小改动，冻结答辩演示版本 | 干净下载后断网可用，所有专题与导出通过 |
| 第 10–12 天 | 同意参与的同学试用，两天后独立复测 | 匿名汇总、缺测说明、失败案例。无人参与时标注未验证 |
| 第 13–14 天 | 写课程报告，另一台电脑复演，准备录屏 | 按背景、问题、方案、技术、效果组织约 8,000 字报告和实际贡献表 |

## 三分钟答辩

前 35 秒让同学猜两个题目的共同错误。接下来 55 秒演示错误初值通过原题但无法通过反例。再用 50 秒教会小白、查看规则轨迹、让观众独立作答。最后 40 秒展示留出题与真实试用进展，讲清至少一个没解决的问题。
