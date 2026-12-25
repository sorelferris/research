# CoRL 2026 机器人学习研究趋势与路线演进

更新日期 2026-12-12

**核心判断**　这批论文显示，通用机器人策略的研究开始明确分工。人类视频提供可扩展的动作先验，真机示范负责动作对齐，真机交互或模型生成的轨迹用于后训练。世界模型则出现在三个不同位置：训练时模拟后果、推理时规划、策略内部预测未来。判断一条路线的价值，要看它在相同真机数据和试验预算下带来的泛化、成功率与失败恢复收益。[EgoScale](https://arxiv.org/abs/2602.16710) · [RL Token](https://arxiv.org/abs/2604.23073) · [WoVR](https://arxiv.org/abs/2602.13977) · [DreamZero](https://arxiv.org/abs/2602.15922)

[交互式路线图与论文浏览](corl-research-routes.html) · [101 篇论文简读与阅读笔记](notes/paper-index.md) · [2026 年具身智能研究趋势](../../syntheses/embodied-ai-research-trends-2026.md) · [Glen Berseth 原始清单](https://www.fracturedplane.com/blog/2026/11/10/CoRL2026-Reading-List.html)

## 研究报告与可视化

**[详细研究报告 · 机器人学习的增益从哪里来？](research-report.md)**　从人类视频的动作对齐、模拟器的预测误差和失败轨迹的用法，追踪到真机成功率与每小时产出。原清单外另追踪 [4 篇 12 月预印本](research-report.md#updates)，文末给出 [3 组复现实验设计](research-report.md#plan)。

**[打开交互式可视化报告](visual-report.html)**　切换 7 组研究问题和 11 个实验视图。HTML 内嵌详细报告、5 张插图和 P2 手册，可直接在浏览器离线阅读。可以从 [模拟器与真机的差距](visual-report.html#case-play-0)、[失败轨迹怎样改变动作选择](visual-report.html#case-failure-0) 或 [成功率与叠衣效率](visual-report.html#case-warp-0) 开始，也可以 [筛选并展开全部 101 篇论文](visual-report.html#library)。

## P0 论文逐篇精读

[进入 26 篇 P0 精读目录](notes/p0/README.md)。每篇都有一份独立的 DeepPaperNote 中文笔记，涵盖方法、实验、局限和复现条件，并附原论文图表及核对页码。

## P1 论文逐篇精读

[进入 45 篇 P1 阅读目录](notes/p1/README.md)。其中 44 篇提供独立的全文精读笔记、原论文图表和复现条件。《Emergent Control via Prior-Based Free Energy Minimization》已整理摘要，等待全文核对。

## P2 论文逐篇核对

[进入 30 篇 P2 实验核对手册](notes/p2/README.md)。每篇选取一组能检验方法主张的实验，附预印本版本、图表或页码和适用条件。原清单目前有 70 篇独立全文精读、30 篇全文实验核对、1 篇摘要简读。

## 四篇全文精读

- [EXPO-FT · 用在线强化学习修正 VLA 动作块](notes/expo-ft/README.md)讲解动作候选筛选、人工接管与离策略训练，并核对八项真机任务的交互预算。
- [WoVR · 把世界模型用作后训练模拟器](notes/wovr/README.md)追踪关键帧重启和策略–模型协同更新，区分 LIBERO 的同预算对照与真实机器人实验。
- [DreamZero · 用视频与动作联合预测直接控制机器人](notes/dreamzero/README.md)分析零样本任务泛化、跨本体迁移和实时推理的硬件代价。
- [EgoScale · 从大规模人类视频学灵巧操作](notes/egoscale/README.md)考察视频数据规模、手部动作重定向和少量真机对齐分别带来的收益。

## 样本与主题分布

按原清单的主分类和阅读优先级计数，每篇只计入一个主题。P0、P1、P2 反映清单作者的阅读优先级。样本由作者从 687 篇录用论文中按研究兴趣筛选，主题占比描述清单构成，跨年演进用代表作追踪。表中归类会压低跨主题交汇的可见度，例如 WoVR 归入世界模型，也属于强化学习后训练。[原文筛选方法](https://www.fracturedplane.com/blog/2026/11/10/CoRL2026-Reading-List.html#how-i-built-this-list)

![101 篇论文的横向堆叠条形图。主题按总篇数降序，颜色区分 P0、P1、P2，条末标出总篇数。世界模型与世界动作模型以 20 篇居首，从人类视频学习以 15 篇居次。](assets/topic-distribution.png)

| 原清单主题 | P0 | P1 | P2 | 合计 |
| --- | ---: | ---: | ---: | ---: |
| 世界模型与世界动作模型 | 3 | 9 | 8 | **20** |
| 从人类视频学习 | 5 | 9 | 1 | **15** |
| 视觉–语言–动作模型（VLA）与通用策略 | 2 | 8 | 3 | 13 |
| VLA 与生成策略的强化学习（RL）微调 | 5 | 4 | 2 | 11 |
| RL 算法与探索 | 6 | 3 | 2 | 11 |
| 模仿学习与数据质量 | 1 | 2 | 6 | 9 |
| 仿真到真机、灵巧操作与数据生成 | 0 | 5 | 4 | 9 |
| 奖励与任务进度模型 | 1 | 1 | 3 | 5 |
| 跨本体与机器人设计 | 3 | 0 | 1 | 4 |
| 规划与组合泛化 | 0 | 4 | 0 | 4 |
| **合计** | **26** | **45** | **30** | **101** |

世界模型与人类视频合计占清单的 35 篇。RL 算法与策略微调合计有 22 篇，其中 11 篇属于 P0。前者反映清单的覆盖范围，后者反映清单作者在最高阅读优先级上对 RL 的关注。[原始阅读清单](https://www.fracturedplane.com/blog/2026/11/10/CoRL2026-Reading-List.html)

## 技术路线与研究演变

### 技术路线图

人类视频、真机示范和交互轨迹分别为预训练、动作对齐与策略后训练提供信号。图中标出真机执行经验如何回流，以及世界模型如何用于模拟训练或部署时的决策。

![技术路线图。人类视频用于学习动作先验，少量真机示范用于适配目标本体。策略使用真实或模拟交互改进，并以真机闭环执行验证。](assets/learning-pipeline.png)

### 2023–2026 年研究演变

前两列年份按代表作首次公开时间，末列为 CoRL 2026 清单中的代表作。箭头表示研究问题的推进，直接引用和继承关系需逐篇确认。

![2023 至 2026 年的三条机器人学习路线。策略训练从示范模仿延伸至在线强化学习，世界模型进入模拟训练和闭环控制，训练数据扩展至需要动作对齐的人类视频。](assets/research-routes.png)

## 三条主线

### 策略训练从模仿示范延伸到交互优化

![策略交互循环。预训练策略尝试打开抽屉，记录观测、动作和结果，再用成败或进度反馈更新策略，更新后的策略继续收集新轨迹。](assets/policy-interaction-loop.png)

Diffusion Policy 将行为克隆建模为条件去噪，π₀ 将流匹配动作生成与预训练视觉语言模型结合。RECAP 把演示、人类纠正和自主执行经验接入同一训练流程。到 CoRL 2026，RL Token 从 VLA 提取紧凑表征，用轻量 actor–critic 改进动作。Flow Policy Gradients 与 RoboFFT 直接研究流或扩散策略的强化学习更新。分歧在于更新生成策略本身，还是用更小的在线模块修正其动作。[Diffusion Policy](https://diffusion-policy.cs.columbia.edu/) · [π₀](https://arxiv.org/abs/2410.24164) · [RECAP](https://www.pi.website/blog/pistar06) · [RL Token](https://arxiv.org/abs/2604.23073) · [Flow Policy Gradients](https://openreview.net/forum?id=acslhrig33) · [RoboFFT](https://openreview.net/forum?id=EfJCm9am0o)

奖励定义决定这些方法能否用有限交互学到有效改进。TOPReward 从视觉语言模型的 token 概率提取进度信号，RARM 用参考示范和置信度约束进度评分。评估时应记录真机交互、人工干预和复位次数，并在留出任务上分别检查奖励得分和人工判定的成功率。[TOPReward](https://arxiv.org/abs/2602.19313) · [RARM](https://openreview.net/forum?id=AAn8ouEHwO)

### 世界模型分化为模拟器、规划器和策略

![世界模型的三种用法。训练模拟器生成轨迹供策略更新，推理规划器比较候选动作的预测后果，策略内部则用联合预测或蒸馏得到的世界先验生成控制动作。](assets/world-model-three-roles.png)

| 用途 | 模型参与方式 | 代表作 | 优先检验 |
| --- | --- | --- | --- |
| 训练模拟器 | 给定动作预测后果，生成策略训练轨迹 | UniSim、WoVR | 预测是否对动作变化敏感，仿真内收益能否转为真机收益 |
| 推理规划器 | 预测候选动作对应的潜在状态，并据此选动作 | V-JEPA 2、Hierarchical Planning with Latent World Models | 长程任务累积误差、重规划成本和真机成功率 |
| 策略的一部分 | 联合预测未来与动作，或将预测能力蒸馏到动作模型 | DreamZero、W2A | 在同一控制频率下的成功率、新场景泛化和推理延迟 |

WoVR 通过关键帧重启轨迹及共同更新策略与世界模型控制误差。DreamZero 用视频扩散骨干联合预测画面与动作，W2A 则在训练时蒸馏世界先验以降低部署时的生成开销。清单中还有工作直接研究成功轨迹训练出的模型是否会忽略动作。一个有效诊断是固定起始画面，施加会引起不同物理后果的动作，再对照真机记录检查预测排序与失败类型。[UniSim](https://arxiv.org/abs/2310.06114) · [V-JEPA 2](https://arxiv.org/abs/2506.09985) · [分层潜空间规划](https://openreview.net/forum?id=Zts11nHGLq) · [WoVR](https://arxiv.org/abs/2602.13977) · [DreamZero](https://arxiv.org/abs/2602.15922) · [W2A](https://openreview.net/forum?id=gTazI5D0Fj) · [Action Influence Maximization](https://openreview.net/forum?id=OOCwc3Dn5d)

### 人类视频的关键是动作对齐

![人类视频到机器人动作的两条路径。一条从帧变化学习潜在动作，再用机器人数据对齐控制输出，另一条将人手运动重定向，重构机器人观测和可执行的示范轨迹。](assets/human-video-action-alignment.png)

RT-2 从网络视觉语言数据获得语义先验，仍使用机器人轨迹学习动作。LAPA 从无动作标注的视频中提取离散潜动作，再用机器人数据对齐控制输出。CoRL 2026 中，LAPT-Scale 延伸到连续潜动作，EgoEngine 把人类观测与动作转换为可训练的机器人示范，EgoScale 则检验大规模第一视角人类数据对灵巧操作的影响。比较时应固定目标机器人的标注预算，分别留出任务、物体和机器人本体，辨别性能提升来自更好的动作先验、场景覆盖还是目标硬件适配。[RT-2](https://robotics-transformer2.github.io/) · [LAPA](https://arxiv.org/abs/2410.11758) · [LAPT-Scale](https://openreview.net/forum?id=wMrKZ9eYBg) · [EgoEngine](https://openreview.net/forum?id=drlpFld34L) · [EgoScale](https://arxiv.org/abs/2602.16710)

## 可以继续验证的问题

[研究报告第 6 节](research-report.md#plan)将以下问题展开为对照方案、实验判据与逐次记录字段。

- **人类视频能节省多少真机示范？** 固定策略骨干与训练算力，对照仅真机、潜动作预训练和重定向示范三组，绘制成功率随真机示范数量变化的曲线。
- **世界模型能节省多少真机交互？** 从同一个预训练策略出发，以相同真机交互预算对照真机 RL 与世界模型辅助 RL。除成功率外，报告模拟与真机对失败轨迹的判断一致性。
- **后训练提高的是成功率、吞吐还是恢复能力？** 在相同任务分布下，记录首轮成功率、扰动后恢复率、每小时成功次数与人工介入次数。用留出真机结果检查学习奖励与任务完成是否同步改善。

以上是从论文设计归纳出的验证问题。现有论文采用的机器人平台、任务和交互预算各异，专题未做统一评测或独立复现。
