# DreamZero（NVIDIA）

**机构** NVIDIA GEAR Lab · **首次公开** 2026-02-17 · **论文** [arXiv:2602.15922v1](https://arxiv.org/html/2602.15922v1) · **代码** [官方仓库](https://github.com/dreamzero0/dreamzero) · **权重** [DROID](https://huggingface.co/GEAR-Dreams/DreamZero-DROID) · [AgiBot](https://huggingface.co/GEAR-Dreams/DreamZero-AgiBot)

DreamZero 研究通用机器人操作里的新动作泛化。给定指令、相机画面和机器人状态，14B 世界动作模型（WAM）同时生成未来视频和可执行的动作块。视频为动作提供密集时空监督，让研究者可以用包含多种活动的遥操作轨迹训练模型，再检验它能否在新环境中完成训练未见的操作。[论文第 1 节](https://arxiv.org/html/2602.15922v1#S1)

![论文图 1 展示 WAM 如何把预训练视频模型用于动作预测、新任务泛化和跨本体适配。](images/01-overview.png)

图 1 来自论文，展示联合预测及几种评估设置。[论文图 1](https://arxiv.org/html/2602.15922v1#S0.F1)

## 实验协议与结果

团队分别训练 AgiBot G1 双臂版和 DROID–Franka 单臂版。AgiBot G1 使用约 500 小时遥操作数据，覆盖 22 个环境。对每个检查点，已见和未见任务各选 10 个，每项任务做 8 次试验，分布在 4 台机器人及不同环境，评估物体也未在训练中出现。“已见”指动作及物体类型对应的任务在训练中出现过。[论文第 4.1 节及附录 F](https://arxiv.org/html/2602.15922v1#S4.SS1)

AgiBot G1 在已见任务上的平均任务进度是 **62.2%**，最强的预训练 VLA 对照是 **27.4%**。在未见任务上，两者分别是 **39.5%** 和 **16.3%**。这个指标允许部分完成得分。基线包括 GR00T N1.6 和 π₀.₅，作者比较了有无既有机器人预训练的初始化，继续训练使用相同的 AgiBot 数据，既有预训练来源各异。[论文第 4 节及图 8、9](https://arxiv.org/html/2602.15922v1#S5.SS1)

DROID–Franka 对每个检查点测试 20 个已见及 20 个未见任务，每项做 2 次，且各模型使用相同物体位置。在未见任务上，DreamZero 的任务进度为 **49%**，完整成功率为 **22.5%**。GR00T N1.6 的两项指标分别为 31% 和 12.5%，π₀.₅ 为 33% 和 7.5%。该组实验同时报告进度与完整成功，便于检验局部动作是否最终完成了整项任务。[论文第 4.1 节、第 5.1 节及附录 G](https://arxiv.org/html/2602.15922v1#S5.SS1)

![论文图 9 对照 AgiBot G1 与 DROID–Franka 在未见任务上的表现。](images/02-results.png)

图 9 来自论文，按任务呈现进度分数，并在 DROID–Franka 上同时报告完整成功率。[论文图 9](https://arxiv.org/html/2602.15922v1#S5.F9)

## 联合预测与闭环执行

模型以 Wan2.1-I2V-14B-480P 作骨干，将图像潜变量、指令和本体感知送入 DiT。训练用真实历史片段作条件，通过流匹配同时为当前视频块和动作块去噪。视频块沿时间自回归，动作在当前块内与视频共同生成，分别经过解码头。[论文第 3.1 节及附录 C](https://arxiv.org/html/2602.15922v1#S3.SS1)

![论文图 4 左侧是视频和动作的联合训练，右侧是真实观测回填 KV 缓存的闭环。](images/03-architecture.png)

图 4 来自论文，显示模型如何在训练时用干净历史做条件，以及在执行后用真机画面刷新视觉缓存。[论文图 4](https://arxiv.org/html/2602.15922v1#S2.F4)

机器人执行上一批动作时，模型异步根据新观测计算下一批。双臂实验中动作块含 48 个按 30 Hz 执行的控制步。经过缓存、并行和 DreamZero-Flash 单步去噪，两张 GB200 上的动作块推理可达约 **150 ms 一次**，即约 **7 Hz** 的出块频率。[论文第 3.2 节](https://arxiv.org/html/2602.15922v1#S3.SS2)

Flash 在训练末段为视频和动作采用独立噪声日程，让模型学会从仍然带噪的视频块预测干净动作。收桌实验中，四步版本为 350 ms、83% 任务进度，普通单步为 150 ms、52%，Flash 单步为 150 ms、74%。[论文第 3.2 节](https://arxiv.org/html/2602.15922v1#S3.SS2) · [表 3](https://arxiv.org/html/2602.15922v1#S5.T3)

## 跨本体迁移

作者在 9 个 AgiBot 预训练未见任务上分别加入 12 分钟人类第一视角视频或 20 分钟 YAM 双臂视频。新增示范只有视频监督，原 AgiBot 真机轨迹继续提供视频和动作联合监督。该子集平均任务进度从 **38.3%** 升至 **54.3%**（人类）或 **55.4%**（YAM），这 9 项任务已有新增视频示范。[论文第 5.1 节及表 2](https://arxiv.org/html/2602.15922v1#S5.SS1)

![论文图 11 展示人类和 YAM 的视频示范如何为 AgiBot 提供额外的视频预测监督。](images/04-transfer.png)

图 11 来自论文，给出了两种视频来源与 AgiBot 动作监督的组合方式。[论文图 11](https://arxiv.org/html/2602.15922v1#S5.F11)

另一实验把策略本身适配到 YAM，使用约 30 分钟的目标本体数据，含 55 条轨迹和 11 类任务。论文给出对新物体的抓放展示。AgiBot 与 YAM 均使用双臂平行夹爪，适配结果的适用范围受本体与观测配置约束。[论文第 5.1 节及图 12](https://arxiv.org/html/2602.15922v1#S5.SS1)

## 局限与后续实验

1\) 视频与动作一致时也可能一起出错。论文记录了机械臂预测先拿面包，执行后因烤箱门仍关着而卡住的例子。可用正确和错误的中间目标分开检验动作跟随及失败恢复。[论文附录 H](https://arxiv.org/html/2602.15922v1#A8)

![论文图 16 对照生成的视频和实际执行，展示画板任务和烤箱任务中的错误顺序。](images/05-failures.png)

图 16 来自论文，两个失败案例均显示实际动作跟随了模型预测的错误操作序列。[论文图 16](https://arxiv.org/html/2602.15922v1#A8.F16)

2\) 作者报告视觉记忆约 6 秒，专门依赖长期记忆的任务尚未独立验证。亚厘米插接等高精度任务仍有难度。一个可控的延伸是用 [EXPO-FT](../expo-ft/README.md) 的真机后训练思路，单独验证关键接触阶段，并同步记录新任务进度与完整成功率。[论文第 6 节](https://arxiv.org/html/2602.15922v1#S6)

## 复现条件

可从公开 DROID 检查点和 PolaRiS 仿真评测开始，验证动作块输出、视觉预测与基准得分。官方推理服务器要求 Python 3.11、CUDA 12.9+ 和至少两张 GPU，已在 H100 和 GB200 测试。官方 Quick Start 的预热后延迟约为 GB200 上 0.6 秒、H100 上 3 秒。论文的 150 ms 另有双 GB200 与 Flash 单步等加速条件。[官方推理与评测说明](https://github.com/dreamzero0/dreamzero#quick-start) · [论文第 3.2 节](https://arxiv.org/html/2602.15922v1#S3.SS2)

若要重训 DROID 版，官方提供约 131 GB 的预处理 LeRobot v2.0 数据，以及下载 Wan2.1、UMT5 分词器和启动分布式训练的说明。学术实验在 AgiBot 和 DROID 上分别训练 100K 步、全局批量 128，并更新全部 DiT 块。复现 AgiBot 结果还要取得同分布的双臂遥操作数据、物体与场景评估设置。公开资料可定位到约 45 GB 的 AgiBot 权重及示例数据，未定位到论文所用完整约 500 小时训练集的下载入口。[官方训练说明](https://github.com/dreamzero0/dreamzero#training) · [论文第 4.1 节](https://arxiv.org/html/2602.15922v1#S4.SS1) · [AgiBot 数据示例](https://dreamzero0.github.io/training_data_gallery)

在新本体上微调还须按官方指南配置关节与夹爪动作、状态归一化和三路相机视角顺序，并采集带动作标注的目标机器人轨迹。保留未见物体的测试集，单独记录任务完成率、动作块推理延迟与控制器频率，能区分学得的策略行为和部署系统开销。[官方新本体训练指南](https://github.com/dreamzero0/dreamzero/blob/main/docs/DATASET_TO_GEAR_AND_TRAIN.md)

# 回顾

截至 2026 年 12 月，DreamZero 仍是检验视频先验能否转为零样本动作的重要参照。它在 AgiBot G1 未见任务上的平均进度为 39.5%，并在 DROID–Franka 上同时报告了进度和完整成功率。一个后来者若要检验这项优势，应使用同一未见任务划分、数据预算和硬件，并保持这两个指标分开。

[EgoScale](../egoscale/README.md) 提供了互补的证据。它把第一视角人类视频预训练从 1,000 小时扩至 20,000 小时，在直接进行下游后训练的消融里，真机任务完成得分从 0.30 升至 0.71。DreamZero 只在小批视频中测试跨本体补充监督。两项工作使用不同机器人、任务和训练协议。后续可分别控制数据规模和人机动作对齐，测量它们各自对 WAM 动作泛化的影响。

[WoVR](../wovr/README.md) 把视频世界模型用于生成策略后训练的轨迹。DreamZero 则在部署时直接输出动作块，其最值得复做的部分是同步检查真实画面、模型预测与实际动作。三者放在一起，能区分视频训练信号从哪里来，以及预测究竟帮助了训练、规划还是闭环控制。

# 来源

- [论文 HTML（arXiv v1）](https://arxiv.org/html/2602.15922v1) · [CoRL OpenReview](https://openreview.net/forum?id=Bshs9HDDiu) · [项目页](https://dreamzero0.github.io/) · [官方代码](https://github.com/dreamzero0/dreamzero)
- [DROID 权重](https://huggingface.co/GEAR-Dreams/DreamZero-DROID) · [AgiBot 权重](https://huggingface.co/GEAR-Dreams/DreamZero-AgiBot) · [DROID 预处理数据](https://huggingface.co/datasets/GEAR-Dreams/DreamZero-DROID-Data)
- 插图均来自 Ye 等人的论文图 1、4、9、11、16，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。本文裁去图像外侧空白，并将图 9 的矢量图栅格化。
