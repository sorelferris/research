(() => {
  'use strict';

  // A scheme can match more than one hardware family or reset condition.
  const filters = [
    { key: 'hardware', label: '场景与硬件', options: [
      ['single', '单臂工位'], ['dual', '双臂工位'], ['humanoid', '人形机器人'],
      ['mobile', '移动机器人'], ['fleet', '机群']
    ] },
    { key: 'feedback', label: '人工反馈', options: [
      ['demo', '提供动作示范'], ['takeover', '现场接管纠正'],
      ['label', '人工标记成败'], ['auto', '在线反馈自动化']
    ] },
    { key: 'reset', label: '环境复位', options: [
      ['human', '人工复位或恢复'], ['script', '程序自动复位'],
      ['reuse', '沿用上一回合场景'], ['natural', '自然场景或来料'],
      ['unstated', '实施方式未核实']
    ] }
  ];

  const schemes = [
    {
      name: 'HIL-SERL', title: '用接管和奖励学会精密装配', setting: 'Franka 单臂与双臂工位',
      hardware: ['single', 'dual'], feedback: ['demo', 'takeover', 'label'], reset: ['script', 'human'],
      mechanism: '用少量遥操作示范启动策略。机器人尝试装配时，人可以接管。学习器混合示范、接管和自主经验，用成功分类器给出的奖励估计动作价值。',
      inputs: '需要遥操作器、相机和成功分类器的正反例。内存条工位可用脚本复位，USB 抓插工位仍由人复位。',
      materials: '作者公开四项 Franka 配方。内存条指南覆盖位姿标定、20 条示范、奖励分类器以及执行端与学习端。',
      metric: '100/100', metricLabel: '内存条插入成功次数',
      evidence: '训练约 1.5 小时，匹配采集量的在线模仿基线为 29/100。USB 抓插训练约 2.5 小时，结果为 100/100 对 26/100。两项训练时间均另需计入工位搭建和奖励数据准备成本。',
      links: [['论文与主表', 'https://arxiv.org/html/2410.21845v3#S4.SS3'], ['Franka 真机指南', 'https://github.com/rail-berkeley/hil-serl/blob/main/docs/franka_walkthrough.md']]
    },
    {
      name: 'ConRFT', title: '保留视觉语言骨干，更新动作头', setting: 'Franka 单臂工位',
      hardware: ['single'], feedback: ['demo', 'takeover', 'label'], reset: ['script', 'human'],
      mechanism: '保留 Octo 的视觉语言骨干，用示范初始化动作头和价值估计。机器人上线后，人按需纠正，策略依据成功奖励继续改进。',
      inputs: '每项任务准备 20–30 条示范及成功判定用的正反例。开抽屉和启动烤面包机用脚本复位，其他六项用人工复位。',
      materials: '公开任务目录提供拿香蕉的配置。迁移其他任务还要另配环境、相机和标定。',
      metric: '63/160 → 154/160', metricLabel: '八项任务累计成功次数',
      evidence: '从离线初始化到人在环在线训练，每项在各版本上独立测试 20 次。按主表，各项训练耗时 15–90 分钟。累计结果来自八种特定工位任务。',
      links: [['论文与任务配置表', 'https://arxiv.org/html/2502.05450v2'], ['公开任务代码', 'https://github.com/cccedric/conrft/tree/main/examples/experiments']]
    },
    {
      name: 'DSRL', title: '在采样噪声中寻找更可靠的动作', setting: 'DROID / Franka 单臂工位',
      hardware: ['single'], feedback: ['label'], reset: ['human'],
      mechanism: '冻结既有扩散或流策略，另训小型 RL 策略来选择初始噪声，让基础模型更经常生成有效的动作。',
      inputs: '需要能注入初始噪声的策略。π₀ 真机实现还读取模型的视觉语言特征。操作员按键判成败、物理复位并确认继续。',
      materials: '作者的 π₀ 真机仓库含 DROID 运行脚本、人工标记和复位代码，可检查与既有模型的接口是否兼容。',
      metric: '5/20 → 18/20', metricLabel: '启动烤面包机成功次数',
      evidence: '该任务经过 80 个在线回合。放勺子经过 65 回合，从 15/20 到 19/20。选择噪声所能带来的收益依赖基础模型原先能否生成有效动作。',
      links: [['论文与真机实验', 'https://arxiv.org/html/2506.15799v2'], ['真机运行脚本', 'https://github.com/nakamotoo/dsrl_pi0/blob/main/examples/scripts/run_real.sh'], ['标记与复位代码', 'https://github.com/nakamotoo/dsrl_pi0/blob/main/examples/train_utils_real.py#L194']]
    },
    {
      name: 'TIDE', title: '在同一班次用人工纠正更新策略', setting: '双臂 UR5e 工位',
      hardware: ['dual'], feedback: ['takeover', 'label'], reset: ['unstated'],
      mechanism: '将人工确认成功的回合拆为动作片段，标记由人还是策略执行，与历史数据混合做在线监督训练。每累计五个已确认回合发布一次权重，下一回合开始时切换。',
      inputs: '操作员需要能在出错时接手，并确认最终是否成功。论文将复位计入用时，各任务具体如何复位未核实。',
      materials: '作者项目提供方法和演示，论文给出执行端、记录端、学习端的协议。专用真机训练仓库尚待核实。',
      metric: '65.0% → 80.0%', metricLabel: '钻头插入的里程碑进度分',
      evidence: '去除与保留动作来源标签得到上述进度分。与集中训练相比，四项任务各测 20 次，在线更新只多成功 0、1、1、2 次。训练 3B 模型使用八张 H100。',
      links: [['论文与对照实验', 'https://arxiv.org/html/2610.29264#S4.SS2'], ['作者项目与演示', 'https://logosintelligencelab.github.io/TIDE/']]
    },
    {
      name: 'RAPID', title: '从黑盒教师蒸馏，再用真机强化学习', setting: 'LimX Oli 人形机器人',
      hardware: ['humanoid'], feedback: ['demo', 'takeover'], reset: ['unstated'],
      mechanism: '先在离线数据上蒸馏教师，再让教师为学生实际遇到的状态提供动作。最后用真机自主与接管轨迹做片段级隐式 Q 学习，提高有利动作的训练权重。',
      inputs: '需要可查询的教师、示范和现场接管。取果教师微调已用 260 条示范。后训练计入环境复位时间，物理复位的具体分工未核实。',
      materials: '作者公开了蒸馏与强化学习流程和真机演示，专用真机训练代码尚待核实。',
      metric: '18/27 → 24/27', metricLabel: '等交互预算下的取果成功次数',
      evidence: '比较从同一蒸馏版本出发的在线模仿与强化学习。挂杯从 13/20 到 16/20。每项约 0.73–1.00 小时的后训练时长不含教师微调和最终评测。',
      links: [['论文与等预算消融', 'https://arxiv.org/html/2611.41658v1#S5.SS2.SSS4'], ['作者真机演示', 'https://song-kun.github.io/RAPID/']]
    },
    {
      name: 'WISER-RL', title: '让视觉语言模型接手不确定的动作', setting: 'SO-101 单臂工位',
      hardware: ['single'], feedback: ['demo', 'auto'], reset: ['human'],
      mechanism: '从单条示范启动。候选动作分歧大时，视觉语言模型结合检索到的经验接管。采集与回放交替进行，最后关闭辅助，用自主回合继续 PPO 更新。',
      inputs: '每项任务一条人工示范。操作员在真机回合间复位，设备异常也需人工处理。',
      materials: '原论文提供阶段设计、SO-101 设置和分阶段评测。作者的真机训练仓库尚待核实。',
      metric: '5/20 → 15/20 → 20/20', metricLabel: '叠 C 形积木的成功次数',
      evidence: '依次为初始模仿、最佳离线版本和最终自主测试。香蕉与红椒装篮为 6/20、17/20、20/20。最终两项各测 20 次，不能据此估算长期无人运行时长。',
      links: [['论文、真机协议与表 2', 'https://arxiv.org/html/2611.34043v1#S4.SS4']]
    },
    {
      name: 'FIND', title: '把上一个回合的现场留给下一道任务', setting: 'Franka Panda 单臂工位',
      hardware: ['single'], feedback: ['demo', 'auto'], reset: ['reuse', 'human'],
      mechanism: '把八项操作配成可逆任务对。视觉语言模型据前后图像判断结果和下个可做的任务。冻结 π₀.₅，用离策略 RL 从真机交互中学习小幅动作修正。',
      inputs: '需要事先采集示范，并允许系统调整练习顺序。掉落、物体难以分开或超出可达区时，仍需人恢复场景。',
      materials: '作者公开 Franka 接口、策略服务与训练入口，可检查可行任务筛选、奖励和残差学习如何连接。',
      metric: '55.0% → 71.9%', metricLabel: '八任务独立人工评测平均成功率',
      evidence: '一次代表性 6 小时训练中，456 回合有 426 个无需人工恢复，最长连续自主运行 48 分钟。这个比例描述复位负担，任务成功另行评测。',
      links: [['论文与运行统计', 'https://arxiv.org/html/2609.32069v2#S4'], ['作者训练仓库', 'https://github.com/FangYzzz/FIND']]
    },
    {
      name: 'ENPIRE', title: '让程序智能体在可复位工位反复做实验', setting: '双臂 YAM 工位与并行机群',
      hardware: ['dual', 'fleet'], feedback: ['auto'], reset: ['script'],
      mechanism: '编程智能体提出技能程序、算法或配置修改，把候选版本送上真机，用传感反馈和失败日志评估，然后决定保留哪一版。',
      inputs: '先由人和智能体设计并验证成功判定、运动边界和自动复位。扩大实验需要多个接口一致的物理工位。',
      materials: '作者公开代码、工位安装说明与环境模块，可检查自动验收和复位的适用条件。',
      metric: '超过 1.5 小时 → 约 40 分钟', metricLabel: '插销成功率接近满分的用时',
      evidence: '对照从一台真机扩到八台，每台配一个智能体。减少的是墙钟时间，所占机器人和并行推理资源随之增加。',
      links: [['论文与并行实验', 'https://arxiv.org/html/2606.19980v2#S3.SS3'], ['代码与工位安装', 'https://github.com/NVlabs/ENPIRE']]
    },
    {
      name: 'CEL', title: '用失败状态检索其他机器的成功片段', setting: 'AgiBot G2 双臂机群',
      hardware: ['dual', 'fleet'], feedback: ['label'], reset: ['human'],
      mechanism: '定位失败前的视觉和关节状态，从机群经验中检索相似处境的成功动作，提高这些片段的抽样权重，再以监督训练更新共享策略。',
      inputs: '初始策略经示教与接管训练。随后 FERT 阶段由人标成败、复位。用于更新的动作由机器人自主产生。',
      materials: '官方技术文档介绍 CEL，项目指向 RLinf 通用框架。96 台机器实验所用的专用 FERT 训练入口尚待核实。',
      metric: '64.2% → 86.7%', metricLabel: '16 机手机包装的成功率',
      evidence: '固定机群规模，比较均匀抽成功样本与失败引导检索。96 机数据训练后，在两台未参与采集的同型号机器人上成功 118/120 次。八台设置的部分任务出现退步。',
      links: [['论文与规模消融', 'https://arxiv.org/html/2610.25736v3#S4'], ['官方技术文档', 'https://rlinf.readthedocs.io/en/latest/rst_source/resources/publications/cel.html']]
    },
    {
      name: 'LWD', title: '让多台机器人共同更新一份策略', setting: '16 台 AgiBot G1 双臂机器人',
      hardware: ['dual', 'fleet'], feedback: ['demo', 'takeover'], reset: ['unstated'],
      mechanism: '从离线 RL 策略开始，将机群收集的自主、失败和人工接管轨迹合入经验回放。中心学习器更新共享策略，每 50 个训练步向机器人广播新权重。',
      inputs: '需要离线示教、现场接管和有区分度的回报。论文描述物体姿态与场景初始化的变化，逐任务的复位分工尚未核实。',
      materials: '作者公开实验协议、数据交换流程和真机演示。专用训练仓库尚待核实。',
      metric: '0.88 → 0.95', metricLabel: '从离线 RL 到在线 RL 的八任务平均分',
      evidence: '示教微调为 0.76，机群在约四小时内采集约 60 机器人小时。总分混合二值成败与长任务分步得分，不能直接换算为订单成功率。',
      links: [['论文与表 I', 'https://arxiv.org/html/2605.00416v4#S5'], ['作者项目与演示', 'https://learning-while-deploying.github.io/']]
    },
    {
      name: 'LaND', title: '用接管记录改善人行道规划', setting: '室外轮式移动机器人',
      hardware: ['mobile'], feedback: ['takeover'], reset: ['human'],
      mechanism: '用监督员的接管记录学习未来需要接手的可能性，规划器据此选择风险较低的轨迹。进入新路线后，先行驶收集数据，微调后再跑同一路线。',
      inputs: '需要能及时接管并把车带回可行区域的监督员。初始数据包含 6 小时、17.4 公里和 1,926 次接管。',
      materials: '作者公开项目、现场演示、数据与训练评测代码，可按路线分别计算接管间距。',
      metric: '101.2 米 → 218.3 米', metricLabel: '同一条新路线上的平均接管间距',
      evidence: '来自 1.3 公里路线微调前后的重跑。另一条未见路线用于单独检验泛化。同路改善还需跨季节、跨班次的数据检验是否保持。',
      links: [['论文表 I、II', 'https://arxiv.org/pdf/2010.04689#page=6'], ['数据与训练代码', 'https://github.com/gkahn13/LaND']]
    },
    {
      name: 'RLS', title: '把按周更新接进办公楼分拣', setting: '办公楼移动操作机群',
      hardware: ['mobile', 'fleet'], feedback: ['label'], reset: ['human', 'natural'],
      mechanism: '训练室与办公楼两路回流经验。系统按周混合历史与新增数据训练 PI-QT-Opt，筛选新版本后部署，同时记录物品原属哪个桶以判定分拣结果。',
      inputs: '训练室人工打乱物品、查看图像标注成败。办公楼由员工自然投放垃圾，现场供给与训练室复位条件不同。',
      materials: '论文及作者项目给出采集、人工标注、版本筛选和称重评测流程，并展示实地视频。',
      metric: '53%、52%、39%', metricLabel: '三个观测期作业后错投垃圾重量的降幅',
      evidence: '23 台机器人服务三栋楼的 30 个站点，14 个月约 3.25 万个现场回合。三个数均为各期作业前后称重对照，客流与垃圾构成也随时间变化。',
      links: [['长期部署与表 I', 'https://arxiv.org/html/2305.03270#S6.SS5'], ['作者项目与视频', 'https://rl-at-scale.github.io/']]
    },
    {
      name: 'LoopEngine', title: '用同一布局的多次尝试学习成败差异', setting: 'Franka 单臂与双臂 PiPER 工位',
      hardware: ['single', 'dual'], feedback: ['demo', 'label'], reset: ['human'],
      mechanism: '每轮先模仿成功轨迹，再比较同一布局下本轮与上一轮的成败，调整动作生成策略。真机实验进行两轮，每次将新版本发回机器人采集下一批数据。',
      inputs: '两种平台均从每项 100 条人工示范启动。操作员在每次尝试前手动摆好物体，结束后判定成败。两轮合计每项采集 Franka 60 次、PiPER 20 次。',
      materials: '公开仓库包含算法实现和 RoboTwin 脚本。论文附录 D 单列两种真机的硬件、布局、验收标准及采集预算。',
      metric: '48.2% → 72.0%', metricLabel: 'Franka 四任务平均成功率',
      evidence: '各法从同一示范微调版本起步，交互预算相同。每种子每任务测试 50 次，共三种子。Q-Planning 平均为 57.8%，其中插管与 LoopEngine 都是 39.3%。共享四任务策略的实验另在 PiPER 上开展。',
      links: [['真机结果与表 3', 'https://arxiv.org/html/2612.06147v1#S4.SS4'], ['两轮采集协议', 'https://arxiv.org/html/2612.06147v1#A4'], ['作者代码', 'https://github.com/BofangJia/LoopEngine']]
    },
    {
      name: 'NeuRobot', title: '从机器人自己选定并完成的任务中学习', setting: 'Piper 单臂工位',
      hardware: ['single'], feedback: ['auto'], reset: ['unstated'],
      mechanism: '视觉语言模型结合现场与宽泛目标提出任务，再根据时序画面两次判断是否完成。真机仅用验收成功的轨迹做监督微调，新策略进入下一轮练习。论文的 GRPO 强化学习实验在仿真中进行。',
      inputs: '从已微调的 π₀.₅ 启动，自练过程无需额外动作示范或人工成败标注，终评由人判定。方法假设环境能复位，真机复位所需人力未披露。',
      materials: '论文附录给出任务生成和验收提示词、真机练习流程与测试协议。作者项目展示了实例。核查时公开仓库仅含说明、许可证和标识图。',
      metric: '55.32% → 74.42%', metricLabel: '八项真机任务等权平均成功率',
      evidence: '每版共评测 134 次，各任务分母为 13、15 或 25。换物体、容器或数量等四种新场景各测 15 次，平均成功率由 46.67% 升至 56.67%。',
      links: [['表 3 与新场景评测', 'https://arxiv.org/html/2612.10197v1#S4.SS3'], ['评测分母', 'https://arxiv.org/html/2612.10197v1#A3'], ['项目与演示', 'https://metarobo.github.io/NeuRobot/']]
    },
    {
      name: 'PIVOT', title: '从失败动作中学习，并限制每轮改动', setting: '双臂 YAM 与 UR 工位',
      hardware: ['dual'], feedback: ['demo', 'takeover'], reset: ['unstated'],
      mechanism: '以 π₀.₅ 为基础，每轮收集自主尝试与人工纠正，根据终局成败估计动作片段的价值。提高有利动作的生成概率，同时参照上版策略限制对不利动作的排斥幅度。更新后再上机。',
      inputs: '叠衣起点含 254 条示范和 115 个纠正回合，后三轮再收集 71、76、63 个纠正回合。纸盒在 200 条示范之后两轮只增添自主轨迹。现场复位方式未核实。',
      materials: '作者项目给出双臂演示，论文提供每轮数据量、算法伪代码与更新参数。核查时未找到作者公开的专用训练仓库。',
      metric: '56.2 → 70.9 件/小时', metricLabel: '三轮后叠衣工位的吞吐量',
      evidence: '扎带成功率由 49% 升至 86%。在同批采集数据下，扎带的 HG-DAgger 和 RECAP 分别为 51% 和 55%。统一三任务策略另用汇总数据训练一轮，叠衣达到 67.2 件/小时。',
      links: [['实验与等预算对照', 'https://arxiv.org/html/2612.13002v1#S3.SS2'], ['逐轮人工与自主数据', 'https://arxiv.org/html/2612.13002v1#S6.SS7'], ['作者项目', 'https://linshey.com/pivot/']]
    },
    {
      name: 'DEPO', title: '换工位后用旧示范引导真机探索', setting: 'Franka FR3 单臂工位',
      hardware: ['single'], feedback: ['demo', 'label'], reset: ['human'],
      mechanism: '先用原工位示范训练 π₀.₅、动力学和价值模型。在新工位，模型预测不同候选动作的后果，指导机器人探索，并用新经验继续更新。最终测试由策略单独执行。',
      inputs: '原工位每任务 50 条成功遥操作示范。新工位改变障碍、目标位置与朝向，全程无需再示范，但操作员仍逐回合复位并标记成败。',
      materials: '作者项目列出真机布置、训练录像和每种方法的评测分母，论文给出更新算法。截至核查时未找到真机训练代码。',
      metric: '29/30 与 22/30', metricLabel: '碗碟架装载、插座插入的最终成功次数',
      evidence: '新工位起始策略成功率接近零。碗碟架训练 180 回合、75 分钟，同预算 Q-VGM 为 17/30。插座训练 95 回合、54 分钟，Q-VGM 为 4/30。两项时间包含复位。效果依赖旧动力学对新环境仍有预测力。',
      links: [['真机图 4c 与局限', 'https://arxiv.org/html/2612.15351v1#S6.SS2'], ['作者录像与评测计数', 'https://um-arm-lab.github.io/DEPO/']]
    },
    {
      name: 'Live Imitation', title: '从第一段纠正开始学，遇到精度瓶颈再加残差', setting: '两台 WidowX AI 与三路相机',
      hardware: ['dual'], feedback: ['takeover','label'], reset: ['human'],
      mechanism: '人随时纠正，学习端在机器人执行的同时做模仿更新。穿针实验在第 30 分钟冻结基础策略，利用已有回放训练残差策略，直接微调基础动作。',
      inputs: '操作员纠正动作、复位并补充耗材。强化学习分支另需回合结果。官方教程列出三踏键和双 A40 的示例配置。',
      materials: '作者提供在线模仿、IDQL 和残差学习器及双臂工位教程。先在自己的机器人上对齐相机时序和动作单位。',
      metric: '2/16 与 10/16', metricLabel: '穿针再练半小时，继续模仿与保留回放的残差 RL',
      evidence: '四组共享同一模仿起点。若保留基础策略但清空回放，残差 RL 只有约 3/16。计数由论文取整百分比换算，单项结果不能预测其他技能的增益。',
      links: [['穿针图 8','https://arxiv.org/html/2612.16126v1#S4.F8'],['真机教程','https://github.com/Aneeshers/live-imitation/blob/master/docs/TUTORIAL.md']]
    },
    {
      name: 'REMA', title: '让偏离正常动作的失败承担更大代价', setting: 'A1 与 Franka FR3 单臂工位',
      hardware:['single'],feedback:['demo','takeover'],reset:['unstated'],
      mechanism:'把轨迹按运动进度重采样，用低频信息刻画成功示范。保留成功奖励，给偏离参考分布的失败动作逐步加小额惩罚，让价值模型区分不同的失败。',
      inputs:'需要成功轨迹、干预设备和可靠的终局判定。多种操作路径并存时，先复核会不会惩罚新颖但有潜力的动作。',
      materials:'作者提供训练入口与按控制步计量干预的实现。论文分别报告从头在线训练和从 Cal-QL 起步的微调。',
      metric:'62.5% → 80.6%',metricLabel:'四项任务汇总，自主成功率对比 HIL-SERL',
      evidence:'等时训练下，人工干预比例从 60.8% 降至 29.9%。该比例按控制步统计。另做的预训练插管微调中，三次训练后每 20 次平均成功 19 次，标准差 1 次。',
      links:[['图 7 和表 I','https://arxiv.org/html/2612.05844v1#S6.SS2'],['公开代码','https://github.com/wkguo/REMA_robot']]
    },
    {
      name: 'ASRC', title: '让一台真机与多路仿真共同更新策略', setting: 'Franka FR3 与 ManiSkill',
      hardware:['single'],feedback:['demo','label','auto'],reset:['human'],
      mechanism:'真机与仿真异步采集，按采样版本和数据新鲜度取样。用带延迟修正的 PPO 学习共享策略，同时约束每批真机样本的比例。',
      inputs:'需要匹配的仿真场景，训练仍需人工复位。插销看末端位姿，抓放与倒珠由不知方法的操作员判定并可终止回合。训练时无需人工给纠正动作。',
      materials:'论文附录列出配置，底座 RLinf 公开。复现仍要准备真机标定、仿真任务和具体采样调度。',
      metric:'33/40 → 39/40',metricLabel:'插销，真机单独训练与混合训练的 π₀.₅ 残差策略',
      evidence:'这里取附录单次训练的结果。论文主实验对插销重复训练，其他任务重复数有限。仿真并发提高更新频率，收益取决于真机供样速度。',
      links:[['异步吞吐表 II','https://arxiv.org/html/2612.16584v1#S4.T2'],['真机表 IX','https://arxiv.org/html/2612.16584v1#S6.T9'],['人力与局限','https://arxiv.org/html/2612.16584v1#S5'],['RLinf 框架','https://github.com/RLinf/RLinf']]
    },
    {
      name:'Offline to Online',title:'利用实测速度修正旧地图',setting:'Warthog 室外轮式移动机器人',
      hardware:['mobile'],feedback:['auto'],reset:['natural'],
      mechanism:'把实测速度与旧地图预测相减，用高斯过程传播到相似地貌。路线走廊内的变化持续且足够可信时，重新求解全局路线。更新对象是通行代价地图。',
      inputs:'需要定位、旧地图先验、实测行驶速度与可改道的全局规划器。实测过程中操作员仍会介入。没有反复重置物体的要求。',
      materials:'原文给出全局代价更新、触发条件及两处外场的四组结果。可先用本地历史轨迹回放，检查更新能否赶在最后一个可用岔口前生效。',
      metric:'少 229 秒，多 33 秒',metricLabel:'相对静态先验，跑道与越野路线分别节省和增加的用时',
      evidence:'跑道从 697 秒降至 468 秒，越野从 539 秒升至 572 秒。每地每法仅一次。外场的路线差异不能用来估计一个普遍平均增益。',
      links:[['外场对照表 II','https://arxiv.org/html/2612.04979v1#S5.SS2'],['重规划条件','https://arxiv.org/html/2612.04979v1#S3.SS3']]
    }
  ];

  const styles = `
    #catalog-app { --cat-ink:#172c2d; --cat-accent:#00685e; --cat-muted:#516760; --cat-line:#d4dfda; --cat-tint:#ecf5f1; color:var(--cat-ink); }
    #catalog-app *, #catalog-app *::after { box-sizing:border-box; }
    #catalog-app .cat-shell { width:100%; min-width:0; text-align:left; font-family:inherit; }
    #catalog-app :is(button,select,a):focus-visible { outline:3px solid #007e70; outline-offset:3px; }
    #catalog-app .cat-filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) auto; gap:16px; align-items:end; }
    #catalog-app .cat-control { position:relative; display:grid; min-width:0; gap:7px; color:var(--cat-ink); font-size:.88rem; font-weight:650; }
    #catalog-app .cat-control::after { content:""; pointer-events:none; position:absolute; right:16px; bottom:20px; height:7px; width:7px; border:solid var(--cat-accent); border-width:0 1.5px 1.5px 0; transform:rotate(45deg); }
    #catalog-app .cat-control select { -webkit-appearance:none; appearance:none; display:block; width:100%; height:46px; padding:0 37px 0 14px; border:1px solid #aebfb7; border-radius:9px; background:#fff; color:var(--cat-ink); font:inherit; font-size:.95rem; cursor:pointer; }
    #catalog-app .cat-control select:has(option:checked:not([value=""])) { border-color:var(--cat-accent); color:var(--cat-accent); background:var(--cat-tint); }
    #catalog-app .cat-clear { display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:5px 12px; border:0; border-radius:7px; margin:0; background:transparent; color:var(--cat-accent); font:inherit; font-weight:650; font-size:.9rem; white-space:nowrap; cursor:pointer; }
    #catalog-app .cat-clear:hover { background:var(--cat-tint); }
    #catalog-app .cat-status { margin:22px 0 12px; font-size:.9rem; line-height:1.5; color:var(--cat-muted); }
    #catalog-app .cat-panel { display:grid; grid-template-columns:minmax(205px,.72fr) minmax(0,1.68fr); gap:21px; align-items:start; }
    #catalog-app .cat-options { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; align-content:start; min-width:0; }
    #catalog-app .cat-choice { position:relative; display:block; width:100%; min-height:45px; border:1px solid var(--cat-line); border-radius:9px; padding:7px 8px; margin:0; color:var(--cat-ink); background:#fff; font:inherit; font-size:clamp(.78rem,1.05vw,.95rem); font-weight:620; line-height:1.2; cursor:pointer; text-align:center; }
    #catalog-app .cat-choice:hover { border-color:var(--cat-accent); }
    #catalog-app .cat-choice[aria-pressed=true] { background:var(--cat-accent); border-color:var(--cat-accent); color:#fff; }
    #catalog-app .cat-detail { min-width:0; padding:clamp(18px,2.2vw,29px); background:white; border:1px solid #bbccc4; border-radius:12px; color:var(--cat-ink); }
    #catalog-app .cat-setting { margin:0 0 5px; font-size:.83rem; line-height:1.52; font-weight:600; color:var(--cat-muted); }
    #catalog-app .cat-name { margin:0; font-family:inherit; font-size:clamp(1.2rem,1.9vw,1.65rem); line-height:1.43; font-weight:710; color:var(--cat-ink); text-wrap:pretty; }
    #catalog-app .cat-name b { font-weight:740; color:var(--cat-accent); margin-right:.45em; }
    #catalog-app .cat-mechanism { margin:12px 0 18px; font-size:.95rem; line-height:1.75; }
    #catalog-app .cat-result { border-left:3px solid #d4703b; background:#faf3e9; padding:12px 15px; border-radius:0 8px 8px 0; }
    #catalog-app .cat-number { display:block; color:#724422; font-size:clamp(1.2rem,2.05vw,1.75rem); font-weight:700; line-height:1.35; font-variant-numeric:tabular-nums; }
    #catalog-app .cat-metric-label { display:block; margin-top:4px; color:#614c3f; font-size:.83rem; line-height:1.45; }
    #catalog-app .cat-facts { display:grid; gap:12px; margin:18px 0 0; }
    #catalog-app .cat-facts div { display:grid; grid-template-columns:6.25em minmax(0,1fr); gap:9px; }
    #catalog-app .cat-facts dt, #catalog-app .cat-facts dd { margin:0; font-size:.9rem; line-height:1.7; }
    #catalog-app .cat-facts dt { color:var(--cat-muted); font-weight:650; }
    #catalog-app .cat-facts dd { color:var(--cat-ink); }
    #catalog-app .cat-links { display:flex; flex-wrap:wrap; gap:2px 17px; border-top:1px solid var(--cat-line); padding-top:10px; margin-top:16px; }
    #catalog-app .cat-links a { display:inline-flex; align-items:center; gap:4px; padding:5px 0; min-height:30px; font-size:.87rem; font-weight:650; color:var(--cat-accent); line-height:1.45; text-decoration:underline; text-underline-offset:3px; }
    #catalog-app .cat-links a span { font-size:.9em; }
    #catalog-app .cat-empty { padding:26px 20px; border:1px dashed #aebfb7; background:#f6f9f7; border-radius:12px; text-align:center; }
    #catalog-app .cat-empty p { margin:0 0 6px; color:var(--cat-ink); }
    #catalog-app .cat-shell [hidden] { display:none!important; }
    @media(max-width:760px) {
      #catalog-app .cat-panel { grid-template-columns:1fr; gap:14px; }
      #catalog-app .cat-options { grid-template-columns:repeat(4,minmax(0,1fr)); }
      #catalog-app .cat-filters { grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
      #catalog-app .cat-filters>.cat-clear { grid-column:1/-1; justify-self:end; margin-bottom:-6px; }
      #catalog-app .cat-status { margin-top:12px; }
    }
    @media(max-width:540px) {
      #catalog-app .cat-filters { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px 9px; }
      #catalog-app .cat-filters>.cat-clear { grid-column:auto; justify-self:start; margin:0; }
      #catalog-app .cat-control { font-size:.8rem; }
      #catalog-app .cat-control select { padding-left:10px; font-size:.84rem; }
      #catalog-app .cat-options { grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; }
      #catalog-app .cat-choice { min-height:43px; font-size:.85rem; }
      #catalog-app .cat-facts { gap:13px; }
      #catalog-app .cat-facts div { grid-template-columns:1fr; gap:1px; }
      #catalog-app .cat-name b { display:block; margin:0 0 2px; }
    }
  `;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = 'cat-' + className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function button(className, content) {
    const node = element('button', className, content);
    node.type = 'button';
    return node;
  }

  function mount() {
    const app = document.getElementById('catalog-app');
    if (!app || app.querySelector('.cat-shell')) return;
    const stylesheet = document.createElement('style');
    stylesheet.textContent = styles;
    document.head.append(stylesheet);

    const shell = element('div', 'shell');
    const controls = element('div', 'filters');
    const selects = new Map();
    for (const filter of filters) {
      const label = element('label', 'control');
      const select = element('select');
      for (const [value, text] of [['', '全部'], ...filter.options]) {
        const option = element('option', '', text);
        option.value = value;
        select.append(option);
      }
      select.id = 'cat-filter-' + filter.key;
      const labelText = element('span', '', filter.label);
      labelText.id = select.id + '-label';
      select.setAttribute('aria-labelledby', labelText.id);
      label.append(labelText, select);
      controls.append(label);
      selects.set(filter.key, select);
    }

    const clear = button('clear', '清空筛选');
    controls.append(clear);
    const status = element('p', 'status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    const panel = element('div', 'panel');
    const choices = element('div', 'options');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', '选择方案');
    const detail = element('article', 'detail');
    detail.id = 'cat-scheme-detail';
    detail.setAttribute('aria-labelledby', 'cat-scheme-title');
    const empty = element('div', 'empty');
    const restore = button('clear', '查看全部方案');
    empty.append(element('p', '', '可以放宽一个条件，或重新查看全部方案。'), restore);
    panel.append(choices, detail);
    shell.append(controls, status, panel, empty);
    app.replaceChildren(shell);

    let selected = schemes[0];
    function showDetail(scheme) {
      selected = scheme;
      const heading = element('h3', 'name');
      heading.id = 'cat-scheme-title';
      heading.append(element('b', '', scheme.name), document.createTextNode(' ' + scheme.title));
      const metric = element('div', 'result');
      metric.append(element('strong', 'number', scheme.metric), element('span', 'metric-label', scheme.metricLabel));
      const facts = element('dl', 'facts');
      for (const [label, value] of [
        ['对照与局限', scheme.evidence], ['前置与人工', scheme.inputs], ['可接入材料', scheme.materials]
      ]) {
        const row = element('div');
        row.append(element('dt', '', label), element('dd', '', value));
        facts.append(row);
      }
      const sourceLinks = element('div', 'links');
      for (const [label, url] of scheme.links) {
        const link = element('a', '', label);
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        sourceLinks.append(link);
      }
      detail.replaceChildren(element('p', 'setting', scheme.setting), heading,
        element('p', 'mechanism', scheme.mechanism), metric, facts, sourceLinks);
      for (const choice of choices.children) {
        choice.setAttribute('aria-pressed', String(choice.textContent === scheme.name));
      }
    }

    function filterResults() {
      const results = schemes.filter(scheme => filters.every(({key}) => {
        const value = selects.get(key).value;
        return !value || scheme[key].includes(value);
      }));
      choices.replaceChildren();
      for (const scheme of results) {
        const choice = button('choice', scheme.name);
        choice.setAttribute('aria-controls', detail.id);
        choice.addEventListener('click', () => showDetail(scheme));
        choices.append(choice);
      }
      const filtered = [...selects.values()].some(select => select.value !== '');
      status.textContent = filtered ? '匹配 ' + results.length + ' / ' + schemes.length + ' 个方案' : '全部 ' + schemes.length + ' 个方案';
      panel.hidden = results.length === 0;
      empty.hidden = results.length > 0;
      if (results.length) showDetail(results.includes(selected) ? selected : results[0]);
      else detail.replaceChildren();
    }

    function resetFilters() {
      for (const select of selects.values()) select.value = '';
      filterResults();
    }
    for (const select of selects.values()) select.addEventListener('change', filterResults);
    clear.addEventListener('click', resetFilters);
    app.addEventListener('fieldguide:select-scheme', event => {
      const scheme = schemes.find(item => item.name === event.detail);
      if (!scheme) return;
      resetFilters();
      showDetail(scheme);
    });
    restore.addEventListener('click', () => {
      resetFilters();
      selects.get('hardware').focus();
    });
    filterResults();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, {once:true});
  } else {
    mount();
  }
})();
