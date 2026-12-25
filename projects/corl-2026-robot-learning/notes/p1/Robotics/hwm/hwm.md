---
tags:
  - papers/Robotics
  - CoRL2026/P1
aliases:
  - "HWM · 在共享潜空间中分层规划视觉子目标"
date: 2026-10-12
arxiv_id: "2604.03208"
language: zh-CN
---

# HWM · 在共享潜空间中分层规划视觉子目标

## 核心信息

- 标题：Hierarchical Planning with Latent World Models
- 作者：Wancong Zhang、Basile Terver、Artem Zholus、Soham Chitnis、Harsh Sutaria、Mido Assran、Randall Balestriero、Amir Bar、Yann LeCun、Nicolas Ballas
- 发表时间：2026-10-12
- 发表渠道：CoRL 2026
- arXiv：[2604.03208](https://arxiv.org/abs/2604.03208)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=Zts11nHGLq)
- 代码 / 项目：[作者项目](https://kevinghst.github.io/HWM/)
- 数据 / 资源：真实 Franka 使用目标图像执行杯子与盒子取放、抽屉操作。
- 论文类型：机器人学习方法

## 原文摘要翻译

从目标图像出发的世界模型规划在长任务中面临搜索空间膨胀和预测误差累积。HWM 在共享潜空间中训练不同时间跨度的动力学，并用宏动作编码器压缩连续的原始动作。高层寻找通向最终目标的中间状态，低层以该状态为子目标搜索短动作。作者在真实机械臂的取放与抽屉操作以及仿真推块和迷宫上检验这种分工。

## 创新点

1. **让不同时间尺度共享子目标的表示。** 高层预测的潜状态能直接作为低层匹配目标，训练只需要离线轨迹和潜状态预测。
2. **将动作块压缩为可搜索的宏动作。** 降低长时间窗的搜索维数，使模型在较少的候选评估下也能探索远期状态。

## 一句话总结

高层搜索下一处应该到达的视觉潜状态，低层搜索眼前几步可执行的原始动作。

## 研究问题

若最终目标要经过暂时偏离目标图像的动作才可达，单层规划容易选取短视路径。研究检验跨时间尺度的视觉动力学能否解决这种长程控制。

核对位置见论文第 1–3 页。

## 数据与任务定义

真实 Franka 使用目标图像执行杯子与盒子取放、抽屉操作。仿真使用 Push-T 和不同布局的迷宫，按起终点间任务长度分组，比较单层世界模型与对应的分层版本。

核对位置见论文第 5–7 页。

## 方法主线

### 机制流程

1. 将离线轨迹编码到共享潜空间，用短间隔状态监督低层模型预测下一状态。
2. 编码一段原始动作为宏动作，高层模型据此预测更远的潜状态，学习跨时标的可达关系。
3. 给定当前观测和目标图像，通过搜索宏动作生成子目标，再由短程规划器以潜状态匹配选出原始控制动作，闭环重复。

核对位置见论文第 3–5 页。

## 关键结果

表 1 中分层模型在真实杯子取放、盒子取放、抽屉任务上分别为 70%、60%、70%，对应单层 VJEPA2-AC 为 0%、0%、30%。表 2 最长距离的 Push-T 从单层 17% 提高到 61%。表 3 最长距离的迷宫由 44% 提高到 83%。

核对位置见论文第 5–8 页。

### 原论文图表

![Figure 9](images/page_020_fig_figure_9_review.png)
**论文原图编号：图 9，第 20 页。**

> [!figure] 表 1
> 建议位置：关键结果
> 放置原因：定位原论文第 6 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Table 2](images/page_006_fig_table_2_review.png)
**论文原图编号：表 2，第 6 页。**

> [!figure] 表 3
> 建议位置：关键结果
> 放置原因：定位原论文第 7 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Table 4](images/page_008_fig_table_4_review.png)
**论文原图编号：表 4，第 8 页。**

![Table 5](images/page_009_fig_table_5_review_repair1.png)
**论文原图编号：表 5，第 9 页。**

![Table 6](images/page_015_fig_table_6_review_repair1.png)
**论文原图编号：表 6，第 15 页。**

![Table 7](images/page_015_fig_table_7_review_repair1.png)
**论文原图编号：表 7，第 15 页。**

![Table 8](images/page_016_fig_table_8_review_repair1.png)
**论文原图编号：表 8，第 16 页。**

![Table 9](images/page_017_fig_table_9_review.png)
**论文原图编号：表 9，第 17 页。**

![Table 10](images/page_017_fig_table_10_review.png)
**论文原图编号：表 10，第 17 页。**

![Table 11](images/page_017_fig_table_11_review_repair1.png)
**论文原图编号：表 11，第 17 页。**

![Table 12](images/page_017_fig_table_12_review.png)
**论文原图编号：表 12，第 17 页。**

![Table 13](images/page_019_fig_table_13_review_repair1.png)
**论文原图编号：表 13，第 19 页。**

![Table 14](images/page_019_fig_table_14_review_repair1.png)
**论文原图编号：表 14，第 19 页。**

![Table 15](images/page_020_fig_table_15_review.png)
**论文原图编号：表 15，第 20 页。**

![Table 16](images/page_023_fig_table_16_review.png)
**论文原图编号：表 16，第 23 页。**

![Table 17](images/page_026_fig_table_17_review.png)
**论文原图编号：表 17，第 26 页。**


## 深度分析

### 高层动作必须能被低层兑现

长程提升可能来自更大算力，也可能来自宏动作限制了无效搜索。图 5 在不同搜索预算下比较成功率，表 4 再固定设置比较宏动作与直接拼接动作。在两类迷宫距离上，宏动作分别为 95%、83%，拼接为 52%、37%，支持减少搜索维度的作用。

核对位置见论文第 6–8 页。

## 局限

所有方法随任务变长均会退化。共享潜空间简化对齐，也可能遗漏高层规划所需的抽象。训练时的 waypoint 选择、目标图像视角和视觉深度误差都会影响子目标可行性，单一目标画面也难表达任意任务约束。

核对位置见论文第 9 页。

## 我的笔记

复做时先用 Push-T 对齐编码器、训练轨迹、目标采样与控制周期。逐个改变候选样本数、规划步长及宏动作表示，报告按距离分组的成功率和每个控制步的候选评估量，再检验实体抓取深度偏差。

## 引用

- [arXiv:2604.03208](https://arxiv.org/abs/2604.03208) · [会议条目](https://openreview.net/forum?id=Zts11nHGLq)
- [作者项目](https://kevinghst.github.io/HWM/)
