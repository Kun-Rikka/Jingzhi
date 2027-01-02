# 版本、验收与回退

## 版本路线

| 版本 | 状态与目标 | 进入下一版的条件 |
| --- | --- | --- |
| [v0.1.0](https://github.com/Kun-Rikka/Jingzhi/tree/v0.1.0) | 原始稳定点 `96d699e`。三专题、独立题、复测、原分类基线 | 永久保留该标签 |
| v0.2.0-rc.1 | 供四人联调。反例工坊、本地规则候选、可解释的双组实验、移动界面 | 先复核并合并 #5，再复核集成 PR。建议保留合并提交，使 #5 原作者和历史可追溯 |
| v0.2.0 | 冻结课堂演示版 | 一位队友复核，目标提交的 CI 通过，干净下载后断网可运行，重新核对旧存档与两份 CSV |
| v0.3.0 | 补齐新误解、成对题族、独立变式和说法检索验证 | 按来源分组后封存测试集，报告错判与弃权。若改存档，先写 v1 迁移与往返测试 |
| v1.0.0 | 课程提交版 | 固定代码、试用流程和报告数字，保留缺测和失败案例。无人参与则明确写学习效果未验证 |

缺陷修复递增补丁号，如 v0.2.1。未冻结前的下一次候选用 rc.2。每次标记都指向已验收的具体提交，禁用同名标签覆盖。代码回退不还原 localStorage 中已删的学习记录，匿名 CSV 也不能恢复错题原文。

## 立即回看旧版，不动当前文件

```sh
git fetch origin --tags
git tag --list "v*" --sort=-v:refname
git worktree add --detach ../jingzhi-v010 v0.1.0
git worktree add --detach ../jingzhi-rc1 v0.2.0-rc.1
```

任选一个新目录，双击 index.html。不同路径可能读不到同一浏览器存档，建议用临时浏览器配置演示。目标文件夹必须尚未使用。无需 Git 也可去 [Tags](https://github.com/Kun-Rikka/Jingzhi/tags) 下载对应 ZIP，解压到另一个目录。

## 撤回已合并的改动

1. 从最新 origin/main 建单独的修复分支，运行 `git log --first-parent --oneline` 找出错误提交。先检查 `git show --stat 提交号`。
2. 普通提交用 `git revert 提交号`。若为合并提交，确认第一父提交是合并前的 main，再用 `git revert -m 1 合并提交号`。依赖多个提交时从最新的开始逐一撤回。如冲突无法确认，执行 `git revert --abort` 并与相关同学复核。
3. 重跑目标版本的测试并开 PR。不要强推、移动旧标签或回写队友分支。若只是紧急演示，直接用上方旧版工作树即可。

## 冻结新版本

在一个干净目录核对 `git status`、`git rev-parse HEAD` 和 package.json。运行 `node scripts/check.cjs --ui`，确认目标提交的 [CI](https://github.com/Kun-Rikka/Jingzhi/actions) 通过。检查网页请求、导出列名、提交清单、隐私和许可证。在新目录用 `git archive --format=zip -o ../jingzhi-check.zip HEAD` 导出、完整解压、断网复演。

正式版通过复核后再由维护者打标。例子中的版本号与说明按实际交付填写。

```sh
git tag -a v0.2.0 -m "镜知课堂演示版" HEAD
git push origin refs/tags/v0.2.0
```

每次更新 [变更记录](../CHANGELOG.md)、[交接记录](HANDOFF.md) 与 README 的版本入口。记录测试环境、未覆盖情况、兼容性和未合并的依赖。
