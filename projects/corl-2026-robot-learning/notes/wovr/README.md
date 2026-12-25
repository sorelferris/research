# WoVR · 用视频世界模型后训练机器人策略

**机构** 中国科学院自动化研究所、中国科学院大学、清华大学、中关村学院、无问芯穹 · **首发** 2026 年 2 月 · **阅读版本** 2026 年 11 月 v3 · **论文** [arXiv:2602.13977](https://arxiv.org/html/2602.13977v3) · **代码** [策略训练](https://github.com/RLinf/RLinf)、[世界模型训练](https://github.com/youmo445/diffsynth-studio-rlinf) · **权重** [LIBERO 世界模型集合](https://huggingface.co/collections/RLinf/wovr)

WoVR 研究视觉–语言–动作模型（VLA）的强化学习后训练。它用动作条件视频模型减少昂贵的环境交互，关键问题是**画面看起来合理时，模拟的动作结果仍可能失真**。如果模型把抓取失败预测成成功，强化学习就会反复强化这个动作。WoVR 让模型保留场景参照，从关键时刻开始预测，并用更新后策略采到的轨迹刷新模型。[论文第 1、3 节](https://arxiv.org/html/2602.13977v3#S1)

![图 2 展示动作条件世界模型、关键帧初始化与策略对齐更新如何组成 WoVR 的训练流程。](images/01-overview.png)

论文图 2。上部是视频模拟器，中部用关键帧约束模拟起点，下部使用改进策略的轨迹更新世界模型。[原图](https://arxiv.org/html/2602.13977v3#S1.F2)

## 实验结果与测量口径

**LIBERO 检验学到的策略。** 论文对 Spatial、Object、Goal、Long 四个任务套件分别设置 2,500 条环境轨迹预算，并用同一 OpenVLA-OFT 初始化比较在线 GRPO、WMPO 与 WoVR。单示范监督初始化下，基础策略、在线 GRPO、WMPO 和 WoVR 的平均任务成功率依次为 40.5%、44.6%、50.9% 和 69.5%。全示范监督初始化下，表 2 分别报告 88.1%、89.7%、92.4% 和 96.0%，强起点仍然有收益，增幅小于单示范设置。[论文第 4.2 节、表 2](https://arxiv.org/html/2602.13977v3#S4.SS2)

**视频指标检验模拟器。** 在留出的 LIBERO 轨迹中，512 帧闭环预测的 FVD 为 68.011，OpenSora 为 89.391，作者报告的生成速度分别为 23.0 和 7.0 帧／秒。这些指标衡量视频相似性与生成吞吐，机器人控制能力还需看环境里的任务成功率。图 8 的关键现象是更新世界模型前，模拟训练成功率与环境评测成功率已出现分歧。[论文第 4.1 节、附录 C、D.2](https://arxiv.org/html/2602.13977v3#S4.SS1)

![图 8 对照模型内训练成功率和 LIBERO 环境评测成功率，标出了更新世界模型的时点。](images/02-pace-results.png)

论文图 8，四个子图重排为两行。蓝线来自模型内训练，红线来自 LIBERO 环境评测。图中的真实环境指该对照中的 LIBERO 物理仿真。[原图与消融](https://arxiv.org/html/2602.13977v3#A4.SS2)

**真机检验接触与闭环行为。** Franka Emika Panda 和 AgileX Piper 各有三项桌面操作，每项独立测试 30 次。使用 OpenVLA-OFT 时，Franka 平均成功率由 51.1% 升至 80.0%，Piper 由 15.5% 升至 28.9%。把 Piper 策略骨干换成 π₀.₅ 后，平均成功率从 34.4% 升到 56.7%，其中叠毛巾由 20.0% 升至 30.0%。[论文第 4.3 节、表 3–4](https://arxiv.org/html/2602.13977v3#S4.SS3)

![图 5 展示 Franka 抓放香蕉、放面包、开抽屉，以及 AgileX Piper 抓方块、抓番茄和叠毛巾的真机任务。](images/03-real-world-tasks.jpg)

论文图 5，取自作者项目页的合成图。上、下两排对应两套夹爪与相机配置，每个任务都在自己的真机初始设置中评测。[原图与真机任务](https://wovr-rlinf.github.io/#results)

## 方法

视频模拟器以 **Wan2.2-TI2V-5B** 为骨干。机器人动作同时进入特征归一化和交叉注意力，给局部帧变化与整段动作提供条件。预测每一段视频时保留首帧作场景锚点，配合最近几帧跟踪变化。训练时给最近的上下文帧加轻噪声，让模型适应部署时读回自身预测带来的误差。[论文第 3.1 节、附录 B.1](https://arxiv.org/html/2602.13977v3#S3.SS1)

![图 3 展示动作经两条路径进入视频模型，以及首帧和近期图像如何提供视觉上下文。](images/04-simulator-architecture.png)

论文图 3。固定参照维持场景结构，近期画面提供接触与运动的局部线索。[原图](https://arxiv.org/html/2602.13977v3#S3.F3)

**KIR** 从接近关键接触或常见失败的时刻启动一部分模拟轨迹，减少世界模型在到达关键状态前要预测的帧数。附录实现沿用首帧作为锚点，拼接关键时刻前的四帧，并按任务设置固定关键帧索引。主实验使用轻量 ResNet 二元奖励分类器为模拟观测判定成败，VLA 根据这些轨迹做 GRPO 更新。[论文第 3.2 节、附录 B.2–B.3、D.3](https://arxiv.org/html/2602.13977v3#S3.SS2)

![图 4 对照从回合起点和从关键帧开始的模拟，后者保留了临近失败的接触状态。](images/05-keyframe-rollouts.png)

论文图 4。长程模拟在关键接触之前就可能偏离真实轨迹，关键帧初始化把预测集中在决定成败的阶段。[原图](https://arxiv.org/html/2602.13977v3#S3.F4)

**PACE** 定期使模拟器跟上策略变化。LIBERO 的等预算实验先用基础策略采集 1,500 条轨迹训练世界模型，再用第一轮改进后的策略采集 1,000 条轨迹更新模型。Spatial 与 Object 的单示范消融中，同样使用 2,500 条轨迹时，全取自基础策略的平均成功率为 77.5%，混入改进策略数据后为 82.5%。这一对照将数据来源变化与单纯增加数据量区分开。[论文第 3.3、4.2 节、附录 D.2](https://arxiv.org/html/2602.13977v3#A4.SS2)

## 局限与待验证问题

1\) 真机实验使用多份监督微调检查点采集轨迹，为世界模型覆盖不同熟练程度的行为。论文的 PACE 端到端消融发生在 LIBERO，真机工作更直接支持已有实机数据下的模型内后训练。可固定真机采集次数，比较多检查点采样与改进策略回采，并记录人工复位耗时。[论文附录 F.4](https://arxiv.org/html/2602.13977v3#A6.SS4)

2\) 固定关键帧索引适合有常见失败时点的桌面任务。接触次数增加、相机移动或动作持续时间变化时，关键状态可能偏离这个索引，长程移动操作仍需验证。可以用真实记录构造动作改变、物体滑脱和遮挡的配对试验，直接测量模型判错率和由此产生的策略偏差。[论文第 6 节、附录 B.3](https://arxiv.org/html/2602.13977v3#S6)

3\) Piper 的叠毛巾在两个策略骨干下都保留了较大的失败空间。论文对预测误差如何影响策略优化的分析主要是经验性的，接触失败的诊断仍依赖配对评测。与 [EXPO-FT](../expo-ft/README.md) 的真机反馈结合时，可以把昂贵的接触长尾样本优先用于校正模型，再在固定采集预算下比较结果。

## 复现条件

先做 **LIBERO-Spatial 单任务套件**。RLinf 给出 OpenVLA-OFT 单示范 SFT 检查点、对应 Wan 检查点和初始化数据的下载入口，并提供 GRPO 配置 **wan_libero_spatial_grpo_openvlaoft**。先固定世界模型切换 **enable_kir**，在同一批 LIBERO 初始状态上比较环境成功率和模型内成功率，再按论文的两阶段采样做 PACE。官方快速入门展示冻结世界模型的后训练，完整 PACE 需自行组织第二批轨迹与世界模型再训练。[RLinf 操作指南](https://rlinf.readthedocs.io/en/latest/rst_source/examples/embodied/wan.html)

从头训练世界模型需要动作与后继图像时间对齐的轨迹、初始化观测、奖励标签以及 Wan2.2-TI2V-5B。底层训练仓库包含 LIBERO 与 AgileX 的入口，分别示例为 7 维和 10 维动作。仓库给出四张可见 GPU 的示例配置，论文附录说明策略、模拟器和训练共享 GPU 的调度方式，完整训练的 GPU 小时未报告。[世界模型训练仓库](https://github.com/youmo445/diffsynth-studio-rlinf#dataset-construction-most-important) · [论文附录 A、B](https://arxiv.org/html/2602.13977v3#A1)

复做真机试验需 Franka Panda 或 AgileX Piper、双指夹爪、D435 相机、10 Hz 同步数据记录，以及末端位姿到关节指令的标定实现。论文给出每项任务的示范和世界模型轨迹数，例如 Franka 每项 25 条示范及 120 条世界模型轨迹。公开模型集合可直接起步于 LIBERO，真机复做应准备采集目标任务数据并建立独立评测。[论文附录 F](https://arxiv.org/html/2602.13977v3#A6) · [世界模型集合](https://huggingface.co/collections/RLinf/wovr)

# 回顾

**截至 2026 年 12 月，**WoVR 仍是研究模型内强化学习可靠性的实用对照。LIBERO 的等交互预算实验与关键帧、采样分布消融，帮助定位什么时候模拟数据会改善真实任务中的策略。它的真机证据支持桌面任务后训练，真机上持续回采并更新模拟器的收益还有待单独测量。[论文表 2、附录 D.2、F.4](https://arxiv.org/html/2602.13977v3#A4.SS2)

同专题的 [EXPO-FT](../expo-ft/README.md) 报告八项真机任务各成功 30/30 次，平均采集 19.1 分钟在线交互，这个时长与 WoVR 的环境轨迹预算属于不同口径。[DreamZero](../dreamzero/README.md) 把视频与动作联合预测放进执行策略，WoVR 保留现有 VLA 作为执行器，视频模型主要承担训练时的模拟。两者若要直接比较，需固定示范预算、任务与测试协议。

最值得复做的是 **KIR 与 PACE 下的模型内外差距**。用同批初始状态记录模拟成败与环境成败，先定位错误来自长程累积还是当前策略分布，再改变初始化或采样数据。这个对照比单看生成视频质量更贴近后训练的目标。

# 来源

- [论文全文、原图和附录](https://arxiv.org/html/2602.13977v3) · [arXiv 版本历史](https://arxiv.org/abs/2602.13977) · [CoRL 论文条目](https://openreview.net/forum?id=QHIz2k4E88)
- [作者项目页与真机视频](https://wovr-rlinf.github.io/) · [RLinf 策略训练文档](https://rlinf.readthedocs.io/en/latest/rst_source/examples/embodied/wan.html)
- [世界模型训练代码](https://github.com/youmo445/diffsynth-studio-rlinf) · [公开世界模型权重](https://huggingface.co/collections/RLinf/wovr)
