# P2 实验核对手册

[专题首页](../../README.md) · [详细研究报告](../../research-report.md) · [交互式可视化报告](../../visual-report.html#library) · [101 篇简读](../paper-index.md)

2026-12-12　｜　原清单 P2 的 30 篇论文，按原主题与顺序编号。

每篇从全文选取一组能检验作者主张的实验，并记录影响解释的条件。会议条目用于核对身份，实验数字沿用链接所示的预印本版本。PDF 页码从首页起算，HTML 以章节或图表号定位。各组使用自己的任务、硬件和预算，不能把数值拼成总排名。

**从三个问题读起**

- [02 · FACT](#paper-02)　失败轨迹里的哪些信息适合交给策略学习？
- [25 · ComSim](#paper-25)　相对真机示范的分布外位置，合成轨迹是否已经覆盖？
- [29 · RARM](#paper-29)　奖励模型的进步能否转化成真机任务成功？

[世界模型与世界动作模型](#group-1) · [从人类视频学习](#group-2) · [视觉–语言–动作模型（VLA）与通用策略](#group-3) · [VLA 与生成策略的强化学习（RL）微调](#group-4) · [RL 算法与探索](#group-5) · [模仿学习与数据质量](#group-6) · [仿真到真机、灵巧操作与数据生成](#group-7) · [奖励与任务进度模型](#group-8) · [跨本体与机器人设计](#group-9)

<a id="group-1"></a>

## 世界模型与世界动作模型

<a id="paper-01"></a>

### 01 · VISTA

[Scaling World Model for Hierarchical Manipulation Policies](https://openreview.net/forum?id=hCG12ifteJ) · [原文 2602.10983v2](https://arxiv.org/html/2602.10983v2#S5.F10)

高层世界模型把整条指令拆成文字子任务和多视角目标图。底层 GoalVLA 对照当前画面与目标图，确定手臂应该靠近哪里、以什么姿态抓取。

**实验**　图 10 与第 V 节报告了 21 个新物体、63 种场景的真机拾放，每种场景重复 3 次。语言指令驱动的 π₀ 执行成功率为 14%，VISTA 达到 69%。

**解读边界**　2 小时仅指在 5 个物体上采集的真机数据。世界模型另有大规模预训练，真机结果也只覆盖拾放，折叠等任务仅展示了生成效果。

<a id="paper-02"></a>

### 02 · FACT

[FACT: Failure-Aware Causal Training for World-Action Models](https://openreview.net/forum?id=YrNlVJcApO) · [原文 2608.10232v2 · 第 7 页](https://arxiv.org/pdf/2608.10232v2#page=7)

策略先提出动作，模型再根据动作预测未来画面和任务进度。失败轨迹用于学习动作后果，训练时屏蔽对失败动作的模仿损失。

**实验**　表 2 的 5 项已见真机任务各测 20 次。平均成功率从 82% 提升到加入失败轨迹后的 89%，再从 4 个候选中择优达到 92%。直接模仿失败动作的消融组只有 63%。

**解读边界**　未加入失败训练时，候选评分反而使成功率降到 79%。表 3 中完整方案在 3 项未见变体上为 82%，仍低于 π₀.₅ 的 85%。

<a id="paper-03"></a>

### 03 · SuperMimic

[SuperMimic: Scaling Humanoid Whole-Body Control with One Differentiable World Model](https://openreview.net/forum?id=psNqjklVOK) · [原文 2610.28480v3 · 第 18 页](https://arxiv.org/pdf/2610.28480v3#page=18)

用刚体仿真记录训练一个可微动力学模型，让所有全身动作共享它。短时预测轨迹上的跟踪误差可以沿时间反向传播，直接更新控制策略。

**实验**　附录 F 表 A.8 对 129,514 个动作片段各回放一次。SONIC 公开权重失败 179 次，SuperMimic 用单卡 H100 训练 3 小时后失败 25 次，双卡训练 9.8 小时后失败 0 次。

**解读边界**　评测使用经过筛选的 BONES-SEED 训练集片段，仿真关闭了随机扰动与观测噪声。零失败只适用于这批回放，不能外推到未见动作或真机。

<a id="paper-04"></a>

### 04 · WLA-0

[World-Language-Action Model for Unified World Modeling, Language Reasoning, and Action Synthesis](https://openreview.net/forum?id=OIhLrULoIq) · [原文 2606.05979v1 · 第 8 页](https://arxiv.org/pdf/2606.05979v1#page=8)

自回归主干把文字子任务、目标画面与动作联系起来。研究者保留 45 项任务的动作标注，用另外 5 项任务的无动作标签视频检验技能迁移。

**实验**　表 3 展示 RoboTwin 2.0 中这 5 项任务的平均成功率。只用已见任务的动作和视频时，标准与随机场景分别为 11.8% 和 12.6%。加入目标任务视频后，同构机器人为 34.4% 和 30.0%，跨构型为 28.8% 和 27.4%。

**解读边界**　这里的“未见”仅指未提供目标任务动作标签。模型在训练中看过相关视频，实验也限于仿真环境。

<a id="paper-05"></a>

### 05 · W2A

[W2A: Distilling World Priors into Action Models for Real-Time Robotic Control](https://openreview.net/forum?id=gTazI5D0Fj) · [原文 2611.02600v1](https://arxiv.org/html/2611.02600v1#S5.F6)

先压缩视频扩散模型的中间特征，再把这些特征与动作模型的内部表示对齐。部署时去掉视频教师和对齐模块，直接预测动作。

**实验**　图 6 在同一张 A100 40 GB 上比较推理延迟。W2A 每次动作预测平均耗时 55 毫秒，保留未来画面生成的 mimic-video 耗时约为它的 21 倍。表 1 另报 LIBERO 平均成功率 95.9%。

**解读边界**　延迟和显存测试用的是轻量 CLIP 文本编码版本，默认策略采用预计算的 T5 特征。55 毫秒仅计模型推理，完整控制周期还包括感知和执行。

<a id="paper-06"></a>

### 06 · 世界模型数据审计

[Targeting World Models to Compromise Robot Learning Pipelines](https://openreview.net/forum?id=6T2ebANGy5) · [原文 2606.09499v3](https://arxiv.org/html/2606.09499v3#A2.T4)

论文研究合成示范中的错误如何影响下游机器人学习。对数据验收最有用的一项实验，是用人工核验的视频检查视觉语言模型能否可靠识别机器人实际抓取的物体。

**实验**　附录 B.1 表 4 对 Cosmos Predict 2.5 生成的 9 类物体各核验 10 段视频。Qwen3-VL 的自动标注准确率随类别从 10% 到 100% 不等，仅 2 类全部正确。

**解读边界**　这 90 段视频都经核实包含目标抓取，只能检验正例识别。估计误报率还需独立负例，验收时应分物体抽样并保留人工复核。

<a id="paper-07"></a>

### 07 · TAPESTRY

[TAPESTRY: A Single Backbone for Video Generation and Robot Control](https://openreview.net/forum?id=AilV1LyfXF) · [原文 2610.36823v1 · 第 8 页](https://arxiv.org/pdf/2610.36823v1#page=8)

同一扩散主干交替学习视频生成、视频与动作联合预测、仅预测动作三项任务。部署时只运行动作分支，一步去噪即可输出一段动作。

**实验**　表 2 的 3 项已见真机任务各测 10 次。完整模型成功 28/30 次，去掉视频生成目标降至 19/30，去掉大规模视频联合训练降至 20/30。

**解读边界**　每项只有 10 次试验，单次成败即可改变该任务 10 个百分点。第 4.3 节在 RTX 5090 上测得 84 毫秒对应一次生成 16 个动作，不能直接当作机器人闭环频率。

<a id="paper-08"></a>

### 08 · MDF++

[MDF++: Visuo-Tactile World Action Model with End-to-end Representation Learning](https://openreview.net/forum?id=d0ltfevDaD) · [原文 2611.09293v1 · 第 9 页](https://arxiv.org/pdf/2611.09293v1#page=9)

联合学习视觉、触觉与动作。每种观测编码器只接收来自其他模态的预测梯度，避免编码器为降低自身去噪误差而丢掉关键接触信息。

**实验**　图 3 的两项真机螺纹装配各测 20 次。拧入螺栓时 MDF++ 成功 16 次，UWM 成功 10 次。螺母配合时两者分别成功 8 次和 5 次，冻结视觉编码器的 MDF++ 只成功 3 次。

**解读边界**　这是完整装配成功次数，需与分阶段得分区分。螺母配合仍有 12/20 次未完成，两项试验不足以证明换用其他触觉传感器后也有同等收益。

<a id="group-2"></a>

## 从人类视频学习

<a id="paper-09"></a>

### 09 · EgoWAM

[EgoWAM: World Action Models Beyond Pixels with In-the-Wild Egocentric Human Data](https://openreview.net/forum?id=EfkPQTtjky) · [原文 2607.08436v2](https://arxiv.org/html/2607.08436v2#S4.F3)

固定策略主干、动作头和人机数据配比，只改变未来预测目标。DINO 特征保留物体语义，去除相机自运动后的三维运动场则突出物体如何移动。

**实验**　图 3、图 11 在 EgoVerse 联合训练下比较真机“杯子放上杯碟”任务。域内每组 20 次，两种像素预测方案成功率为 45%–50%，DINO 和三维运动场两种方案为 70%–90%。

**解读边界**　区间表示两个模型各自的点估计范围。作者为每项任务单独训练策略，实验支持在新物体或场景中迁移已有技能，尚未证明可从人类视频学会全新动作。

<a id="group-3"></a>

## 视觉–语言–动作模型（VLA）与通用策略

<a id="paper-10"></a>

### 10 · APT

[APT: Action Expert Pretraining Improves Instruction Generalization of Vision-Language-Action Policies](https://openreview.net/forum?id=8TvqhVkrMd) · [原文 2606.12366v2](https://arxiv.org/html/2606.12366v2#S4.T3)

先冻结视觉语言模型，只用视觉与动作配对预训练动作专家。随后通过门控引入语言信息，减少早期动作学习对指令理解的干扰。

**实验**　表 3、表 7 的真机指定物体拾放中，APT 成功 90/110 次，π₀.₅ 成功 63/110 次。物体、容器和环境均未见的子集分别为 28/40 和 16/40。

**解读边界**　最难子集同时改变了物体、容器和背景，提升可能来自视觉定位或动作执行。要单独检验语言理解，需要固定相同场景，仅改变指令表达。

<a id="paper-11"></a>

### 11 · SERF

[SERF: Spatiotemporal Environment and Robot Feature Map for Long-Horizon Mobile Manipulation](https://openreview.net/forum?id=nIbnBCtz79) · [原文 2606.12956v2 · 第 8 页](https://arxiv.org/pdf/2606.12956v2#page=8)

把环境和机器人编码到同一张三维特征图。物体跟踪更新环境点，正向运动学更新机器人点，让策略在目标离开视野后仍能推断相对位置。

**实验**　表 1 中，BEHAVIOR-1K 的收玩具、摆鞋、装礼篮各测 20 种配置。按三项等权计算，微调 π0.5 的平均任务进度为 44.0%，静态地图 SBP 为 54.0%，SERF 为 58.7%。

**解读边界**　进度按已完成子目标的比例计算。三项均在仿真中评测，数据关联使用了模拟器提供的物体实例标签。

<a id="paper-12"></a>

### 12 · LFP

[Learning What to Say to Your VLA: Mostly Harmless Vision Language Action Model Steering](https://openreview.net/forum?id=z47bcul4Zk) · [原文 2606.12299v2 · 第 9 页](https://arxiv.org/pdf/2606.12299v2#page=9)

冻结 VLA，通过交互搜索随场景变化的指令序列，再把有效改写蒸馏成语言反馈策略。额外的预测头经保形校准后可拒绝可能有害的改写。

**实验**　表 3 的 MolmoAct2 迁移实验中，加入语言反馈策略 πRFT 后，真机 CubeSort 成功率从 40.0% 升至 76.7%（各 30 次），仿真 Visual-Viewpoint 的 10 项任务从 32.5% 升至 40.6%。

**解读边界**　表 3 测的是 πRFT，无法单独证明拒绝机制的收益。控制有害干预的统计保证还要求测试扰动与校准样本同分布。

<a id="group-4"></a>

## VLA 与生成策略的强化学习（RL）微调

<a id="paper-13"></a>

### 13 · RL-Co

[Beyond Imitation: Reinforcement Learning-Based Sim-Real Co-Training for VLA Models](https://openreview.net/forum?id=7hdkIcfGRw) · [原文 2602.12628v5 · 第 6 页](https://arxiv.org/pdf/2602.12628v5#page=6)

第一阶段混合仿真和真机示范进行监督微调。第二阶段让策略在仿真中用强化学习反复试错，同时继续拟合真机示范，抑制策略偏离真实操作。

**实验**　表 1 报告抓放、推块、开抽屉、关抽屉四项真机成功率的宏平均。相较仅做混合监督微调，OpenVLA 从 40.0% 升至 64.0%，π0.5 从 45.9% 升至 66.1%。

**解读边界**　每个条件只用一个训练检查点评测两轮，未测独立训练之间的波动。四项共用一种机器人，仿真限于刚体。

<a id="paper-14"></a>

### 14 · CounterAlign

[CounterAlign: Counterfactual Supervision for Vision-Language-Action Models](https://openreview.net/forum?id=AY4totylcx) · [原文 2608.21740v1 · 第 8 页](https://arxiv.org/pdf/2608.21740v1#page=8)

交换成功示范里的指令或动作片段，构造可能不匹配的样本。考虑到不同任务也会共享动作，判别器允许样本标签不确定，再把匹配分数用作离线强化学习奖励。

**实验**　表 3 的 TX-G2 真机测试中，按任务 1 至 4 排列，π0.5 的原子步骤平均成功率为 5%、48%、80%、60%，CounterAlign 为 20%、53%、93%、85%。

**解读边界**　每项仅 10 次扰动试验，其中 2 次采用大幅位姿扰动。原子步骤的均值不能推出整条任务全程成功的概率。

<a id="group-5"></a>

## RL 算法与探索

<a id="paper-15"></a>

### 15 · TacEx

[Tactile Curiosity Drives Robot Interaction](https://openreview.net/forum?id=h26AmTGnfu) · [原文 2609.40134v3 · 第 6 页](https://arxiv.org/pdf/2609.40134v3#page=6)

用多个动力学模型对下一步触觉预测的分歧奖励探索，引导夹爪主动接触物体。加入视觉预测分歧后，还能鼓励策略接触不同物体。

**实验**　图 3 的四物体仿真实验中，按抓取分布的熵折算，纯触觉探索的有效抓取对象数接近 1，触觉加视觉约为 2。5 个随机种子的结果显示，纯触觉组的单目标搬运回报反而略高。

**解读边界**　有效对象数反映接触分布的均匀程度。探索更多对象对单目标任务未必有利，且实验依赖仿真触觉。

<a id="paper-16"></a>

### 16 · ENPIRE

[ENPIRE: Agentic Robot Policy Self-Improvement in the Real World](https://openreview.net/forum?id=0cK9Wf9Eeq) · [原文 2606.19980v2 · 第 7 页](https://arxiv.org/pdf/2606.19980v2#page=7)

让编程智能体分析真机执行日志、修改训练方法，再通过自动复位、执行与评分检验改动。多台机器人可以并行尝试不同方案。

**实验**　第 3.3 节中，机器人和智能体均从 1 个增至 8 个，Push-T 达到归一化得分 1.0 的耗时从约 5 小时缩至约 2 小时，插销达到近乎全成功的耗时从超过 90 分钟缩至约 40 分钟。

**解读边界**　缩短的是实际等待时间。图 7 显示每台机器人的平均利用率下降，令牌消耗随规模加速增长。任务还需预先设计复位与验收机制。

<a id="group-6"></a>

## 模仿学习与数据质量

<a id="paper-17"></a>

### 17 · FlowDAgger

[FlowDAgger: Human-in-the-Loop Adaptation of Generative Robot Policies in Latent Space](https://openreview.net/forum?id=aspenN9eir) · [原文 2607.08877v1 · 第 8 页](https://arxiv.org/pdf/2607.08877v1#page=8)

对人类接管后的动作反向积分并局部修正，找出冻结策略生成该动作所需的起始噪声。用这些噪声监督小型网络，部署时由它引导原策略。

**实验**　表 4 的真机工具箱装填任务中，额外提供 10 轮纠正数据后，每种方法测试 30 次。原策略成功率为 13%，监督微调为 63%，FlowDAgger 为 80%。

**解读边界**　纠正动作必须能由原策略近似生成。相同表格中，叠积木 Jenga 的监督微调为 90%，高于 FlowDAgger 的 86%。

<a id="paper-18"></a>

### 18 · SynthICL

[SynthICL: Scalable In-context Imitation Learning with Synthetic Data](https://openreview.net/forum?id=6pHgTk73zs) · [原文 2606.08154v1 · 第 7 页](https://arxiv.org/pdf/2606.08154v1#page=7)

用 300 万条合成 RGB 轨迹训练策略，联合学习动作生成与下一子目标图像预测。测试时给出一条新任务示范即可执行，无需再训练。

**实验**　表 2 中，16 项真机任务各测 20 次，点云基线 IP 的平均成功率为 72.5%，关闭子目标预测的 SynthICL 为 65.3%，完整模型为 79.1%。

**解读边界**　部署使用三路相机和分割后的 RGB 图像。任务多为短程操作，紧配合插入和复杂接触仍是难点。

<a id="paper-19"></a>

### 19 · GR-BC

[Graph-Reweighted Behavior Cloning with Human Interventions for Precise Robotic Manipulation](https://openreview.net/forum?id=bsjuF5klA3) · [原文 2610.20504v1 · 第 8 页](https://arxiv.org/pdf/2610.20504v1#page=8)

把成功示范、失败尝试和人工接管片段连成图，反向搜索到成功还需多少步。按动作片段缩短路径的幅度加权模仿，保留失败轨迹中有用的恢复动作。

**实验**　表 2 的 Assembly Model 消融中，仅用时序边时，失败轨迹中有路径通往成功的节点占 0%。跨轨迹连接后为 97.8%，再要求夹爪状态一致后为 98.3%，夹爪错配边从 15.8% 降至 0%。

**解读边界**　98.3% 衡量图中可达的节点比例。外观相似可能造成物理上走不通的捷径，图中可达也不能保证机器人实际恢复成功。

<a id="paper-20"></a>

### 20 · FAKTUAL

[Diversity You Can Actually Measure: A Fast, Model-Free Diversity Metric for Robotics Datasets](https://openreview.net/forum?id=TscNG5Wcwn) · [原文 2603.11634v2 · 第 35 页](https://arxiv.org/pdf/2603.11634v2#page=35)

用路径签名核比较长短不一的示范，以核矩阵的谱熵衡量多样性。选样时再用行列式补充差异较大的轨迹，无需先训练策略。

**实验**　表 5 和图 5 中，MetaWorld 开门任务用 25 条示范微调 SmolVLA，随机选样与 FAKTUAL 的平均成功率为 60% 和 69%。预算增至 35 条时分别为 68% 和 67%。

**解读边界**　每个种子从 20 个检查点中取最高成功率，再对 3 个种子求均值。数据均为成功示范，多样性评分本身无法排除质量差的轨迹。

<a id="paper-21"></a>

### 21 · PGPG

[Progress-Guided Preference Generation for Aligning Generative Control Policies](https://openreview.net/forum?id=J8pJIDI6rM) · [原文 2610.25692v1 · 第 8 页](https://arxiv.org/pdf/2610.25692v1#page=8)

用 ORCA 把自主试跑与少量专家示范按顺序对齐，再按每段新增的任务进度（MPS）生成成对偏好，避免给已完成步骤重复计分。

**实验**　表 1 的 RoboMimic 仿真消融中，扩散策略用 ORCA 加 MPS 生成偏好，Lift 成功率为 96.7%，单用 ORCA 为 32.0%。Square 上分别为 72.0% 和 42.0%。

**解读边界**　收益依赖对齐方式。Square 上给动态时间规整（DTW）加入 MPS 后，成功率从 72.7% 降至 62.7%。

<a id="paper-22"></a>

### 22 · MIRROR

[MIRROR: Reflecting Hidden Symmetries from Offline Robot Interaction Data](https://openreview.net/forum?id=Glj2RSQIS4) · [原文 2610.17422v1 · 第 8 页](https://arxiv.org/pdf/2610.17422v1#page=8)

从离线交互的相邻观测与动作中，用对抗训练学习同一旋转如何同时改变像素和动作。再把多个坐标系下的预测变换回原坐标系并取平均。

**实验**　表 2 的四项 RGB 仿真任务中，采用 16 个离散旋转的 EBC-MIRROR 平均成功率为 85.1%，普通行为克隆为 80.5%，显式对称变换 EBC-ExSym 为 79.3%。

**解读边界**　需预先指定对称群。增益也随任务变化，投放方块从 80.6% 升至 90.3%，开抽屉仅从 71.4% 升至 71.7%。

<a id="group-7"></a>

## 仿真到真机、灵巧操作与数据生成

<a id="paper-23"></a>

### 23 · HumanoidMimicGen

[HumanoidMimicGen Data Generation for Loco-Manipulation via Whole-Body Planning](https://openreview.net/forum?id=9kXz22fI7a) · [原文 2605.27724v1](https://arxiv.org/html/2605.27724v1)

将人形机器人遥操作示范拆成局部动作，在新布局中用全身规划协调底座移动、躯干姿态和双臂操作，生成可执行的训练轨迹。

**实验**　表 1 的 G1 九项仿真任务中，每项从同一条示范生成 1,000 条轨迹，训练后策略的平均成功率为 89%，DexMimicGen+ 为 33%。用 100 条人工示范训练为 48%。

**解读边界**　89% 来自仿真。取消动作噪声后均值降至 49%，固定机器人初始位姿后降至 51%。真机另用了仿真与实采数据混合训练。

<a id="paper-24"></a>

### 24 · Assembling Two Parts in One Hand

[Assembling Two Parts in One Hand](https://openreview.net/forum?id=Eb5TKtrt2X) · [原文 2609.10137v1](https://arxiv.org/html/2609.10137v1)

根据两个零件的相对目标位姿训练强化学习策略，用手指分工奖励和一个人手参考姿态约束动作。真机用单台深度相机与本体感觉历史闭环修正。

**实验**　表 1 中，瓶子、注射器和记号笔各做 20 次真机试验。按最终插入深度与目标相差不超过 1 厘米计，闭环各成功 15、17、16 次，开环回放仿真成功轨迹各成功 2、0、0 次。

**解读边界**　对准与装配完成是两项指标。瓶子对准达 18/20，完整装配为 15/20，初始抓持倾斜或手指挡住插入路径仍会导致失败。

<a id="paper-25"></a>

### 25 · ComSim

[Building Scalable Real-World Robot Data Generation via Compositional Simulation](https://openreview.net/forum?id=VEsQVsxMMw) · [原文 2604.11386v1 · 第 12 页](https://arxiv.org/pdf/2604.11386v1#page=12)

先在物理仿真中回放实采动作，学习把仿真画面转换为对应的真实外观。再批量生成新轨迹并转换画面，让策略看到更多布局下与动作配对的视频。

**实验**　表 2 的真机摇瓶任务中，扩散策略固定用 10 条实采轨迹，再加 200 条转换后或原始仿真轨迹。两组在域内分别成功 28/30 和 6/30，在分布外位置分别成功 12/30 和 0/30。

**解读边界**　分布外位置指超出实采示范范围，合成数据已覆盖这一类位置。仅用 200 条转换后轨迹训练策略，分布外成功数降至 5/30。

<a id="paper-26"></a>

### 26 · Dex-X

[Dex-X: Learning Visual-Tactile Dexterous Manipulation From Human Demonstration with Simulated Interaction](https://openreview.net/forum?id=suRtJLXVxI) · [原文 2609.07747v3 · 第 7 页](https://arxiv.org/pdf/2609.07747v3#page=7)

从人类视频重建手与物体的交互，在模拟器里恢复接触和触觉信号，再将使用完整状态的教师策略蒸馏为结合参考动作、点云、触觉和本体感觉的学生策略。

**实验**　表 2 的真机方块抓取中，同一教师蒸馏的完整策略成功 28/30，去掉触觉为 11/30，去掉视觉为 14/30，仅保留本体感觉为 8/30。

**解读边界**　表 3 的零样本迁移对形状敏感。未见过的薄方块成功 23/30，另一种方块（Square Cube）仅 8/30。

<a id="group-8"></a>

## 奖励与任务进度模型

<a id="paper-27"></a>

### 27 · HiRE

[HiRE: Hindsight Reward Editing for Policy Finetuning](https://openreview.net/forum?id=0ua1KHFIUD) · [原文 2609.27068v1](https://arxiv.org/html/2609.27068v1)

根据回合成败校正视觉奖励。对照成功片段和失败前的片段，给接近失败状态的画面降分，将校正后的进度变化与稀疏的成功奖励合并，无需另训奖励模型。

**实验**　图 3 中，YAM 真机汉诺塔任务从同一成功率 20% 的策略出发。各自最佳检查点的成功率为 HiRE 73.3%、稀疏奖励 53.3%、RoboMeter 46.7%，每个检查点评估 15 次。

**解读边界**　这些是各自峰值，不能据此比较相同交互预算下的终点表现。真机仍由人工标记每回合成败，成功轨迹中的重试动作也可能进入正例。

<a id="paper-28"></a>

### 28 · TOPReward

[TOPReward: Token Probabilities as Hidden Zero-Shot Rewards for Robotics](https://openreview.net/forum?id=ZDnuAR0GMn) · [原文 2602.19313v2](https://arxiv.org/html/2602.19313v2)

给冻结的视觉语言模型输入指令与截至当前的视频，读取任务已完成这一判断对应的 True 词元对数概率，绕过让模型直接生成进度数值的步骤。

**实验**　v2 表 1 在筛选后的 33 个 Open X-Embodiment 数据集上各取 20 段轨迹。用 Qwen3-VL-8B，预测值与时间顺序的平均秩相关系数（VOC）为 0.874，GVL 为 0.218。

**解读边界**　VOC 衡量排序，无法单独证明指令理解或闭环成功。换用 Gemini-2.5-Pro 后结果逆转，TOPReward 为 0.430，GVL 为 0.572。

<a id="paper-29"></a>

### 29 · RARM

[RARM: Confidence-Gated Progress Reward Modeling for RL in Manipulation](https://openreview.net/forum?id=AAn8ouEHwO) · [原文 2606.22027v5](https://arxiv.org/html/2606.22027v5)

用一条成功示范作参照，将当前视频片段定位到示范进程。只有匹配置信度足够且进度刷新历史最高值时才给奖励，减少重复动作和误匹配带来的虚假回报。

**实验**　v5 表 1 中，AIRBOT Play 双臂叠衣服用 π₀ 配合 DSRL 训练 90 回合，再做 30 次真机评估。RARM 成功 25 次，RoboMeter 9 次，二元奖励 7 次，未微调策略 2 次。

**解读边界**　仍需代表性的成功参考。只训练 30 回合时 RARM 和 RoboMeter 均为 4/30，大幅改变视角、场景或机器人形态也会影响片段匹配。

<a id="group-9"></a>

## 跨本体与机器人设计

<a id="paper-30"></a>

### 30 · Transformer Transformer

[Transformer Transformer: A Unified Model for Motion-Conditioned Robot Co-design](https://openreview.net/forum?id=yPkDKkOD11) · [原文 2607.25798v1 · 第 17 页](https://arxiv.org/pdf/2607.25798v1#page=17)

把机器人结构、状态和动作编码为统一的 RoboToken。扩散模型先预测运动，再按用户给定奖励计算梯度，引导生成能跟踪目标末端轨迹的机器人设计。

**实验**　附录表 2 的 ViperX 单轨迹仿真设计中，动力学自引导的位置误差为 4.1 厘米、优化耗时 2.8 秒，进化搜索 CMA-ES 分别为 5.0 厘米和 47.5 秒。

**解读边界**　各方法取自身奖励最高的采样预算，耗时只算设计优化。无梯度采样同样达到 4.1 厘米，耗时 0.5 秒，但姿态误差为 4.2°，自引导为 3.9°。
