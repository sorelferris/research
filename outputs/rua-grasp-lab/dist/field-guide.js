(() => {
  const guide = document.getElementById("field-guide");
  if (!guide) return;

  const style = document.createElement("style");
  style.textContent = `
    #field-guide {
      --guide-ink: #1f3443;
      --guide-muted: #485b64;
      --guide-rule: #cecfc7;
      --guide-rust: #92492f;
      color: var(--guide-ink);
    }
    #field-guide section { scroll-margin-top: 5rem; }
    #field-guide .fg-section { padding-block: clamp(3.25rem, 7vw, 6rem); }
    #field-guide .fg-section + .fg-section { border-top: 1px solid var(--guide-rule); }
    #field-guide .fg-intro { max-width: 52rem; margin: .8rem 0 1.7rem; color: var(--guide-muted); line-height: 1.75; }
    #field-guide .fg-table-wrap { overflow-x: auto; border: 1px solid var(--guide-rule); border-radius: .55rem; }
    #field-guide table { width: 100%; min-width: 42rem; border-collapse: collapse; table-layout: fixed; font-size: .94rem; line-height: 1.65; text-align: left; }
    #field-guide th, #field-guide td { padding: .95rem clamp(.85rem, 1.5vw, 1.35rem); vertical-align: top; overflow-wrap: anywhere; }
    #field-guide thead th { background: #243b4a; color: #faf8f1; font-weight: 650; }
    #field-guide thead th:first-child { width: 16%; }
    #field-guide tbody th { font-weight: 650; color: var(--guide-ink); }
    #field-guide tbody tr + tr { border-top: 1px solid var(--guide-rule); }
    #field-guide tbody tr:nth-child(even) { background: #eeeee6; }
    #field-guide .fg-refs { margin: 1.1rem 0 0; font-size: .85rem; color: var(--guide-muted); line-height: 1.8; }
    #field-guide .fg-refs a { display: inline-block; color: var(--guide-rust); text-decoration: underline; text-underline-offset: .2em; margin-inline-end: .8rem; }
    #field-guide .fg-layout { display: grid; grid-template-columns: minmax(13rem, .7fr) minmax(0, 1.45fr); gap: clamp(1.75rem, 6vw, 6rem); align-items: start; }
    #field-guide .fg-details { border-top: 2px solid var(--guide-ink); }
    #field-guide details { border-bottom: 1px solid var(--guide-rule); }
    #field-guide summary { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3.7rem; padding: .75rem .25rem; font-weight: 650; font-size: 1.05rem; line-height: 1.5; }
    #field-guide summary::-webkit-details-marker { display: none; }
    #field-guide summary::after { content: ""; width: .55rem; height: .55rem; border-right: 2px solid var(--guide-rust); border-bottom: 2px solid var(--guide-rust); transform: rotate(45deg); flex: 0 0 auto; margin: 0 .4rem .25rem; }
    #field-guide details[open] summary::after { transform: rotate(225deg); margin: .25rem .4rem 0; }
    #field-guide details[open] summary { color: var(--guide-rust); }
    #field-guide .fg-answer { padding: 0 .25rem 1.2rem; color: var(--guide-muted); line-height: 1.8; }
    #field-guide .fg-answer p { margin: 0 0 .6rem; }
    #field-guide .fg-answer p:last-child { margin-bottom: 0; }
    #field-guide .fg-answer dl { margin: .7rem 0; padding: .7rem .9rem; background: #eceee8; border-left: 3px solid #8d9d98; }
    #field-guide .fg-answer dt { margin-top: .5rem; font-weight: 650; color: var(--guide-ink); }
    #field-guide .fg-answer dt:first-child { margin-top: 0; }
    #field-guide .fg-answer dd { margin: .1rem 0 .25rem; font-size: .92rem; }
    #field-guide .fg-answer code { font-size: .88em; font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
    #field-guide :focus-visible { outline: 3px solid #aa5738; outline-offset: 3px; }
    #field-guide .fg-hint { display: none; font-size: .8rem; color: var(--guide-muted); margin: .6rem 0; }
    @media (max-width: 720px) {
      #field-guide .fg-layout { grid-template-columns: 1fr; gap: 1rem; }
      #field-guide .fg-hint { display: block; }
      #field-guide .fg-layout .fg-intro { margin-bottom: .5rem; }
    }
  `;
  document.head.append(style);

  guide.innerHTML = `
    <section id="compare" class="fg-section" aria-labelledby="fg-compare-title">
      <div class="wrap">
        <header class="section-head">
          <h2 id="fg-compare-title">三种架构，谁决定重抓？</h2>
        </header>
        <p class="fg-intro"><strong>RUA</strong>（Robot-Use Agent，机器人使用智能体）描述智能体如何调用机器人接口、查看结果并继续决策。<strong>VLA</strong>（Vision-Language-Action Model，视觉–语言–动作模型）从图像、指令和可选的机器人状态预测动作。两者可以组合：积木滑落时，上层智能体更新抓取目标，下层策略根据新画面执行。</p>
        <p class="fg-hint">横向滑动可查看全部三种架构。</p>
        <div class="fg-table-wrap" tabindex="0" role="region" aria-labelledby="fg-compare-title">
          <table aria-label="红色积木抓放任务的三种控制架构对照">
            <thead><tr>
              <th scope="col">对照维度</th><th scope="col">直接 RUA</th><th scope="col">独立 VLA</th><th scope="col">RUA 调用 VLA</th>
            </tr></thead>
            <tbody>
              <tr><th scope="row">谁给出动作</th><td>智能体观察现场、选择夹爪目标，规划器求到达目标的轨迹。</td><td>学习到的策略根据指令与画面，给出一个动作或一小段动作。</td><td>上层指定子目标，下层 VLA 根据子目标和最新画面生成局部动作。</td></tr>
              <tr><th scope="row">接口传什么</th><td>本例传基座坐标系下的目标位置、朝向和夹爪开度。</td><td>本例传带时间顺序的动作块。部署时按训练约定解码单位和动作空间。</td><td>上层可传“拿起红块”，也可传具体抓姿。下层返回执行状态。</td></tr>
              <tr><th scope="row">何时再看现场</th><td>执行一小段运动，回传实际位姿和新画面，智能体再选目标。</td><td>执行动作块的一部分或全部，再读新画面，预测下一段。</td><td>下层随动作更新观测。上层在子任务结束、超时或异常时复查。</td></tr>
              <tr><th scope="row">积木滑落后</th><td>智能体查看腕部画面与夹爪开度，重新定位桌上的积木并换抓点。</td><td>新画面进入同一策略。它能否输出重抓动作，取决于对该状态的学习与泛化。</td><td>上层确认积木滑落，修订抓取目标，下层据此生成新动作。</td></tr>
              <tr><th scope="row">先查什么故障</th><td>抓点是否选错、坐标是否对齐、动作结果返回时场景是否已变。</td><td>相机视角与动作尺度是否匹配训练条件，已排队动作是否执行过久。</td><td>子目标是否说清、下层是否能执行、失败状态能否及时回到上层。</td></tr>
            </tbody>
          </table>
        </div>
        <p class="fg-refs">延伸阅读　<a href="https://web.mit.edu/phillipi/www/writing/robot-use-agents.html">RUA 概念原文</a><a href="https://zefanw.github.io/JustRUA/">JustRUA 项目与仿真演示</a><a href="https://arxiv.org/html/2609.24170v2">RoboProbe 的末端接口</a><a href="https://arxiv.org/abs/2410.24164">π₀ 的动作块</a><a href="https://arxiv.org/html/2611.22584v1">InteractVLA 的几何子目标</a></p>
      </div>
    </section>
    <section id="deploy" class="fg-section" aria-labelledby="fg-deploy-title">
      <div class="wrap fg-layout">
        <div>
          <header class="section-head"><h2 id="fg-deploy-title">接入一台真实机械臂</h2></header>
          <p class="fg-intro">下面是一套 ROS 2 台架的部署示例。消息字段与验收条件用于说明设计，实际取值要按机械臂、夹爪、相机和任务实测。</p>
        </div>
        <div class="fg-details">
          <details open>
            <summary>对齐相机、基座与夹爪</summary>
            <div class="fg-answer">
              <p>先让相机看一个已知位置的标记。用相机内参和深度估计其三维位置，通过 <code>tf2</code> 把采图时刻的位置从 <code>camera_optical_frame</code> 变换到 <code>base_link</code>。在多个位置核对标记、投影与实际夹爪中心是否对齐。</p>
              <p>把指尖中点定义为抓取参考点，并记录它相对法兰的变换。腕部相机会随机械臂运动，查变换要用图像的采集时间。同步相机与机器人时钟，再设定可接受的观测年龄。</p>
            </div>
          </details>
          <details>
            <summary>约定观测、动作与结果三类消息</summary>
            <div class="fg-answer">
              <p>以下是适配层字段示例。每个指令关联一次观测和一个可追踪的目标，便于还原积木何时滑落。</p>
              <dl>
                <dt>观测　<code>Observation</code></dt>
                <dd><code>obs_id</code>、采集时刻 <code>stamp</code>（同一 ROS 时钟）、各相机 <code>frame_id</code>、RGB、可选深度（m）、关节角（rad）和实测夹爪开度（m）。记录各传感器各自的时间戳。</dd>
                <dt>动作　<code>Goal</code></dt>
                <dd><code>goal_id</code>、<code>obs_id</code>、<code>valid_until</code>。位姿目标写明参考系、绝对位置（m）、四元数（x, y, z, w）及夹爪开度（m）。若采用关节动作块，另附关节名、有序关节角（rad）和各点相对起始时刻（s）。</dd>
                <dt>结果　<code>Result</code></dt>
                <dd>同一 <code>goal_id</code>、结束时刻、完成／拒绝／取消／超时及原因，实际末端位姿、夹爪开度和新的 <code>obs_id</code>。另用执行后的图像核对积木是否仍在夹爪中。</dd>
              </dl>
            </div>
          </details>
          <details>
            <summary>把模型输出送入本地控制器</summary>
            <div class="fg-answer">
              <p>直接 RUA 的位姿先经逆运动学和轨迹规划。VLA 的动作块按训练约定解码并映射到该机器人。混合系统还要把上层子目标绑定到对应的执行请求。下发前检查时间有效性、关节顺序、工作空间、限速与碰撞条件。</p>
              <p>ROS 2 实现可用 <code>FollowJointTrajectory</code> 发送已校验的关节轨迹，订阅执行反馈。相机帧过期或坐标变换缺失时，返回原因并重新观测。先在仿真和空载工位验证取消指令与本地限位，再做低速抓放。</p>
              <p class="fg-refs"><a href="https://arxiv.org/html/2610.02459v1">OpenRUA 的 ROS 2 接口</a><a href="https://control.ros.org/rolling/doc/ros2_controllers/joint_trajectory_controller/doc/userdoc.html">ROS 2 轨迹控制器</a></p>
            </div>
          </details>
          <details>
            <summary>滑落时中断旧动作，确认新抓点</summary>
            <div class="fg-answer">
              <p>夹爪到达目标位姿，只说明机械臂完成了这段运动。提起后还要结合腕部画面、实测指间距或接触反馈，检查积木是否随夹爪移动。</p>
              <p>若确认滑落，请求取消尚未执行的搬运动作，等控制器确认停止，再定位积木并按上表重抓。若证据互相矛盾，先换视角。达到预设重试上限即记录失败，并把控制权交回操作员。</p>
            </div>
          </details>
          <details>
            <summary>用配对试验比较恢复和吞吐</summary>
            <div class="fg-answer">
              <p>三种架构轮换测试同一批布局、光照、指令和滑落扰动，统一操作时限、重试与人工介入规则。对照混合系统时，给独立 VLA 使用同一策略权重。记录每种配置能看到的传感器和使用的工具。</p>
              <p>逐项报告<strong>放稳率</strong>（碗内稳定且夹爪已撤离的次数／全部试验）、<strong>扰动恢复率</strong>（自行重抓并放稳的次数／实际施加滑落的试验数）、<strong>端到端延迟</strong>（采图到动作开始）和每小时合格件数。把失败、超时、复位和人工介入的时间也记入工位总耗时。</p>
              <p class="fg-refs"><a href="https://openrua.ai/revisiting-rua">RoboDojo 评测协议复查</a><a href="https://arxiv.org/html/2611.32233v1">RoboClock 的实时评测</a></p>
            </div>
          </details>
        </div>
      </div>
    </section>`;
})();
