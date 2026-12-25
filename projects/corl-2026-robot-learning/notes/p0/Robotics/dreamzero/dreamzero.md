---
tags:
  - papers/Robotics
  - CoRL2026/P0
aliases:
  - "DreamZero · 视频与动作联合预测怎样执行未见任务"
date: 2026-02-17
arxiv_id: "2602.15922"
language: zh-CN
---

# DreamZero · 视频与动作联合预测怎样执行未见任务

## 核心信息

- 标题：World Action Models are Zero-shot Policies
- 标题翻译：世界动作模型可以作为零样本策略
- 作者：Seonghyeon Ye、Yunhao Ge、Kaiyuan Zheng、Shenyuan Gao、Sihyun Yu、George Kurian、Suneel Indupuru、You Liang Tan、Chuning Zhu、Jiannan Xiang、Ayaan Malik、Kyungmin Lee、William Liang、Nadun Ranawaka、Jiasheng Gu、Yinzhen Xu、Guanzhi Wang、Fengyuan Hu、Avnish Narayan、Johan Bjorck、Jing Wang、Gwanghyun Kim、Dantong Niu、Ruijie Zheng、Yuqi Xie、Jimmy Wu、Qi Wang、Ryan Julian、Danfei Xu、Yilun Du、Yevgen Chebotar、Scott Reed、Jan Kautz、Yuke Zhu、Linxi "Jim" Fan、Joel Jang
- 机构：NVIDIA GEAR Lab
- 发表时间：2026-02-17
- 发表渠道：CoRL 2026
- arXiv：[2602.15922](https://arxiv.org/abs/2602.15922)
- 论文链接：[OpenReview 会议条目](https://openreview.net/forum?id=Bshs9HDDiu)
- 代码 / 项目：[官方代码](https://github.com/dreamzero0/dreamzero)
- 数据 / 资源：AgiBot G1 遥操作、DROID 及人类或 YAM 视频迁移数据。
- 论文类型：机器人学习方法

## 原文摘要翻译

现有先进视觉语言动作模型擅长语义泛化，在新环境中执行训练未见的物理动作仍有困难。作者提出 DreamZero，以预训练的视频扩散模型构建世界动作模型。它同时预测未来状态和动作，用视频描述物理演变，并从异质机器人数据学习多样技能。真机新任务和新环境实验中，泛化指标较所比较的先进视觉语言动作模型提高到两倍以上。模型与系统加速支持 140 亿参数的自回归视频扩散模型以约 7 Hz 闭环运行。作者还展示两类跨本体迁移，为训练加入其他机器人或人类约 10 至 20 分钟纯视频，可使未见任务指标相对提高 42% 以上。约 30 分钟目标本体玩耍数据可以适配新的机器人并保留零样本泛化。

## 创新点

1. **视频与动作在同一时间块联合去噪。** 训练直接约束预测画面及其对应控制输出，利用遥操作轨迹的帧级监督。
2. **部署回填真实视觉并异步执行。** 缓存靠真实新观测刷新，当前动作块持续执行，下一块可在后台预测。

## 一句话总结

在预训练视频模型上联合生成未来视频和控制块，以更丰富的物理监督改善所测试任务的零样本执行。

## 研究问题

跨场景语义识别优良的 VLA 仍可能无法产生训练数据中从未出现的有效动作。论文检验视频预测监督能否改善真实操作，并分别测试已见任务的新环境、未见任务与新本体适配。

核对位置见论文第 2–4 页。

## 数据与任务定义

团队分别训练 AgiBot G1 双臂策略与 DROID–Franka 单臂策略。双臂版约 500 小时遥操作覆盖 22 个环境，已见和未见各测 10 项，每项 8 次。单臂版每组 20 项，每任务 2 次，模型间对齐物体放置。双臂版按完成进度计分，单臂版也报告完整成功率。

核对位置见论文第 8–13 页。

### 原论文图表

![Figure 13](images/page_020_fig_figure_13_review.png)
**论文原图编号：图 13，第 20 页。**

![Figure 15](images/page_025_fig_figure_15_review.png)
**论文原图编号：图 15，第 25 页。**


## 方法主线

### 机制流程

1. 以相机画面、任务指令和机器人本体状态作为条件，将图像压缩为视频潜变量。
2. 使用 Wan2.1 视频骨干和真实历史片段做条件，对视频块和动作块联合进行流匹配训练。
3. 推理时共同去噪动作与视频块，执行控制并用真实观测刷新视觉缓存。
4. 并行缓存、硬件优化和 Flash 的单步去噪减少出块等待，异步执行维持闭环。

模型以 Wan2.1-I2V-14B-480P 作骨干，将图像潜变量、指令和本体感知送入 DiT。训练用真实历史片段作条件，通过流匹配同时为当前视频块和动作块去噪。视频块沿时间自回归，动作在当前块内与视频共同生成，分别经过解码头。[论文第 3.1 节及附录 C](https://arxiv.org/html/2602.15922v1#S3.SS1)

机器人执行上一批动作时，模型异步根据新观测计算下一批。双臂实验中动作块含 48 个按 30 Hz 执行的控制步。经过缓存、并行和 DreamZero-Flash 单步去噪，两张 GB200 上的动作块推理可达约 **150 ms 一次**，即约 **7 Hz** 的出块频率。[论文第 3.2 节](https://arxiv.org/html/2602.15922v1#S3.SS2)

Flash 在训练末段为视频和动作采用独立噪声日程，让模型学会从仍然带噪的视频块预测干净动作。收桌实验中，四步版本为 350 ms、83% 任务进度，普通单步为 150 ms、52%，Flash 单步为 150 ms、74%。[论文第 3.2 节](https://arxiv.org/html/2602.15922v1#S3.SS2) · [表 3](https://arxiv.org/html/2602.15922v1#S5.T3)

核对位置见论文第 5–8 页。

### 原论文图表

> [!figure] 图 1
> 建议位置：方法主线
> 放置原因：定位原论文第 1 页的对应证据。
> 当前状态：保留占位。当前提取区域未通过视觉质量核对。

![Figure 4](images/page_006_fig_figure_4_review.png)
**论文原图编号：图 4，第 6 页。**

> [!figure] 图 1
> 建议位置：方法主线
> 放置原因：定位原论文第 22 页的对应证据。
> 当前状态：保留占位。未获得可核对的独立图像区域。

> [!figure] 图 2
> 建议位置：方法主线
> 放置原因：定位原论文第 22 页的对应证据。
> 当前状态：保留占位。未获得可核对的独立图像区域。


## 关键结果

| 真机设置 | DreamZero | 同报告的基线具体口径 |
| --- | ---: | --- |
| AgiBot 已见任务的新场景进度 | 62.2% | 最强预训练 VLA 27.4% |
| AgiBot 未见任务进度 | 39.5% | 最强预训练 VLA 16.3% |
| DROID 未见任务进度 | 49% | GR00T 31%，π₀.₅ 33% |
| DROID 未见任务完整成功率 | 22.5% | GR00T 12.5%，π₀.₅ 7.5% |

双 GB200 的 Flash 动作块约 150 ms 一次，控制器内部以 30 Hz 执行块中的动作。它与常规推理脚本的运行条件不同。

核对位置见论文第 13–16 页。

### 原论文图表

![Figure 10](images/page_015_fig_figure_10_review_repair1.png)
**论文原图编号：图 10，第 15 页。**

![Table 1](images/page_010_fig_table_1_review.png)
**论文原图编号：表 1，第 10 页。**

![Table 2](images/page_016_fig_table_2_review.png)
**论文原图编号：表 2，第 16 页。**

![Table 4](images/page_017_fig_table_4_review.png)
**论文原图编号：表 4，第 17 页。**


## 深度分析

### 区分数据多样性、跨本体补充和部署速度

论文在较小预算的消融里，同为 14B 时重复数据平均进度 33%，多样数据 50%。这条对照控制了容量。另一个实验给 AgiBot 的 9 项任务加入人类或 YAM 纯视频，进度由 38.3% 升至 54.3% 或 55.4%。这些任务有新增视频监督，原机器人轨迹仍负责动作监督。

核对位置见论文第 13–17 页。

### 原论文图表

![Figure 11](images/page_015_fig_figure_11_review.png)
**论文原图编号：图 11，第 15 页。**

![Figure 12](images/page_016_fig_figure_12_review.png)
**论文原图编号：图 12，第 16 页。**


## 局限

预测中的错误任务顺序可能被动作分支一致地执行，联合预测也会出现一致的失败。有限视觉历史、亚厘米接触任务和高算力依赖仍约束部署。AgiBot 的完整训练轨迹与本体配置需要目标团队重新确认。

核对位置见论文第 17–30 页。

## 我的笔记

可从公开 DROID 检查点和 PolaRiS 仿真评测开始，验证动作块输出、视觉预测与基准得分。官方推理服务器要求 Python 3.11、CUDA 12.9+ 和至少两张 GPU，已在 H100 和 GB200 测试。官方 Quick Start 的预热后延迟约为 GB200 上 0.6 秒、H100 上 3 秒。论文的 150 ms 另有双 GB200 与 Flash 单步等加速条件。[官方推理与评测说明](https://github.com/dreamzero0/dreamzero#quick-start) · [论文第 3.2 节](https://arxiv.org/html/2602.15922v1#S3.SS2)

若要重训 DROID 版，官方提供约 131 GB 的预处理 LeRobot v2.0 数据，以及下载 Wan2.1、UMT5 分词器和启动分布式训练的说明。学术实验在 AgiBot 和 DROID 上分别训练 100K 步、全局批量 128，并更新全部 DiT 块。复现 AgiBot 结果还要取得同分布的双臂遥操作数据、物体与场景评估设置。公开资料可定位到约 45 GB 的 AgiBot 权重及示例数据，未定位到论文所用完整约 500 小时训练集的下载入口。[官方训练说明](https://github.com/dreamzero0/dreamzero#training) · [论文第 4.1 节](https://arxiv.org/html/2602.15922v1#S4.SS1) · [AgiBot 数据示例](https://dreamzero0.github.io/training_data_gallery)

在新本体上微调还须按官方指南配置关节与夹爪动作、状态归一化和三路相机视角顺序，并采集带动作标注的目标机器人轨迹。保留未见物体的测试集，单独记录任务完成率、动作块推理延迟与控制器频率，能区分学得的策略行为和部署系统开销。[官方新本体训练指南](https://github.com/dreamzero0/dreamzero/blob/main/docs/DATASET_TO_GEAR_AND_TRAIN.md)

用公开 DROID 权重做第一轮对照，分别记录出块速度、控制频率和完整任务成功。用同一未见任务划分比较纯动作、视频动作联合和加入少量人类视频的设置。

## 引用

- [arXiv:2602.15922](https://arxiv.org/abs/2602.15922) · [会议条目](https://openreview.net/forum?id=Bshs9HDDiu)
- [官方代码](https://github.com/dreamzero0/dreamzero)
