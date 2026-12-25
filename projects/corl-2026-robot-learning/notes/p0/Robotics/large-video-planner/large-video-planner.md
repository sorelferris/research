---
tags:
  - papers/Robotics
  - CoRL2026/P0
aliases:
  - "LVP · 从视频计划提取可执行动作"
date: 2026-05-08
arxiv_id: "2512.15840"
language: zh-CN
---

# LVP · 从视频计划提取可执行动作

## 核心信息

- 标题：Large Video Planner Enables Generalizable Robot Control
- 作者：Boyuan Chen、Tianyuan Zhang、Haoran Geng、Caiyi Zhang、Peihao Li、Kiwhan Song、William T. Freeman、Jitendra Malik、Pieter Abbeel、Russ Tedrake、Vincent Sitzmann、Yilun Du
- 发表时间：2026-05-08
- 发表渠道：CoRL 2026
- arXiv：[2512.15840](https://arxiv.org/abs/2512.15840)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=PniGejQAdF)
- 代码 / 项目：[作者项目](https://www.boyuan.space/large-video-planner/)
- 数据 / 资源：LVP-1M，人类与机器人动作视频混合。
- 论文类型：机器人学习方法

## 原文摘要翻译

通用机器人需要跨任务和环境的决策能力。现有方法通常在多模态模型中加上动作输出，尝试把语言和图像预训练迁移到控制。作者探索以大规模视频预训练作为基础，利用视频中状态与动作的时空序列，构建互联网规模的人类活动和任务演示数据并训练开放式视频规划模型。模型为新场景和任务零样本生成视频计划，后处理提取实际机器人动作。第三方选题及实体实验显示了指令遵循、跨任务和真实执行能力，作者发布模型与数据。

## 创新点

1. **将动作规划直接表为视频生成。** 任务目标和初始观测决定未来画面，不同本体的共享监督来自可观察的行为。
2. **独立的动作重定向。** 把视频中的手或机械臂轨迹恢复为机器人可执行控制，能分别诊断规划和控制误差。

## 一句话总结

LVP 先生成符合指令的视频动作计划，再用几何重建和手部运动重定向让机器人执行。

## 研究问题

作者检验机器人通用先验是否能从视频中的物体交互和时间关系获得。难处是视频中看似完成的任务，还需转换成受机械臂工作空间和夹爪自由度约束的精确动作。

核对位置见论文第 1–3 页。

## 数据与任务定义

LVP-1M 从不同视角的人类活动与多本体机器人的视频筛出操作片段，包含多本体机器人操作及人类第一视角动作。计划评测用 100 个第三方提示，每方法每提示生成四次。真机分别评估 Franka 平行夹爪与 Unitree G1 多指手，所列普通 VLA 基线只在夹爪组比较。

核对位置见论文第 3–8 页。

### 原论文图表

![Figure 3](images/page_006_fig_figure_3_review.png)
**论文原图编号：图 3，第 6 页。**

![Figure 11](images/page_023_fig_figure_11_review.png)
**论文原图编号：图 11，第 23 页。**

![Table 1](images/page_008_fig_table_1_review.png)
**论文原图编号：表 1，第 8 页。**


## 方法主线

### 机制流程

1. 输入任务文字与一帧或数帧的场景观测，视频 VAE 把画面编码进潜空间。
2. 在不同历史帧噪声水平下训练按时序生成的扩散模型，推理用观测历史引导未来视频。
3. 从生成视频提取四维场景重建与手部位姿，区分相机自运动和手部相对物体运动。
4. 将腕部与手指轨迹重定向到机器人本体，输出机器人动作，按预测轨迹执行。

核对位置见论文第 3–8 页。

### 原论文图表

![Figure 2](images/page_004_fig_figure_2_review.png)
**论文原图编号：图 2，第 4 页。**

![Figure 4](images/page_008_fig_figure_4_review.png)
**论文原图编号：图 4，第 8 页。**

![Figure 7](images/page_011_fig_figure_7_review.png)
**论文原图编号：图 7，第 11 页。**

![Figure 10](images/page_023_fig_figure_10_review.png)
**论文原图编号：图 10，第 23 页。**


## 关键结果

| 视频评估等级 | LVP 平均 | LVP 四次择优 |
| --- | ---: | ---: |
| 正确接触 | 87.3% | 100.0% |
| 正确终态 | 63.2% | 85.0% |
| 完成任务 | 59.3% | 82.0% |
| 完整且自然 | 44.0% | 71.0% |

同一组提示上，最强所列视频基线 Wan 2.1 的第三等级平均值为 39.3%。该表测的是视频计划，不是真机执行成功率。

核对位置见论文第 9–13 页。

### 原论文图表

![Figure 5](images/page_010_fig_figure_5_review.png)
**论文原图编号：图 5，第 10 页。**

![Figure 8](images/page_012_fig_figure_8_review_repair1.png)
**论文原图编号：图 8，第 12 页。**

![Figure 12](images/page_024_fig_figure_12_review.png)
**论文原图编号：图 12，第 24 页。**

![Table 2](images/page_011_fig_table_2_review.png)
**论文原图编号：表 2，第 11 页。**

![Table 4](images/page_025_fig_table_4_review_repair1.png)
**论文原图编号：表 4，第 25 页。**


## 深度分析

### 分开追踪计划与执行失败

成功画面可能来自不符合机器人运动学的手部接触，四维重建也会放大细小视角误差。视频对照能说明生成的动作叙事更完整，真机对照则检验提取后的轨迹。多指手缺少同组 VLA 对照，因此适合看可行性，难以用于判断相对性能。

核对位置见论文第 10–13 页。

## 局限

单张 A100 生成一段计划需要数分钟。开环执行无法及早利用真机反馈。手部估计、动态重建与重定向可能分别失误，低自由度夹爪无法还原某些人手动作。

核对位置见论文第 13 页。

## 我的笔记

先固定一组任务提示，对每段记录四级视频成功、运动学可行和真机完成三个检查点。使用作者开放模型和数据复验视频生成，再接入目标机器人的相机标定与运动学约束。

## 引用

- [arXiv:2512.15840](https://arxiv.org/abs/2512.15840) · [会议条目](https://openreview.net/forum?id=PniGejQAdF)
- [作者项目](https://www.boyuan.space/large-video-planner/)
