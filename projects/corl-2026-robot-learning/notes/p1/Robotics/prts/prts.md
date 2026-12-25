---
tags:
  - papers/Robotics
  - CoRL2026/P1
aliases:
  - "PRTS · 让视觉语言动作预训练学习目标可达性"
date: 2026-04-30
arxiv_id: "2604.27472"
language: zh-CN
---

# PRTS · 让视觉语言动作预训练学习目标可达性

## 核心信息

- 标题：PRTS: A Primitive Reasoning and Tasking System via Contrastive Representations
- 作者：Yang Zhang、Jiangyuan Zhao、Chenyou Fan、Fangzheng Yan、Tian Li、Haitong Tang、Sen Fu、Xuan'er Wu、Qizhen Weng、Weinan Zhang、Xiu Li、Chi Zhang、Chenjia Bai、Xuelong Li
- 发表时间：2026-04-30
- 发表渠道：CoRL 2026
- arXiv：[2604.27472](https://arxiv.org/abs/2604.27472)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=QwpnI3BlwT)
- 代码 / 项目：[作者项目](https://rhodes-team-prts.github.io/)
- 数据 / 资源：LIBERO 及其扰动版本、SimplerEnv、两种真实机器人平台。
- 论文类型：机器人学习方法

## 原文摘要翻译

PRTS 用面向目标的对比强化学习扩展行为克隆预训练。作者把语言指令视为目标，让状态动作嵌入与目标嵌入的相似度表征折扣后的未来目标占用。信号来自已有轨迹，不要求人工逐步标注奖励。模型利用约 1,670 亿个操纵及具身推理词元预训练，随后在多种仿真基准与真机任务评估目标条件动作预测。

## 创新点

1. **用轨迹时间结构定义目标监督。** 折扣权重使当前动作与未来目标的关联取决于二者的时间关系，给纯动作回归增加进度信息。
2. **将对比目标纳入同一视觉语言骨干。** 按角色约束注意力，分别得到目标与状态动作表示，再接入相同的流匹配动作专家进行对照。

## 一句话总结

从离线示范学习哪些状态动作更接近语言目标，使策略在生成动作前具备一项可用于区分任务进展的表征。

## 研究问题

行为克隆奖励复现下一步动作，但没有直接要求表征同一句指令在不同阶段的可达性。论文检验引入离线对比监督后，标准任务和受扰任务的改善有何不同。

核对位置见论文第 1–3 页。

## 数据与任务定义

仿真涵盖标准 LIBERO、两种分布偏移版本和 SimplerEnv。真机套件包含 14 项任务，另选四项研究光照、布局、实例和指令组合。真机每个任务条件做 20 次。

核对位置见论文第 9–14 页。

## 方法主线

### 机制流程

1. 从离线轨迹提取状态动作与未来语言目标，按时间折扣构造正关联并使用负样本。
2. 用带角色约束的因果注意力分别编码目标和状态动作，以对比损失联合训练，使相似度反映目标可达性。
3. 接入流匹配动作专家并在目标机器人数据上后训练，从当前观测与指令输出动作块。

图 1 中两组可学习末端词元分别输出状态动作向量和目标向量。二者的内积用来区分轨迹可到达的目标与随机负样本，角色掩码防止状态动作分支直接读取指令而走捷径。

核对位置见论文第 3–8 页。

### 原论文图表

![Figure 1](images/page_007_fig_figure_1_review.png)
**论文原图编号：图 1，第 7 页。**

> [!figure] 图 2
> 建议位置：方法主线
> 放置原因：定位原论文第 10 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Figure 3](images/page_013_fig_figure_3_review_repair1.png)
**论文原图编号：图 3，第 13 页。**


## 关键结果

表 6 在相同架构、数据、批量 32 和三万后训练步下比较，加入对比学习使标准 LIBERO 平均成功率从 97.8% 升至 98.4%，LIBERO-Plus 从 76.5% 到 81.4%，LIBERO-Pro 从 53.8% 到 58.8%。其中 Pro 的物体扰动反而下降 2.2 个百分点。真机四任务的新指令重组平均为 73.8%，π₀.₅ 为 35.0%。

核对位置见论文第 14–20 页。

### 原论文图表

![Figure 9](images/page_025_fig_figure_9_review.png)
**论文原图编号：图 9，第 25 页。**

![Table 1](images/page_013_fig_table_1_review_repair1.png)
**论文原图编号：表 1，第 13 页。**

![Table 2](images/page_015_fig_table_2_review.png)
**论文原图编号：表 2，第 15 页。**

![Table 3](images/page_015_fig_table_3_review.png)
**论文原图编号：表 3，第 15 页。**

![Table 4](images/page_016_fig_table_4_review.png)
**论文原图编号：表 4，第 16 页。**

![Table 5](images/page_017_fig_table_5_review.png)
**论文原图编号：表 5，第 17 页。**

![Table 6](images/page_018_fig_table_6_review.png)
**论文原图编号：表 6，第 18 页。**

![Table 7](images/page_019_fig_table_7_review.png)
**论文原图编号：表 7，第 19 页。**

![Table 9](images/page_038_fig_table_9_review_repair1.png)
**论文原图编号：表 9，第 38 页。**

![Table 8](images/page_037_fig_table_8_review_repair1.png)
**论文原图编号：表 8，第 37 页。**

![Table 10](images/page_038_fig_table_10_review_repair1.png)
**论文原图编号：表 10，第 38 页。**


## 深度分析

### 接近饱和的标准任务掩盖了结构差异

去掉对比损失的受控对照比跨基础模型排行榜更能定位训练目标作用。标准套件只提升 0.6 个百分点，机器人与噪声扰动下的差异更大，但物体替换出现负向结果。指令重组依赖组成动作已在后训练中出现，应与学习全新技能分开讨论。

核对位置见论文第 18–20 页。

## 局限

相似度刻画的是离线轨迹分布中的折扣占用，不能直接充当经校准的真机成功概率。真实泛化控制实验只覆盖选定四项任务，模型在全部扰动中的改善也不均匀。

核对位置见论文第 18–21 页。

## 我的笔记

比较完整目标与把对比系数置零的版本，保持训练集、动作专家、掩码和后训练预算相同。保留基准各扰动分项，特别核对收益最大的机器人扰动与出现下降的物体替换，再单独测真机指令重组。

## 引用

- [arXiv:2604.27472](https://arxiv.org/abs/2604.27472) · [会议条目](https://openreview.net/forum?id=QwpnI3BlwT)
- [作者项目](https://rhodes-team-prts.github.io/)
