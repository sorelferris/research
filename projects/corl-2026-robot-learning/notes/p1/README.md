# CoRL 2026 · P1 论文逐篇精读

[返回专题](../../README.md) · [101 篇论文简读](../paper-index.md) · [P0 全文精读](../p0/README.md) · [原始清单](https://www.fracturedplane.com/blog/2026/11/10/CoRL2026-Reading-List.html)

原清单共有 **45 篇 P1**。其中 **44 篇已完成全文精读**，按原主题排列。每篇笔记说明方法如何运行、实验与谁比较、结论在哪些条件下成立，以及复现需要哪些数据和设置。**1 篇待全文核对**，见 RL 算法与探索小节。

共内嵌 **412 张原论文图表**。另有 169 处以图号和页码定位，可到论文中查看完整上下文。下表给出会议条目与所读预印本的链接。

## 世界模型与世界动作模型 · 9 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [MERL · 根据模拟误差决定哪些想象轨迹可用于后训练](Robotics/merl/merl.md) | [OpenReview](https://openreview.net/forum?id=0PThTAIwPD) · [arXiv v1](https://arxiv.org/abs/2610.16517v1) | 11 | 3 |
| [CMPO · 一次预测整段动力学以训练动作块策略](Robotics/cmpo/cmpo.md) | [OpenReview](https://openreview.net/forum?id=dngZLI0SlV) · [arXiv v1](https://arxiv.org/abs/2610.14564v1) | 7 | 3 |
| [AIM · 用动作影响力挑选训练世界模型的交互](Robotics/aim/aim.md) | [OpenReview](https://openreview.net/forum?id=OOCwc3Dn5d) · [arXiv v1](https://arxiv.org/abs/2610.27387v1) | 9 | 5 |
| [WoVR · 缩短想象轨迹的误差传播距离](Robotics/wovr/wovr.md) | [OpenReview](https://openreview.net/forum?id=QHIz2k4E88) · [arXiv v3](https://arxiv.org/abs/2602.13977v3) | 9 | 3 |
| [DMO · 用全局视频模型模拟，用局部模型求策略梯度](Robotics/coupled-world-models/coupled-world-models.md) | [OpenReview](https://openreview.net/forum?id=zDGliNPeBL) · [arXiv v3](https://arxiv.org/abs/2602.06219v3) | 11 | 1 |
| [PlayWorld · 用机器人自主练习训练能识别失败的世界模型](Robotics/playworld/playworld.md) | [OpenReview](https://openreview.net/forum?id=HATezFmdN5) · [arXiv v3](https://arxiv.org/abs/2603.09030v3) | 7 | 5 |
| [HWM · 在共享潜空间中分层规划视觉子目标](Robotics/hwm/hwm.md) | [OpenReview](https://openreview.net/forum?id=Zts11nHGLq) · [arXiv v3](https://arxiv.org/abs/2604.03208v3) | 16 | 2 |
| [Light-WAM · 将未来视频监督与动作推理的开销分开](Robotics/light-wam/light-wam.md) | [OpenReview](https://openreview.net/forum?id=kB0KO1Wife) · [arXiv v1](https://arxiv.org/abs/2606.08242v1) | 6 | 6 |
| [PLaW-VLA · 先预测未来状态特征，再生成动作](Robotics/plaw-vla/plaw-vla.md) | [OpenReview](https://openreview.net/forum?id=GMAZdF34n5) · [arXiv v1](https://arxiv.org/abs/2610.12285v1) | 8 | 5 |

## 从人类视频学习 · 9 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [Ego2Robot · 将第一人称视频转成多本体预训练数据](Robotics/ego2robot/ego2robot.md) | [OpenReview](https://openreview.net/forum?id=JV472m0zgq) · [arXiv v1](https://arxiv.org/abs/2608.02580v1) | 12 | 0 |
| [RoboReel · 在同一任务和干扰条件下评测从人类示范学习](Robotics/roboreel/roboreel.md) | [OpenReview](https://openreview.net/forum?id=SMBnET3Mz9) · [arXiv v4](https://arxiv.org/abs/2609.08209v4) | 8 | 4 |
| [PRISM · 将四段真实搬运视频扩为人形机器人可学的接触轨迹](Robotics/prism/prism.md) | [OpenReview](https://openreview.net/forum?id=uZalcCyrVl) · [arXiv v1](https://arxiv.org/abs/2609.38172v1) | 5 | 7 |
| [WAM-TTT · 让人类示范在部署时更新世界动作模型的快速记忆](Robotics/wam-ttt/wam-ttt.md) | [OpenReview](https://openreview.net/forum?id=oX3ErTz3rv) · [arXiv v3](https://arxiv.org/abs/2607.06988v3) | 7 | 2 |
| [LUCID · 从人类录像预测短时意图，再交给不同机械手跟踪](Robotics/lucid/lucid.md) | [OpenReview](https://openreview.net/forum?id=QsmD0Pq7uP) · [arXiv v1](https://arxiv.org/abs/2606.11628v1) | 11 | 3 |
| [ACE-Ego · 在相机坐标系中联合学习人手与机器人的动作](Robotics/ace-ego/ace-ego.md) | [OpenReview](https://openreview.net/forum?id=aTDKKvOg7W) · [arXiv v1](https://arxiv.org/abs/2606.17200v1) | 12 | 2 |
| [HARP-VLA · 用少量配对示范对齐人机视觉与潜动作](Robotics/harp-vla/harp-vla.md) | [OpenReview](https://openreview.net/forum?id=ghx1d6PQUR) · [arXiv v2](https://arxiv.org/abs/2605.31234v2) | 8 | 4 |
| [HuRo · 把异构人类视频转成机器人外观与动作监督](Robotics/huro/huro.md) | [OpenReview](https://openreview.net/forum?id=vQmF2cR04D) · [arXiv v5](https://arxiv.org/abs/2609.10706v5) | 10 | 2 |
| [The Imitator Game · 把复现轨迹与理解示范意图区分开](Robotics/imitator-game/imitator-game.md) | [OpenReview](https://openreview.net/forum?id=qH1h7UkK0k) · [arXiv v1](https://arxiv.org/abs/2608.22301v1) | 11 | 1 |

## 视觉–语言–动作模型（VLA）与通用策略 · 8 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [ELASTIC · 根据机器人状态分配去噪步数和动作候选](Robotics/elastic/elastic.md) | [OpenReview](https://openreview.net/forum?id=wXv81vB0Xt) · [arXiv v1](https://arxiv.org/abs/2606.31132v1) | 10 | 2 |
| [MAESTRO · 让编程代理根据执行反馈组合机器人模块](Robotics/maestro/maestro.md) | [OpenReview](https://openreview.net/forum?id=BxW31Dilgn) · [arXiv v3](https://arxiv.org/abs/2511.00917v3) | 10 | 2 |
| [OmniGuide · 用三维能量场引导通用策略采样](Robotics/omniguide/omniguide.md) | [OpenReview](https://openreview.net/forum?id=PEWWDUL10X) · [arXiv v2](https://arxiv.org/abs/2603.10052v2) | 7 | 5 |
| [PRTS · 让视觉语言动作预训练学习目标可达性](Robotics/prts/prts.md) | [OpenReview](https://openreview.net/forum?id=QwpnI3BlwT) · [arXiv v1](https://arxiv.org/abs/2604.27472v1) | 13 | 1 |
| [FTP-1 · 不同触觉传感器如何共用一套操作策略](Robotics/ftp-1/ftp-1.md) | [OpenReview](https://openreview.net/forum?id=xc8asDq7QI) · [arXiv v4](https://arxiv.org/abs/2606.13102v4) | 10 | 5 |
| [Being-H0.5 · 用统一动作空间连接人手与多种机器人](Robotics/being-h05/being-h05.md) | [OpenReview](https://openreview.net/forum?id=cfzFrOJmKA) · [arXiv v1](https://arxiv.org/abs/2601.12993v1) | 11 | 2 |
| [MolmoAct2 · 给开放动作模型加入可选的深度推理](Robotics/molmoact2/molmoact2.md) | [OpenReview](https://openreview.net/forum?id=Q6xWLHyg6x) · [arXiv v2](https://arxiv.org/abs/2605.02881v2) | 14 | 8 |
| [π0.7 · 用提示控制动作策略与执行质量](Robotics/pi-0-7/pi-0-7.md) | [OpenReview](https://openreview.net/forum?id=5XKFwWrW0v) · [arXiv v2](https://arxiv.org/abs/2604.15483v2) | 11 | 1 |

## VLA 与生成策略的强化学习（RL）微调 · 4 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [R³ · 用离线强化学习训练机器人高层语言推理](Robotics/r3-robotic-reasoning/r3-robotic-reasoning.md) | [OpenReview](https://openreview.net/forum?id=9I9DPyr2f9) · [arXiv v1](https://arxiv.org/abs/2608.26053v1) | 13 | 3 |
| [OTQL · 用优势加权的最优传输微调流策略](Robotics/otql/otql.md) | [OpenReview](https://openreview.net/forum?id=uNi5VigrGr) · [arXiv v1](https://arxiv.org/abs/2607.06262v1) | 7 | 5 |
| [LWD · 把机器人集群的执行与接管数据用于持续学习](Robotics/learning-while-deploying/learning-while-deploying.md) | [OpenReview](https://openreview.net/forum?id=656PH9MVla) · [arXiv v4](https://arxiv.org/abs/2605.00416v4) | 6 | 6 |
| [X-NavDP · 用同一状态下的轨迹价值更新导航扩散策略](Robotics/x-navdp/x-navdp.md) | [OpenReview](https://openreview.net/forum?id=c0ygOLwL7i) · [arXiv v2](https://arxiv.org/abs/2607.28560v2) | 9 | 2 |

## RL 算法与探索 · 3 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [SGS · 百万并行环境下如何选择下一次训练的初始状态](Robotics/success-guided-sampling/success-guided-sampling.md) | [OpenReview](https://openreview.net/forum?id=MQdt80qzTP) · [arXiv v1](https://arxiv.org/abs/2610.12465v1) | 9 | 3 |
| [CSRL · 用可行接触状态重置机器人强化学习环境](Robotics/constrained-sampling-rl/constrained-sampling-rl.md) | [OpenReview](https://openreview.net/forum?id=cJGMjQlgz5) · [arXiv v3](https://arxiv.org/abs/2602.08557v3) | 10 | 2 |
| [摘要简读 · 基于偏好状态先验的自由能控制](pending/prior-based-free-energy.md) | [OpenReview](https://openreview.net/forum?id=XY8QpMSxvq) · 待取得全文 | — | — |

## 模仿学习与数据质量 · 2 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [Q-OIL · 怎样从人类接管中学会恢复](Robotics/q-oil/q-oil.md) | [OpenReview](https://openreview.net/forum?id=9seU2kEIxR) · [arXiv v1](https://arxiv.org/abs/2611.08576v1) | 5 | 7 |
| [Ambient Diffusion Policy · 按噪声水平使用次优示范](Robotics/ambient-diffusion-policy/ambient-diffusion-policy.md) | [OpenReview](https://openreview.net/forum?id=Sh0dG0HwVK) · [arXiv v1](https://arxiv.org/abs/2606.12365v1) | 7 | 16 |

## 仿真到真机、灵巧操作与数据生成 · 5 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [Dex4D · 用三维点轨迹指挥灵巧手](Robotics/dex4d/dex4d.md) | [OpenReview](https://openreview.net/forum?id=Qa1Uu7lc8n) · [arXiv v2](https://arxiv.org/abs/2602.15828v2) | 10 | 6 |
| [ExpertGen · 在扩散先验的初始噪声上学习专家策略](Robotics/expertgen/expertgen.md) | [OpenReview](https://openreview.net/forum?id=gk8bvFSZq3) · [arXiv v4](https://arxiv.org/abs/2603.15956v4) | 11 | 1 |
| [物体中心残差强化学习 · 把仿真动作纠正迁移到真机](Robotics/object-centric-residual-rl/object-centric-residual-rl.md) | [OpenReview](https://openreview.net/forum?id=tAXtXe4Oqd) · [arXiv v1](https://arxiv.org/abs/2606.18953v1) | 8 | 4 |
| [TacCoRL · 在仿真接触中学习如何利用触觉纠错](Robotics/taccorl/taccorl.md) | [OpenReview](https://openreview.net/forum?id=H7b56xK590) · [arXiv v1](https://arxiv.org/abs/2606.11743v1) | 11 | 1 |
| [CHORD · 用物体所受力与力矩对齐人手和机器手](Robotics/chord/chord.md) | [OpenReview](https://openreview.net/forum?id=DEPCm83K5I) · [arXiv v3](https://arxiv.org/abs/2607.00033v3) | 11 | 1 |

## 奖励与任务进度模型 · 1 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [WARP-RM · 用变速与倒放估计示范中的局部进度](Robotics/warp-rm/warp-rm.md) | [OpenReview](https://openreview.net/forum?id=yaYM35u9Su) · [arXiv v4](https://arxiv.org/abs/2606.28320v4) | 8 | 4 |

## 规划与组合泛化 · 4 篇

| 独立笔记 | 原论文 | 内嵌图表 | 页码定位 |
| --- | --- | ---: | ---: |
| [Eq-Net · 扩散规划器怎样把训练轨迹拼成新路线](Robotics/eq-net/eq-net.md) | [OpenReview](https://openreview.net/forum?id=HBHR1GxaS0) · [arXiv v3](https://arxiv.org/abs/2505.18083v3) | 6 | 6 |
| [DISCO · 把连续动作树搜索蒸馏成重排策略](Robotics/disco/disco.md) | [OpenReview](https://openreview.net/forum?id=hWuk4y2AeR) · [arXiv v1](https://arxiv.org/abs/2610.25785v1) | 9 | 7 |
| [PAVE · 用后继机器人的价值函数选择交接状态](Robotics/pave/pave.md) | [OpenReview](https://openreview.net/forum?id=N77om40jWL) · [arXiv v1](https://arxiv.org/abs/2611.08075v1) | 9 | 3 |
| [ReSYNC · 从恢复失败学到能提前避错的规划条件](Robotics/resync/resync.md) | [OpenReview](https://openreview.net/forum?id=HuFkyUA5RR) · [arXiv v2](https://arxiv.org/abs/2606.18328v2) | 9 | 8 |
