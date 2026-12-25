---
tags:
  - papers/Robotics
  - CoRL2026/P0
aliases:
  - "RoboFFT · 正向加噪的生成策略强化学习"
date: 2026-09-26
arxiv_id: "2609.32236"
language: zh-CN
---

# RoboFFT · 正向加噪的生成策略强化学习

## 核心信息

- 标题：RoboFFT: Finetuning generative robot policy via online reinforcement learning with forward process
- 作者：Yu Li、Shenghe Hu、Yuhan Wang、Yaoxiang Pu、Haotong Zhang、Yuanpei Chen、Yaodong Yang
- 发表时间：2026-09-26
- 发表渠道：CoRL 2026
- arXiv：[2609.32236](https://arxiv.org/abs/2609.32236)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=EfJCm9am0o)
- 代码 / 项目：[作者项目](https://student-of-holmes.github.io/RoboFFT/)
- 数据 / 资源：Robomimic、通用 π₀ 和四项真机任务。
- 论文类型：机器人学习方法

## 原文摘要翻译

扩散和流生成模型可以从示范表示复杂的多模态动作，但单靠模仿会受到不完美示范和分布偏移影响。强化学习可以从交互继续改进，生成策略的似然难以计算。RoboFFT 对已采样的动作执行正向加噪，用加权得分匹配或流匹配损失构造策略代理比率并做 PPO 式更新。在仿真长程或稀疏任务中，作者报告改进及更好的稳定性、训练效率，并将其接入真实机器人强化学习框架验证。

## 创新点

1. **用一次正向加噪评价动作。** 更新时复用生成模型擅长的匹配目标，减少对完整反向去噪链的依赖。
2. **支持扩散和流策略。** 将一致的代理思想接到两类动作生成器，并给出离线到真机在线的接口。

## 一句话总结

对动作加噪并比较新旧生成器的匹配损失，绕开完整反向链的似然计算来微调策略。

## 研究问题

预训练动作分布往往复杂，抽样动作的完整似然不易算。问题是在保留生成多模态动作的能力时，能否取得足够稳定的代理来进行在线策略更新。

核对位置见论文第 1–3 页。

## 数据与任务定义

仿真采用 Robomimic 的多任务输入设定，另测试通用视觉语言动作模型。真实评估含插接、抓茄子、倒液体和柜内取物，每任务 20 次，奖励是人工判定的终局二元信号。

核对位置见论文第 5–9 页。

## 方法主线

### 机制流程

1. 输入旧生成策略在环境采集的动作块和回报，估计轨迹优势。
2. 对已执行动作沿正向过程加噪，选取噪声水平计算新旧模型的加权匹配损失。
3. 用损失差构造代理策略比率，并依优势权重实施 PPO 式裁剪更新。
4. 真机先用离线轨迹及隐式 Q 学习估计优势，再用回采和在线更新改善策略。

核对位置见论文第 3–5 页。

### 原论文图表

![Figure 1](images/page_001_fig_figure_1_review.png)
**论文原图编号：图 1，第 1 页。**

![Figure 2](images/page_004_fig_figure_2_review_repair1.png)
**论文原图编号：图 2，第 4 页。**

> [!figure] 图 1
> 建议位置：方法主线
> 放置原因：定位原论文第 15 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

> [!figure] 图 2
> 建议位置：方法主线
> 放置原因：定位原论文第 31 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。


## 关键结果

每次训练迭代的时间对照，流模型较 ReinFlow 加速 1.53 倍，扩散模型在四项状态输入任务较 DPPO 加速 38.0 倍。真机抓茄子在同数据预算下，纯数据聚合为 14/20，离线 RoboFFT 为 18/20，继续在线更新到 20/20。后者的在线阶段有额外互动。

核对位置见论文第 5–9 页。

### 原论文图表

> [!figure] 图 5
> 建议位置：关键结果
> 放置原因：定位原论文第 6 页的对应证据。
> 当前状态：保留占位。未获得可核对的独立图像区域。

![Figure 6](images/page_007_fig_figure_6_review.png)
**论文原图编号：图 6，第 7 页。**

![Figure 12](images/page_023_fig_figure_12_review.png)
**论文原图编号：图 12，第 23 页。**

![Figure 13](images/page_024_fig_figure_13_review.png)
**论文原图编号：图 13，第 24 页。**

![Figure 14](images/page_025_fig_figure_14_review.png)
**论文原图编号：图 14，第 25 页。**

![Table 2](images/page_016_fig_table_2_review.png)
**论文原图编号：表 2，第 16 页。**

![Table 3](images/page_017_fig_table_3_review.png)
**论文原图编号：表 3，第 17 页。**

![Table 4](images/page_018_fig_table_4_review.png)
**论文原图编号：表 4，第 18 页。**

![Table 5](images/page_020_fig_table_5_review.png)
**论文原图编号：表 5，第 20 页。**

![Table 6](images/page_020_fig_table_6_review_repair1.png)
**论文原图编号：表 6，第 20 页。**

![Table 7](images/page_029_fig_table_7_review_repair1.png)
**论文原图编号：表 7，第 29 页。**


## 深度分析

### 看代理带来的是哪一种效率

减少反向链中的重复计算可解释每迭代时间的差距。仍要考虑同任务下的收敛迭代数和真机采集时间。论文发现增加蒙特卡洛样本数从 1 到 2 能提速收敛，继续增加的收益有限，因此估计方差下降与计算开销需要同时测量。

核对位置见论文第 5–9 页。

## 局限

真机方案包含人工奖励、分轮回采和重新利用示范来约束漂移。近似比率可能随预训练动作支持或噪声级别变化。四项真实任务目前不足以推出更复杂开环或长期操作的效果。

核对位置见论文第 9 页。

## 我的笔记

先从状态输入的 Robomimic 做固定样本和预训练检查点的复验，分别测每次更新耗时和达到固定成功率所需样本。真机部分固定演示和回采协议，再与行为克隆聚合比较。

## 引用

- [arXiv:2609.32236](https://arxiv.org/abs/2609.32236) · [会议条目](https://openreview.net/forum?id=EfJCm9am0o)
- [作者项目](https://student-of-holmes.github.io/RoboFFT/)
