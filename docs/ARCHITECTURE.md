# 技术框架与数据字典

## 启动与调用

这是一个无构建步骤的单页应用。HTML 顺序加载本地经典脚本，打开即能计算。所有模块共享命名空间 JZ。没有后端、模型下载、用户账号和外部分析脚本。

```text
data/cases.js → model.fit → 三个近邻 → 人工确认 → records
                                              ↓
src/lessons.js → 规则计算 → 原题与反例 → data/checks.js 验收
                                              ↓
src/store.js ← 本人独立题与延迟复测 ← src/teach.js
      ↓
src/lab.js → 画像与 CSV            src/app.js → 导航与事件
```

| 文件 | 对外接口 | 关键约束 |
| --- | --- | --- |
| data/cases.js | JZ.cases | id 唯一，topic 对应专题；训练题与留出题由 set 区分 |
| src/model.js | fit(cases)、evaluate(cases) | 返回分类函数及评估结果；训练不读取测试语料 |
| src/lessons.js | lessons、trace、trial、check、grade | 只试算内置题型，规则卡决定行为，题意与答案分开 |
| data/checks.js | JZ.checks | 每类 3 组输入和手工期望值。学生作答前界面不提前展示 |
| src/store.js | fresh、load、save、attempt、submit | 读写本地状态，记录首答、重试和到期时间 |
| src/ui.js | esc、ic、btn、download、csv | 共享转义、图标、按钮、导出 |
| src/teach.js | teach(state, id) | 渲染一轮教学与测验 |
| src/lab.js | profile、lab、neighbors、exportLog、exportModel | 统计学生和模型，各导出一份数据 |
| src/app.js | 页面入口 | 事件代理、弹窗、局部页面切换与刷新恢复 |

## 分类器是怎样训练的

题目输入只用 title 和 code。英文标识符转成小写，中文提取单字和相邻双字；保留运算符、数字与部分相邻词对。每个词的权重为 `(1 + ln(出现次数)) × (1 + ln((训练文档数 + 1) / (含该词的训练文档数 + 1)))`。每条向量除以自身长度，点积即余弦相似度。标注只在投票和评估时使用。

建索引时选择 set 为 train 的 27 条记录。推断时只选正相似度的前三项，按票数取至少两票的专题。相似度并非分类概率，近邻排序平分时保留数据顺序。新收录的个人记录只影响画像与练习推荐，不会暗中改动基线。打开实验室会重新计算留出题结果。

**局限**　用相似文本定位候选错因，不能证明两段程序语义一致。每条只支持一个主因。题量小且题面相近，后续要使用新的题族和独立验证集，不能在这 9 题上反复改特例后再报告泛化水平。

## v0.2 候选版的三个独立入口

| 入口 | 数据、计算和约束 |
| --- | --- |
| 实验室 | scripts/sync-review.cjs 将 data/review-cases.json 原样转入 data/review.generated.js，支持直接双击。src/experiment.js 用同一批训练案例分别评估 original 和 review，构造以人工标注为行、预测为列的矩阵。每个 near[i].evidence 按两向量对应项的乘积降序，界面只展示前 6 项，全部乘积之和为相似度。改写不进训练、不落盘、不改变 CSV |
| 教学匹配 | data/rule-phrases.js 为 3 个专题各提供 9 条自编说法。src/rule-match.js 复用 model.fit 构建独立的专题内索引，从前三个正分近邻取最高分短句对应的规则。首名低于 0.45 或与前三中最佳异类分差小于 0.10 时弃权，并做否定、数值、边界和时序检查。门槛为交互启发式，未经过真人校准。可在新行写「做法：」单独指定匹配文本。点选只改变表单，正式提交才触发 store.attempt |
| 反例工坊 | src/workshop.js 只调用 trace。整数绝对值不超过 9999，数组或遍历长度 1 到 8，除数不能为零。自动搜索分别尝试最多 128 组负数对、8 个数组长度、80 对正整数。只展示公开试算步骤，不读隐藏验收表，不更改日志 |

原组与新题组默认分别下载 jingzhi-evaluation.csv 与 jingzhi-review.csv。保留相同的五列，筛选仅影响显示。学习日志仍为 jingzhi-progress.csv。复核命令见 [README](../README.md)。[原始复核笔记](model-review.md) 描述的是 B 提交时的状态，候选版改为由生成文件供浏览器读取新组数据。

## 状态与数据流

存档键为 `jingzhi:1`，标签页刷新位置是 `jingzhi:lesson`。根对象含 version、records、lessons、log。错题保存 uid、at、title、code、demo、prediction 及人工确认的 id。记录数反映已确认错题的分布，不能直接当作掌握率。

| phase | 页面 | 转移条件 |
| --- | --- | --- |
| 0 | 原题 | 学生决定教学 |
| 1 | 教规则 | 解释去掉首尾空白后至少 4 个字符，选规则；失败仍在此页 |
| 2 | 小白验收 | 原题、反例、3 个独立检查全过。保留学到的规则 |
| 3 | 独立题 | 单选和数值都正确后记 due；首答出错仍可重试 |
| 4 | 等待及延迟复测 | 用本机时间判断是否已过 48 小时，复测通过转 5 |
| 5 | 完成 | 可另开一轮，历史日志不变；新一轮仍使用固定题库 |

日志中的 (id, round, kind) 标识一次测验阶段。kind 是 teach、quiz 或 review。首次学生作答的 first 为 true，之后不覆盖。导出 time_utc、topic、round、step、first、passed、rule、hidden_passed。未进入隐藏题时记 0，需结合 step 与 passed 解读。模型 CSV 按题输出 id、label、prediction、match、neighbors。

## 接入新题的顺序

1. 在 lessons 的对应专题编写目标、输入、错误与修正规则、反例、两份学生题。题面应明确输入范围，避免依赖 C 的未定义行为结果。
2. 在 trace 写确定性试算。D 从题意独立推导 checks。验证更改期望值只影响判分，不会改变小白的计算值。
3. 新增测试覆盖一个会骗过原题的错误补丁，以及另一个能识破它的输入。不同专题的轮次、规则和本人记录不能串用。
4. 若要扩展到第 4 类，须一起更新固定专题数、数据分层、分类器、页面文案和测试。将来多变式题需先为每次尝试存题目编号和版本。

所有题目和答案都在客户端，可被查看。适用于自主学习和课程原型演示，不能作为防作弊考试系统。
