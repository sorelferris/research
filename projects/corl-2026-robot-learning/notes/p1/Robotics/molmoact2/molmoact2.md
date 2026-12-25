---
tags:
  - papers/Robotics
  - CoRL2026/P1
aliases:
  - "MolmoAct2 · 给开放动作模型加入可选的深度推理"
date: 2026-05-08
arxiv_id: "2605.02881"
language: zh-CN
---

# MolmoAct2 · 给开放动作模型加入可选的深度推理

## 核心信息

- 标题：MolmoAct2: Action Reasoning Models for Real-world Deployment
- 作者：Haoquan Fang、Jiafei Duan、Donovan Clay、Sam Wang、Shuo Liu、Weikai Huang、Xiang Fan、Wei-Chuan Tsai、Shirui Chen、Yi Ru Wang、Shanli Xing、Jaemin Cho、Jae Sung Park、Ainaz Eftekhar、Peter Sushko、Karen Farley、Angad Wadhwa、Cole Harrison、Winson Han、Ying-Chun Lee、Eli VanderBilt、Rose Hendrix、Suveen Ellawela、Lucas Ngoo、Joyce Chai、Zhongzheng Ren、Ali Farhadi、Dieter Fox、Ranjay Krishna
- 发表时间：2026-05-08
- 发表渠道：CoRL 2026
- arXiv：[2605.02881](https://arxiv.org/abs/2605.02881)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=Q6xWLHyg6x)
- 代码 / 项目：[作者项目](https://github.com/allenai/molmoact2)
- 数据 / 资源：数据包括 720 小时双臂 YAM 遥操作、筛选后的 DROID 与 SO-100/101，以及具身推理数据。动作和视觉问答分别评测。真机试验中部分表格按完整成功计数，SO-100 的表 7 允许子任务部分得分。
- 论文类型：机器人学习方法

## 原文摘要翻译

MolmoAct2 同时改进机器人动作数据、视觉语言主干、动作分词和连续动作生成。作者以 330 万条样本专门训练具身推理主干，整理双臂与低成本平台数据，通过逐层键值缓存连接连续动作专家。可选的 Think 变体只重新生成场景变化区域的深度表示。在多套仿真及真机评测之外，作者公开模型、数据和训练代码。

## 创新点

1. **离散语义监督与连续执行共用主干。** 训练时可使用动作分词，部署时连续专家重用视觉语言主干各层键值生成整段动作。
2. **按变化区域更新深度。** 保留上次的深度缓存，只对需要更新的位置进行自回归解码，使几何推理的额外计算可测。

## 一句话总结

将视觉语言理解、可选的深度预测与连续动作生成串起来，分别衡量它们对成功率和执行速度的贡献。

## 研究问题

机器人的空间推理可能改善定位，也可能增加闭环时间。研究关心能否在开放平台上保留几何依据，并将自回归开销控制在可部署范围内。

核对位置见论文第 1–4 页。

## 数据与任务定义

数据包括 720 小时双臂 YAM 遥操作、筛选后的 DROID 与 SO-100/101，以及具身推理数据。动作和视觉问答分别评测。真机试验中部分表格按完整成功计数，SO-100 的表 7 允许子任务部分得分。

核对位置见论文第 4–10 页。

### 原论文图表

![Figure 3](images/page_008_fig_figure_3_review.png)
**论文原图编号：图 3，第 8 页。**


## 方法主线

### 机制流程

1. 输入语言、视觉及本体状态，用专门化后再混合通用数据复习的方式训练视觉语言主干。
2. 用跨五种本体训练的动作分词器提供离散监督，并让连续流匹配动作专家读取逐层键值缓存。
3. 在 Think 变体中比较邻帧并提取发生变化的区域，复用已有深度代码，更新需要重新预测的位置。
4. 共享主干条件生成整段连续动作，实际评估分别记录成功指标与完整推理路径耗时。

核对位置见论文第 10–17 页。

### 原论文图表

![Figure 1](images/page_002_fig_figure_1_review.png)
**论文原图编号：图 1，第 2 页。**

![Figure 2](images/page_007_fig_figure_2_review.png)
**论文原图编号：图 2，第 7 页。**

![Figure 4](images/page_011_fig_figure_4_review.png)
**论文原图编号：图 4，第 11 页。**

![Figure 5](images/page_015_fig_figure_5_review.png)
**论文原图编号：图 5，第 15 页。**

![Figure 7](images/page_023_fig_figure_7_review.png)
**论文原图编号：图 7，第 23 页。**

![Table 15](images/page_036_fig_table_15_review.png)
**论文原图编号：表 15，第 36 页。**

> [!figure] 表 16
> 建议位置：方法主线
> 放置原因：定位原论文第 42 页的对应证据。
> 当前状态：保留占位。未获得可核对的独立图像区域。

> [!figure] 表 24
> 建议位置：方法主线
> 放置原因：定位原论文第 50 页的对应证据。
> 当前状态：保留占位。未获得可核对的独立图像区域。


## 关键结果

表 8 的基础版在 LIBERO 平均成功率为 97.2%。表 10 在相同离散动作训练下，换用具身专用主干使 LIBERO-Long 从 77.6% 提高到 83.6%。图 8 在单张 H100、动作窗为 10、缓存与图执行优化均开启时，基础版和 Think 的摊销控制率分别为 55.79 和 12.71 Hz。

核对位置见论文第 18–27 页。

### 原论文图表

![Figure 6](images/page_021_fig_figure_6_review.png)
**论文原图编号：图 6，第 21 页。**

![Table 2](images/page_010_fig_table_2_review.png)
**论文原图编号：表 2，第 10 页。**

> [!figure] 表 3
> 建议位置：关键结果
> 放置原因：定位原论文第 18 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Table 4](images/page_019_fig_table_4_review.png)
**论文原图编号：表 4，第 19 页。**

> [!figure] 表 5
> 建议位置：关键结果
> 放置原因：定位原论文第 19 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Table 9](images/page_024_fig_table_9_review.png)
**论文原图编号：表 9，第 24 页。**

