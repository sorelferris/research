(() => {
  const root = document.getElementById("results-module");
  if (!root || root.querySelector(".rxr-tabs")) return;

  const paper = "https://arxiv.org/html/2610.22496v1";
  const themes = [
    {
      id: "budget",
      tab: "探索预算",
      title: "多给一些探索回合，程序换到新场景还能做好吗？",
      metric: "未见场景的综合得分",
      rows: [
        { label: "4 回合", value: 25, text: "≈25%" },
        { label: "128 回合", value: 79, text: "≈79%", focus: true }
      ],
      value: "54",
      unit: "个百分点",
      takeaway: "从 4 到 128 个探索回合，五套仿真基准的平均得分约提高 54 个百分点。",
      method: "先在各基准内对任务取平均，再对五个基准等权平均。部分基准允许子目标得分。任务在某个预算下缺少数据时，沿用上一个已测预算的结果。",
      source: "图 1 与汇总方法",
      link: "#S13"
    },
    {
      id: "transfer",
      tab: "布局迁移",
      title: "物体换了起始区域，同一套程序还能完成任务吗？",
      metric: "LIBERO 与 LIBERO-Pro 的平均成功率",
      rows: [
        { label: "标准布局", value: 98.5, text: "98.5%" },
        { label: "位置互换", value: 76.0, text: "76.0%" },
        { label: "互换后适应", value: 84.4, text: "84.4%", focus: true }
      ],
      value: "8.4",
      unit: "个百分点",
      takeaway: "允许程序在另外的扰动布局上再探索至多 5 回合，成功率从 76.0% 回升到 84.4%。",
      method: "四组任务共 40 项。每项分别使用 50 个官方初始状态和 50 个位置扰动状态评测。任务目标一致，探索与适应都避开正式测试的初始状态。",
      source: "表 6 · 布局扰动",
      link: "#S5.T6"
    },
    {
      id: "runtime",
      tab: "运行耗时",
      title: "把动作写成程序后，空气炸锅任务快在哪里？",
      metric: "Franka FR3 · 两次成功运行",
      value: "241",
      unit: "倍",
      takeaway: "首次成功包含探索。后来程序生成动作只花 18 秒，机械臂、夹爪和感知调用仍花了 2.5 分钟。",
      method: "论文分别计时。计算耗时仅计机器人接口调用以外的墙钟时间，机器人耗时合计机械臂、夹爪与感知调用。241 倍按 72.3 分钟除以 18 秒得出，仅适用于计算耗时。",
      source: "表 9 · 真机计时",
      link: "#S5.T9"
    }
  ];

  function percentChart(theme) {
    const rows = theme.rows.map(({ label, value, text, focus }) => `
      <li class="rxr-bar-row">
        <div class="rxr-row-title"><span>${label}</span><b>${text}</b></div>
        <div class="rxr-track" aria-hidden="true"><span class="rxr-bar${focus ? " rxr-focus-bar" : ""}" style="width:${value}%"></span></div>
      </li>`).join("");
    return `<ul class="rxr-bars" aria-label="${theme.metric}">${rows}</ul>
      <div class="rxr-scale" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>`;
  }

  function timingChart() {
    return `<table class="rxr-times">
      <thead><tr><th scope="col">计时项目</th><th scope="col">智能体首次成功</th><th scope="col">程序独立运行</th></tr></thead>
      <tbody>
        <tr><th scope="row">计算耗时</th><td><b>72.3</b> 分钟</td><td class="rxr-highlight"><b>18</b> 秒</td></tr>
        <tr><th scope="row">机器人耗时</th><td><b>2.9</b> 分钟</td><td><b>2.5</b> 分钟</td></tr>
      </tbody></table>`;
  }

  function panel(theme, index) {
    return `<div class="rxr-panel" id="rxr-panel-${theme.id}" role="tabpanel"
      aria-labelledby="rxr-tab-${theme.id}" tabindex="0"${index === 0 ? "" : " hidden"}>
      <h3 class="rxr-heading">${theme.title}</h3>
      <div class="rxr-comparison">
        <div class="rxr-plot">
          <p class="rxr-metric">${theme.metric}</p>
          ${theme.id === "runtime" ? timingChart() : percentChart(theme)}
        </div>
        <div class="rxr-insight">
          <div class="rxr-delta"><span>${theme.id === "budget" ? "≈" : ""}${theme.value}</span><span>${theme.unit}</span></div>
          <p>${theme.takeaway}</p>
        </div>
      </div>
      <div class="rxr-note"><strong>评测口径</strong><p>${theme.method} <a href="${paper}${theme.link}">论文${theme.source}<span aria-hidden="true"> ↗</span></a></p></div>
    </div>`;
  }

  root.innerHTML = `<div class="rxr-tabs" role="tablist" aria-label="实验主题">
    ${themes.map((theme, index) => `<button type="button" class="rxr-tab" role="tab" id="rxr-tab-${theme.id}"
      aria-controls="rxr-panel-${theme.id}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${theme.tab}</button>`).join("")}
    </div><div class="rxr-frame">${themes.map(panel).join("")}</div>`;

  const buttons = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  function selectTab(index) {
    buttons.forEach((button, i) => {
      const active = index === i;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => selectTab(index));
    button.addEventListener("keydown", (event) => {
      const target = {
        ArrowRight: (index + 1) % buttons.length,
        ArrowLeft: (index + buttons.length - 1) % buttons.length,
        Home: 0,
        End: buttons.length - 1
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      selectTab(target);
      buttons[target].focus();
    });
  });
})();
