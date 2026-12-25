---
tags:
  - papers/Robotics
  - CoRL2026/P0
aliases:
  - "ABC · 用开放数据、训练和评测扩展行为克隆"
date: 2026-06-25
arxiv_id: "2606.27375"
language: zh-CN
---

# ABC · 用开放数据、训练和评测扩展行为克隆

## 核心信息

- 标题：Scalable Behavior Cloning with Open Data, Training, and Evaluation
- 作者：Arthur Allshire、Himanshu Gaurav Singh、Ritvik Singh、Adam Rashid、Hongsuk Choi、David McAllister、Justin Yu、Yiyuan Chen、Huang Huang、Pieter Abbeel、Xi Chen、Rocky Duan、Phillip Isola、Jitendra Malik、Fred Shentu、Guanya Shi、Philipp Wu、Angjoo Kanazawa
- 发表时间：2026-06-25
- 发表渠道：CoRL 2026
- arXiv：[2606.27375](https://arxiv.org/abs/2606.27375)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=qd6clCx6QY)
- 数据 / 资源：ABC-130K、ABC-Sim、ABC-Eval 与开放机器人工作站。
- 论文类型：机器人学习方法

## 原文摘要翻译

ABC 是用于机器人操作行为克隆的开放流程。ABC-130K 超过 13 万演示回合，共 3,500 小时、195 项任务。开放硬件、训练和模拟流程，另发布 400 小时模拟遥操作数据、真实和模拟联合训练配方。配对的模拟与真机评测具有相关性，可在昂贵真机测试之前帮助消融设计。作者对扩散 Transformer 与视觉语言动作架构和不同训练配方进行真机比较，策略能完成折盒和从钱包取信用卡等操作。

## 创新点

1. **把数据、硬件、训练与真实评测联成可公开复验的流程。** 规模不局限于模型权重发布。
2. **把架构与预算分开比较。** 用一致的真机任务、模拟对应场景和训练计算估算，让离线筛选指标有实际参照。

## 一句话总结

ABC 把大规模行为克隆的资源和对照协议公开，检查什么离线与仿真指标能帮助选择真机策略。

## 研究问题

数据时长增大之后，架构选择和迭代成本并没有自动解决。论文检验真实操作表现是否可由离线训练度量或配对仿真及早判别。

核对位置见论文第 1–3 页。

## 数据与任务定义

人类遥操作资源超过 13 万片段、195 个任务与 3,500 小时，另有 400 小时仿真遥操作。模拟与真机相关实验比较 12 个检查点，来自两个架构和不同数据配方，每个在三项任务上各评估 50 次。

核对位置见论文第 2–5 页。

## 方法主线

### 机制流程

1. 输入公开遥操作的双臂观测、语言和连续动作块，整理同步数据与任务标签。
2. 用公共训练流水线更新条件扩散 Transformer 策略或视觉语言动作模型，比较不同计算预算。
3. 用配对模拟环境和真机场景运行模型，测严格成功和任务进度。
4. 同时记录离线动作误差和模拟结果，对照最终真机检查点表现，形成下一轮筛选依据。

核对位置见论文第 3–8 页。

### 原论文图表

![Figure 2](images/page_002_fig_figure_2_review.png)
**论文原图编号：图 2，第 2 页。**

![Figure 3](images/page_003_fig_figure_3_review.png)
**论文原图编号：图 3，第 3 页。**

![Figure 20](images/page_022_fig_figure_20_review.png)
**论文原图编号：图 20，第 22 页。**


## 关键结果

三个配对任务的 12 个检查点上，仿真和真机严格成功的相关系数为 0.85，进度为 0.91。作者也报告验证动作误差与真机表现具较强负相关，验证损失本身在这批对照中没有显著相关。

核对位置见论文第 6–10 页。

### 原论文图表

![Figure 5](images/page_007_fig_figure_5_review.png)
**论文原图编号：图 5，第 7 页。**

![Figure 8](images/page_008_fig_figure_8_review.png)
**论文原图编号：图 8，第 8 页。**

![Figure 9](images/page_008_fig_figure_9_review.png)
**论文原图编号：图 9，第 8 页。**

![Figure 18](images/page_020_fig_figure_18_review.png)
**论文原图编号：图 18，第 20 页。**

![Table 1](images/page_004_fig_table_1_review.png)
**论文原图编号：表 1，第 4 页。**

![Table 2](images/page_022_fig_table_2_review.png)
**论文原图编号：表 2，第 22 页。**

![Table 3](images/page_027_fig_table_3_review.png)
**论文原图编号：表 3，第 27 页。**

![Table 4](images/page_028_fig_table_4_review.png)
**论文原图编号：表 4，第 28 页。**

> [!figure] 表 5
> 建议位置：关键结果
> 放置原因：定位原论文第 29 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。


## 深度分析

### 同样的成功值为何不等于同样的筛选能力

相关性比较的是一个检查点在仿真较好时真机是否也较好。它能帮助排序，具体成功率仍可存在域偏差。混合了架构和训练配方的 12 个检查点共享任务和平台，未覆盖跨任务转移。要检验是否可作为模型选择信号，应把评估未参与数据调节的其他技能也纳入。

核对位置见论文第 7–10 页。

## 局限

结果受这套双臂平台的相机、背景、任务重置和角色分布影响。真实训练样本丰富但未均匀覆盖所有复杂行为，部分精细操作仍可能需要干预式继续训练。

核对位置见论文第 10–13 页。

## 我的笔记

从公开检查点和三个配对任务重建相同排序，记录动作误差和每步计算量。之后固定试验数留出新技能，再比较离线误差、仿真进度与真实完整成功。

## 引用

- [arXiv:2606.27375](https://arxiv.org/abs/2606.27375) · [会议条目](https://openreview.net/forum?id=qd6clCx6QY)
