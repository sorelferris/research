# CoRL 2026 论文简读与阅读笔记

[返回专题](../README.md) · [查看 26 篇 P0 全文精读](p0/README.md) · [查看 P1 逐篇精读](p1/README.md) · [P2 实验核对](p2/README.md) · [详细研究报告](../research-report.md) · [查看四篇全文精读](#四篇全文精读)

这里为原清单的 **101 篇论文**各写一则中文简读。条目根据论文摘要和原清单整理，侧重论文解决的问题、采用的方法和阅读正文时值得核对的实验。四篇全文精读及其核心实验列在文末。文中的阅读问题是基于论文设计给出的判断。

保留原主题和阅读优先级。主题按篇数排序，同一主题内按原优先级及原顺序列出。P0、P1、P2 沿用 Glen Berseth 的阅读优先级。[原始阅读清单](https://www.fracturedplane.com/blog/2026/11/10/CoRL2026-Reading-List.html) · [含论文摘要的 BibTeX](https://www.fracturedplane.com/assets/bib/CoRL_2026_reading_list.bib)

## 世界模型与世界动作模型

- P0 · **[SafeDojo: Safe Reinforcement Learning for VLA via Interactive World Model](https://openreview.net/forum?id=Xgth4qBOmb)**

  用可交互的视频世界模型模拟候选动作，把任务进展与接触风险分别作为奖励和约束进行 VLA 后训练。读 SafeLIBERO 与真机对照时，重点看成功率和安全成功率是否同步提升。
- P0 · **[Large Video Planner Enables Generalizable Robot Control](https://openreview.net/forum?id=PniGejQAdF)**

  用大规模人类活动视频训练规划器，让它先为新场景和新任务生成视频，再把画面计划转成可执行动作。第三方选题与真机评测分别考查任务泛化和计划能否落地。
- P0 · **[World Action Models are Zero-shot Policies](https://openreview.net/forum?id=Bshs9HDDiu)**

  DreamZero 在预训练视频扩散骨干上联合预测未来画面和机器人动作，用密集的视频监督学习物理变化。读真机新任务对照时，可同时关注策略泛化与闭环控制频率。
- P1 · **[Trust-Calibrated VLA Policy Post-Training with Evolving Imagination](https://openreview.net/forum?id=0PThTAIwPD)** · [全文精读](p1/Robotics/merl/merl.md)

  MERL 随策略共同更新世界模型和奖励代理，根据模型可信度调整模拟数据比例、预测长度及片段权重。关键对照是长程扰动任务中，加入信任校准是否优于直接使用模拟轨迹。
- P1 · **[Chunk-wise Model-based Policy Optimization](https://openreview.net/forum?id=dngZLI0SlV)** · [全文精读](p1/Robotics/cmpo/cmpo.md)

  把多步动作作为一块处理，让可微世界模型一次评估整块假想轨迹，直接优化分块策略。阅读重点是 HumanoidBench 的学习曲线，以及四足机器人用两足行走的真机验证。
- P1 · **[Training Controllable World Models via Action Influence Maximization](https://openreview.net/forum?id=OOCwc3Dn5d)** · [全文精读](p1/Robotics/aim/aim.md)

  论文发现成功示范会让世界模型过度预测成功，削弱对动作输入的区分。通过增加动作和后果之间的信息量改善数据覆盖，并用仿真操控与导航检查可控性。
- P1 · **[WoVR: World Models as Reliable Simulators for Post-Training VLA Policies with RL](https://openreview.net/forum?id=QHIz2k4E88)** · [全文精读](p1/Robotics/wovr/wovr.md)

  用动作条件视频模型做 VLA 强化学习后训练，从多个关键帧重启模拟轨迹以减轻误差累积，并同步更新策略和模型。重点看 LIBERO 与不同真机平台的增益能否相互印证。
- P1 · **[Coupled Local and Global World Models for Efficient First Order RL](https://openreview.net/forum?id=zDGliNPeBL)** · [全文精读](p1/Robotics/coupled-world-models/coupled-world-models.md)

  大型世界模型负责模拟前向轨迹，轻量潜空间模型近似局部动力学以计算策略梯度。真机 PushT 和抓取实验考查这种分工能否兼顾前向预测质量与样本效率。
- P1 · **[PlayWorld: Learning Robot World Models from Autonomous Play Data](https://openreview.net/forum?id=HATezFmdN5)** · [全文精读](p1/Robotics/playworld/playworld.md)

  让机器人自主探索更广的接触和物体变化，再用这些数据训练动作条件世界模型。除了画面相似度，还应检查模型能否识别失败，以及模型内训练是否改善真机策略。
- P1 · **[Hierarchical Planning with Latent World Models](https://openreview.net/forum?id=Zts11nHGLq)** · [全文精读](p1/Robotics/hwm/hwm.md)

  在同一潜空间训练不同时间尺度的预测器，用长程预测设定子目标，再用短程模型做在线规划。可对照同一目标图像下的真机抓放与单层规划，检查分层收益。
- P1 · **[Light-WAM: Efficient World Action Models with State-Fusion Action Decoding](https://openreview.net/forum?id=kB0KO1Wife)** · [全文精读](p1/Robotics/light-wam/light-wam.md)

  用低分辨率潜空间监督未来视频，再融合骨干模型多层状态，一次前向就输出动作块。阅读重点是 LIBERO、RoboTwin 2.0 的表现与动作推理延迟之间的取舍。
- P1 · **[PLaW-VLA: Predictive Latent World Modeling for Vision-Language-Action Policies](https://openreview.net/forum?id=GMAZdF34n5)** · [全文精读](p1/Robotics/plaw-vla/plaw-vla.md)

  将未来状态预测放在预训练潜空间，和环境理解、动作生成纳入同一个混合 Transformer。用动态干扰与多阶段任务检查预测表征是否保留操作所需变化。
- P2 · **[Scaling World Model for Hierarchical Manipulation Policies](https://openreview.net/forum?id=hCG12ifteJ)** · [实验核对](p2/README.md#paper-01)

  VISTA 让预训练世界模型先把长任务拆成有目标图像的子任务，再由 VLA 按图文指导执行。对照同一个执行策略有无图像子目标，可隔离规划指导对陌生物体及场景的价值。
- P2 · **[FACT: Failure-Aware Causal Training for World-Action Models](https://openreview.net/forum?id=YrNlVJcApO)** · [实验核对](p2/README.md#paper-02)

  训练世界动作模型根据实际执行的动作预测后续视频和任务进度，并把失败轨迹作为监督。双臂操控实验的关键是模型能否区分失败动作的实际后果与成功先验。
- P2 · **[SuperMimic: Scaling Humanoid Whole-Body Control with One Differentiable World Model](https://openreview.net/forum?id=psNqjklVOK)** · [实验核对](p2/README.md#paper-03)

  用同一个可微世界模型近似不同人体参考动作共享的动力学，让跟踪策略通过短模拟轨迹获得梯度。读大规模动作跟踪和 G1 迁移时，分开看训练成本与真机覆盖。
- P2 · **[World-Language-Action Model for Unified World Modeling, Language Reasoning, and Action Synthesis](https://openreview.net/forum?id=OIhLrULoIq)** · [实验核对](p2/README.md#paper-04)

  将文字子任务、目标图像和机器人动作纳入同一个自回归模型，用世界预测帮助动作生成。显式预测可以在推理时启用或关闭，便于比较任务收益和响应时间。
- P2 · **[W2A: Distilling World Priors into Action Models for Real-Time Robotic Control](https://openreview.net/forum?id=gTazI5D0Fj)** · [实验核对](p2/README.md#paper-05)

  将视频扩散模型去噪过程中的表征蒸馏给动作模型，部署时只保留动作模型。可通过仿真和真机实验比较省去视频生成后的实时性与任务成功率。
- P2 · **[Targeting World Models to Compromise Robot Learning Pipelines](https://openreview.net/forum?id=6T2ebANGy5)** · [实验核对](p2/README.md#paper-06)

  研究将学习型世界模型纳入机器人训练管线后产生的供应链风险，表明下游策略安全性需要单独验证。可用来审视合成轨迹的来源审计、独立安全评测和部署前验收流程。
- P2 · **[TAPESTRY: A Single Backbone for Video Generation and Robot Control](https://openreview.net/forum?id=AilV1LyfXF)** · [实验核对](p2/README.md#paper-07)

  把动作编码成与视频补丁兼容的 token，让两种模态在训练时共享一套预训练骨干。真机部署只生成动作块，适合对照需要显式生成视频的方法比较闭环效率。
- P2 · **[MDF++: Visuo-Tactile World Action Model with End-to-end Representation Learning](https://openreview.net/forum?id=d0ltfevDaD)** · [实验核对](p2/README.md#paper-08)

  联合学习视觉与触觉潜表征，用跨模态多任务目标避免端到端训练时表征退化。拧螺栓与螺母配合等真机任务可检验预测表征对接触控制是否有帮助。

## 从人类视频学习

- P0 · **[LAPT-Scale: Scaling Embodied Policies with Latent Action Pre-Training on Human Videos](https://openreview.net/forum?id=wMrKZ9eYBg)**

  用相邻视频帧的变化学习连续潜动作，再让 VLA 依次接受人类视频监督、目标本体对齐和任务后训练。读规模实验时可分开看连续表示与视频数据量的贡献。
- P0 · **[ELA: End-to-End Latent Action Policy Learning from Video Demonstrations](https://openreview.net/forum?id=iy5oCeLdEF)**

  把视频潜动作、预测潜动作的策略和真机动作解码器放在同一个目标下联合训练。真机与仿真对比可检验这种联合训练是否让少量带动作标签的示范更有用。
- P0 · **[EgoScale: Scaling Dexterous Manipulation with Diverse Egocentric Human Data](https://openreview.net/forum?id=WF4X17Al2r)**

  先用大规模第一视角人类动作数据预训练，再通过配齐的人机交互数据对齐目标机器人。图 5 并列给出人类动作预测误差与真机任务完成得分，可看两者是否随数据量同步变化。
- P0 · **[EgoEngine: From Egocentric Human Videos to High-Fidelity Dexterous Robot Demonstrations](https://openreview.net/forum?id=drlpFld34L)**

  同一段第一视角视频被转换成机器人视角画面，以及受可执行性约束的动作轨迹。关键实验检验这些配对数据能否在缺少真机示范时支撑灵巧操作。
- P0 · **[Imitation from Heterogeneous Demonstrations using Grounded Latent-Action World Models](https://openreview.net/forum?id=RLsVfgv1pS)**

  将两种数据里会产生相同环境后果的动作映射到共享潜空间，再用行为克隆学习策略并解码为机器人指令。对比有无动作标签的混合数据可看出对齐的价值。
- P1 · **[Ego2Robot: Scalable Robot Data Synthesis from Egocentric Human Data](https://openreview.net/forum?id=JV472m0zgq)** · [全文精读](p1/Robotics/ego2robot/ego2robot.md)

  用动作重定向、机器人手臂画面合成和多级质检把第一视角视频制作成预训练数据。评测分别改变外观、布局、本体与任务语义，并用真机实验检验合成数据带来的迁移。
- P1 · **[Monkey See, Can Monkey Do? A Benchmark for Evaluating Robot Skill Learning by Observation](https://openreview.net/forum?id=SMBnET3Mz9)** · [全文精读](p1/Robotics/roboreel/roboreel.md)

  RoboReel 将真实人类示范、仿真机器人轨迹和评测环境配套发布，让多种观察学习方法在统一任务下对比。长程操作和容差小的任务揭示了现有方法的短板。
- P1 · **[Counterfactual Video Generation Enables Scalable Humanoid Loco-Manipulation](https://openreview.net/forum?id=uZalcCyrVl)** · [全文精读](p1/Robotics/prism/prism.md)

  PRISM 先从少量真人示范合成更多人和物体的交互视频，再根据接触关系重建并重定向全身轨迹。作者在真机上检验策略对同类未见物体搬运的迁移。
- P1 · **[WAM-TTT: Steering World-Action Models by Watching Human Play at Test Time](https://openreview.net/forum?id=oX3ErTz3rv)** · [全文精读](p1/Robotics/wam-ttt/wam-ttt.md)

  部署时从无动作标注的人类视频做自监督预测，只更新冻结的世界动作模型旁边的视频记忆模块。重点对照是这种适配与直接把视频当上下文的差别。 [论文](https://arxiv.org/abs/2607.06988)
- P1 · **[LUCID: Learning Embodiment-Agnostic Intent Models from Unstructured Human Videos for Scalable Dexterous Robot Skill Acquisition](https://openreview.net/forum?id=QsmD0Pq7uP)** · [全文精读](p1/Robotics/lucid/lucid.md)

  从自然人类视频学习短时任务意图，再让仿真训练的本体专用跟踪策略将意图转成控制。灵巧手与平行夹爪的实验可检验同一个意图接口能迁移多远。
- P1 · **[ACE-Ego: Unifying Egocentric Human and Robotic Data for VLA Pretraining](https://openreview.net/forum?id=aTDKKvOg7W)** · [全文精读](p1/Robotics/ace-ego/ace-ego.md)

  把人和机器人的动作统一到相机坐标系，用本体标记、时间对齐与监督置信度处理异质轨迹。联合训练和真机双臂实验用来检验伪标注人类视频的收益。
- P1 · **[HARP-VLA: Human-Robot Aligned Representation Learning for Vision-Language-Action Model](https://openreview.net/forum?id=ghx1d6PQUR)** · [全文精读](p1/Robotics/harp-vla/harp-vla.md)

  用少量配对示范拉近人机视觉特征，再利用大量未配对视频学动作潜表示，由轻量动作头转换成真机指令。关键消融是对齐视觉表示后，潜动作能否更好地跨域共享。
- P1 · **[HuRo: Robotizing Human Videos for Scalable VLA Pretraining](https://openreview.net/forum?id=vQmF2cR04D)** · [全文精读](p1/Robotics/huro/huro.md)

  为标注程度不一的真人视频补估缺失的中间信号，再转换为机器人画面与动作轨迹。读真机实验时可看预训练数据量增加后，四项下游任务的表现如何变化。
- P1 · **[The Imitator Game: Benchmarking Robot Imitative Ability Beyond Action Prediction](https://openreview.net/forum?id=qH1h7UkK0k)** · [全文精读](p1/Robotics/imitator-game/imitator-game.md)

  将示范和执行场景的差异分成四级，从近似复现一直考到用不同物件实现同一目的。真机评测显示，功能替换比改变布局或更换同类物件更难。
- P2 · **[EgoWAM: World Action Models Beyond Pixels with In-the-Wild Egocentric Human Data](https://openreview.net/forum?id=EfkPQTtjky)** · [实验核对](p2/README.md#paper-09)

  固定策略骨干、动作头和训练数据，只改世界预测目标，对照像素、DINO 特征与三维运动流。双臂真机任务显示，目标的选择会改变自然人类视频的迁移效果。

## 视觉–语言–动作模型（VLA）与通用策略

- P0 · **[Improving Robotic Generalist Policies via Flow Reversal Steering](https://openreview.net/forum?id=AhpH1nGaUp)**

  把语义上合理但执行欠佳的动作逆映射到流匹配策略的噪声空间，再从附近生成符合策略先验的动作。论文用仿真和真机比较直接提示、推理时引导及改进蒸馏。
- P0 · **[RoboTTT: Context Scaling for Robot Policies](https://openreview.net/forum?id=NHE9q2cz1n)**

  用推理时仍会更新的快速权重压缩长段视觉与动作历史，让同一策略利用过去的视频示范、执行扰动和多阶段任务信息。重点看长上下文带来的闭环收益与推理延迟。
- P1 · **[ELASTIC: Efficiently Learning to Adaptively Scale Test-Time Compute for Generative Control Policies](https://openreview.net/forum?id=wXv81vB0Xt)** · [全文精读](p1/Robotics/elastic/elastic.md)

  训练一个算力分配策略，根据当前状态决定多做去噪还是并行生成更多动作候选。看固定算力下的仿真对照，以及真机是否能以较低延迟维持任务成功率。
- P1 · **[MAESTRO: Orchestrating Robotics Modules with Coding Agents for Zero-Shot Generalist Robots](https://openreview.net/forum?id=BxW31Dilgn)** · [全文精读](p1/Robotics/maestro/maestro.md)

  让视觉语言模型编写调用感知、规划和控制模块的机器人程序，并根据执行结果重新规划。真机桌面对照与工具库消融可用于判断收益来自工具覆盖还是闭环编排。
- P1 · **[OmniGuide: Universal Spatial Guidance Fields for Enhancing Generalist Robot Policies](https://openreview.net/forum?id=PEWWDUL10X)** · [全文精读](p1/Robotics/omniguide/omniguide.md)

  把空间约束、语义线索和人体姿态转成三维吸引或排斥能量场，在推理时引导 VLA 采样。可对照不加引导与专用引导方法，检查完成率和碰撞指标的变化。
- P1 · **[PRTS: A Primitive Reasoning and Tasking System via Contrastive Representations](https://openreview.net/forum?id=QwpnI3BlwT)** · [全文精读](p1/Robotics/prts/prts.md)

  把指令视为待到达目标，从离线轨迹中学习状态—动作与目标之间的可达性表示。重点看这类预训练监督对长程、接触密集和未见指令任务分别有什么贡献。
- P1 · **[FTP-1: A Generalist Foundation Tactile Policy Across Tactile Sensors for Contact-Rich Manipulation](https://openreview.net/forum?id=xc8asDq7QI)** · [全文精读](p1/Robotics/ftp-1/ftp-1.md)

  用不同编码器把图像式、阵列式和状态式触觉信号转成带形态信息的统一表征，再交给共享网络学习。对照已见和未见传感器的微调实验，可区分跨硬件迁移与单设备收益。
- P1 · **[Being-H0.5: Scaling Human-Centric Robot Learning for Cross-Embodiment Generalization](https://openreview.net/forum?id=cfzFrOJmKA)** · [全文精读](p1/Robotics/being-h05/being-h05.md)

  在人手运动和不同机器人控制之间建立对齐的动作空间，并将共享动作模式与本体专用专家分开。仿真基准与多种真机上的结果可用于检查哪些技能能跨本体复用。
- P1 · **[MolmoAct2: Action Reasoning Models for Real-World Deployment](https://openreview.net/forum?id=Q6xWLHyg6x)** · [全文精读](p1/Robotics/molmoact2/molmoact2.md)

  把具身空间推理骨干、连续动作专家和面向低成本平台的训练数据组合起来，同时只更新发生变化区域的深度信息。可用开放资源复核推理延迟和实际部署结果。
- P1 · **[π0.7: a Steerable Generalist Robotic Foundation Model with Emergent Capabilities](https://openreview.net/forum?id=5XKFwWrW0v)** · [全文精读](p1/Robotics/pi-0-7/pi-0-7.md)

  把动作策略、执行质量信息和子目标图像等条件纳入训练，使同一任务可以通过提示选择不同做法，也能吸收次优轨迹。重点看策略可控性是否带来组合任务泛化。
- P2 · **[APT: Action Expert Pretraining Improves Instruction Generalization of Vision-Language-Action Policies](https://openreview.net/forum?id=8TvqhVkrMd)** · [实验核对](p2/README.md#paper-10)

  先用冻结视觉语言骨干的图像特征训练连续动作专家，再通过门控融入语言，减少策略走视觉捷径。重点比较未见指令与组合任务，以及不同 VLA 骨干上的一致性。
- P2 · **[SERF: Spatiotemporal Environment and Robot Feature Map for Long-Horizon Mobile Manipulation](https://openreview.net/forum?id=nIbnBCtz79)** · [实验核对](p2/README.md#paper-11)

  用可在线更新的神经点地图共同表示物体和机器人本体，并向 VLA 提供多尺度的空间上下文。BEHAVIOR-1K 实验考查场景重排、长距离移动与物体掉落后的恢复。
- P2 · **[Learning What to Say to Your VLA: Mostly Harmless Vision Language Action Model Steering](https://openreview.net/forum?id=z47bcul4Zk)** · [实验核对](p2/README.md#paper-12)

  用闭环执行效果寻找能帮助冻结 VLA 的指令改写，并训练反馈策略判断何时值得提示。重点看分布外扰动下对原指令表现的保护，以及可观测到的恢复行为。

## VLA 与生成策略的强化学习（RL）微调

- P0 · **[EXPO-FT: Sample-Efficient Reinforcement Learning Finetuning for Vision-Language-Action Models](https://openreview.net/forum?id=U3Nmrhun8B)**

  利用预训练 VLA 提议动作块，再用价值估计挑选原候选和经小模块修正的候选。真机结果涵盖插接、走线和动态工具操作，评估样本效率时须把在线交互时间与人工干预、复位成本分别记录。
- P0 · **[Flow Policy Gradients for Robot Control](https://openreview.net/forum?id=acslhrig33)**

  改进流匹配策略梯度目标，绕开显式动作似然，让策略能从奖励中学习更丰富的动作分布。沿着从零训练、已有策略微调和两种人形机器人真机迁移三组实验读，区分探索收益与微调稳定性。
- P0 · **[RL Token: Bootstrapping Online RL with Vision-Language-Action Models](https://openreview.net/forum?id=RYXo2ktK1M)**

  从冻结的 VLA 中读出紧凑表征，训练小型 actor–critic 并把动作约束在基础策略附近，专门改进精准操作的关键阶段。论文的提速主要针对这些阶段，真机训练仍需人工提供部分反馈。
- P0 · **[Scaling Sim-to-Real VLA Reinforcement Learning with Generative 3D Worlds](https://openreview.net/forum?id=z5Mgc1GGjP)**

  用生成式 3D 世界和语言驱动的场景设计扩充物体与背景，再在可交互环境中并行微调 VLA。场景多样性消融揭示了为何只在少数真机场景后训练，容易损害通用策略原有的覆盖面。
- P0 · **[RoboFFT: Finetuning generative robot policy via online reinforcement learning with forward process](https://openreview.net/forum?id=EfJCm9am0o)**

  给生成策略采样的动作主动加噪，用加权得分或流匹配损失构造 PPO 更新所需的代理策略比率。阅读时可对照它在长程、稀疏奖励仿真与真机任务上的表现，分辨更新稳定性与任务收益。
- P1 · **[Training Robots to Reason in Natural Language via Reinforcement Learning](https://openreview.net/forum?id=9I9DPyr2f9)** · [全文精读](p1/Robotics/r3-robotic-reasoning/r3-robotic-reasoning.md)

  先用专家推理轨迹训练视觉语言模型，再用离线动作与评分规则做单步强化学习，使自由文本在推理时指导低层操作。证据来自受控的 Language Table，适合观察语言推理能否改善未见任务和探索。
- P1 · **[Optimal Transport Q-Learning for Flow Policy Steering and Acceleration](https://openreview.net/forum?id=uNi5VigrGr)** · [全文精读](p1/Robotics/otql/otql.md)

  用优势函数给流匹配目标加权，并利用条件最优传输调整生成过程，使策略既能利用交互提高成功率，也能减少生成动作时的迭代步数。两项收益应分别和原策略及其他快速生成方案对照。
- P1 · **[Learning While Deploying: Fleet-Scale Reinforcement Learning for Generalist Robot Policies](https://openreview.net/forum?id=656PH9MVla)** · [全文精读](p1/Robotics/learning-while-deploying/learning-while-deploying.md)

  从部署中的双臂机器人汇集自主执行和人类纠正，用回报分布的价值估计与伴随匹配持续更新同一个流式 VLA。对长期任务，重点看跨机器人数据共享、稀疏奖励和反复部署各自起什么作用。
- P1 · **[X-NavDP: Generalizing Navigation Diffusion Policy to Novel Behavior and Embodiments with Group Q-score Reweighted Matching](https://openreview.net/forum?id=c0ygOLwL7i)** · [全文精读](p1/Robotics/x-navdp/x-navdp.md)

  在保留预训练导航策略先验的前提下扰动行为，按组归一化轨迹的 Q 分数后重加权扩散训练。跨本体在线训练主要针对局部观测下的复杂行为，例如退出死胡同或绕过长障碍。
- P2 · **[Beyond Imitation: Reinforcement Learning-Based Sim-Real Co-Training for VLA Models](https://openreview.net/forum?id=7hdkIcfGRw)** · [实验核对](p2/README.md#paper-13)

  先混合仿真与真机示范做监督初始化，再同步用仿真强化学习和真机监督损失更新 VLA，让后者维持真实域能力。两种 VLA 的桌面实验证据适合检验交互式仿真相对静态仿真示范的增益。
- P2 · **[CounterAlign: Counterfactual Supervision for Vision-Language-Action Models](https://openreview.net/forum?id=AY4totylcx)** · [实验核对](p2/README.md#paper-14)

  把专家动作和不匹配的指令配对，从成功示范构造反事实负例，训练与指令相关的奖励后做离线强化学习。LIBERO-PRO 与真机实验可用于检查模型对摆位、指令和任务扰动的鲁棒性。

## RL 算法与探索

- P0 · **[Learning Object Manipulation from Scratch via Contrastive Interaction](https://openreview.net/forum?id=QLhHHolka7)**

  把接触和抓取视作动力学模式切换，重采样发生交互前后及过程中的片段，让对比式强化学习保留可达性边界。真机气垫球实验表明，这种数据选择对从头学习接触任务有实际意义。
- P0 · **[Efficient On-policy Visual-RL via Stochastic Decoupled Policy Gradient](https://openreview.net/forum?id=c7BvD59RpP)**

  利用对轨迹随机施加的扰动估计在策略梯度，减少视觉强化学习所依赖的大批并行渲染环境。可把训练时间、显存和性能同时与视觉 MuJoCo 的对照组比较，再单独看真机迁移。
- P0 · **[FlashRFCL: Demonstration-Efficient Sparse Reward RL via Reverse-Forward Curriculum Learning in High-Throughput GPU Simulation](https://openreview.net/forum?id=DBLXUxxslN)**

  把单条示范与自动生成的反向到正向课程结合，在高吞吐 GPU 仿真里练习稀疏奖励任务。消融的读点是课程安排、强化学习算法和仿真吞吐各自对样本量与实际训练时长的影响。
- P0 · **[Play2Perfect: What Matters in Dexterous Play Pretraining for Precise Assembly?](https://openreview.net/forum?id=RRl1xXZLdM)**

  先让多指手在多物体、多目标的无特定任务练习中学会抓取和手内重定位，再用精细装配微调末段接触动作。物体、轨迹多样性和目标精度的消融有助于判断哪些练习经验能真正迁移。
- P0 · **[Learning Loco-Manipulation From SMPC Demonstrations With Sparse Offline-to-Online RL](https://openreview.net/forum?id=5b4j0e21aJ)**

  在仿真中让采样式模型预测控制生成离线示范，借助它覆盖成功轨迹，再用稀疏任务奖励做离策略学习。高层策略与低层稳定控制器配合，在装臂四足及人形机器人上验证移动操作。
- P0 · **[HARBOR: A Harness Framework for Agentic Robot Reinforcement Learning](https://openreview.net/forum?id=JqZEEaNDLJ)**

  将仿真环境搭建、奖励设计、训练与调参分成带执行检查的步骤，由专门的智能体并行尝试。评价这套框架要同时看任务成功率、人工工程投入、运行时间和模型调用量。
- P1 · **[A Balanced Data Diet: Addressing the Exploration Bottleneck in Mega-Scale RL for Robot Control](https://openreview.net/forum?id=MQdt80qzTP)** · [全文精读](p1/Robotics/success-guided-sampling/success-guided-sampling.md)

  按策略当前成功率动态抽取仿真初始场景，增加难度适中、尚有改进空间的练习，缓解盲目增大并行数量时的收益饱和。敏捷运动和精细装配的对照展示了采样分布的重要性。
- P1 · **[Combining Constrained Sampling and Reinforcement Learning for Manipulation](https://openreview.net/forum?id=cJGMjQlgz5)** · [全文精读](p1/Robotics/constrained-sampling-rl/constrained-sampling-rl.md)

  在满足接触几何约束的状态空间里采样复位点，并用投影插值及课程覆盖更多接触模式。目标条件强化学习由此更易探索推拨等无抓持动作，适合与普通复位分布的基线比较。
- P1 · **[Emergent Control via Prior-Based Free Energy Minimization](https://openreview.net/forum?id=XY8QpMSxvq)** · [摘要简读，待全文](p1/pending/prior-based-free-energy.md)

  把目标行为表示为期望状态的先验，通过自由能目标维持状态偏好与预测连续性。论文分别展示学习世界模型后规划和直接优化控制器两条路径，验证范围包含运动、驾驶与欠驱动控制环境。
- P2 · **[Tactile Curiosity Drives Robot Interaction](https://openreview.net/forum?id=h26AmTGnfu)** · [实验核对](p2/README.md#paper-15)

  把预测模型的不确定性按感知模态拆开，以触觉不确定性引导机器人主动遇到新接触。重点是探索所得轨迹能否帮助后续控制优化，以及能否用于原本缺少触觉预训练的 VLA 后训练。
- P2 · **[ENPIRE: Agentic Robot Policy Self-Improvement in the Real World](https://openreview.net/forum?id=0cK9Wf9Eeq)** · [实验核对](p2/README.md#paper-16)

  将真机复位、执行、结果验证和策略迭代接成可重复运行的循环，供编码智能体结合日志改进训练或策略。解读结果时要区分改进算法本身的收益和自动复位、验收设施的贡献。

## 模仿学习与数据质量

- P0 · **[Scalable Behavior Cloning with Open Data, Training, and Evaluation](https://openreview.net/forum?id=qd6clCx6QY)**

  ABC 开放双臂遥操作数据、硬件、训练与仿真评测流程，并在真机上比较扩散和 VLA 策略的设计选择。研究价值在于能否用同一套数据与协议重做这些比较。
- P1 · **[Q-OIL: Optimistic Exploration in Learning from Human Interventions](https://openreview.net/forum?id=9seU2kEIxR)** · [全文精读](p1/Robotics/q-oil/q-oil.md)

  从真人数据发现操作者常在进度停滞时接手，且纠正动作也可能次优。Q-OIL 给人介入的转移加探索奖励，主动重访信息量较大的失败边缘状态。
- P1 · **[Ambient Diffusion Policy: Imitation Learning from Suboptimal Data in Robotics](https://openreview.net/forum?id=Sh0dG0HwVK)** · [全文精读](p1/Robotics/ambient-diffusion-policy/ambient-diffusion-policy.md)

  用扩散噪声水平控制低质量示范参与训练的时段，将其限制在两端。作者用轨迹噪声、仿真到真机偏移及任务不匹配等设置检验混合数据是否真正有益。
- P2 · **[FlowDAgger: Human-in-the-Loop Adaptation of Generative Robot Policies in Latent Space](https://openreview.net/forum?id=aspenN9eir)** · [实验核对](p2/README.md#paper-17)

  把人接手时的正确动作反推成冻结生成策略的初始噪声，再训练轻量模块在部署时选噪声。实验同时检查少量纠正能否适配新任务，以及原有技能是否保留。
- P2 · **[SynthICL: Scalable In-context Imitation Learning with Synthetic Data](https://openreview.net/forum?id=6pHgTk73zs)** · [实验核对](p2/README.md#paper-18)

  用全合成 RGB 数据训练流匹配策略，额外预测下一个子目标画面。部署时直接把示范作为上下文，在未见过的真机操作任务上检验单示范适配。
- P2 · **[Graph-Reweighted Behavior Cloning with Human Interventions for Precise Robotic Manipulation](https://openreview.net/forum?id=bsjuF5klA3)** · [实验核对](p2/README.md#paper-19)

  把示范、失败执行和人工接管接成通往目标的图，按一个动作段能缩短多少剩余步数重加权。即使是失败轨迹，其中能把机器人拉回有效路径的片段也可用于训练。
- P2 · **[Diversity You Can Actually Measure: A Fast, Model-Free Diversity Metric for Robotics Datasets](https://openreview.net/forum?id=TscNG5Wcwn)** · [实验核对](p2/README.md#paper-20)

  用轨迹签名核计算示范集合的熵，并在固定条数预算下挑选更有多样性的子集。该筛选不用先训练策略，论文在仿真和真机操作中与随机抽样比较。
- P2 · **[Progress-Guided Preference Generation for Aligning Generative Control Policies](https://openreview.net/forum?id=J8pJIDI6rM)** · [实验核对](p2/README.md#paper-21)

  把自主采集的轨迹按顺序与少量专家示范对齐，由推进程度自动构造偏好标签。长程操作实验检验这种信号能否用于扩散与流匹配策略的后训练。
- P2 · **[MIRROR: Reflecting Hidden Symmetries from Offline Robot Interaction Data](https://openreview.net/forum?id=Glj2RSQIS4)** · [实验核对](p2/README.md#paper-22)

  从离线交互中同时学习观测和动作在对称变换下怎么变化，并在训练中约束变换满足群公理。作者将发现的变换用于等变行为克隆，在桌面任务和真机上验证。

## 仿真到真机、灵巧操作与数据生成

- P1 · **[Dex4D: Task-Agnostic Point Track Policy for Zero-Shot Dexterous Manipulation](https://openreview.net/forum?id=Qa1Uu7lc8n)** · [全文精读](p1/Robotics/dex4d/dex4d.md)

  Dex4D 在仿真训练由物体三维点轨迹驱动的通用灵巧手控制器，部署时从生成视频提取目标点轨迹，并靠在线点跟踪闭环控制。视频负责指定物体怎么移动，控制器负责实现。
- P1 · **[ExpertGen: Scalable Sim-to-Real Expert Policy Learning from Imperfect Behavior Priors](https://openreview.net/forum?id=gk8bvFSZq3)** · [全文精读](p1/Robotics/expertgen/expertgen.md)

  ExpertGen 先用合成数据训练扩散行为先验，再在并行仿真中用稀疏奖励优化初始噪声，冻结去噪器。学出的状态策略经蒸馏转成视觉运动策略，最后在真机上检验迁移。
- P1 · **[Object-Centric Residual RL for Zero-Shot Sim-to-Real VLA Enhancement](https://openreview.net/forum?id=tAXtXe4Oqd)** · [全文精读](p1/Robotics/object-centric-residual-rl/object-centric-residual-rl.md)

  方法在冻结 VLA 之上添加根据物体位姿修正动作的残差策略，修正器仅在仿真训练。跨域使用相同的物体位姿接口，换来的部署依赖是可用的物体位姿估计。
- P1 · **[TacCoRL: Integrating Tactile Feedback into VLA via Simulation](https://openreview.net/forum?id=H7b56xK590)** · [全文精读](p1/Robotics/taccorl/taccorl.md)

  TacCoRL 先混合仿真与真机轨迹教策略识别触觉，再用仿真强化学习练习接近失败时的接触调整，并用真机数据约束更新。重点是触觉信号能否引导策略做出有效的动作调整。
- P1 · **[Learning Dexterous Manipulation Using Contact Wrench Guidance From Human Demonstration](https://openreview.net/forum?id=DEPCm83K5I)** · [全文精读](p1/Robotics/chord/chord.md)

  CHORD 以人手和机器人施加给物体的力与力矩表述接触效果，用这种共享表征引导灵巧操作强化学习。阅读时可分开看大规模双手仿真任务和真机迁移的证据。
- P2 · **[HumanoidMimicGen Data Generation for Loco-Manipulation via Whole-Body Planning](https://openreview.net/forum?id=9kXz22fI7a)** · [实验核对](p2/README.md#paper-23)

  HumanoidMimicGen 将少量全身示范中的接触技能迁移到新物体位姿，再用移动和操作规划把技能接起来。它提供了考察全身合成示范质量的人形移动操作仿真基准。
- P2 · **[Assembling Two Parts in One Hand](https://openreview.net/forum?id=Eb5TKtrt2X)** · [实验核对](p2/README.md#paper-24)

  论文把单手内两件刚体的装配定义成达到目标相对位姿，仿真强化学习促成手指间分工。真机测试关注遮挡导致的状态估计误差，以及不同手型对装配的约束。
- P2 · **[Building Scalable Real-World Robot Data Generation via Compositional Simulation](https://openreview.net/forum?id=VEsQVsxMMw)** · [实验核对](p2/README.md#paper-25)

  组合仿真先用经典仿真生成动作与视频，再用神经仿真把视觉结果转换到接近真实摄像的分布。判断质量要看配对数据训练出的策略能否在真机受益。
- P2 · **[Dex-X: Learning Visual-Tactile Dexterous Manipulation From Human Demonstration with Simulated Interaction](https://openreview.net/forum?id=suRtJLXVxI)** · [实验核对](p2/README.md#paper-26)

  Dex-X 按单目人类视频在仿真里重建手与物体的交互，用接触动力学补齐视频缺失的触觉，再蒸馏到部署策略。阅读时应区分仿真教师和真机学生的结果。

## 奖励与任务进度模型

- P0 · **[Online World Modeling Enables Real-World Inverse Reinforcement Learning from Observation](https://openreview.net/forum?id=74gh4jCB2a)**

  从示范视频学习逆强化学习目标，在线更新世界模型来支持机器人从头练习视觉操作。值得读的是仅给观测的条件下如何估计奖励，以及真机抓放和跨任务迁移证据的适用范围。
- P1 · **[WARP-RM: A Warp-Augmented Relative Progress Reward Model for Data Curation](https://openreview.net/forum?id=yaYM35u9Su)** · [全文精读](p1/Robotics/warp-rm/warp-rm.md)

  改变成功示范的播放速度和方向，以此自监督学习带正负号的相对进度，再给行为克隆中的高价值动作块更大权重。双臂叠衣实验检验把迟疑、低效与恢复轨迹纳入数据后的影响。
- P2 · **[HiRE: Hindsight Reward Editing for Policy Finetuning](https://openreview.net/forum?id=0ua1KHFIUD)** · [实验核对](p2/README.md#paper-27)

  事后对照成功和失败轨迹，识别基础模型打高分却导向失败的状态，同时提高真正有用状态的奖励。阅读时关注奖励编辑在不同后训练设置的收益，以及对成功与失败轨迹覆盖的依赖。
- P2 · **[TOPReward: Token Probabilities as Hidden Zero-Shot Rewards for Robotics](https://openreview.net/forum?id=ZDnuAR0GMn)** · [实验核对](p2/README.md#paper-28)

  把指令与视频前缀输入预训练视频语言模型，直接读取任务完成的 token 概率作为密集反馈。先看它是否能区分同一进度位置上的停滞与完成，再看奖励加权模仿学习能否利用该信号。
- P2 · **[RARM: Confidence-Gated Progress Reward Modeling for RL in Manipulation](https://openreview.net/forum?id=AAn8ouEHwO)** · [实验核对](p2/README.md#paper-29)

  将执行片段与一条参考示范对照，按进度变化和匹配置信度给出奖励，以降低失败轨迹被误判为进展的风险。仿真及真机结果可结合参考示范对不同成功路径的覆盖来解读。

## 跨本体与机器人设计

- P0 · **[Morphology-Conditioned World Model for Cross-Embodiment Quadrupedal Locomotion](https://openreview.net/forum?id=YQoaLlpDD3)**

  QWM 把机器人形态参数交给动力学模型，在同一模型内训练不同四足机器人的行走策略。论文用共享相同形态信息的无模型策略做对照，重点检验留出本体上的零样本迁移。
- P0 · **[Shape Your Body: Value Gradients for Multi-Embodiment Robot Design](https://openreview.net/forum?id=xhO9wj1gGt)**

  训练能为不同机器人结构打分的价值函数，再冻结它，对设计参数求梯度。这样可反复评估和调整新设计，值得看留出结构上的代理价值能否预测控制表现。
- P0 · **[MorFiC: Fixing Value Miscalibration for Zero-Shot Quadruped Transfer](https://openreview.net/forum?id=X7QOq3QotA)**

  MorFiC 追查不同四足本体共用评论家时产生的优势估计偏差，用本体表征对评论家做乘法调制。读消融时可对照优势符号和更新方向，再看未见本体上的迁移结果。
- P2 · **[Transformer Transformer: A Unified Model for Motion-Conditioned Robot Co-design](https://openreview.net/forum?id=yPkDKkOD11)** · [实验核对](p2/README.md#paper-30)

  Transformer Transformer 将机器人构型、状态和动作编码进同一动力学模型，依据目标末端轨迹和评价函数搜索设计。除仿真结果外，论文还制造优化后的 ALOHA 结构检查跟踪效果。

## 规划与组合泛化

- P1 · **[What Do You Need for Compositional Generalization in Diffusion Planning?](https://openreview.net/forum?id=HBHR1GxaS0)** · [全文精读](p1/Robotics/eq-net/eq-net.md)

  论文从平移等变性和局部感受野解释扩散规划器为何能拼接示范片段，并据此设计 Eq-Net。短片段训练生成长计划的实验可检验组合收益是否来自架构。
- P1 · **[Long-Horizon Multi-Object Rearrangement via Distilled Tree Search over Continuous Actions](https://openreview.net/forum?id=hWuk4y2AeR)** · [全文精读](p1/Robotics/disco/disco.md)

  DISCO 用策略提出连续动作、价值函数评估进展，在并行仿真中做树搜索，再把搜出的计划蒸馏回策略。长程重排部署时直接运行策略，计算成本主要留在训练期。
- P1 · **[Leave It Better Than Found: Value-Guided Cooperation in Sequential Tasks](https://openreview.net/forum?id=N77om40jWL)** · [全文精读](p1/Robotics/pave/pave.md)

  PAVE 让先行动的机器人考虑后续机器人对工作区状态的偏好，通过交换价值函数实现临时接力。对分布外状态过滤低可信估值，重点是双方事先没有联合训练时的接续成功率。
- P1 · **[Recover, Discover, Plan: Learning Skills and Concepts from Robot Failures](https://openreview.net/forum?id=HuFkyUA5RR)** · [全文精读](p1/Robotics/resync/resync.md)

  ReSYNC 一边用强化学习训练失败恢复技能，一边从恢复经验归纳对象关系谓词。谓词进入抽象规划器，让机器人能在新场景里绕开已认识的失败条件。

## 四篇全文精读

下列指标采用各论文自己的实验协议。点击标题可查看方法、关键插图、实验局限与复现条件。

1. **[EXPO-FT](expo-ft/README.md)**（2026-05）｜**真机对照**。8 项操作任务各成功 30/30 次。平均 19.1 分钟指在线交互数据时长，实验仍需人工复位。[论文表 2](https://arxiv.org/html/2605.25477v1#S5) · [实验局限](https://arxiv.org/html/2605.25477v1#S6)
2. **[WoVR](wovr/README.md)**（2026-02）｜**同预算仿真对照，另有真机实验**。在 LIBERO 单轨迹监督初始化中，每个任务套件使用相同的 2,500 条环境轨迹预算，WoVR 平均成功率为 69.5%，同表的在线 GRPO 为 44.6%、WMPO 为 50.9%。[论文表 2](https://arxiv.org/html/2602.13977#S4.SS2)
3. **[DreamZero](dreamzero/README.md)**（2026-02）｜**真机泛化对照**。在作者设置的新任务和新环境评测中，联合预测视频与动作的策略达到所比较的预训练 VLA 两倍以上的平均任务进度得分。指标允许部分完成计分。[实验结果](https://arxiv.org/html/2602.15922#S5)
4. **[EgoScale](egoscale/README.md)**（2026-02）｜**真机数据规模消融**。在人类视频预训练后直接进行下游后训练的设置里，预训练人类视频从 1,000 小时增至 20,000 小时，真机平均任务完成分从 0.30 升至 0.71。[论文图 5](https://arxiv.org/html/2602.16710#S3.SS3)
