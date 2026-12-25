# RAX 原理解析与实际部署指南

**RAX 让一个会写代码的智能体，先亲手试出机器人该怎么做，再把试出来的方法写成能独立运行的 Python 程序。** 大模型的权重在这个过程中保持冻结。真正发生变化的是机器人下次运行时会执行的代码、会重新测量的东西，以及遇到失败时会做的检查。[论文](https://arxiv.org/abs/2610.22496) · [开源仓库](https://github.com/robot-agent-exploration/rax)

如果你想理解研究，先看[空气炸锅案例](#principle)和[实验结果](#evidence)。如果你准备动手，可以从[无硬件演练](#mock)开始，然后选择自己的平台。

| 你手里有什么 | 从哪里开始 | 完成后能验证什么 |
|---|---|---|
| 一台能运行 Python 的 Mac 或 Linux 电脑 | [本地 mock 演练](#mock) | 发出模拟动作，再从同一个服务读回结果 |
| Linux 工作站、NVIDIA GPU、Docker | [LIBERO 仿真](#simulation) | 看智能体在虚拟桌面上探索，再换布局评测 |
| Franka FR3、夹爪和 ZED 相机 | [Franka 真机部署](#franka) | 打通机械臂、夹爪、相机和操作员授权 |
| Rainbow RB‑Y1 Model A | [RB‑Y1 真机部署](#rainbow) | 在车载 Jetson 上打通感知、双臂与底盘接口 |
| 其他型号，已有厂商 SDK 或 ROS 2 驱动 | [适配自己的机器人](#porting) | 判断能复用什么，以及必须自己实现什么 |

<a id="principle"></a>

## 一、从一个空气炸锅，看懂机器人到底学到了什么

论文让 Franka 机械臂拉开空气炸锅的抽屉，把香蕉放进去，再关好。假设你已经保存了第一次成功时的所有关节角。第二天有人把炸锅向旁边挪了几厘米，再播放昨天的动作，夹爪就可能从把手旁边划过。要复用昨天的经验，机器人得先弄清楚**今天把手在哪里，抽屉朝哪边开**。

![左侧特写中，夹爪从上方夹住抽屉把手的横杆。右侧机械臂倾斜手腕，把香蕉放进拉开的炸篮。](rax-figures/air-fryer.png)

**图 1　打开抽屉与放入香蕉。** 左图看夹爪从哪里下手，右图看松开香蕉时两指还需要多少空间。文中四幅图均为 AI 绘制的原理示意图。[作者的实机录像与日志](https://huggingface.co/datasets/robot-agent-exploration/robot-session-logs#franka)

在这个实验里，相机给智能体两张对齐的图，一张记录颜色，一张记录距离，合称 RGB-D。借助相机标定，智能体把有深度的像素还原成物体表面的三维点。它用这些点估计炸锅机身、把手和抽屉滑动的方向。试抓时，它发现了两个很具体的约束。其一，像人一样从正面握住把手，机械臂向后拉时很快就接近关节极限，于是它改为从上方夹住横杆，分段向外拉。其二，18 厘米的香蕉放进约 19 厘米的炸篮，夹爪几乎没有张开的空间，于是它把手腕倾斜约 60 度再松开。后来炸锅被平移、旋转，程序仍有独立完成任务的记录。早期也发生过机械臂碰到相机、触发保护停机的情况。[论文第 3.1–3.2 节](https://arxiv.org/html/2610.22496v1#S3.SS1) · [实验逐轮记录](https://arxiv.org/html/2610.22496v1#S14.SS2)

这个例子里，最值得保留的是三种不同的知识。

| 哪些东西值得留下 | 炸锅例子 | 下次运行怎么办 |
|---|---|---|
| 每次都可能变化的量 | 把手的位置、抽屉的朝向 | 从新图像重新估计 |
| 试出来的操作方法 | 从上方抓横杆、分段拉、倾斜释放 | 写进程序，按这次估计的方位执行 |
| 能判定成败的证据 | 拉动后抽屉究竟开了多少 | 再取观测，比较动作前后的结果 |

### 从试错到代码，一轮是怎样进行的

1. **读任务，先看现场。** 智能体得到自然语言任务，可以查询关节、夹爪、相机或其他平台提供的传感器。它需要把“放进去”这样的目标变成可观察的条件，例如放手后物体仍在篮内。
2. **发出动作，再看结果。** 运动接口返回“调用完成”，只能说明一次调用结束。是否真的抓牢、抽屉是否真的打开，还要靠新的测量判断。结果不对，智能体可以换视角、修改目标或停下来请求人处理。
3. **把能复现的部分写成程序。** 例如把一次动作拆成“定位把手 → 检查可达性 → 抓取 → 拉动 → 测量开度”。每一步都有输入、执行动作和结果检查。下一轮若把手找错，只需修改定位和验证逻辑，其他已验证的步骤可以接着用。
4. **换一个起始布局，让程序自己跑。** 探索期间，智能体能看记录、调代码、重新演练。进入仿真的纯程序正式评测后，提交的程序冻结，按保留的测试布局运行。另有智能体继续参与决策的评测模式，两种结果要分别看。[程序生成与记忆](https://arxiv.org/html/2610.22496v1#S3.SS3) · [演练与评测协议](https://arxiv.org/html/2610.22496v1#S10.SS2)

论文把这个过程称为“编译”。它的意思是，**让智能体把原来需要临场推理的步骤，逐步改写成能读传感器、做计算、发动作的函数**。 因此程序换到新布局还能重新定位。如果某项感知需要识别物体，程序也可以调用视觉模型。所谓“程序独立运行”，指主编程智能体无需逐步指挥。不同任务的运行时模型开销可能很不一样。[自动控制程序](https://arxiv.org/html/2610.22496v1#S3.SS3) · [运行时感知实例](https://arxiv.org/html/2610.22496v1#S5.SS3.SSS2)

### 经验存在哪里

在会话里，任务说明在 `TASK.md`，智能体写的程序在工作区的 `code/`，观察、失败原因和有效参数可以写入 `memory/`。跨会话复用时，一项技能应带上代码、适用条件以及成功运行的证据。比如“从上方抓把手”只对有足够上方空间、横杆能夹住的布局有意义。把这个前提一起保存，下一次才知道什么时候值得调用。仓库自带的技能还包括怎样看相机、怎样调用机器人等操作说明。这些说明与实验中逐步积累的任务技能承担不同职责。[记忆机制](https://arxiv.org/html/2610.22496v1#S3.SS4) · [官方技能约定](https://github.com/robot-agent-exploration/rax/blob/main/docs/REAL_ROBOT_ADAPTATION.md#the-universal-high-level-skills)

**多试几回，为什么会更好？** 想象前四次的把手都朝左，写死这个方向的代码也可能四次全过。换个朝向，第五次就能暴露问题，智能体才有机会把固定方向改成“每次测量”。多样的布局提供暴露错误的机会，执行记录帮它找到出错的位置，程序修改才把经验保留下来。仿真还能把探索分配给多个环境，并行获得反馈。一台真机上仍只有一套执行机构，反复试验还会占用硬件和人的时间。这也解释了为什么后面的部署指南从模拟读写、只读观测一步步往前走。[并行探索](https://arxiv.org/html/2610.22496v1#S3.SS5) · [真实运行记录](https://huggingface.co/datasets/robot-agent-exploration/robot-session-logs)

<a id="evidence"></a>

## 二、实验里的三个数字，落到部署上意味着什么

| 作者测了什么 | 结果 | 实际含义 |
|---|---|---|
| 增加探索预算后，在未见场景上表现如何 | 从 4 回合到 128 回合，五套仿真基准的综合得分约从 **25% 升到 79%** | 五个基准等权，部分允许子目标得分。某任务没有更高预算结果时沿用此前数据。这个均值不能用来预测一台新机器试 128 次后的成功率。[汇总口径](https://arxiv.org/html/2610.22496v1#S13) |
| 测试时把物体换到不同起始区域 | LIBERO-Pro 上，原程序平均成功率 **76.0%**。允许在另外的扰动布局上额外探索至多 5 回合后为 **84.4%** | 任务目标仍相同。若要检验自己的程序，应该挪动物体、留出未参与调试的摆法，并把适应前后的成绩分开记录。[论文表 6](https://arxiv.org/html/2610.22496v1#S5.T6) |
| 第一次做成与后来运行程序，时间花在哪里 | 炸锅案例中，机器人接口调用以外的耗时从 **72.3 分钟降到 18 秒**。机器人动作、夹爪和感知调用另占 **2.9 分钟和 2.5 分钟** | 宣传中的 **241 倍**是前一项之比。第一次还包含探索。估算现场节拍时，要把程序开销、硬件时间和人工重置分别算进去。[论文表 9](https://arxiv.org/html/2610.22496v1#S5.T9) |

论文里的自动化程度也因任务而异。真机实验有操作员重置现场。RB‑Y1 的长程整理任务中，操作员还通过对话给过建议。人形平台 HumanoidArena 的主结果用了每项任务三条含动作的遥操作演示，作者另外报告了去掉动作信息的实验。这三个细节决定了如何解读结果。任务用过什么示范？执行时谁在决策？失败后谁帮忙恢复？[真机操作记录](https://arxiv.org/html/2610.22496v1#S14) · [示范消融](https://arxiv.org/html/2610.22496v1#S5.SS3.SSS4)

## 三、上机前，先搞清楚谁能让机器人动

```text
操作员 ── 运动授权 / 撤权 ──────────────────────────┐
                                                  ↓
Claude Code 或它写的 Python → MCP 工具 → RAX 机器人服务 → 厂商控制系统 → 机器人
                                              ↑                         │
                                              └── 相机、关节、夹爪状态 ─┘
```

**MCP** 在这里就是一套调用工具的约定，例如“读相机”“查询位姿”“请求移动”。**后端**是把这些请求翻译成厂商接口的那部分代码。机器人服务把智能体和脚本的请求排队，记录调用，检查授权与边界。底层驱动和控制器负责实际执行。这样，即使智能体写了新程序，也要走同一条受约束的控制路径。模型密钥由主机上的转发服务保管，运动授权由操作者单独掌握。[真机架构与接口](https://github.com/robot-agent-exploration/rax/blob/main/docs/REAL_ROBOT_ADAPTATION.md#architecture)

下文的 Bash 命令都在**对应分支的仓库根目录**运行，首次克隆命令除外。`/path/to/...` 代表需要替换的现场路径。实机部分锁定两个源码版本，Franka 为 `8858d7f`，RB‑Y1 为 `36c926c`。仿真和真机使用不同的启动脚本。[Franka 版本](https://github.com/robot-agent-exploration/rax/tree/8858d7f3e34eff382abae738cf0578d2726a9a0a) · [RB‑Y1 版本](https://github.com/robot-agent-exploration/rax/tree/36c926ca3cf15921c6fc746a4bf309c26b0aa3c4)

<a id="mock"></a>

## 四、先在普通电脑上走通一次，不接机器人

![左侧笔记本显示网格中的位置点，中间屏幕显示虚拟机械臂和方块，右侧操作员在物理急停旁观察真实工作台。](rax-figures/deployment-stages.png)

**图 2　三种环境各能回答什么问题？** 从左到右，mock 能检查“位置写进去，能否读回来”，仿真能检查“换个摆法，还能否抓住”，真机才能量出“实际停在哪里，离预期差多少”。

**目标是看到一个动作改变了状态，而且能从同一个服务读回结果。** 这一节使用官方 `mock` 后端，它只维护一个虚拟末端位置。无需 GPU、相机、Claude 账号或厂商 SDK。这里用 Python 3.11 举例。3.10 还需要 `tomli`。[Mock 后端](https://github.com/robot-agent-exploration/rax/blob/real/franka/services/mock_backend.py) · [官方离线测试](https://github.com/robot-agent-exploration/rax/blob/real/franka/local_tests/README.md)

```bash
git clone --branch real/franka --single-branch https://github.com/robot-agent-exploration/rax.git rax-franka
cd rax-franka
git checkout --detach 8858d7f3e34eff382abae738cf0578d2726a9a0a
python3.11 -m venv .venv-mock
export RAX_PYTHON="$PWD/.venv-mock/bin/python"
"$RAX_PYTHON" -m pip install numpy scipy opencv-python-headless pyyaml jinja2 pillow pytest 'tomli; python_version < "3.11"'
export RAX_ARTIFACT_ROOT="$PWD/runtime-mock"
test_tmp=$(mktemp -d /tmp/rax-test.XXXXXX)
"$RAX_PYTHON" -m pytest -q --basetemp="$test_tmp"
```

接着，复制下面整段。四行 JSON 依次做握手、读位置、模拟移动、再读位置。服务读完这四行就退出。

```bash
mock_cfg=$("$RAX_PYTHON" scripts/configure_session.py \
  --robot mock --task smoke --task-text '检查模拟机械臂的位置。')

"$RAX_PYTHON" -m services.controller.frontend --config "$mock_cfg" <<'JSONL'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"mock_observe","arguments":{}}}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"mock_move","arguments":{"position":[0.1,0,0]}}}
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"mock_observe","arguments":{}}}
JSONL
```

**通过标志**是第 2 条返回 `[0.0, 0.0, 0.0]`，第 4 条返回 `[0.1, 0.0, 0.0]`。这验证了会话、MCP 调用、后端状态与读回链路。它没有物理接触、图像或抓取动力学，验证抓取效果要进入仿真或真机。本指南在 macOS、Python 3.10.22 上实际走通了上述读写流程。该快照的官方离线测试 **147 项通过，4 项因缺少 ffmpeg 跳过**。[服务实现](https://github.com/robot-agent-exploration/rax/blob/real/franka/services/controller/frontend.py) · [测试用例](https://github.com/robot-agent-exploration/rax/blob/real/franka/local_tests/unit/test_frontend.py)

<a id="simulation"></a>

## 五、想先看它自己学任务，可以用 LIBERO 仿真

这条路线需要 **Linux x86_64、一张支持 EGL 的 NVIDIA 显卡，以及启用 BuildKit 的 rootful Docker**。运行用户需能以普通账号使用 Docker。模拟器在主机上运行，智能体在容器中运行。官方容器方案还需要支持特权容器和 loop 设备。共享集群若不允许，可以查看 `libero-pro/native`。请在独立目录和新的终端运行，避免继承上一节的 `RAX_ARTIFACT_ROOT`。完整安装会下载仿真资源并构建约 12 GB 的智能体镜像。[仿真安装条件](https://github.com/robot-agent-exploration/rax/blob/libero-pro/container/docs/SETUP.md)

```bash
git clone --branch libero-pro/container --single-branch https://github.com/robot-agent-exploration/rax.git rax-libero
cd rax-libero
bash scripts/bootstrap_sources.sh
bash scripts/setup_host_env.sh
bash scripts/setup_libero_pro_env.sh
sim_python="$PWD/runtime/envs/host/bin/python"
"$sim_python" scripts/setup_libero_pro_data.py
"$sim_python" scripts/build_agent_image.py
```

然后按分支的模型接入说明配置一个受支持的智能体和凭据。下面以第一个空间任务 `libero_spatial_0` 为例，安装该任务的示范素材，检查主机和模拟器，再打开面板。默认会话可使用任务完成时的图像。如要研究不提供图片的情况，准备会话时可把 `--demonstration-context` 设成 `none`。[模型和素材设置](https://github.com/robot-agent-exploration/rax/blob/libero-pro/container/docs/SETUP.md#5-agent-cli-and-model-credentials) · [任务选项](https://github.com/robot-agent-exploration/rax/blob/libero-pro/container/docs/USAGE.md)

```bash
"$sim_python" scripts/setup_libero_pro_demos.py --gpu 0 --task libero_spatial_0
bash scripts/doctor.sh
"$sim_python" scripts/libero_pro_doctor.py --gpu 0 --task libero_spatial_0
bash scripts/run_operator_dashboard.sh
```

在面板选择 **New session → Prepare → Launch**。任务选 `libero_spatial_0`，GPU 选 0，探索预算例如 16 回合，评测用默认的代码模式。可以先找到第一次失败的画面，对照智能体随后改的代码，再看冻结后的程序在正式初始状态上得了多少分。降低回合数能减少探索开销，也可能让智能体来不及提交合格程序。若目的是复现论文数字，还要对齐模型、回合预算、观测方式及评测布局。[仿真使用指南](https://github.com/robot-agent-exploration/rax/blob/libero-pro/container/docs/USAGE.md)

<a id="franka"></a>

## 六、Franka FR3 真机部署

### 1. 确认谁负责什么

| 位置 | 需要准备 | 怎样判断准备好了 |
|---|---|---|
| 机器人与底层控制侧 | 启用 Franka 控制接口（FCI）的 FR3、平行夹爪、负责底层控制的 Polymetis，以及手臂和夹爪的 HTTP 桥 | 两个 `/state` 都有新鲜数据，Polymetis 独占 FCI |
| RAX 所在的 Linux 主机 | `real/franka` 分支、原生 Claude Code、`bubblewrap`、`socat`、`ffmpeg`、带依赖的 Python | 能运行分支测试、访问桥接端口，并通过 ZED SDK 获取相机图像 |
| 相机与工作区 | 默认技能按两台固定 ZED 加一台腕部 ZED Mini 编写，每台有自己的序列号和外参 | 各相机能把同一个桌面标记还原到相符的机器人坐标 |
| 操作侧 | 有权授权的人、可触及的物理急停、能看到真实工作区的视角 | 操作者能辨认当前会话，能独立撤销授权并观察机器人是否停止 |

<u>Franka 路线最大的外部依赖是两个 HTTP 桥的服务端。</u> 仓库的 `services/franka/bridges.py` 是访问它们的客户端。如果你只有 libfranka、ROS 2 或一个能控制 FR3 的厂商示例，需要按协议补桥，或者为现有驱动写后端。克隆仓库本身不会把机械臂接到 RAX。[硬件要求](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#requirements) · [完整桥接协议](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#bridge-contract)

### 2. 让手臂和夹爪先“报得出自己的状态”

在真机 Linux 主机进入第四节所用的 `real/franka` 分支。为真机使用装有 ZED SDK 对应 `pyzed` 的 Python 环境，另建真机数据目录。之前的 mock 环境只用于软件演练。按实验室现有流程启动 Polymetis 和两个桥，保证只有 Polymetis 使用 FCI，再分别读取两个桥的状态。

```bash
export RAX_PYTHON=/path/to/robot-env/bin/python
export RAX_ARTIFACT_ROOT=/path/to/real-robot-data/franka
"$RAX_PYTHON" -c 'import numpy, scipy, cv2, yaml, jinja2, PIL, pyzed.sl'
curl --fail --silent --show-error http://127.0.0.1:50054/state
curl --fail --silent --show-error http://127.0.0.1:50053/state
```

第一个端口是手臂，应返回七个关节角、法兰位置 `arm_pos`、四元数 `arm_quat` 和 `policy_running`。第二个端口是夹爪，应返回开度、运动状态和 `stale`。`stale: true` 表示状态已失效。**读通只能证明状态链路打通。** 负责桥接的工程师还要验证目标拒绝、限速、逆运动学与关节限位、保持当前位置，以及失去指令 0.5 秒时触发的看门狗。默认操作员 CLI 和面板使用上述本机端口。如果桥跑在另一台主机，要一并核对操作侧的连接，尤其是停止路径。[桥接协议与端口](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#bridge-contract)

### 3. 把“相机看见的点”变成“机器人能到的点”

![机械臂腕部的相机与支架上的固定相机从两个角度看向桌面上同一个橙色十字，虚线标出各自的视线。](rax-figures/camera-calibration.png)

**图 3　用同一个点核对两台相机。** 橙色十字在两幅相机图像中的像素位置各不相同。分别用深度和外参把它换算到机器人基座坐标系，两份结果都应落在十字的实测位置附近。

复制模板，再用自己工作台的实测值填写。示例序列号、CPU 核编号和工作范围都是占位示例。多个终端运行面板或脚本时，应使用同一套 Python、数据目录和站点配置。

```bash
cp examples/franka.json franka-local.json
export FRANKA_CALIBRATION_DIR=/path/to/camera-calibration
export RAX_BACKEND_OPTIONS="$PWD/franka-local.json"
export RAX_PROTECTED_PATHS=/path/to/droid:/path/to/polymetis-env
```

- **相机身份与外参。** 每台相机填 `name`、`serial`、`mount` 和外参文件。YAML 中的 `matrix` 是 4×4 矩阵。固定相机存的是 `P_cam = T_cam_base × P_base`。腕部相机存的是 `P_cam = T_cam_gripper × P_TCP`。这里 TCP 指手指之间用于定位工具的参考点。手臂桥报的是法兰位姿，直接把它当成 TCP 会造成系统性偏差。[标定文件与坐标约定](https://github.com/robot-agent-exploration/rax/blob/real/franka/services/franka/calibration.py)
- **现场范围与主机隔离。** `workspace_min/max` 填写以米为单位、在机器人基座系下测量的 TCP 工作范围。`camera_cpus` 选避开实时控制线程的核。`RAX_PROTECTED_PATHS` 列出现场 SDK、控制服务和配置的绝对路径，防止智能体脚本绕过机器人服务。[现场配置说明](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#4-cameras-and-calibration)
- **验收方法。** 在桌面放一个相机可见且其基座坐标已独立测量的标记，保持机械臂不动。分别用固定和腕部相机获取新帧，对比反投影得到的坐标与实测坐标。再换一个位置重复。若误差已接近或超过目标任务的容差，应先查长度单位、矩阵方向、TCP 偏置与相机安装。增加探索回合无法纠正错误的坐标定义。

### 4. 启动一个只观察的真机会话

真机分支使用原生 Claude Code。以下走默认的 `claude-login` 路线，执行一次实验账号授权即可。也可以在创建会话时选择 `--agent-provider anthropic` 或 `openrouter`，在启动器上用 `--key-file` 指定仅当前用户可读的密钥文件。可选的 Gemini 图像工具可在启动时用 `--no-gemini` 关闭。[凭据与启动方式](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#7-agent-cli-and-credentials)

```bash
bash scripts/setup_claude_experiment_login.sh
inspect_cfg=$("$RAX_PYTHON" scripts/configure_session.py \
  --robot franka --task inspect_table \
  --task-text '保持机械臂和夹爪静止。读取状态和每台相机的新帧，报告相机名称、桌面标记的位置及所用坐标系。')
echo "$inspect_cfg"
bash scripts/start_agent.sh --config "$inspect_cfg" --no-gemini
```

**这次会话始终保持未授权运动。** 在另一个配置相同的终端运行 `bash scripts/run_dashboard.sh`，打开它打印的本机地址。确认能看到与眼前现场一致的新帧、可信的位姿和夹爪读数，核对日志里的 `franka_status`、`franka_observe` 调用。若外参或某个视角有问题，先在这一层处理。观察会话结束后用 Ctrl‑C 停止启动器。[状态与图像工具](https://github.com/robot-agent-exploration/rax/blob/real/franka/services/franka/backend.py) · [面板](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#dashboard)

### 5. 第一次运动和第一次任务分开做

1. **新建一个小动作验机会话。** 用 `configure_session.py` 指定新的任务名和 `--task-text`。首次只验 `franka_move_pose` 的短程笛卡尔运动，也就是让工具末端沿指定方向移动一小段。由熟悉这台机械臂的人现场选定一段远离桌面、相机和障碍物的行程，写清方向、位移和停止条件。终端 A 保存并打印这次配置路径，再运行 `start_agent.sh --config`。全程有人在物理急停旁。
2. **操作员确认授权对象。** 终端 B 把下例的 `motion_cfg` 换成终端 A 打印的这次配置文件路径。先查状态。目视清场、核对会话、具备停机条件后，再单独执行授权命令并手工输入 `ARM`。先观察实测方向与位移，然后按现场验机流程验证运动中撤权与保持。软件撤权和物理急停承担不同层级的保护。[按会话授权的脚本](https://github.com/robot-agent-exploration/rax/blob/real/franka/scripts/arm_robot.py) · [官方运动验证项目](https://github.com/robot-agent-exploration/rax/blob/main/docs/REAL_ROBOT_ADAPTATION.md#characterization-protocol)

把现场选定的单次动作与停止条件写入 `motion-check.md` 后，终端 A 的命令如下。

```bash
motion_cfg=$("$RAX_PYTHON" scripts/configure_session.py \
  --robot franka --task supervised_pose_check --task-file motion-check.md)
echo "$motion_cfg"
bash scripts/start_agent.sh --config "$motion_cfg"
```

```bash
# 终端 B，先核对目标会话
motion_cfg=/path/to/this-motion-session/operator-input.json
"$RAX_PYTHON" scripts/arm_robot.py "$motion_cfg" status
```

现场条件就绪后，操作员可为这次验机授权两分钟。

```bash
"$RAX_PYTHON" scripts/arm_robot.py "$motion_cfg" arm --minutes 2
```

撤权命令应在同一终端随时可用。结束后核对实际手臂已停止并保持，再停止本次会话。

```bash
"$RAX_PYTHON" scripts/arm_robot.py "$motion_cfg" disarm
```

这里有个容易忽略的区别。上面的命令只撤销指定会话的授权。`franka_move_pose` 会在伺服循环里检查它。这个版本的关节运动交由桥阻塞执行，夹爪也没有同样的逐周期检查，所以要为这两类动作单独验证停止行为。`bash scripts/franka disarm` 会撤销所有会话授权，并尝试向默认手臂桥发送 `/hold`。遇到通信中断或设备运动异常，应按现场物理急停规程处理，并核实设备的实际状态。[运动实现](https://github.com/robot-agent-exploration/rax/blob/8858d7f3e34eff382abae738cf0578d2726a9a0a/services/franka/backend.py#L382-L448) · [全会话撤权命令](https://github.com/robot-agent-exploration/rax/blob/8858d7f3e34eff382abae738cf0578d2726a9a0a/scripts/franka#L44-L53)

3. **通过后再给一件有明确终点的事。** 例如把下面的文字保存为 `first-task.md`。它把初始条件、可观察的成功标准、需要停止的条件都说清楚，摆放时应选本机已验证可达的区域。

> 桌面上有一个轻质泡棉块和一个浅托盘。用夹爪把泡棉块放进托盘，松开夹爪并移开。成功时，新相机画面应显示泡棉块完整落在托盘内，夹爪与物体分离。如果目标被遮住、抓取后无法确认物体随夹爪移动，或需要人重新摆放，请停住并请求操作员。

```bash
task_cfg=$("$RAX_PYTHON" scripts/configure_session.py \
  --robot franka --task foam_to_tray --task-file first-task.md)
echo "$task_cfg"
bash scripts/start_agent.sh --config "$task_cfg"
```

新的任务会话需要操作者重新核对并授权。人重置场景时先撤权，按现场进入工作区的规程确认设备已处于可接近状态。记录究竟是“智能体逐步指导完成”“程序独立完成”，还是“中途由人帮忙恢复”。这三种记录对判断下次能否直接复用有不同价值。[真机会话生命周期](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#usage)

<a id="rainbow"></a>

## 七、Rainbow RB‑Y1 部署，有两处版本细节要先处理

官方分支针对 **RB‑Y1 Model A**。作者验证的组合是控制器固件 `0.8.0`、`rby1-sdk==0.8.3`、两个 Dynamixel 夹爪和头部 ZED 2i。代码运行在车载 Jetson，上面连接着相机与夹爪 USB 设备。后端通过 gRPC 访问控制器。先确认自己的固件与 SDK 配套、机器人网段可达、夹爪串口有稳定名称 `/dev/rby1_gripper`，并释放其他遥操作进程或相机发布器占用的设备。[设备与软件要求](https://github.com/robot-agent-exploration/rax/blob/real/rainbow/README.md#requirements)

### 1. 在 Jetson 上分开准备两套 Python

```bash
git clone --branch real/rainbow --single-branch https://github.com/robot-agent-exploration/rax.git rax-rby1
cd rax-rby1
git checkout -b codex/rby1-bringup 36c926ca3cf15921c6fc746a4bf309c26b0aa3c4
python3.10 -m venv "$HOME/envs/rax-rby1"
python3 -m venv "$HOME/envs/rax-agent"
export RAX_PYTHON="$HOME/envs/rax-rby1/bin/python"
export RAX_AGENT_PYTHON="$HOME/envs/rax-agent/bin/python"
"$RAX_PYTHON" -m pip install rby1-sdk==0.8.3 numpy scipy opencv-python-headless jinja2 tomli pillow pytest imageio-ffmpeg
"$RAX_AGENT_PYTHON" -m pip install numpy scipy opencv-python-headless pillow matplotlib
```

在第一套环境里另外安装现场 ZED SDK 配套的 `pyzed` wheel，验证能导入 `rby1_sdk` 和 `pyzed.sl`。智能体使用第二套环境。安装原生 Claude Code、`bubblewrap`、`socat`，用本分支的 `scripts/setup_claude_experiment_login.sh` 配置账号，或使用前述 API 密钥方式。设置 `RAX_ARTIFACT_ROOT` 指向有空间的磁盘，`RAX_PROTECTED_PATHS` 包括真实的机器人服务环境、SDK 和遥操作软件目录。Ubuntu 24.04 还需按分支说明核对 AppArmor 对沙箱的支持。[Jetson 设置说明](https://github.com/robot-agent-exploration/rax/blob/real/rainbow/README.md#setup)

### 2. 使用自己的外参，核对该版本的两处实现

准备现场的 `rby1-local.json`，填写本机 `address`、需要的 `camera_serial`、`head_camera_extrinsic` 和已验证的站点限值。头部外参表示**左光学坐标系在头部连杆 `link_head_2` 下的位姿**。代码按 `T_base_optical = T_base_head × head_camera_extrinsic` 计算，平移单位为米。分支内的默认矩阵来自作者那台机器人。[坐标变换实现](https://github.com/robot-agent-exploration/rax/blob/36c926ca3cf15921c6fc746a4bf309c26b0aa3c4/services/rby1/kinematics.py)

**自定义外参会导致相机初始化失败。** 在核对的 `36c926c` 版本，后端初始化时把 `camera` 变量同时用作外参矩阵和相机对象。本指南用模拟设备复现了这个问题。在该版本的 `Rby1Backend.__init__` 中，把创建运动学对象的那几行改为下面形式，后面的 `self.camera = camera` 继续使用原相机对象参数。若使用更新版本，先核对该处是否已修复。[对应源代码](https://github.com/robot-agent-exploration/rax/blob/36c926ca3cf15921c6fc746a4bf309c26b0aa3c4/services/rby1/backend.py#L210-L226)

```python
if kinematics is None:
    path = self.options["urdf_path"]
    head_camera_extrinsic = self.options["head_camera_extrinsic"]
    if path:
        kinematics = Kinematics(urdf_path=path, head_camera=head_camera_extrinsic)
    else:
        kinematics = Kinematics(urdf_text=self.robot.urdf(), head_camera=head_camera_extrinsic)
```

**验机脚本会覆盖现场设置。** 该版本的 `rby1_motion_check.py` 会整块替换 `backend_options`，使自定义控制器地址、运动上限等在验机时回到默认值。如果你设置了现场地址或限值，应在运行脚本前修正这一段。下面保留原配置，只覆盖本次检查所需的录制、相机和夹爪选项，撤权测试也保留更低的现场限速。[对应源代码](https://github.com/robot-agent-exploration/rax/blob/36c926ca3cf15921c6fc746a4bf309c26b0aa3c4/scripts/rby1_motion_check.py#L179-L186)

```python
options = dict(config.backend_options)
options["stream_enabled"] = False
options["camera"] = False
options["grippers"] = step == "gripper" and options.get("grippers", True)
if step == "disarm_test":
    options["head_speed_radps"] = min(0.1, options.get("head_speed_radps", 0.1))
backend = Rby1Backend(replace(config, backend_options=options))
```

这两项修正用模拟对象和现场配置样例做过离线核验。**实际相机首帧、标定精度和撤权后的物理停止效果都需要在本机验证。** 调整的是 RAX 适配层，厂商 SDK、固件和控制保护继续使用现场验证过的配置。

### 3. 从未授权检查走到真实任务

先创建专用验机会话。配置脚本打印的是 JSON **文件**，运动检查脚本接受的是它所在的**目录**。把两者混用会造成路径错误。

```bash
check_cfg=$("$RAX_PYTHON" scripts/configure_session.py \
  --robot rby1 --backend-options "$PWD/rby1-local.json" \
  --task motion_check --task-text '现场受监督验机')
check_root=$(dirname "$check_cfg")
"$RAX_PYTHON" scripts/rby1_motion_check.py "$check_root" status
"$RAX_PYTHON" scripts/rby1_motion_check.py "$check_root" disarmed
```

`status` 应能连上且不驱动机器人。`disarmed` 应明确打印未授权动作被拒绝。之后由熟悉设备的操作者清空底盘和双臂活动范围、站到急停旁。在一个终端运行下例的 `head` 步骤，它会等待授权。在另一个终端用 `bash scripts/rby1 status` 核对最新会话就是上述验机会话，再执行 `bash scripts/rby1 arm 5` 并输入 `ARM`。这里的 5 指五分钟授权，首次获准运动可能给驱动上电。检查头部小幅往返动作和打印结果，随后执行 `bash scripts/rby1 disarm` 撤权。验证运动中撤权用脚本的 `disarm_test`，应查看其实际 `PASS/FAIL` 与保持误差，只看命令退出码会漏掉失败。[运动检查程序](https://github.com/robot-agent-exploration/rax/blob/real/rainbow/scripts/rby1_motion_check.py) · [操作员命令](https://github.com/robot-agent-exploration/rax/blob/real/rainbow/scripts/rby1)

```bash
# 在验机会话的终端运行，现场操作者确认后才授权
"$RAX_PYTHON" scripts/rby1_motion_check.py "$check_root" head
```

验机脚本主动关闭相机。完成上述检查后，在一个**新的、运动未授权**的普通会话中获取第一帧真实 RGB-D 图像，再验证头部外参。

```bash
camera_cfg=$("$RAX_PYTHON" scripts/configure_session.py \
  --robot rby1 --backend-options "$PWD/rby1-local.json" \
  --agent-python "$RAX_AGENT_PYTHON" --task inspect_head_camera \
  --task-text '保持静止。读取机器人状态和头部相机新帧，报告桌面标记的位置与所用坐标系。')
bash scripts/start_agent.sh --config "$camera_cfg" --no-gemini
```

用已知位置标记核对输出，结束观察会话。准备实际任务时，再用同样的 `--backend-options` 和 `--agent-python` 创建新配置，把任务参数换成 `--task foam_to_tray --task-file first-task.md`。单臂、夹爪、躯干和底盘各有独立检查项目。只启用现场已经逐项验证的能力。例如第一次做桌面抓取，可以让底盘固定，等移动底盘的停止和定位都验证后，再组合成跨桌搬运。[运行会话](https://github.com/robot-agent-exploration/rax/blob/real/rainbow/README.md#run-a-session) · [真机测试记录](https://github.com/robot-agent-exploration/rax/blob/real/rainbow/RBY1.md)

<a id="porting"></a>

## 八、如果手里的机器人只有 ROS 2 或厂商 SDK

第一件事是列清楚**这台设备已经能可靠地做什么**。例如你已有一个 ROS 2 驱动，能读关节、看深度图、执行带反馈的末端移动，也能取消目标。那就可以选一个现有真机分支做底座，复用它的任务工作区、模型接入、会话、面板和日志，把开发集中在硬件适配层。下面的 ROS 2 例子是一种移植思路。具体话题、动作名和取消行为取决于你的驱动。[官方适配指南](https://github.com/robot-agent-exploration/rax/blob/main/docs/REAL_ROBOT_ADAPTATION.md)

| 先接通的能力 | 适配层要回答的问题 | 现场怎么验 |
|---|---|---|
| 读状态和读图像 | 数据是哪一时刻的？关节角、长度是什么单位？图像属于哪个坐标系？ | 机器人静止时读出新帧和位姿，用已知标记验证几何关系 |
| 运动与停止 | 谁独占控制？谁检查工作空间和速度？动作已发出但连接断了，谁负责停住？ | 未授权时验证动作被拒。启用单一控制模式后，小步验证方向、实际终点和运动中撤权 |
| 夹爪与接触 | “夹爪到位”和“物体被夹住”分别由什么状态支持？ | 空抓和抓轻物各测一次，记录开度、抓取反馈和图像差异 |
| 程序调用与追溯 | 智能体与它写的代码是否通过同一服务？失败时能否知道执行到了哪一步？ | 在 mock 和现场分别制造可控的拒绝请求，核对实际状态及日志 |

代码放在 `services/<robot>/backend.py`，主要实现 `tools()`、`validate()`、`call()`、`status()`、`close()`，用 `mutating` 标明能改变硬件状态的工具。然后在 `services/backends.py` 注册后端和面板遥测，在工作区配置中补齐 `ROBOT_FACTS`，让智能体知道相机、坐标、工具和限制。使用厂商已有的运动与停止能力。可以先只开放一个机械臂或一种运动模式，测清楚后再增加。已有 ROS 2 图像流很有用，但能订阅图像和能在断线时可靠停机，是两项要分别验收的能力。[后端接口契约](https://github.com/robot-agent-exploration/rax/blob/main/docs/REAL_ROBOT_ADAPTATION.md#the-backend-contract) · [移植验收表](https://github.com/robot-agent-exploration/rax/blob/main/docs/REAL_ROBOT_ADAPTATION.md#bring-up-checklist)

## 九、任务做成之后，怎样验收和复用

![三个俯视图展示抓取开始前的桌面。橙色泡棉块依次位于托盘左边、旋转后托盘的右边，以及移位后托盘的右上方。](rax-figures/layout-validation.png)

**图 4　同一个任务，三种起点。** 每幅图都是一轮独立测试的起始状态。保持程序版本和成功条件一致，只改变方块与托盘的摆法，就能检验程序是否会在每轮重新定位它们。

**最有说服力的演示，是请同事把泡棉块换个位置，运行同一版本的程序，你只在旁边做安全监护。** 真机分支没有替你给任务打分的仿真裁判。可以先在工作区找到 `code/<项目>/README.md` 和 `controller.py`，核对程序入口、起始条件、需要的相机和技能版本。按项目说明，在已连接机器人服务的会话工作区运行。例如入口确实叫 `code/foam_to_tray/controller.py` 时，命令就是 `python code/foam_to_tray/controller.py`。程序里的 `main(ctx)` 通过会话的 `Context` 调用同一套机器人服务。把单个 Python 文件复制到另一台电脑还需要配套服务、标定和依赖。[真机控制程序约定](https://github.com/robot-agent-exploration/rax/blob/real/franka/agent_skills/task/autonomous-control/SKILL.md) · [会话 Python 接口](https://github.com/robot-agent-exploration/rax/blob/real/franka/auto_research_agent/api/runtime.py)

固定一个代码版本，先写好成功条件，再安排几种没有用于调试的摆法。每次运行记一行，写下**代码版本、起始摆法、运行模式、结果、失败步骤、人工介入、总耗时和录像位置**。有任何手工补抓或智能体中途改代码，都应在记录里单列。修改程序后，用新版本重新计数。样本少时直接写“5 次有 3 次独立完成”，比只写“成功率 60%”更利于判断。对比总耗时还能看出，瓶颈是在等模型、等感知、等机械臂，还是在等人重置。[实机演练与运行记录](https://github.com/robot-agent-exploration/rax/blob/real/franka/agent_skills/task/autonomous-control/SKILL.md#end-to-end-test-runs)

真机会话通常位于 `$RAX_ARTIFACT_ROOT/sessions/` 下。最常用的三个入口是 `agent-workspace/code/` 中实际执行的程序、`mcp.jsonl` 中每次调用与结果、`archive/` 中带时间信息的录像和状态。发生错误时，从录像里确定**第一个异常时刻**，再对照那次工具调用和它用的观测帧。只看最终的“抓取失败”，很容易把更早的相机偏差误诊成夹爪问题。[日志与录像布局](https://github.com/robot-agent-exploration/rax/blob/real/franka/README.md#recording-and-archive)

### 常见故障，从哪个证据查起

| 现象 | 先查什么 | 接下来怎么做 |
|---|---|---|
| 克隆完找不到启动脚本 | `git branch --show-current` 或 `git rev-parse --short HEAD` | `main` 主要是索引。核对当前提交属于目标真机或仿真分支 |
| Franka 面板能开，机器人一直没状态 | 分别访问两个 `/state`，看返回字段、夹爪 `stale` 和实际端口 | 检查控制器归属、Polymetis 和桥进程。恢复读数后再启动任务 |
| 图像看着正常，夹爪总向同一方向偏 | 同一标记在基座系的反投影、单位、外参方向、TCP 与法兰的区别 | 先做静止的几何验收。若相机被碰动，重新标定该相机 |
| 某次运动超时，无法确定发没发出去 | `mcp.jsonl` 的错误阶段、`control_uncertain`、现场位姿与新图像 | 确认停止状态，从实测位姿重新判断。直接重发相对运动可能让机械臂多走一次 |
| RB‑Y1 运动检查通过，却看不到 RGB-D | 验机脚本会关闭相机。检查普通会话的外参、设备占用和首帧错误 | 按第七节分别核对外参变量冲突、ZED 序列号和设备占用 |
| 第一次正确，第二次换位置就失败 | 调用日志里是否仍用了上次的绝对坐标？抓取前后是否取了新帧？ | 把变化的量改为每轮重测。用新布局比较修改前后的固定版本 |
| 同一会话在 `--prepare-only` 后提示已启动 | Franka 版本的 `agent-lifecycle.json` 会记录预备状态 | 单纯生成配置只用 `configure_session.py`。预备演练另建配置。中断过的真实运行按分支说明用 `--resume` 恢复 |

诊断可对照[Franka 错误格式](https://github.com/robot-agent-exploration/rax/blob/real/franka/services/controller/errors.py)、[Franka 启动器](https://github.com/robot-agent-exploration/rax/blob/real/franka/harness/claude_cli/launcher.py)和[RB‑Y1 验机脚本](https://github.com/robot-agent-exploration/rax/blob/real/rainbow/scripts/rby1_motion_check.py)。如果想看作者如何根据失败修改程序，公开的真实会话记录里有对话、工具调用和相机录像，可以逐轮对照。[作者的真机会话记录](https://huggingface.co/datasets/robot-agent-exploration/robot-session-logs)

**验证范围。** 本指南实际运行了 Franka 的无硬件回归测试与 MCP 读写示例，并离线核验了 RB‑Y1 的配置问题。LIBERO 安装命令及两套真机流程按官方文档与源码核对。本次没有在 NVIDIA 仿真工作站、FR3 或 RB‑Y1 上执行部署，现场的设备连接、标定、运动表现和任务成功率以实测为准。
