# 镜知 · v0.2.0-rc.1 接力记录

这份记录描述候选版的代码。远端分支和 PR 可能晚于文档，请接手时先查 [未合并的 PR](https://github.com/Kun-Rikka/Jingzhi/pulls) 与 [任务](https://github.com/Kun-Rikka/Jingzhi/issues)。

## 先看一遍产品

1. 解压整个项目，打开根目录的 index.html。进入「反例工坊」，选「把起点调低到 −100」，点「帮我找反例」。第 101 组为 −101、−103。按箭头检查为什么最大值会停在 −100。
2. 在「极值初始化」点「我来教你」，说明问题后另起一行写「做法：把初值换成负一百」。匹配、选中、提交是三个动作。看原题通过而反例失败，再用「做法：从第一个数开始比较」重试。三题验收后由本人独立答题。
3. 到「实验室」切换「新题族」，点橙色的 3。展开相邻间距题，查看近邻贡献，点「改写再测 → 试着省略循环」。从三票循环边界变为两票极值初始化、一票整数除法。省略片段也改变了输入信息，只能演示模型对表述敏感。
4. 到「学习画像」检查独立首答、重试与复测。正式复测须从通过独立题算起满 48 小时。两套浏览器回归都在临时配置中运行。

## 这版建立在哪些工作之上

| 位置 | 已有证据 | 仍需复核 |
| --- | --- | --- |
| [B 的 PR #5](https://github.com/Kun-Rikka/Jingzhi/pull/5) · `ceddce5` | liumingkk 提交了误判复核、9 个新题族及分组脚本。本分支包含原提交，三个原文件保持原样 | 标签与题族独立性需人工复核。相邻间距从 1 起步是为了访问前一项，首对差 6、次对差 3，错误初值 1 反而一直被保留 |
| `3ac0d01`、`fa26c87` | 从原 JSON 生成离线副本，展示两组结果、贡献词、混淆矩阵与临时改写 | 原组 7 命中 / 1 错判 / 1 未判定，新组 6 / 3 / 0。均用 27 道训练题，今后只能用作回归 |
| `4f9d8b3`、`e76ad43` | 反例工坊、学习台、手机布局、键盘操作和本地资源 | 有限搜索没有找到反例不等于证明正确。未用真机做适配验收 |
| `f90046a` | 可选的教学说法匹配。每专题 9 条自编短句，学生最终选卡 | 只做短句检索。不能评判解释质量，不能保证理解否定、复杂句或方言 |
| `91c3dd7`、`ad9d76c`、`f08d15e` | 本地检查入口、旧存档回归与只读 CI | 检查结果看 [Actions](https://github.com/Kun-Rikka/Jingzhi/actions)。未做真人对照试验 |

首次整理时，mjzhang403-maker 已在 [#1](https://github.com/Kun-Rikka/Jingzhi/issues/1) 认领 A。候选版没有改动 src/lessons.js、src/store.js 或 data/checks.js。认领和交付分开记录，不用仓库以外的猜测填写贡献。

## 验证记录

Windows 的 Node 24 与 Edge 已通过 `node scripts/check.cjs --ui`，共 13 项单元测试和两套浏览器回归。检查覆盖 320、390、768、900 和 1440 像素宽度、v1 最小存档、首答与重试、模拟 48 小时、离线、导出、否定时弃权和不自动提交。短句库自身检索只是连线检查，不能当作陌生表述识别率。

CI 初次使用的浮动系统镜像与 Playwright 浏览器不兼容，已固定 Ubuntu 24.04。Chromium 刷新后曾短暂读取不到第一条错题，已让列表前 20 项直接渲染，原测试未放宽。[该修复的远端检查](https://github.com/Kun-Rikka/Jingzhi/actions/runs/52057477528) 已通过。

## 从哪个版本继续

从候选版接力时，在干净的工作区执行下面的命令。分支名改成自己的任务名。若该版已合并，改从 origin/main 建分支。

```sh
git status --short --branch
git fetch origin --tags
git switch -c c/mobile-review origin/release/v0.2.0
node scripts/check.cjs
```

已有分支的同学保留自己的提交。先看 `git log --oneline --left-right HEAD...origin/release/v0.2.0` 和 `git diff --stat HEAD...origin/release/v0.2.0`。需要集成时，在自己的分支合并目标基线，不要覆盖他人分支。接力 PR 在候选版合并前可指向 release/v0.2.0，之后检查并改到 main。冻结的标签不随分支移动。

## 下一项可以交付什么

| 方向 | 只改一件事 | 验收方式 |
| --- | --- | --- |
| A · [#1](https://github.com/Kun-Rikka/Jingzhi/issues/1) | 保留正在做的三条误解，每条补一个能通过和一个会失败的输入。先在 lessons 中落地，之后再补教学短句 | 保留旧规则键名与旧存档。确认原题、反例和 3 个独立输入。未编写说法的新规则仍可手选 |
| B · [#2](https://github.com/Kun-Rikka/Jingzhi/issues/2) | 按 [复核笔记](model-review.md) 另收题族，成对比较有无完整循环，先封存新测试集 | 报告各组规模与三项计数，记录成对翻转方向。保留本次两组基线，不能用这 18 道已看题声称泛化提升 |
| C · [#3](https://github.com/Kun-Rikka/Jingzhi/issues/3) | 用手机真机和键盘走通一次教学，找首次使用者误把匹配当判分的位置 | 记录屏幕宽度、复现步骤与是否误操作。用临时数据截取改前改后画面，补 tests/interactive.cjs |
| D · [#4](https://github.com/Kun-Rikka/Jingzhi/issues/4) | 独立核对验收表与前测、即时、复测变式，做一份空白试用表 | 先手算，再对比程序。对照组需固定是否允许工坊和匹配，网页单题不能替代真人两题试验 |

## 给下一位 agent 的交接词

> 先读 AGENTS.md、docs/HANDOFF.md、关联 Issue 和 PR。核对当前分支、远端最新提交与未提交修改。先跑 node scripts/check.cjs，再按认领方向做一项可验证的改动。涉及页面、存档或规则交互时跑 node scripts/check.cjs --ui。保留离线入口和数据分区，不提交用户数据、密钥或伪造结果。结束时更新对应的接力记录，给出提交、验证命令、观察值、未验证事项和下一步建议。

每次接力只追加自己的事实。版本冻结和回看旧版见 [版本与回退](RELEASES.md)。
