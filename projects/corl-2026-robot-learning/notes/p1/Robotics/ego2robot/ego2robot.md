---
tags:
  - papers/Robotics
  - CoRL2026/P1
aliases:
  - "Ego2Robot · 将第一人称视频转成多本体预训练数据"
date: 2026-08-03
arxiv_id: "2608.02580"
language: zh-CN
---

# Ego2Robot · 将第一人称视频转成多本体预训练数据

## 核心信息

- 标题：Ego2Robot: Scalable Robot Data Synthesis from Egocentric Human Data
- 作者：Ye Wang、Pei Lin、Xiong-Hui Chen、Haoqi Yuan、Zhixuan Liang、Yiyang Huang、Anzhe Chen、Zixing Lei、Jie Zhang、Tao Zhang、Haoyang Li、Tong Zhang、Chenxi Xiao、Ziyuan Jiao、Qin Jin
- 发表时间：2026-08-03
- 发表渠道：CoRL 2026
- arXiv：[2608.02580](https://arxiv.org/abs/2608.02580)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=JV472m0zgq)
- 代码 / 项目：[作者项目](https://www-ye.github.io/ego2robot_blog/)
- 数据 / 资源：合成集计 18,561 小时、15 种本体。
- 论文类型：机器人学习方法

## 原文摘要翻译

第一人称人类操作视频包含丰富的物体和环境，但人手与机器人夹爪在外观、动作和速度上均有差别。Ego2Robot 将手部动作重定向、机器人手臂图像合成与多级质量筛选串联，把受控采集和自然场景视频转成可用于策略训练的数据。合成集合覆盖 15 种机器人形态，共 18,561 小时。作者通过分解仿真扰动及真机实验研究合成数据与机器人数据联合预训练的效果。

## 创新点

1. **同时对齐动作标签和图像中的执行者。** 人手关键点决定夹爪位姿与开口，图像侧替换为与轨迹一致的机器人手臂。
2. **按干扰来源拆解跨域表现。** 视觉、布局、本体与任务语义分别变化，有助于分辨新数据主要补充了哪类变化。

## 一句话总结

把人手视频转换为图像和动作一致的机器人示范，再用真实机器人数据校正执行分布。

## 研究问题

将同一人类视频转换为多种机器人轨迹后，数据量是否能转化为可迁移的操控能力，哪类测试扰动实际受益？

核对位置见论文第 1–3 页。

## 数据与任务定义

合成集计 18,561 小时、15 种本体。Robot-only 预训练数据约 6,565 小时。不同混合比例用相同步数和批大小，之后用 RoboTwin 干净设置的 50 个任务、每任务 50 条示范微调。真机为 ARX ACone 五项任务。

核对位置见论文第 5–8 页。

### 原论文图表

![Figure 5](images/page_008_fig_figure_5_review.png)
**论文原图编号：图 5，第 8 页。**


## 方法主线

### 机制流程

1. 输入视频的手部关键点，按拇指与虚拟指尖计算夹爪中心、朝向和开口，平滑位置与旋转并校准动作速度。
2. 根据目标本体求解可执行轨迹，去除原手臂并按深度关系合成机器人外观，剔除跟踪、重定向或图像质量异常片段。
3. 混合合成与真实机器人样本训练语言视觉骨干和动作头，在目标本体上微调，按 12 种设置评估四类分布变化。

核对位置见论文第 3–5 页。

### 原论文图表

![Figure 1](images/page_002_fig_figure_1_review.png)
**论文原图编号：图 1，第 2 页。**

![Figure 2](images/page_005_fig_figure_2_review.png)
**论文原图编号：图 2，第 5 页。**

![Figure 3](images/page_007_fig_figure_3_review_repair1.png)
**论文原图编号：图 3，第 7 页。**


## 关键结果

表 1 等量混合时，RoboTwin 干净设置从真实数据基线的 62.2% 提至 68.1%，随机设置从 50.9% 至 53.5%。在 EBench 上，合成对真实比例 3∶1 达到 51.7%，基线为 39.6%，同一配方在 RoboTwin 随机设置仅 49.2%。真机每任务另采 20 条遥操作示范，加入目标场景的转换视频后，放积木与插螺钉分别提高 14 和 13 个任务评分点。

核对位置见论文第 6–8 页。

### 原论文图表

![Figure 4](images/page_008_fig_figure_4_review.png)
**论文原图编号：图 4，第 8 页。**

![Figure 9](images/page_022_fig_figure_9_review.png)
**论文原图编号：图 9，第 22 页。**

![Table 1](images/page_007_fig_table_1_review.png)
**论文原图编号：表 1，第 7 页。**

![Table 2](images/page_007_fig_table_2_review.png)
**论文原图编号：表 2，第 7 页。**

![Table 3](images/page_017_fig_table_3_review.png)
**论文原图编号：表 3，第 17 页。**

![Table 4](images/page_021_fig_table_4_review.png)
**论文原图编号：表 4，第 21 页。**

![Table 5](images/page_023_fig_table_5_review.png)
**论文原图编号：表 5，第 23 页。**


## 深度分析

### 数据的额外价值受评估视角影响

合成占比最大的配置有利于 EBench 的第一人称视角，等量混合在 RoboTwin 更占优势。表 2 可定位对照差别，较好恢复未见物体与视角，并未让每项本体变化都变容易。真机的场景视频还提供局部适配数据，应和广泛预训练数据产生的收益分别归因。

核对位置见论文第 6–8 页。

### 原论文图表

![Figure 6](images/page_017_fig_figure_6_review.png)
**论文原图编号：图 6，第 17 页。**


## 局限

平行夹爪会丢失指间接触和灵巧手形，严重遮挡或复杂照明会影响深度合成。多本体渲染共享底层人类轨迹，合成总小时数不等于同样时长的独立真实交互。

核对位置见论文第 8–9 页。

## 我的笔记

复做可选择一种动作丰富的任务对照原始视频、单本体重定向和多本体渲染，固定预训练采样总量。保留坐标转换、手部关键点置信度、速度匹配和遮挡掩码，按四类扰动及真机子步骤分别报告。

## 引用

- [arXiv:2608.02580](https://arxiv.org/abs/2608.02580) · [会议条目](https://openreview.net/forum?id=JV472m0zgq)
- [作者项目](https://www-ye.github.io/ego2robot_blog/)
