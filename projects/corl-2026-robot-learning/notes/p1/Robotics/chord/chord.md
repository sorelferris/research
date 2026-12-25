---
tags:
  - papers/Robotics
  - CoRL2026/P1
aliases:
  - "CHORD · 用物体所受力与力矩对齐人手和机器手"
date: 2026-11-10
arxiv_id: "2607.00033"
language: zh-CN
---

# CHORD · 用物体所受力与力矩对齐人手和机器手

## 核心信息

- 标题：Learning Dexterous Manipulation Using Contact Wrench Guidance From Human Demonstration
- 作者：Xinghao Zhu、Zixi Liu、Shalin Jain、Chenran Li、Milad Noori、Michael Andres Lin、Huihua Zhao、John Welsh、Mrinal Verghese、Wei Liu、Tingwu Wang、Xingye Da、Zhengyi Luo、Vishal Kulkarni、Naema Bhatti、Yuke Zhu、Linxi Fan、Bowen Wen、Danfei Xu、Soha Pouya、Yan Chang
- 发表时间：2026-11-10
- 发表渠道：CoRL 2026
- arXiv：[2607.00033](https://arxiv.org/abs/2607.00033)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=DEPCm83K5I)
- 代码 / 项目：[作者项目](https://nvidia-isaac.github.io/video_to_data/chord/)
- 数据 / 资源：双手仿真基准包含 4,739 项任务，主规模评估覆盖其中 1,831 项。另设 60 项任务的基线及奖励消融，并在实体系统上用小样本试验检验若干物体和动作。
- 论文类型：机器人学习方法

## 原文摘要翻译

同一物体运动可由不同手型和接触点产生。CHORD 用物体坐标系中的接触力与力矩描述人手和机器手能诱发的瞬时运动，把两者的一致性作为强化学习指导。作者从动作捕捉与视频重建构建双手操作基准，比较位置模仿与接触引导，并验证方法能否用于全身操作与实物执行。

## 创新点

1. **把不同手的接触映射到物体上比较。** 接触位置、方向和摩擦决定该接触能传递怎样的广义力。
2. **为长程操作提供分阶段的物理监督。** 推动、滑动和抓稳所需要的接触能力不同，指导信号随示范变化。

## 一句话总结

人手和机器手可以在不同位置抓同一物体，只要这些接触能对物体产生足够接近的运动效果。

## 研究问题

单纯匹配手指坐标会惩罚形态不同却同样有效的抓法。作者检验能否通过接触力与力矩空间保留任务意图，并降低接触丰富动作的学习难度。

核对位置见论文第 1–3 页。

## 数据与任务定义

双手仿真基准包含 4,739 项任务，主规模评估覆盖其中 1,831 项。另设 60 项任务的基线及奖励消融，并在实体系统上用小样本试验检验若干物体和动作。

核对位置见论文第 5–7 页。

### 原论文图表

![Figure 3](images/page_006_fig_figure_3_review.png)
**论文原图编号：图 3，第 6 页。**


## 方法主线

### 机制流程

1. 输入重建的人手、物体姿态和接触几何，用离散摩擦锥边缘近似接触能施加的力。
2. 将接触力及其关于物体的力矩编码成六维表示，比较人手和机器人接触在物体运动上的一致性。
3. 结合参考动作模仿奖励训练机器人策略，再按开环轨迹或闭环状态反馈执行。

核对位置见论文第 3–6 页。

### 原论文图表

![Figure 11](images/page_019_fig_figure_11_review.png)
**论文原图编号：图 11，第 19 页。**

![Figure 12](images/page_019_fig_figure_12_review.png)
**论文原图编号：图 12，第 19 页。**


## 关键结果

仿真 1,831 项任务平均成功率为 82.12%，另外的全身操作评估为 90.77%。第 9 页真机碗交接为 5/5，盘子手内重定向为 3/5；箱子取放开环 6/7、闭环 7/7。后三个比例的试验数远小于仿真评估规模。

核对位置见论文第 6–9 页。

### 原论文图表

![Figure 6](images/page_008_fig_figure_6_review.png)
**论文原图编号：图 6，第 8 页。**

![Figure 7](images/page_009_fig_figure_7_review.png)
**论文原图编号：图 7，第 9 页。**

![Figure 10](images/page_016_fig_figure_10_review.png)
**论文原图编号：图 10，第 16 页。**

![Table 1](images/page_007_fig_table_1_review.png)
**论文原图编号：表 1，第 7 页。**

![Table 2](images/page_016_fig_table_2_review.png)
**论文原图编号：表 2，第 16 页。**

![Table 4](images/page_023_fig_table_4_review.png)
**论文原图编号：表 4，第 23 页。**


## 深度分析

原图 2 要看的是同一时刻手与物体之间的接触方向，而非指尖重合度。几何构造得到的是接触可能施加的力集合，证据并非来自逐动作测量人类指尖真实受力。与仅匹配位置的消融一起读，才容易解释为何不同手型仍可迁移。

核对位置见论文第 7–9 页。

### 原论文图表

> [!figure] 图 1
> 建议位置：深度分析
> 放置原因：定位原论文第 1 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Figure 2](images/page_003_fig_figure_2_review.png)
**论文原图编号：图 2，第 3 页。**

![Figure 13](images/page_021_fig_figure_13_review.png)
**论文原图编号：图 13，第 21 页。**


## 局限

该表征依赖参考轨迹、接触重建和摩擦近似。柔性物体、物体状态不可观测或仿真接触失真时，物体广义力相近与真实运动相近之间的对应还需要检验。

核对位置见论文第 9–10 页。

## 我的笔记

固定机器人本体、参考轨迹与训练预算，按表 1 的任务集复做仅位置、无接触与完整奖励的比较。记录轨迹跟踪误差和任务成功，并将实体开环、闭环分别计数。

## 引用

- [arXiv:2607.00033](https://arxiv.org/abs/2607.00033) · [会议条目](https://openreview.net/forum?id=DEPCm83K5I)
- [作者项目](https://nvidia-isaac.github.io/video_to_data/chord/)
