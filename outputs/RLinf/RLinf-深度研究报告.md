# RLinf 深度研究报告

**从机械臂抓取到多卡训练与真机学习**　｜　2026 年 12 月 12 日　｜　[打开交互图解](RLinf-可视化报告.html)

## 研究结论

RLinf 把强化学习任务拆成环境交互、策略推理、数据传输和参数更新。它真正解决的工程问题是，这几种工作对 CPU、GPU、显存和通信的需求不同，速度还会随模型和任务变化。开发者可以保持训练目标不变，单独调整组件位置、数据切分和同步时机。对于已经能跑单卡代码、准备接入多种仿真器或真机的团队，这种可调性尤其有价值。[OSDI 系统论文，第 3–4 节](https://www.usenix.org/system/files/osdi26-yu-chao.pdf#page=6) · [运行流程](https://rlinf.readthedocs.io/zh-cn/latest/rst_source/concepts/execution_flow.html)

| 实际问题 | 本次调研结论 | 影响决策的证据 |
|---|---|---|
| 八卡应该怎样分？ | 先测共置，再根据仿真与推理的耗时试混合或分离。 | 8 张 H100 上，OpenVLA + ManiSkill 的混合两段流水线达到朴素分离的 1.88 倍。另一团队在 16 张 H200 上换用两种模型，最快的 RLinf 布局分别是共置、分离。 |
| 采样更快，模型就学得更好吗？ | 吞吐决定固定时间里能采多少数据。策略质量还取决于起始权重、奖励和优化方法。 | OpenVLA-OFT 经 PPO 后，ManiSkill 同分布成功率 97.66%，分布外均值 77.05%，仍差 20.61 个百分点。 |
| 真机最值得优化什么？ | 先量清机器人回合周期、模型更新间隔和推理链路延迟。 | USER 的 π₀ + HG-DAgger 将更新频率提高到约 5.70 倍，同组回合生成频率只提高到约 1.20 倍。 |
| 怎样低成本上手？ | 从状态输入的 PickCube-v1 跑通保存、恢复和评估，再切换到需要图像、指令和预训练权重的 VLA。 | 本次已离线核对 6 种启动方案。官方估计单卡小模型示例约用 4 GB 显存。 |

表中数字分别来自 [RLinf-VLA 图 9 与表 I](https://arxiv.org/html/2510.06710v3#S5)、[D-VLA 表 1](https://arxiv.org/html/2605.13276v3#S4.SS2)、[USER 表 V](https://arxiv.org/html/2602.07837v6#S5.T5) 和 [快速开始](https://rlinf.readthedocs.io/zh-cn/latest/rst_source/start/vla.html)。第 4–6 节给出实验条件和可比范围。

**版本与验证范围。** 正式发布以 [v0.4，2026-10-20](https://github.com/RLinf/RLinf/releases/tag/v0.4) 为参照。操作示例锁定 2026-12-12 的 [主线提交 5f0fa97](https://github.com/RLinf/RLinf/commit/5f0fa979a9da2e75e73cc0f50c112f6ab8528954)，其中新增统一 CLI、弹性伸缩及故障恢复接口。固定提交可避免后续配方变化。论文数据均为作者报告值。本次在 macOS 上使用指定提交的源文件执行 CLI 启动预览，独立调用 Hydra 1.3.2 合成配置，核算分片和批量。GPU 训练、真机控制、权重下载和指标复现均未实跑。

**阅读路径**　[训练架构](#训练架构) · [部署与调度](#部署与调度) · [配置核算](#配置核算) · [吞吐证据](#吞吐证据) · [策略质量](#策略质量) · [真机实验](#真机实验) · [复现手册](#复现手册) · [迁移与选型](#迁移与选型) · [对照实验设计](#对照实验设计)

<a id="训练架构"></a>

## 1. 从一次机械臂动作追到一次参数更新

一个抓取任务会发生两种循环。内循环中，策略观察物体和夹爪的位置，输出动作，模拟器推进物理状态并返回奖励。外循环中，训练进程收齐一批交互记录，判断哪些动作比预期更好，更新策略，再把权重发回推理进程。这两个循环的频率不同，单次推理、环境步、整轮采样和梯度更新的计数也不同。

![图 1。Runner 调用三组工作进程，Env 和 Rollout 交换观测与动作，Actor 用轨迹更新策略并同步权重。下半图给出八卡混合部署。](figures/rlinf-architecture.svg)

图 1 采用同步具身 PPO 的普通推理路径。虚线表示控制调用，实线表示数据传输。图中“采样轨迹”经过 Actor Channel。当前实现由该通道的收集器组装轨迹、分发器分配给训练进程。独立奖励进程按任务选用。[通道创建](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L129-L145) · [轨迹收集器](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/concepts/trajectory_collector.rst)

### 1.1 从代码入口看分工

| 组件 | 在这一轮中做什么 | 排查问题时首先看什么 |
|---|---|---|
| Cluster 与 Placement | 连接 Ray，发现节点和设备，将每个角色映射到设备与进程。 | 可见设备、节点序号、角色的进程数与 GPU 编号。 |
| Runner | 发起组调用，设定阶段顺序和等待点，管理评估、保存与恢复。 | 哪个调用在等待，是否进入评估或保存分支。 |
| Worker / WorkerGroup | 一个 Worker 承担具体计算，主控通过组句柄向多个进程发出同类调用。 | 最慢进程、数据切分、每个进程的峰值显存。 |
| Env | 执行动作，返回观测、奖励、终止和截断信息。 | 环境重置、CPU 占用、渲染耗时、动作格式。 |
| Rollout | 用当前策略生成动作，记录训练所需的概率和辅助信息。 | 推理批量、策略版本、动作块长度。 |
| Channel | 在组件之间传递数据，按需要组装轨迹并分配样本。 | 队列积压、接收等待、传输量和分发是否均匀。 |
| Actor | 计算优势与回报，按批次反向传播，保存状态并向推理端发送权重。 | 有效样本数、损失、梯度、同步耗时。 |

源码入口依次为 [具身启动器](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/train_embodied_agent.py)、[执行主循环](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L658-L747)、[具身 Actor](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/workers/actor/embodied_fsdp_actor_worker.py) 和 [设备映射](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/utils/placement.py)。同一个角色可以有许多进程，一个角色也可以跨节点。本文的卡数计算采用每卡一个相应角色进程的示例。

### 1.2 同步 PPO 的一次迭代

1. **对齐权重。** Runner 在首次迭代和约定的同步点配对启动 Actor 发送与 Rollout 接收。恢复训练后，推理端也要拿到恢复后的策略。
2. **边执行边传输。** Env 发观测，Rollout 回动作，Actor 同时等候接收轨迹。普通路径里可以重叠的是交互、推理与轨迹接收。采样数据准备好后才进入这一轮 PPO 更新。
3. **把反馈转成更新信号。** 回报刻画未来可得到的奖励。优势衡量动作结果相对预期好多少。PickCube 用 GAE 估计优势，策略和价值预测共同训练，价值头集成在模型中。配置里关闭独立 Critic 进程，仍有价值估计。
4. **训练和评估。** Actor 多次使用本轮样本。达到评估间隔时，Runner 同步最新策略，运行评估环境，按保存间隔写入检查点。训练样本和评估回合应分别统计。

[权重同步](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L260-L278) · [普通同步循环](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L680-L747) · [MLP 价值头](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/model/mlp_policy.yaml) · [评估分支](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L434-L455)

### 1.3 从机械臂换成语言智能体

在数学推理中，问题替代初始观测，Rollout 生成若干解答，答案校验器提供奖励。多轮检索还要处理工具返回、上下文和终止条件。训练框架继续复用进程组、通信和权重同步，性能瓶颈却转移到回答长度、工具响应与等待最后一条样本的时间。GRPO 比较同一问题下多条回答的相对表现，一组回答得分完全相同时，组内差异可提供的优化信号很弱。多轮异步任务还要处理不同权重版本生成的数据。[官方 GRPO 示例](https://rlinf.readthedocs.io/zh-cn/latest/rst_source/examples/agentic/math_reasoning/reasoning.html) · [异步 Agent 指南](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/guides/async_agentic.rst)

<a id="部署与调度"></a>

## 2. M2Flow 怎样把训练流程映射到硬件

**宏观流程**定义组件依赖和同步点。**微观执行**决定每个进程拿到什么数据、何时占用哪张卡、能否让下一阶段提前开始。系统论文将这种转换称为 Macro-to-Micro Flow Transformation，即 M2Flow。它从两个方向重排工作。空间上，把可并行的组件分给不同 GPU，按小批量逐步移交数据。时间上，把不同时运行的组件放到同一组 GPU，在需要时卸载和重新加载状态。两者可以组合。[OSDI 论文图 5–7](https://www.usenix.org/system/files/osdi26-yu-chao.pdf#page=7) · [M2Flow 编程模型](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/concepts/flow.rst)

![图 2。八张 GPU 按列对齐，共置时分时使用整组卡，分离时三个角色使用固定的独立组，混合时采样分卡、更新合卡。](figures/rlinf-gpu-deployment.svg)

图 2 中的三组 GPU 编号与 RLinf-VLA 附录表 V 一致。灰色斜纹表示严格按阶段运行时，该角色未执行图示的主要计算。采样时训练端仍可接收数据。若采用训练流水线或异步学习，分离的设备组可以同时工作。色块宽度表示设备数量，不能用来计算运行时间或 GPU 利用率。[RLinf-VLA 表 IV–V](https://arxiv.org/html/2510.06710v3#S9.SS2) · [执行模式](https://rlinf.readthedocs.io/zh-cn/latest/rst_source/concepts/execution_modes.html)

| 布局 | 8 卡示例，依次为 Env / Rollout / Actor | 节省了什么 | 代价与可证伪条件 |
|---|---|---|---|
| 共置 | 0–7 / 0–7 / 0–7 | 每个重阶段都能使用整组设备。 | 若模型反复搬运耗时大，或仿真和推理同时驻留导致批量缩水，优势会消失。 |
| 分离 | 0–1 / 2–3 / 4–7 | 可以常驻模型，减少切换，允许上下游并发。 | 若首批迟迟不能送出，或某一组一直等数据，固定切卡会降低整轮吞吐。 |
| 混合 | 0–3 / 4–7 / 0–7 | 采样期给仿真与推理各自资源，更新期让 Actor 使用全机。 | 切换有成本。两条采样路径耗时相差很大时，较快一侧仍会等待。 |

**四个相互独立的设置**常被合并理解。`cluster.component_placement` 决定归属。`rollout.pipeline_stage_num` 决定采样切多少片。`runner.use_training_pipeline` 选择另一条训练执行路径。`enable_offload` 决定相应组件是否卸载状态。论文表 IV 在共置与混合实验里为三个角色开启卸载，分离时全部关闭。当前小型 MLP 的默认配置关闭卸载。当前 OpenVLA-OFT 示例虽然采用混合布局，继承的采样分片数仍为 1。复现实验时要保存解析后的配置，避免只看布局名称。[训练分支](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L657-L665) · [VLA 基础配置](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/base/embodied_rl.yaml) · [OFT 覆盖项](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/maniskill_ppo_openvlaoft.yaml)

### 2.1 何时值得切成两片

假设仿真和推理处理同一片数据分别需要 E、R 秒，共有 K 片相互独立的环境批次。对一次理想的两段流水，串行时间为 `K × (E + R)`，流水时间近似 `E + R + (K − 1) × max(E, R)`。例如两片各需 12 ms 仿真和 10 ms 推理，理想时间从 44 ms 降到 34 ms。如果推理只需 1 ms，时间就从 26 ms 降到 25 ms，传输和切分额外花 1 ms 便会抵消收益。

这是解释流水线填充与排空的算例。真实环境中同一机械臂下一步观察依赖上一步动作，可并行的是不同环境分片。切小批量还可能降低推理效率，所以必须实测整轮时间。动作块模型一次预测多个动作，环境仍需逐步执行，常使仿真占比上升。[RLinf-VLA 第 V-B 节](https://arxiv.org/html/2510.06710v3#S5.SS2)

### 2.2 四种不同层次的调度能力

- **固定映射**适合第一轮对照。配置明确指派卡号，同步点由 Runner 控制。
- **训练前搜索**用测得的阶段耗时选择执行计划。OSDI 论文给出通用图搜索与代价估计，当前公开的自动选卡脚本主要针对 Megatron 数学推理配置，需先采集共置耗时。[自动布局工具](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/guides/auto_placement.rst)
- **训练中调度**根据长尾请求和闲置资源调整并行度。DynaRL 在 128 张 H100、32B 数学推理上达到静态 RLinf 的 1.40 倍、verl 的 1.98 倍。在线迁移指南要求专用 Megatron-LM 0.11 环境和重分片组件。这个数字适用于该推理任务。[DynaRL 图 11–12](https://www.usenix.org/system/files/osdi26-wang-yuanqing.pdf#page=12) · [依赖说明](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/guides/dynamic_scheduling.rst)
- **进程组伸缩与容错**提供增减进程、接入节点和恢复通信的能力。新进程还要初始化，模型、优化器与采样进度的一致性仍需任务层验证。[弹性伸缩指南](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/guides/elastic_scaling.rst)

<a id="配置核算"></a>

## 3. 一轮到底采了多少样本，更新了多少次

把最小示例拆开，可避免把日志中的 `Global Step` 当成一次机械臂动作。下表按 `maniskill_ppo_mlp` 默认值计算，采用固定长度、每次输出一个动作、单一环境源、每个进程等量分配的普通训练路径。计数是配置推导，尚未扣除掩码等因素对有效损失样本数的影响。[训练配方](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/maniskill_ppo_mlp.yaml) · [状态输入](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/env/maniskill_pick_cube.yaml) · [模型](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/model/mlp_policy.yaml)

| 粒度 | 计算 | 结果 |
|---|---|---:|
| 每轮计划环境步 | 1024 个并行环境 × 50 步 × 1 次采样 | 51,200 |
| 每遍训练的全局批次数 | 51,200 ÷ 6,400 | 8 |
| 一轮训练重复使用这批数据的遍数 | `algorithm.update_epoch` | 8 |
| 一轮预期优化器步数 | 8 批 × 8 遍 | 64 |
| 两轮短跑的计划环境步 | 2 × 51,200 | 102,400 |

在这个例子中，增加 `update_epoch` 会增加已采样数据的使用次数，新增环境交互数保持不变。`auto_reset` 允许回合结束后重置，因此 1024 个并行环境对应的实际完成回合数要从日志统计。切换成动作块模型后，策略决策次数、物理步和训练行数之间的换算也要重新核对。[全局批次划分](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/workers/actor/embodied_fsdp_actor_worker.py#L680-L714) · [优化器循环](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/workers/actor/embodied_fsdp_actor_worker.py#L1090-L1127)

**八卡配置为什么要改 micro batch？** 当前具身 FSDP Actor 要求全局批量能被单进程微批量与 Actor 进程数的乘积整除。把 6400 的单卡微批量原样复制到八张卡，会让一次微批总量达到 51,200，超过计划全局批量。保持全局批量 6400、每卡 800，可在 8 个 Actor 进程上各做一次微批。分离示例中只有 4 个 Actor 进程，同样是每卡 800 时，每次更新要累计 2 个微批。[源码断言](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/workers/actor/embodied_fsdp_actor_worker.py#L135-L146)

| 本次核对的 MLP 方案 | Env / Rollout / Actor 进程 | 采样分片 | 每个环境进程每片的训练 / 评估环境 | 每进程微批 | 梯度累积 |
|---|---:|---:|---:|---:|---:|
| 单卡共置 | 1 / 1 / 1 | 1 | 1024 / 32 | 6400 | 1 |
| 八卡共置 | 8 / 8 / 8 | 1 | 128 / 4 | 800 | 1 |
| 八卡分离 | 2 / 2 / 4 | 2 | 256 / 8 | 800 | 2 |
| 八卡混合 | 4 / 4 / 8 | 2 | 128 / 4 | 800 | 1 |

每片环境数按 `总环境数 ÷ Env 进程数 ÷ 分片数` 算，训练和评估都要检查。更复杂的分组采样、混合环境、张量并行和多节点部署还受额外约束。这里只展示可核算的起始配置。上表的采样分片数有差异，测量布局的单独影响时应另做同分片对照。[配置校验逻辑](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/config.py) · [进程布局](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/utils/placement.py)

<a id="吞吐证据"></a>

## 4. 性能证据与反例

### 4.1 先区分同一系统内的布局对照和跨系统对照

具身任务吞吐按一轮推进的环境步数除以整轮耗时计算。正式系统论文用 H100 80 GB，节点内 NVLink、节点间 RDMA。下表中 LIBERO 和 ManiSkill 同时换了模型与任务，无法仅凭它们的差异估算仿真器本身的因果作用。[OSDI 正式版图 14–15](https://www.usenix.org/system/files/osdi26-yu-chao.pdf#page=13)

| 实验 | 负载与对照 | 作者结果 |
|---|---|---|
| ManiSkill，OpenVLA | 256 个环境 × 80 步，8、16、32 张 H100，同一框架三种部署 | 混合相对共置提高 52.2%–69.1%，相对分离提高 60.7%–87.2%。区间覆盖多个规模。 |
| LIBERO，OpenVLA-OFT | 512 个环境 × 64 步，RLinf 共置对相同卡数的 SimpleVLA-RL | 在 8、16、32 卡分别为 1.378、1.426、2.434 倍。论文中该任务共置也优于混合。 |
| Search-R1，Qwen2.5-3B | 单机 8 张 H100，官方基于 veRL 的实现对 RLinf，数据与超参相同 | 30.4 → 67.3 请求/秒，按原值计算约 2.21 倍。 |

**为什么 2.434 倍不能当作八卡扩到三十二卡的收益？** 三个点各自用相同卡数的外部系统作分母。真正的扩卡效率需要同一实现的绝对吞吐，例如 `吞吐量(32) ÷ 吞吐量(8) ÷ 4`。同理，RLinf-VLA 图 9 报告的 8 卡 1.88 倍是 OpenVLA 在改版 PutCarrotOnPlateInScene-v2 上与朴素分离对照的结果，和 32 卡 LIBERO 的 2.434 倍有不同的分母。[RLinf-VLA 图 9](https://arxiv.org/html/2510.06710v3#S5.SS2)

ManiSkill 可以在 GPU 上批量仿真。仿真和推理共用显存时，两者的批量可能都受限。分开采样资源、训练时复用整机，有机会同时解决两处瓶颈。LIBERO 的 CPU 仿真占比更高，论文中的切卡方案同时限制可用 CPU 并发，模型更新端增加 GPU 也无法补回这段等待。跨系统差异还包括环境初始化和是否复用一次前向计算得到动作与对数概率。[OSDI 论文第 5.1.3 节](https://www.usenix.org/system/files/osdi26-yu-chao.pdf#page=13)

### 4.2 外部团队换了模型，最优布局随之变化

D-VLA 作者在 ManiSkill 上用 GRPO 测试 16 张 H200 141 GB，报告每 GPU 128 个环境、4 个 rollout epoch、全局批量 2048。单位为每秒环境状态转移数，报告六个随机种子的均值 ± 标准差。此处的 1∶1 和 3∶1 是论文给出的采样侧与训练侧名义 GPU 比，不能直接替换成 Env 与 Rollout 的分卡比例。[D-VLA 预印本 v3，表 1–2](https://arxiv.org/html/2605.13276v3#S4.SS2)

| 16 × H200，同一实验 | π₀.₅，环境步/秒 | OpenVLA-OFT，环境步/秒 |
|---|---:|---:|
| RLinf 共置 | **232.23 ± 2.32** | 87.20 ± 0.87 |
| RLinf 分离 1∶1 | 150.58 ± 1.51 | **107.23 ± 1.07** |
| RLinf 分离 3∶1 | 175.29 ± 1.75 | 99.33 ± 4.99 |
| RLinf 混合，2 分片 | 171.74 ± 1.72 | 77.23 ± 2.77 |
| D-VLA 1∶1 | 336.04 ± 3.36 | 250.90 ± 2.51 |
| D-VLA 3∶1 | 376.00 ± 3.76 | 154.23 ± 1.54 |

粗体标出四种 **RLinf 配置内部** 的最高均值。π₀.₅ 共置比分离 1∶1 高约 54.2%。OpenVLA-OFT 则是分离 1∶1 比共置高约 23.0%。在后一个模型中，分离让采样耗时从 259.00 秒升到 508.52 秒，但 Actor 耗时从 1607.50 秒降到 1001.80 秒，整轮从 1877 秒降到 1528 秒。只看推理子阶段会选错配置。

这项外部实验也展示了 D-VLA 在所列工作负载的吞吐优势。作者使用异步架构，固定卡数和名义比例不保证状态新鲜度、内部角色放置及更新节奏完全相同。若要据此更换框架，应再比较同一评估成功率所需的总时长、GPU 小时和样本量。六种子标准差描述这次测量的波动，不能涵盖切换硬件和软件版本产生的变化。[D-VLA 实验设置与局限](https://arxiv.org/html/2605.13276v3#S4)

### 4.3 为什么同样的切卡策略会在长回答上失效

分离模式要靠早到的小批量触发下游计算。系统论文中，7B Qwen2.5 的 GRPO 使用长序列，首批样本准备得晚，剩余可重叠时间有限，空间分离方案比 veRL 慢 44.3%–68.6%。因此先看“可供下游消费的首批数据何时到”，再决定是否给下游常驻卡。平均响应时长会隐藏少数很慢的请求，建议同步记录 P95 和队列等待时间。[OSDI 论文第 5.1.1 节](https://www.usenix.org/system/files/osdi26-yu-chao.pdf#page=12)

<a id="策略质量"></a>

## 5. 训练吞吐之外，策略到底学到了什么

### 5.1 同一基座内，比较训练方法和泛化

RLinf-VLA 在 ManiSkill 中训练 25 个抓放任务，按视觉、语言、动作变化评估分布外泛化，每个子设置随机测试 256 个回合。ID 表示测试来自训练分布，OOD 表示出现分布偏移。下表以百分比表示成功率，最后一列以百分点计。[RLinf-VLA v3，表 I(a)](https://arxiv.org/html/2510.06710v3#S5.T1)

| 模型 | 训练 | ID | OOD 均值 | ID − OOD |
|---|---|---:|---:|---:|
| OpenVLA | 起始权重 | 53.91% | 39.10% | 14.81 |
| OpenVLA | GRPO | 84.38% | 75.15% | 9.23 |
| OpenVLA | PPO | 96.09% | 81.93% | 14.16 |
| OpenVLA-OFT | 起始权重 | 28.13% | 18.29% | 9.84 |
| OpenVLA-OFT | GRPO | 94.14% | 60.64% | 33.50 |
| OpenVLA-OFT | PPO | 97.66% | 77.05% | 20.61 |

在 OpenVLA-OFT 上，PPO 相比 GRPO 只多 3.52 个百分点的 ID 成功率，OOD 却多 16.41 个百分点。若只在熟悉的场景评估，容易低估训练方法对泛化的影响。两种基座起点不同，OpenVLA 的 OOD 起始值比 OFT 高 20.81 个百分点。横向比较最终成绩时，应同时报告起点和提升量。

**协议改变了结论的适用范围。** 同一论文的 LIBERO 实验让一个策略联合学习五组 130 个任务，每任务 50 回合、三个随机种子，Long 组从 11.90% 升到 93.55%。RoboTwin 则分别训练六个单任务策略，每个用 128 个未见场景种子测试，平均从 24.48% 升到 84.63%。一个衡量统一策略的多任务表现，另一个衡量单任务策略对新场景的泛化。[表 I(b)–(c) 与实验协议](https://arxiv.org/html/2510.06710v3#S5.SS1)

> **核算备注。** LIBERO 表 I(b) 的 GRPO 总均值原表写 98.11%。用表中五组成功率做简单平均为 97.72%，按 10、10、10、10、90 个任务加权约为 97.97%。公开表格不足以还原总均值的差别，因此本文采用可直接核对的组别数据。不同论文的 OOD 汇总也应沿用其原始权重。

### 5.2 仿真训练如何转到真机

RL-Co 先混合真实演示和仿真轨迹做监督微调，再用闭环仿真强化学习优化任务回报，同时保留真实演示上的监督损失。这项辅助损失让模型在仿真里探索时，仍能从真实数据获得校正。每个任务收集 20–50 条真实成功演示，再生成 1000 条仿真成功轨迹。OpenVLA 使用 PPO + LoRA，π₀.₅ 路径通过 RLinf 实现 ReinFlow，仅更新动作专家。[Beyond Imitation，即早期 RLinf-Co，v5 第 5.1 节](https://arxiv.org/html/2602.12628v5#S5.SS1)

| 四个真实桌面任务的宏平均成功率 | 仅真实演示 SFT | 仿真与真实混合 SFT | 再加 RL-Co | 相对混合 SFT |
|---|---:|---:|---:|---:|
| OpenVLA | 9.1% | 40.0% | 64.0% | +24.0 个百分点 |
| π₀.₅ | 26.7% | 45.9% | 66.1% | +20.2 个百分点 |

每种条件只评估一个训练检查点，做两次测试，每次抓放、按指令推块、开抽屉、关抽屉依次试 32、30、10、10 次。四任务等权。同为 π₀.₅ 的 RL-Co，关抽屉达到 100%，按指令推块仅 18.3%。宏平均会掩盖这种失衡，两次评估也不足以说明训练种子稳定性。[v5 表 1](https://arxiv.org/html/2602.12628v5#S5.T1)

<a id="真机实验"></a>

## 6. 从仿真迁移到持续运行的机械臂

USER 论文早期题名为 RLinf-USER。它把真实硬件抽象、通信路径、样本缓冲和异步学习放到同一系统里。物理动作有固定耗时，加入更多算力很难让机械臂本身加速。工程上可以让推理和控制靠近机器人，训练端异步消费轨迹，持久化历史数据，并按策略版本同步权重。[USER v6，架构与实验](https://arxiv.org/html/2602.07837v6)

### 6.1 分别测量回合周期、更新间隔与计算时间

| π₀ + HG-DAgger | 同步 | 异步 | 同步耗时 ÷ 异步耗时 |
|---|---:|---:|---:|
| 生成一个回合的周期 | 45.068 秒 | 37.538 秒 | 1.20 倍 |
| 相邻训练更新的间隔 | 45.011 秒 | 7.903 秒 | 5.70 倍 |
| 单次训练计算 | 6.128 秒 | 5.969 秒 | 1.03 倍 |

异步化减少了训练进程等待机器人完成整轮的时间。单次训练计算只缩短约 0.16 秒，却能在相近的物理时间里进行更多更新。若新样本增长很慢，增加更新频率也会提高旧数据复用率，应同步记录样本年龄、每条新样本对应的训练次数和干预比例。[USER 表 V](https://arxiv.org/html/2602.07837v6#S5.T5)

网络拓扑带来的收益同样有条件。训练在一地、推理和控制在另一地时，分布式通道让回合生成时间从 69.265 秒降到 21.979 秒。同域时由 18.696 秒降到 17.304 秒。远距离场景优先检查相机观测和动作是否绕经远端节点，局域网则应先分解传输和执行耗时。[USER 表 IV](https://arxiv.org/html/2602.07837v6#S5.T4)

### 6.2 真机成功率的分母

论文用 4 张 A100 80 GB 对 π₀ 做全参训练，先做 SFT，再引入人在回路中的 HG-DAgger 纠正。Franka 抓放由 39/60 提升至 58/60，清桌由 9/20 提升至 16/20。这是交互式模仿学习的证据。若要估计自动化节省的人力，还需记录操作者接管次数、每次接管时长和无人干预成功率。[USER 表 III](https://arxiv.org/html/2602.07837v6#S5.T3)

两天连续学习实验更接近长期部署。旧任务红鸭首日由 9/20 达到 19/20。次日加入其他物体后，无持久回放组在旧任务上得到 6/10，有持久回放组得到 10/10。每组仅 10 次，还同时改变了历史数据可用性。值得在本地复验的是“重启后保留哪些数据、按什么比例重放”，长期遗忘率还需要更长任务序列和更多重复。[USER 表 VI 与图 16](https://arxiv.org/html/2602.07837v6#S5.T6)

<a id="复现手册"></a>

## 7. 复现手册，从单卡抓方块到八卡 VLA

### 7.1 固定版本，安装并检查

以下命令面向 Linux x86_64、NVIDIA GPU、可用驱动、Git 和 uv。Mac 可以作为阅读、配置核验和远程登录终端。单卡约 4 GB 是官方对状态输入 MLP 示例的估计。VLA 需要另外准备显存、场景资产和权重。安装命令从新克隆的仓库执行，使用 uv 的独立工具环境安装该提交的启动器。[安装参考](https://rlinf.readthedocs.io/zh-cn/latest/rst_source/start/installation.html) · [固定版本 CLI](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/reference/cli.rst)

```bash
nvidia-smi
git clone https://github.com/RLinf/RLinf.git
cd RLinf
git checkout --detach 5f0fa979a9da2e75e73cc0f50c112f6ab8528954
uv tool install ./cli
rlinf install embodied --env maniskill_libero --no-shell-hook
rlinf doctor --venv .venv
rlinf show maniskill_ppo_mlp --venv .venv
```

`rlinf doctor` 检查解释器、加速器、渲染依赖和 Ray。`show` 用于确认环境、模型、入口和放置。若机器已有别的项目环境，显式传 `--venv .venv` 可避免误用当前激活的 Python。之前的 `bash examples/embodiment/run_embodiment.sh maniskill_ppo_mlp` 路径在此提交仍保留，先激活对应环境再使用。[启动器](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/cli/launcher.py) · [Bash 入口](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/run_embodiment.sh)

### 7.2 两步联调，留下可恢复的检查点

第一次运行选一个新的输出目录。再次从头测试时换目录，同时改下文恢复路径，避免把不同运行写进同一日志。

```bash
rlinf train maniskill_ppo_mlp --venv .venv --check \
  --log-dir ./logs/pickcube-smoke \
  runner.max_steps=2 runner.val_check_interval=2 runner.save_interval=2

rlinf train maniskill_ppo_mlp --venv .venv \
  --log-dir ./logs/pickcube-smoke \
  runner.max_steps=2 runner.val_check_interval=2 runner.save_interval=2
```

`--dry-run` 预览命令与环境变量。`--check` 通过训练入口的 `--cfg job` 合成配置，不启动 Ray。实际启动后才能发现显存不足、Vulkan 渲染、进程通信和数据形状等故障。默认配方 `save_interval=-1` 关闭周期保存，因此短跑显式设为 2。[CLI 检查实现](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/cli/launcher.py#L669-L710) · [默认配方](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/maniskill_ppo_mlp.yaml)

**验收时看三样东西。** 终端出现训练和评估输出，TensorBoard 有标量事件，检查点目录出现可加载的 Actor 状态。下表以 `./logs/pickcube-smoke/` 为相对根目录，`maniskill_ppo_mlp` 是当前配方的实验名。

| 产物 | 相对位置 | 验证方法 |
|---|---|---|
| CLI 训练日志 | `run_embodied.log` | 全局步数达到目标，检查各进程异常。Bash 入口对应 `run_embodiment.log`。 |
| 合成配置及事件 | `tensorboard/config.yaml` 与同目录事件文件 | 检查设备映射、分片和批大小与预期是否相符。 |
| 评估视频 | `video/eval/` 下的输出 | 核对机械臂是否真的抓起方块，回合结束时是否仍然成功。 |
| Actor 检查点 | `maniskill_ppo_mlp/checkpoints/global_step_2/actor/` | 以其父目录作为 `runner.resume_dir`，验证恢复后步数递增。 |

路径依据 [CLI 日志实现](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/cli/launcher.py#L572-L600)、[MetricLogger](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/utils/metric_logger.py#L141-L150) 与 [保存逻辑](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L861-L877)。运行时若覆盖了实验名或日志目录，应按实际值拼接。

```bash
.venv/bin/tensorboard --logdir ./logs --host 127.0.0.1 --port 6006
```

本机浏览器打开 [TensorBoard](http://127.0.0.1:6006)。远程机器运行时，在本机另开终端做 SSH 端口转发，使用 `ssh -L 6006:127.0.0.1:6006 用户名@服务器地址`。训练阶段搜 `env/success_once`，评估阶段搜 `eval/success_once`。该指标对同一回合每一步的成功标记做逻辑或，再在回合间聚合。一次短暂成功也会被计入，因此对必须稳定持有物体的任务，还要看末步成功和视频。不同版本指标前缀有差异，可直接搜索 `success_once`。[环境统计](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/envs/sim/maniskill/maniskill_env.py#L255-L275) · [指标前缀](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L434-L515)

### 7.3 验证断点续训

```bash
rlinf train maniskill_ppo_mlp --venv .venv \
  runner.resume_dir=./logs/pickcube-smoke/maniskill_ppo_mlp/checkpoints/global_step_2 \
  runner.max_steps=100 runner.val_check_interval=50 runner.save_interval=50
```

`100` 是目标总步数。Runner 从目录名解析已完成的第 2 步，再自动拼上 `actor` 子目录读取状态。核对恢复时的步号、学习率和首个评估点。若要验证长作业容错，还要检查重启前后的采样与优化器状态，单凭目录存在不足以证明逐步一致。[恢复实现](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L245-L262)

### 7.4 同一配方切换三种八卡布局

下列命令用于**检查配置**。每条确认可用后，移除 `--check` 即可发起对应的两步短跑。通过 CLI 改映射可以保留原始 YAML，启动器会清除旧的合并键，再生成新的组件映射。这里继续使用小模型的默认卸载策略，目标是验证分卡与批量。论文的吞吐实验使用不同模型和卸载配置。[CLI 放置处理](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/cli/launcher.py#L426-L525)

```bash
# 共置
rlinf train maniskill_ppo_mlp --venv .venv --check \
  --placement 0-7 actor.micro_batch_size=800 \
  rollout.pipeline_stage_num=1 runner.max_steps=2

# 分离
rlinf train maniskill_ppo_mlp --venv .venv --check \
  --placement env=0-1 --placement rollout=2-3 --placement actor=4-7 \
  actor.micro_batch_size=800 rollout.pipeline_stage_num=2 runner.max_steps=2

# 混合
rlinf train maniskill_ppo_mlp --venv .venv --check \
  --placement env=0-3 --placement rollout=4-7 --placement actor=0-7 \
  actor.micro_batch_size=800 rollout.pipeline_stage_num=2 runner.max_steps=2
```

**建议用小模型验证链路，用目标模型测性能。** MLP 只处理状态向量，其计算量和图像输入、长动作序列模型差距很大。即使八卡能跑通，启动、通信和调度成本也可能让小任务变慢。

### 7.5 接入 OpenVLA-OFT

改用 `maniskill_ppo_openvlaoft` 后，任务变为 `PutOnPlateInScene25Main-v3`。训练环境 128 个，每轮 160 个环境步，模型配置每块 8 个动作。按完整动作块推进时，单环境对应 20 次策略决策。全局批量 640、每卡微批 40、8 个 Actor 进程，梯度累积为 2。原配方指定八卡混合布局，默认评估间隔从基础配置继承为 −1。要用评估成绩筛选模型，需要显式设置评估计划并确认测试集划分。[OFT 配方](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/maniskill_ppo_openvlaoft.yaml) · [OFT 模型](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/model/openvla_oft.yaml) · [基础配置](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/base/embodied_rl.yaml)

```bash
rlinf install embodied --model openvla-oft --env maniskill_libero \
  --venv .venv-oft --no-shell-hook
.venv-oft/bin/hf download --repo-type dataset RLinf/maniskill_assets \
  --local-dir rlinf/envs/sim/maniskill/assets
.venv-oft/bin/hf download RLinf/RLinf-OpenVLAOFT-ManiSkill-Base-Main \
  --local-dir ./RLinf-OpenVLAOFT-ManiSkill-Base-Main
.venv-oft/bin/hf download RLinf/RLinf-OpenVLAOFT-ManiSkill-Base-Lora \
  --local-dir ./RLinf-OpenVLAOFT-ManiSkill-Base-Lora
rlinf train maniskill_ppo_openvlaoft --venv .venv-oft --check \
  actor.model.model_path=./RLinf-OpenVLAOFT-ManiSkill-Base-Main \
  actor.model.lora_path=./RLinf-OpenVLAOFT-ManiSkill-Base-Lora
```

权重、场景资产和加速器检查完成后，移除最后一条命令的 `--check` 开始训练。主模型和 LoRA 分别指向对应目录，保留配方的动作反归一化键 `bridge_orig`。评估模板中仍能看到 `obj_set: train`，仅凭文件名里的 OOD 无法确认分布外评测，复现第 5 节需要另外核对视觉、语言和动作各子设置。[ManiSkill 官方操作](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/examples/embodied/maniskill.rst#L170-L210) · [评估模板](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/examples/embodiment/config/env/maniskill_ood_template.yaml)

<a id="迁移与选型"></a>

## 8. 怎样迁移到自己的任务

### 8.1 切换任务前先确定数据约定

| 接入点 | 最小检查 | 常见的静默错误 |
|---|---|---|
| 环境 | 固定种子，用一条已知动作序列核对观测、奖励和结束条件。 | 重置后的首帧被当成上一回合末帧，截断和真实终止混淆。 |
| 模型 | 对同一批样本比对训练与推理端的图像预处理、动作表示和概率。 | 相机顺序、通道布局、夹爪方向或反归一化键不一致。 |
| 奖励 | 准备成功、失败、接近成功和短暂成功四类回放。 | 策略学会触发奖励，却没有稳定完成任务。 |
| 训练算法 | 对固定批次复算掩码、优势和损失，再扩大并行度。 | 动作块末尾跨回合，或 GRPO 分组把不同任务样本放在一起。 |
| 数据持久化 | 样本附带任务、环境版本、策略版本、时间和人工干预标记。 | 恢复训练时新旧数据分布变化，历史结果无法回查。 |

这是一套迁移检查建议。先在小批量上确认数据语义，随后使用 [扩展接口](https://rlinf.readthedocs.io/zh-cn/latest/) 接入自定义环境、模型或奖励。对真实机器人，可先用人工演示训练初始策略，再根据奖励是否可靠、是否有人能纠正、旧数据是否可复用，选择后续方法。[v0.4 真机与算法变更](https://github.com/RLinf/RLinf/releases/tag/v0.4)

### 8.2 选哪条训练路径

- **有高并行仿真器和可靠任务反馈。** 可以先测 PPO。若已有同一条件下成组生成和比较样本的能力，再加入 GRPO 对照。对长动作块分别审计块级、动作级、词元级奖励与概率的对应关系。
- **真实交互昂贵，保留了演示和历史轨迹。** 可优先考察 SAC、RLPD 等复用回放数据的方法。记录新旧数据采样比例，并独立评估旧任务。若反馈主要来自人工接管，HG-DAgger 是更直接的实验路径。[USER 实验](https://arxiv.org/html/2602.07837v6#S5)
- **只有少量真实演示，但能搭出任务匹配的仿真。** 比较真实演示 SFT、仿真与真实混合 SFT、附带真实监督项的仿真 RL。对每种条件使用相同的真实初始状态集合，并把仿真交互预算单独列出。[RL-Co 方法](https://arxiv.org/html/2602.12628v5#S5)
- **主要目标是多轮语言智能体。** 先将数据生成、工具等待、评分、旧策略概率计算和参数更新分别计时。异步路径同时跟踪 `rollout/data_staleness/*`。当前指南中 `agentloop.max_actor_accept_staleness` 默认只监测、未设置硬上限。限制过严会丢弃样本，过松会扩大采样策略与更新策略的差距。[异步策略版本说明](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/guides/async_agentic.rst#L200-L223)

### 8.3 故障诊断

| 现象 | 先测什么 | 第一项改动 |
|---|---|---|
| 第一次启动很慢 | 区分编译、CUDA Graph 捕获和稳定迭代。 | 记录首轮与后续轮次，单独排除预热。 |
| 显存不足 | 定位是环境、推理还是更新阶段超峰值。 | 训练端先减微批并保持整除。仿真端先减环境数，同时检查整轮采样总量能否整除全局批量。 |
| 分卡后吞吐下降 | 看每组最长耗时、第一片到达时间和权重搬运。 | 固定模型与全局批量，先试相同布局的 1、2 分片。 |
| 训练成功率高，实机或新场景失败 | 比较训练 / 评估重置分布、动作尺度和终态成功率。 | 跑固定未见种子，回看失败视频并按观察、执行、奖励分类。 |
| 找不到检查点 | 查实际日志根目录、实验名、保存间隔和全局步数。 | 使用明确的新目录和短保存周期，先验证一次加载。 |

<a id="对照实验设计"></a>

## 9. 一组能支持部署决策的本地实验

以下为建议实验设计，表内项目等待本地测量。目标是回答“固定资源下，哪种执行方案能更早达到指定的泛化成功率”。

1. **建立共同起点。** 固定提交、驱动、模型和 LoRA 版本、任务、奖励、初始权重、训练种子、环境步预算与独立评估种子。记录每台机器的 GPU、CPU 配额、显存、互联和渲染后端。
2. **分开测布局和流水线。** 第一组将共置、分离、混合都设为 1 分片。第二组在分离和混合下单独改成 2 分片。逐项记录卸载开关，若某方案必须卸载才放得下，应将可行性和额外时间都写入结果。
3. **测稳定速度。** 建议预热后至少取 20 个正常训练迭代，每个条件先做 3 次独立重复，报告中位数、P95 和种子间变化。保存与评估耗时在纯训练统计中单列，在达到目标的总用时中计入。并行阶段可能重叠，直接测整轮墙钟时间。
4. **测学习质量。** 先约定成功阈值、连续达标次数和最大预算，再运行候选配置。分别报告固定样本量、固定时间下的 ID 和 OOD 成功率，以成功次数和总次数保存原始结果。预算内未达标的运行也保留。
5. **选择方案。** 将总 GPU 小时按各时间段预留卡数乘时长累加。在同等达标率下比较总耗时、成本和运行稳定性。真机另记设备占用、有效回合、人工接管分钟数、旧任务回归和策略版本差。

| 记录项 | 建议计算与来源 |
|---|---|
| 整轮吞吐 | 实际推进环境步数 ÷ 整轮秒数。跨回合重置、无效样本和动作块须采用同一计数口径。 |
| 分阶段耗时 | `time/sync_weights`、`time/generate_rollouts`、`time/cal_adv_and_returns`、`time/actor_training`。采样内再看 `time/env/*` 和 `time/rollout/*`。 |
| 达标成本 | 达标前总时长、预留 GPU 小时、环境步数。弹性场景分段求和。 |
| 可靠性 | 各场景成功数 / 试验数、失败类型、恢复后首轮状态、样本版本分布。 |

计时字段依据 [Runner 计时区域](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L680-L747) 和 [日志聚合实现](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/rlinf/runners/embodied_runner.py#L458-L515)。框架的价值最终取决于团队能否用可接受的成本，稳定复现目标任务的效果。建议从一条可恢复的单卡基线出发，再用实际工作负载选择卡组和分片。

## 资料索引与复核记录

| 证据类型 | 可追溯入口 | 本报告采用范围 |
|---|---|---|
| 正式系统论文 | [RLinf，OSDI 2026](https://www.usenix.org/conference/osdi26/presentation/yu-chao) · [DynaRL，OSDI 2026](https://www.usenix.org/conference/osdi26/presentation/wang-yuanqing) | M2Flow、端到端吞吐、动态调度。正式版图表编号优先。 |
| 仿真与外部对照 | [RLinf-VLA v3](https://arxiv.org/abs/2510.06710v3) · [D-VLA v3](https://arxiv.org/abs/2605.13276v3) | 表 I、IV、V 与图 9，外部团队表 1–2。不同协议分别呈现。 |
| 真机与迁移 | [USER v6](https://arxiv.org/abs/2602.07837v6) · [RL-Co v5](https://arxiv.org/abs/2602.12628v5) | 表 III–VI 与四任务两次评估，按实际分母解释。 |
| 工程资料 | [主线快照](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/README.md) · [CLI](https://github.com/RLinf/RLinf/blob/5f0fa979a9da2e75e73cc0f50c112f6ab8528954/docs/source-en/rst_source/reference/cli.rst) · [发布记录](https://github.com/RLinf/RLinf/releases) | 固定快照源码优先于滚动更新的文档示例。 |

本次本地核对包含单卡短跑、断点续训、八卡共置、八卡分离、八卡混合和八卡 OpenVLA-OFT 六组。CLI 预览输出送入 Hydra 组合，检查环境 ID、角色卡组、训练与评估分片、批量整除。MLP 配方的 defaults 缺少显式 `_self_`，Hydra 1.3.2 给出警告并完成组合。完整训练入口的 `--check`、设备发现与显存可行性需在目标环境确认。图解中的切换仅重排配置或切换已发表数据，所有速度读数均有对应来源。