> [!figure] 表 10
> 建议位置：关键结果
> 放置原因：定位原论文第 25 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

> [!figure] 表 11
> 建议位置：关键结果
> 放置原因：定位原论文第 25 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Table 12](images/page_025_fig_table_12_review.png)
**论文原图编号：表 12，第 25 页。**

![Table 13](images/page_026_fig_table_13_review.png)
**论文原图编号：表 13，第 26 页。**

![Table 14](images/page_026_fig_table_14_review_repair1.png)
**论文原图编号：表 14，第 26 页。**

> [!figure] 表 17
> 建议位置：关键结果
> 放置原因：定位原论文第 44 页的对应证据。
> 当前状态：保留占位。未获得可核对的独立图像区域。

> [!figure] 表 21
> 建议位置：关键结果
> 放置原因：定位原论文第 48 页的对应证据。
> 当前状态：保留占位。未获得可核对的独立图像区域。


## 深度分析

### 报告吞吐时，动作窗的定义影响解释

图 8 用动作窗长度除以整块生成耗时，所得 Hz 描述动作供应能力，不能直接解读为每秒重新观察场景的次数。比较 Think 时要同时量测场景变化比例、逐步解码成本和任务质量。表 10 则单独控制动作端，比较了具身主干带来的收益。

图 4 中每层缓存连接解释了连续动作专家怎样复用主干计算。图 5 增加的是深度状态更新，阅读时可对照同一场景连续三帧里哪些区域重新生成。

核对位置见论文第 24–27 页。

## 局限

表 9 中 Think 变体在语言、光照、干扰物等扰动下的平均成功率为 50.69%。深度缓存可能在快速位移时需要大范围更新，动作生成时延随推理路径和硬件变化。不同平台允许的部分得分也限制了跨表直接比较。

核对位置见论文第 23–28 页。

## 我的笔记

从开放检查点固定主干、相机布局、动作表示和训练划分，先复做同一 LIBERO 子集。再切换 Think 并固定动作窗、GPU、缓存与图执行设置，同时报告每块耗时、摊销速率和闭环成功。

## 引用

- [arXiv:2605.02881](https://arxiv.org/abs/2605.02881) · [会议条目](https://openreview.net/forum?id=Q6xWLHyg6x)
- [作者项目](https://github.com/allenai/molmoact2)
