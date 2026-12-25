(() => {
  "use strict";

  const host = document.getElementById("deploy-module");
  if (!host) return;

  const repo = "https://github.com/robot-agent-exploration/rax";
  const fr = repo + "/blob/8858d7f3e34eff382abae738cf0578d2726a9a0a/";
  const rb = repo + "/blob/36c926ca3cf15921c6fc746a4bf309c26b0aa3c4/";
  const lib = repo + "/blob/libero-pro/container/";
  const cloneFranka = `git clone --branch real/franka --single-branch https://github.com/robot-agent-exploration/rax.git rax-franka
cd rax-franka
git checkout --detach 8858d7f3e34eff382abae738cf0578d2726a9a0a`;
  const routes = {
    mock: {
      name: "无硬件 Mock", subtitle: "普通电脑 · 约定与状态",
      intro: "在 Mac 或 Linux 上，用一个模拟位置验证工具调用。全程无需模型账号、GPU、相机或机器人。",
      steps: [
        { name: "准备离线环境", kind: "安装依赖", lead: "在新终端克隆 Franka 分支。以下命令使用 Python 3.11；使用 3.10 时，将解释器名换为 python3.10。",
          commands: [["终端 · 首次安装", cloneFranka + `
python3.11 -m venv .venv-mock
export RAX_PYTHON="$PWD/.venv-mock/bin/python"
"$RAX_PYTHON" -m pip install numpy scipy opencv-python-headless pyyaml jinja2 pillow pytest 'tomli; python_version < "3.11"'
export RAX_ARTIFACT_ROOT="$PWD/runtime-mock"`]],
          check: "能用指定解释器导入依赖，当前仓库提交为 8858d7f。", issue: "找不到脚本时，先核对当前目录和 git rev-parse --short HEAD；main 仅提供项目索引。",
          ref: ["分支依赖", fr + "README.md#requirements"] },
        { name: "运行回归测试", kind: "执行测试", lead: "在同一终端运行官方离线测试。测试使用模拟桥和临时目录。",
          commands: [["终端 · 测试", `test_tmp=$(mktemp -d /tmp/rax-test.XXXXXX)
"$RAX_PYTHON" -m pytest -q --basetemp="$test_tmp"`]],
          check: "测试无失败。指南在 macOS、Python 3.10.22 上得到 147 项通过、4 项因缺少 ffmpeg 跳过。",
          issue: "Unix socket 路径过长时，使用命令里的短临时目录。录像归档测试需要 ffmpeg。", ref: ["测试说明", fr + "local_tests/README.md"] },
        { name: "生成模拟会话", kind: "仅生成配置", lead: "配置会记录任务描述与 mock 后端。保存命令返回的 JSON 路径，下一步在同一终端使用。",
          commands: [["终端 · 配置", `mock_cfg=$("$RAX_PYTHON" scripts/configure_session.py --robot mock --task smoke --task-text '检查模拟机械臂的位置。')
echo "$mock_cfg"`]],
          check: "打印的文件名是 operator-input.json，配置中的 robot 字段为 mock。", issue: "变量为空或文件找不到时，检查上一条命令的错误输出以及 RAX_ARTIFACT_ROOT 的写权限。", ref: ["配置脚本", fr + "scripts/configure_session.py"] },
        { name: "模拟移动与读回", kind: "运行本地服务", lead: "整段复制。四次调用依次完成握手、读位置、写位置和再次读取，模拟服务在输入结束后退出。",
          commands: [["终端 · MCP 请求", `"$RAX_PYTHON" -m services.controller.frontend --config "$mock_cfg" <<'JSONL'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"mock_observe","arguments":{}}}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"mock_move","arguments":{"position":[0.1,0,0]}}}
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"mock_observe","arguments":{}}}
JSONL`]],
          check: "第 2 条返回 [0.0, 0.0, 0.0]，第 4 条返回 [0.1, 0.0, 0.0]。", issue: "两次都读到零时，确认四行请求发给同一个进程。重启 mock 服务会重置内存中的位置。", ref: ["模拟后端", fr + "services/mock_backend.py"] }
      ]
    },
    libero: {
      name: "LIBERO 仿真", subtitle: "Linux · NVIDIA GPU",
      intro: "在主机运行 MuJoCo 模拟器，在容器运行智能体。用新的终端和独立目录，避免沿用 mock 的数据路径。",
      steps: [
        { name: "核对宿主机", kind: "检查环境", lead: "准备 Linux x86_64、支持 EGL 的 NVIDIA GPU、启用 BuildKit 的 rootful Docker。普通运行账号要能启动容器，主机允许特权容器与 loop 设备。",
          commands: [["终端 · 只读检查", `uname -sm
nvidia-smi
docker info
docker buildx version
losetup -f`]],
          check: "系统、GPU、Docker、BuildKit 和 loop 设备可用，磁盘能容纳环境、素材及约 12 GB 的镜像。", issue: "共享集群禁止特权容器时，可改用 libero-pro/native 分支，并按其独立安装说明执行。", ref: ["容器宿主机要求", lib + "docs/SETUP.md"] },
        { name: "安装环境与素材", kind: "安装依赖", lead: "在新的父目录运行整段命令。源码、环境、数据及智能体镜像均在这一步准备。",
          commands: [["终端 · 仿真安装", `git clone --branch libero-pro/container --single-branch https://github.com/robot-agent-exploration/rax.git rax-libero
cd rax-libero
bash scripts/bootstrap_sources.sh
bash scripts/setup_host_env.sh
bash scripts/setup_libero_pro_env.sh
sim_python="$PWD/runtime/envs/host/bin/python"
"$sim_python" scripts/setup_libero_pro_data.py
"$sim_python" scripts/build_agent_image.py`]],
          check: "主机解释器、仿真环境和容器镜像均成功构建。", issue: "镜像构建中断时，先核对构建日志、可用磁盘、Docker 权限和 BuildKit。", ref: ["安装说明", lib + "docs/SETUP.md"] },
        { name: "设置模型并诊断", kind: "执行测试", lead: "按模型接入说明安装一个支持的智能体 CLI，配置所选提供方的账号或密钥。以下示例使用 GPU 0 和第一个空间任务。",
          commands: [["终端 · 素材与自检", `"$sim_python" scripts/setup_libero_pro_demos.py --gpu 0 --task libero_spatial_0
bash scripts/doctor.sh
"$sim_python" scripts/libero_pro_doctor.py --gpu 0 --task libero_spatial_0`]],
          check: "主机与任务的诊断均通过，能从选定 GPU 获取渲染帧。", issue: "黑帧或 EGL 错误先查 GPU 与渲染后端。模型调用失败时，单独核对 CLI 和该提供方的认证。", ref: ["模型与凭据", lib + "docs/SETUP.md#5-agent-cli-and-model-credentials"] },
        { name: "探索并正式评测", kind: "启动仿真", lead: "打开终端打印的面板地址，选择 New session。任务选 libero_spatial_0、GPU 0、例如 16 回合。点击 Prepare 生成配置；点击 Launch 才开始运行。正式评测选代码模式。",
          commands: [["终端 · 运行操作面板", "bash scripts/run_operator_dashboard.sh"]],
          check: "智能体提交控制程序后，在未见的正式初始状态上运行，得到按回合记录的得分。", issue: "没有提交合格程序时，检查最后一次演练和剩余探索预算。比较实验要固定模型、预算、观测与评测布局。", ref: ["启动与评测", lib + "docs/USAGE.md"] }
      ]
    },
    franka: {
      name: "Franka FR3", subtitle: "真机 · 单臂与三台相机",
      intro: "FR3 配合 FCI、Polymetis 和 ZED 运行。每条真机命令由现场操作员在指定主机执行。将 /path/to/... 换成现场路径。",
      steps: [
        { name: "准备主机与双桥", kind: "安装与接线", lead: "在 Linux 主机准备原生 Claude Code、bubblewrap、socat、ffmpeg、Python 3.10+ 及与 ZED SDK 配套的 pyzed。使用平行夹爪，默认技能按两台固定 ZED 和一台腕部 ZED Mini 编写。",
          extra: "现场需要自行提供手臂和夹爪的两个 HTTP 桥服务端。仓库里的 bridges.py 仅是客户端。按官方协议验收限速、拒绝不可达目标、保持以及断指令 0.5 秒时触发的看门狗。由 Polymetis 独占 FCI。",
          commands: [["Linux · 新目录或复用上方同版本仓库", cloneFranka],["Linux · 使用实际解释器与数据盘", `export RAX_PYTHON=/path/to/robot-env/bin/python
export RAX_ARTIFACT_ROOT=/path/to/real-robot-data/franka
"$RAX_PYTHON" -c 'import numpy, scipy, cv2, yaml, jinja2, PIL, pyzed.sl'`]],
          check: "机器人环境能导入依赖，两个桥符合协议并在运行，FCI 由唯一控制进程占用。", issue: "仅安装 libfranka、ROS 2 或 RAX 源码不会启动桥。按现场驱动补桥，或另写后端。", ref: ["桥接服务端协议", fr + "README.md#bridge-contract"] },
        { name: "校验状态与相机", kind: "只读检查", lead: "先读取两个默认本机端口；随后复制模板，按现场填写标定和范围。已有相机配置时直接使用现有文件。",
          commands: [["Linux · 桥状态", `curl -fsS http://127.0.0.1:50054/state
curl -fsS http://127.0.0.1:50053/state`],["Linux · 站点配置", `cp -n examples/franka.json franka-local.json
export FRANKA_CALIBRATION_DIR=/path/to/camera-calibration
export RAX_BACKEND_OPTIONS="$PWD/franka-local.json"
export RAX_PROTECTED_PATHS=/path/to/droid:/path/to/polymetis-env`]],
          extra: "填各相机 serial、mount、外参文件、避开实时线程的 camera_cpus 和实测 TCP 工作区（米）。固定相机存基座→相机的矩阵，腕相机存 TCP→相机的矩阵。手臂桥返回法兰位姿。真实硬件依赖和 SDK 路径要加入隔离列表。",
          check: "七个关节角和法兰位姿有效，夹爪 stale 为 false。站点配置替换了示例序列号、外参与工作空间。", issue: "远程桥或自定义端口还要核对操作员 CLI、面板以及 /hold 的实际目标，它们默认访问本机。", ref: ["相机与站点标定", fr + "README.md#4-cameras-and-calibration"] },
        { name: "读取真实首帧", kind: "未授权运动", lead: "先配置实验账号；也可在配置时选 anthropic 或 openrouter，并在启动时用 --key-file 传入权限为 0600 的文件。下列观察会话始终保持运动未授权。",
          commands: [["Linux · 首次模型登录", "bash scripts/setup_claude_experiment_login.sh"],["终端 A · 仅生成配置", `inspect_cfg=$("$RAX_PYTHON" scripts/configure_session.py --robot franka --task inspect_table --task-text '保持静止。读取状态和每台相机的新帧，报告标记的位置和坐标系。')
echo "$inspect_cfg"`],["终端 A · 启动观察会话", `bash scripts/start_agent.sh --config "$inspect_cfg" --no-gemini`],["终端 B · 相同环境变量", "bash scripts/run_dashboard.sh"]],
          check: "各相机的新帧与现场一致。用至少两个已知位置标记核对投影，基座坐标误差低于任务容差。完成后 Ctrl-C 停止观察会话。", issue: "偏差方向总相同，检查外参方向、长度单位、法兰与 TCP 偏置。只生成 JSON 时使用 configure_session.py。", ref: ["凭据与运行", fr + "README.md#7-agent-cli-and-credentials"] },
        { name: "现场授权与撤权", kind: "真机运动授权", lead: "熟悉该设备的人先在 motion-check.md 中写明安全区内的一次短程 franka_move_pose 位移、方向和停止条件。清空工作区，操作员守在物理急停旁。分开执行以下操作。",
          commands: [["终端 A · 配置并等待现场确认", `motion_cfg=$("$RAX_PYTHON" scripts/configure_session.py --robot franka --task supervised_pose_check --task-file motion-check.md)
echo "$motion_cfg"
bash scripts/start_agent.sh --config "$motion_cfg"`],["终端 B · 用 A 打印的实际路径核对", `motion_cfg=/path/to/this-motion-session/operator-input.json
"$RAX_PYTHON" scripts/arm_robot.py "$motion_cfg" status`],["操作者 · 确认后单独运行，手工输入 ARM", `"$RAX_PYTHON" scripts/arm_robot.py "$motion_cfg" arm --minutes 2`],["操作者 · 撤销指定会话授权", `"$RAX_PYTHON" scripts/arm_robot.py "$motion_cfg" disarm`]],
          extra: "笛卡尔伺服逐周期复查授权。阻塞式关节动作、夹爪须另验停止行为。bash scripts/franka disarm 会撤销所有会话授权，并尝试向默认手臂桥发送 /hold。通信异常按现场物理急停规程处理。",
          check: "实测小动作的方向和终点；撤权后目视并用遥测确认机械臂停止、保持。", issue: "动作超时先看现场位姿和 mcp.jsonl 的错误阶段。重发相对运动可能造成二次位移。", ref: ["运动与停止实现", fr + "services/franka/backend.py#L382-L448"] },
        { name: "换布局验证任务", kind: "真机任务", lead: "把一次泡棉块入盘任务写入 first-task.md，明确成功画面、遮挡与抓取不确定时的停止条件。新会话需重新核对与授权，人员入场重置前先撤权并确认设备状态。",
          commands: [["终端 A · 新任务配置", `task_cfg=$("$RAX_PYTHON" scripts/configure_session.py --robot franka --task foam_to_tray --task-file first-task.md)
echo "$task_cfg"`],["终端 A · 启动新任务", `bash scripts/start_agent.sh --config "$task_cfg"`]],
          check: "同一版本能在未调试的新布局独立运行，记录成功次数、人工干预、耗时及录像。", issue: "换位置后失败，核对抓取前后是否重新取帧，程序是否复用了初始场景中的绝对坐标。", ref: ["真机控制程序约定", fr + "agent_skills/task/autonomous-control/SKILL.md"] }
      ]
    },
    rainbow: {
      name: "Rainbow RB-Y1", subtitle: "真机 · Jetson 与移动双臂",
      intro: "官方配置针对 RB-Y1 Model A、控制器固件 0.8.0 与 rby1-sdk 0.8.3。以下修正针对提交 36c926c；其他版本先复核源码。",
      steps: [
        { name: "准备机载环境", kind: "安装依赖", lead: "在接有两个 Dynamixel 夹爪与头部 ZED 2i 的 Jetson 上操作。确认控制器地址可达、串口稳定为 /dev/rby1_gripper，停止占用相机、夹爪或控制器的其他程序。",
          commands: [["Jetson · 软件版本与隔离环境", `git clone --branch real/rainbow --single-branch https://github.com/robot-agent-exploration/rax.git rax-rby1
cd rax-rby1
git checkout -b codex/rby1-bringup 36c926ca3cf15921c6fc746a4bf309c26b0aa3c4
python3.10 -m venv "$HOME/envs/rax-rby1"
python3 -m venv "$HOME/envs/rax-agent"
export RAX_PYTHON="$HOME/envs/rax-rby1/bin/python"
export RAX_AGENT_PYTHON="$HOME/envs/rax-agent/bin/python"
"$RAX_PYTHON" -m pip install rby1-sdk==0.8.3 numpy scipy opencv-python-headless jinja2 tomli pillow pytest imageio-ffmpeg
"$RAX_AGENT_PYTHON" -m pip install numpy scipy opencv-python-headless pillow matplotlib`]],
          extra: "在机器人环境安装与 ZED SDK 配套的 pyzed wheel。安装原生 Claude Code、bubblewrap 与 socat；Ubuntu 24.04 检查 AppArmor 的用户命名空间权限。RAX_ARTIFACT_ROOT 指向数据盘，RAX_PROTECTED_PATHS 列出真实的服务环境、SDK 与遥操作目录。运行 bash scripts/setup_claude_experiment_login.sh 配置实验账号，或选 API 凭据。",
          check: "robot 环境能导入 pyzed.sl 与 rby1_sdk。智能体使用独立 Python，SDK 与现场固件匹配。", issue: "遇到驱动不匹配先核对控制器固件、SDK 与 USB 权限。相机或夹爪总线只能由一个进程持有。", ref: ["机载环境与凭据", rb + "README.md#setup"] },
        { name: "校准并修正外参读取", kind: "核对源码", lead: "填写 rby1-local.json 的控制器 address、camera_serial、head_camera_extrinsic 和已验证限值。外参表示左光学坐标系在 link_head_2 下的位姿，平移单位为米。",
          extra: "该版本 Rby1Backend.__init__ 将外参矩阵赋给 camera，覆盖相机对象。设置自己的矩阵后，观察首帧可能报 list 没有 read 方法。在 services/rby1/backend.py 用下段替换运动学初始化，后面的 self.camera = camera 保留。",
          commands: [["Python · 替换初始化代码", `if kinematics is None:
    path = self.options["urdf_path"]
    head_camera_extrinsic = self.options["head_camera_extrinsic"]
    if path:
        kinematics = Kinematics(urdf_path=path, head_camera=head_camera_extrinsic)
    else:
        kinematics = Kinematics(urdf_text=self.robot.urdf(), head_camera=head_camera_extrinsic)`]],
          check: "相机对象保持可调用，运动学对象接收到本机外参；在后续静止相机会话中复核实际几何精度。", issue: "默认外参来自作者的机器。成功读取 RGB 图像，不能证明反投影到基座坐标的精度。", ref: ["外参变量冲突位置", rb + "services/rby1/backend.py#L210-L226"] },
        { name: "保留验机现场配置", kind: "核对源码", lead: "该版本的 scripts/rby1_motion_check.py 会整块覆盖 backend_options。现场使用自定义地址或限值时，先改为保留它们，再仅覆盖验机需要的项。",
          commands: [["Python · 替换验机配置", `options = dict(config.backend_options)
options["stream_enabled"] = False
options["camera"] = False
options["grippers"] = step == "gripper" and options.get("grippers", True)
if step == "disarm_test":
    options["head_speed_radps"] = min(0.1, options.get("head_speed_radps", 0.1))
backend = Rby1Backend(replace(config, backend_options=options))`]],
          check: "修改后保留现场地址和更低的运动上限。运动检查关闭相机和连续录制。", issue: "验机进程仍连接默认地址时，重新核对这处覆盖以及本次会话的 backend_options。", ref: ["配置覆盖位置", rb + "scripts/rby1_motion_check.py#L179-L186"] },
        { name: "验证未授权状态", kind: "未授权运动", lead: "在临时验机会话中先读状态，再验证未授权运动会被拒绝。配置脚本输出 JSON 文件路径；验机脚本接受这个文件所在的目录。",
          commands: [["Jetson · 配置并检查", `check_cfg=$("$RAX_PYTHON" scripts/configure_session.py --robot rby1 --backend-options "$PWD/rby1-local.json" --task motion_check --task-text '现场受监督验机')
check_root=$(dirname "$check_cfg")
"$RAX_PYTHON" scripts/rby1_motion_check.py "$check_root" status
"$RAX_PYTHON" scripts/rby1_motion_check.py "$check_root" disarmed`]],
          check: "status 仅连接并显示状态；disarmed 明确报告未获授权的命令被拒绝。", issue: "报 STOPPED、FAIL 或状态为空都应停止验收。此版即使捕获异常也可能正常退出，请核对实际输出与会话目录。", ref: ["验机脚本", rb + "scripts/rby1_motion_check.py"] },
        { name: "现场验证撤权", kind: "真机运动授权", lead: "清空双臂和底盘工作区，操作员守在急停旁。终端 A 先进入 head 步骤等待授权；终端 B 核对最新会话 ID。首次获准运动可能使驱动上电。",
          commands: [["终端 A · 等待授权", `"$RAX_PYTHON" scripts/rby1_motion_check.py "$check_root" head`],["终端 B · 确认最新会话", "bash scripts/rby1 status"],["操作者 · 确认后手工输入 ARM", "bash scripts/rby1 arm 5"],["操作者 · 撤权", "bash scripts/rby1 disarm"]],
          check: "观察头部小幅往返、撤权后的实际停止与保持。按现场流程独立执行 disarm_test，并核对 PASS 及保持误差。", issue: "不能只看验机命令的退出码。查看脚本打印的 PASS/FAIL、实际位姿和保持误差。", ref: ["运动检查与撤权", rb + "README.md#check-the-robot-first"] },
        { name: "读首帧再创建任务", kind: "未授权观察", lead: "验机脚本主动关闭相机。新建普通会话、保持运动未授权，验证头部相机 RGB-D 首帧和已知标记的位置。结束观察会话后再创建实际任务。",
          commands: [["Jetson · 生成静止观察配置", `camera_cfg=$("$RAX_PYTHON" scripts/configure_session.py --robot rby1 --backend-options "$PWD/rby1-local.json" --agent-python "$RAX_AGENT_PYTHON" --task inspect_head_camera --task-text '保持静止。读取头部相机新帧，报告已知标记的位置和坐标系。')`],["Jetson · 启动观察", `bash scripts/start_agent.sh --config "$camera_cfg" --no-gemini`]],
          extra: "实际任务另建配置、换成 --task foam_to_tray --task-file first-task.md，并保留 backend-options 和 agent-python。单臂、夹爪、躯干及底盘分别验收，再开放已通过的能力；每个任务单独核对授权。",
          check: "已知标记的基座坐标与实测相符。使用启用的运动模式进行独立任务测试，记录干预和失败步骤。", issue: "无首帧时核对自定义外参变量、ZED 序列号及设备占用。", ref: ["运行任务会话", rb + "README.md#run-a-session"] }
      ]
    }
  };

  const storageKey = "rax-explorer.deploy.v1";
  const blank = () => ({ route: "mock", positions: {}, checked: {} });
  let state = blank();
  let stored = true;
  try {
    const raw = JSON.parse(window.localStorage.getItem(storageKey));
    if (raw && typeof raw === "object") {
      if (Object.hasOwn(routes, raw.route)) state.route = raw.route;
      for (const [id, route] of Object.entries(routes)) {
        const pos = raw.positions?.[id];
        if (Number.isInteger(pos) && pos >= 0 && pos < route.steps.length) state.positions[id] = pos;
        if (Array.isArray(raw.checked?.[id])) {
          state.checked[id] = new Set(raw.checked[id].filter(i => Number.isInteger(i) && i >= 0 && i < route.steps.length));
        }
      }
    }
  } catch { stored = false; }

  function save() {
    try {
      const checked = Object.fromEntries(Object.entries(state.checked).map(([id, steps]) => [id, [...steps]]));
      window.localStorage.setItem(storageKey, JSON.stringify({ ...state, checked }));
      stored = true;
    } catch { stored = false; }
  }

  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function button(className, label, action) {
    const node = el("button", className, label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function openStep(i) {
    state.positions[state.route] = i;
    save();
    render();
    host.querySelector(".dp-detail-title")?.focus({ preventScroll: true });
  }

  async function copyBlock(text, control, code) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("manual copy");
      await navigator.clipboard.writeText(text);
      control.textContent = "已复制";
    } catch {
      const area = el("textarea", "dp-clipboard");
      area.value = text;
      area.readOnly = true;
      host.append(area);
      area.focus();
      area.select();
      let copied = false;
      try { copied = Boolean(document.execCommand("copy")); } catch {}
      area.remove();
      control.focus({ preventScroll: true });
      if (copied) {
        control.textContent = "已复制";
      } else {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        control.textContent = "已选中，请手动复制";
      }
    }
    window.setTimeout(() => { if (control.isConnected) control.textContent = "复制"; }, 3000);
  }

  function render() {
    const id = state.route;
    const route = routes[id];
    const i = state.positions[id] || 0;
    const checked = state.checked[id] || (state.checked[id] = new Set());
    const step = route.steps[i];
    const nav = el("nav", "dp-routes");
    nav.setAttribute("aria-label", "选择部署环境");
    Object.entries(routes).forEach(([key, data]) => {
      const active = id === key;
      const item = button("dp-route", data.name, () => {
        state.route = key;
        save();
        render();
        host.querySelector('.dp-route[aria-pressed="true"]').focus({ preventScroll: true });
      });
      item.setAttribute("aria-pressed", String(active));
      nav.append(item);
    });

    const side = el("aside", "dp-steps");
    const status = el("div", "dp-steps-status");
    status.append(el("span", "dp-steps-label", "现场验收"), el("span", "dp-progress", checked.size + " / " + route.steps.length));
    side.append(status);
    const meter = el("progress", "dp-meter");
    meter.max = route.steps.length;
    meter.value = checked.size;
    meter.setAttribute("aria-label", "已验收步骤");
    side.append(meter);
    const list = el("ol", "dp-list");
    route.steps.forEach((s, index) => {
      const li = el("li");
      const navBtn = button("dp-step", "", () => openStep(index));
      if (index === i) navBtn.setAttribute("aria-current", "step");
      const mark = el("span", "dp-step-no" + (checked.has(index) ? " dp-step-done" : ""), checked.has(index) ? "✓" : String(index + 1).padStart(2, "0"));
      mark.setAttribute("aria-hidden", "true");
      navBtn.setAttribute("aria-label", "步骤 " + (index + 1) + "，" + s.name + (checked.has(index) ? "，已验收" : ""));
      navBtn.append(mark, el("span", "dp-step-name", s.name));
      li.append(navBtn);
      list.append(li);
    });
    side.append(list);
    const progressNote = el("p", "dp-local-note", stored ? "进度保存在当前浏览器" : "当前浏览器仅临时保存进度");
    side.append(progressNote);

    const panel = el("div", "dp-card");
    const heading = el("div", "dp-card-heading");
    const routeHeading = el("div", "dp-route-heading");
    routeHeading.append(el("strong", "dp-card-name", route.name), el("span", "dp-card-subtitle", route.subtitle));
    heading.append(routeHeading, el("span", "dp-offline", "离线手册 · 未连接设备"));
    const intro = el("p", "dp-intro", route.intro);
    const body = el("div", "dp-body");
    const detail = el("section", "dp-detail");
    const meta = el("div", "dp-meta");
    meta.append(el("span", "dp-position", "步骤 " + String(i + 1).padStart(2, "0")), el("span", "dp-kind", step.kind));
    const title = el("h3", "dp-detail-title", step.name);
    title.tabIndex = -1;
    detail.append(meta, title, el("p", "dp-lead", step.lead));
    if (step.extra) detail.append(el("p", "dp-extra", step.extra));
    for (const [label, content] of step.commands) {
      const shell = el("div", "dp-shell");
      const bar = el("div", "dp-shell-bar");
      const code = el("code", null, content);
      const control = button("dp-copy", "复制", () => copyBlock(content, control, code));
      control.setAttribute("aria-label", "复制 · " + label);
      control.setAttribute("aria-live", "polite");
      bar.append(el("span", null, label), control);
      const pre = el("pre", "dp-pre");
      pre.tabIndex = 0;
      pre.append(code);
      shell.append(bar, pre);
      detail.append(shell);
    }
    const check = el("label", "dp-check");
    const input = el("input");
    input.type = "checkbox";
    input.checked = checked.has(i);
    input.addEventListener("change", () => {
      if (input.checked) checked.add(i);
      else checked.delete(i);
      save();
      render();
      host.querySelector(".dp-check input").focus({ preventScroll: true });
    });
    const text = el("span", "dp-check-text");
    text.append(el("strong", null, "我已核对通过标准"), el("span", null, step.check));
    check.append(input, text);
    detail.append(check);
    const resources = el("div", "dp-resources");
    const note = el("details", "dp-issue");
    note.append(el("summary", null, "常见故障"), el("p", null, step.issue));
    const source = el("a", "dp-source", step.ref[0] + " ↗");
    source.href = step.ref[1];
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    resources.append(note, source);
    detail.append(resources);
    const controls = el("div", "dp-actions");
    const back = button("dp-back", "←  上一步", () => openStep(i - 1));
    back.disabled = i === 0;
    if (i < route.steps.length - 1) {
      controls.append(back, button("dp-next", "下一步  →", () => openStep(i + 1)));
    } else {
      controls.append(back, el("span", "dp-end", checked.size === route.steps.length ? "本路线验收完成" : "已到最后一步"));
    }
    detail.append(controls);
    body.append(side, detail);
    panel.append(heading, intro, body);
    host.replaceChildren(nav, panel);
  }
  render();
})();
