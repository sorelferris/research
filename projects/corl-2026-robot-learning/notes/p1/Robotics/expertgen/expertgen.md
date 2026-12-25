---
tags:
  - papers/Robotics
  - CoRL2026/P1
aliases:
  - "ExpertGen · 在扩散先验的初始噪声上学习专家策略"
date: 2026-09-29
arxiv_id: "2603.15956"
language: zh-CN
---

# ExpertGen · 在扩散先验的初始噪声上学习专家策略

## 核心信息

- 标题：ExpertGen: Scalable Sim-to-Real Expert Policy Learning from Imperfect Behavior Priors
- 作者：Zifan Xu、Ran Gong、Maria Vittoria Minniti、Kausik Sivakumar、Ahmet Salih Gundogdu、Eric Rosen、Riedana Yan、Tushar Kusnur、Zixing Wang、Di Deng、Peter Stone、Xiaohan Zhang、Karl Schmeckpeper
- 发表时间：2026-09-29
- 发表渠道：CoRL 2026
- arXiv：[2603.15956](https://arxiv.org/abs/2603.15956)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=gk8bvFSZq3)
- 代码 / 项目：[作者项目](https://pages.rai-inst.com/expertgen)
- 数据 / 资源：ANYTASK 测桌面操作，AutoMate 测九项工业装配。真实系统另外评估点云和 RGB 学生。仿真状态专家、感知学生与真机硬件有不同输入和试验协议。
- 论文类型：机器人学习方法

## 原文摘要翻译

合成脚本易于批量生成，却会在接触或意外偏离时犯错。ExpertGen 先由这些数据学到扩散行为先验，冻结去噪过程，再在并行仿真中用强化学习选择初始噪声，以稀疏任务成功信号改善执行。训练所得状态专家可进一步蒸馏为点云或图像策略。作者分别考察桌面操作、工业装配和视觉策略的真机迁移。

## 创新点

1. **在先验内部探索。** 选择噪声种子能改变整段动作，同时沿用同一个去噪模型。
2. **分别训练状态专家和视觉学生。** 状态专家便于并行仿真搜索，学生能在真实传感器观测上学习。

## 一句话总结

把能偶尔做对的脚本变成动作先验，让强化学习去找到同一先验里更可靠的行为。

## 研究问题

真实专家示范难以大规模收集，但脚本往往只覆盖理想轨迹。研究问题是怎样利用脚本已有的可行行为，同时在误差出现后学会恢复。

核对位置见论文第 1–2 页。

## 数据与任务定义

ANYTASK 测桌面操作，AutoMate 测九项工业装配。真实系统另外评估点云和 RGB 学生。仿真状态专家、感知学生与真机硬件有不同输入和试验协议。

核对位置见论文第 5–6 页。

## 方法主线

### 机制流程

1. 输入脚本生成的合成轨迹，训练条件扩散策略作为行为先验。
2. 冻结去噪器，在并行仿真中训练强化学习策略，根据当前状态输出扩散初始噪声。
3. 用成功回报更新噪声选择，并让视觉学生在自己访问的状态上接受专家标注，输出可部署动作。

核对位置见论文第 3–5 页。

### 原论文图表

![Figure 1](images/page_001_fig_figure_1_review_repair1.png)
**论文原图编号：图 1，第 1 页。**

![Figure 2](images/page_004_fig_figure_2_review.png)
**论文原图编号：图 2，第 4 页。**

![Figure 8](images/page_018_fig_figure_8_review.png)
**论文原图编号：图 8，第 18 页。**


## 关键结果

九项工业装配的仿真平均成功率为 90.5%。表 4 真机 RGB 学生在开抽屉上为 65%，ANYTASK 对照为 10%，而抓香蕉两者同为 80%。点云学生在开抽屉时达到 85%，须按各自的观测与训练方式解释。

核对位置见论文第 6–9 页。

### 原论文图表

![Table 2](images/page_007_fig_table_2_review_repair1.png)
**论文原图编号：表 2，第 7 页。**

![Table 3](images/page_007_fig_table_3_review_repair1.png)
**论文原图编号：表 3，第 7 页。**

![Table 4](images/page_008_fig_table_4_review_repair1.png)
**论文原图编号：表 4，第 8 页。**

> [!figure] 表 5
> 建议位置：关键结果
> 放置原因：定位原论文第 13 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Table 6](images/page_016_fig_table_6_review.png)
**论文原图编号：表 6，第 16 页。**

![Table 7](images/page_016_fig_table_7_review.png)
**论文原图编号：表 7，第 16 页。**

![Table 8](images/page_017_fig_table_8_review.png)
**论文原图编号：表 8，第 17 页。**

![Table 9](images/page_017_fig_table_9_review_repair1.png)
**论文原图编号：表 9，第 17 页。**

![Table 11](images/page_020_fig_table_11_review.png)
**论文原图编号：表 11，第 20 页。**


## 深度分析

脚本先验缩小了稀疏奖励下的搜索范围，也决定了可探索行为的边界。开抽屉比抓香蕉从新数据获益更多，说明专家与数据生成的收益依赖任务，不能从总分反推每个接触动作的改善。

核对位置见论文第 7–9 页。

## 局限

先验几乎不产生可行运动时，噪声搜索能找到的行为有限。现实部署还依赖相机、控制接口和足够贴合真实分布的学生训练轨迹。

核对位置见论文第 8–9 页。

## 我的笔记

复做先固定同一份合成轨迹、去噪器和仿真奖励，比较直接采样噪声、学习噪声及残差动作。随后在相同感知输入下比较视觉学生，单列真机成绩。

## 引用

- [arXiv:2603.15956](https://arxiv.org/abs/2603.15956) · [会议条目](https://openreview.net/forum?id=gk8bvFSZq3)
- [作者项目](https://pages.rai-inst.com/expertgen)
