(() => {
  "use strict";

  const steps = document.getElementById("steps");
  if (!steps) return;

  const byId = id => document.getElementById(id);
  const tabs = Array.from(document.querySelectorAll("[data-mode]"));
  const previous = byId("prev");
  const next = byId("next");
  const play = byId("play");
  const slip = byId("slip");
  const normal = ["observe", "approach", "close", "lift", "carry", "place"];
  const recovery = ["observe", "approach", "close", "lift", "slip", "recover", "carry", "place"];

  // These traces describe one illustrative run. They are captions, not live policy outputs.
  const phases = {
    observe: {
      label: "定位", title: "找到红色积木和碗",
      copy: "先区分要抓的物体和放置的容器，并看清夹爪相对积木的位置。",
      observation: "头部相机同时看到红块和碗，腕部画面里夹爪张开。",
      feedback: "红块仍在桌面，夹爪开始移向它上方。"
    },
    approach: {
      label: "接近", title: "让张开的夹指对准积木",
      copy: "从积木上方靠近，让两根夹指落在它的两侧。到达抓取位后再闭合。",
      observation: "红块已进入腕部视野，夹爪与积木之间还有高度差。",
      feedback: "控制器报告本段运动到位。腕部画面显示两根夹指分列积木两侧。"
    },
    close: {
      label: "闭合", title: "闭合夹爪，检查接触",
      copy: "夹爪开度停在积木的宽度附近，说明夹指可能夹住了物体。是否能托住它，还得试提。",
      observation: "积木位于两指之间，底面仍贴着桌面。",
      feedback: "闭合命令已送达，实测指间仍有约 30 mm 的间隙。红块暂时没有移位。"
    },
    lift: {
      label: "试提", title: "试提一小段，检查积木是否跟随",
      copy: "夹爪到达目标高度只说明机械臂完成了运动。画面里积木和夹爪一同离开桌面，才支持继续搬运。",
      observation: "夹指已接触积木，下一帧要看积木底面是否离开桌面。",
      feedback: "夹爪已抬高，红块随之离开桌面，仍处在两根夹指之间。"
    },
    carry: {
      label: "搬运", title: "保持夹持，把积木移到碗口上方",
      copy: "横向移动时保持夹爪闭合，并检查积木有没有偏移。释放的位置要落在碗口内。",
      observation: "红块已离开桌面，夹爪仍闭合，头部相机能看到碗口。",
      feedback: "积木随夹爪来到碗口上方，尚未释放。"
    },
    place: {
      label: "放稳", title: "放入碗中，撤手后复查",
      copy: "将积木送低，松开夹爪并撤离。此时检查最终画面，确认积木留在碗里。",
      observation: "碗口位于红块下方，从当前高度可以下降释放。",
      feedback: "夹爪已张开并撤离。连续两次观测中，红块都稳定留在碗内。"
    },
    slip: {
      label: "滑落", title: "积木滑回桌面",
      copy: "搬运刚开始，积木从夹爪中滑落。若继续执行旧的放置动作，夹爪会空着到达碗口。",
      observation: "腕部画面里的两指之间已经空了，头部相机看到红块落回桌面。",
      feedback: "本轮搬运中断。碗仍是空的，抓取目标位置需要更新。"
    },
    recover: {
      label: "重抓", title: "重新定位，换一个抓点再试提",
      copy: "根据掉落后的新位置调整抓点。重抓后再看一次积木是否随夹爪抬起，然后接回搬运步骤。",
      observation: "积木停在新的桌面位置，原来的抓点已经落空。",
      feedback: "新一轮试提后，积木和夹爪同步抬起，可以重新向碗口移动。"
    }
  };

  const modes = {
    rua: {
      image: "direct-rua.jpg",
      alt: "直接 RUA 读取观测、选择末端目标位姿，再由规划器与控制器执行并返回新观测。",
      note: "直接 RUA 根据画面和机器人状态选定末端目标，运动规划器把目标变成关节轨迹。",
      actor: "RUA 智能体 → 运动规划器",
      commands: {
        observe: "定位红块中心，选择其上方的预抓取位姿。",
        approach: "move_eef(目标 = 抓取位姿，夹爪 = 张开)",
        close: "保持当前末端位姿，发送闭合指令，再读取实际开度。",
        lift: "move_eef(目标 = 试提高度，夹爪 = 保持)",
        carry: "move_eef(目标 = 碗口上方，夹爪 = 保持)",
        place: "依次下移、张开、撤离，再读取碗内画面。",
        slip: "中止原搬运目标，读回最新图像，重新定位红块。",
        recover: "选取新抓点，分段接近、闭合并试提。"
      }
    },
    vla: {
      image: "standalone-vla.jpg",
      alt: "独立 VLA 从图像与指令预测一段动作，执行后读取新画面并预测下一段。",
      note: "独立 VLA 在每次更新时读取任务指令、画面和机器人状态，预测下一小段动作。此处展示一次成功恢复的示例。",
      actor: "VLA 策略 → 动作执行器",
      commands: {
        observe: "这段动作保持夹爪张开，沿桌面上方向红块接近。",
        approach: "下一段动作先微调横向位置，再降低夹爪。",
        close: "下一段动作保持末端位置，逐步减小夹爪开度。",
        lift: "接下来几个动作保持夹持，每次向上微移。",
        carry: "输出一段横移的动作，夹爪保持闭合。",
        place: "结合新画面依次预测下降、张开和撤离动作。",
        slip: "在动作块交界处重读画面，下一段动作转向桌上的红块。",
        recover: "用新画面反复更新动作块，完成对齐、重抓和上提。"
      }
    },
    hybrid: {
      image: "hybrid-rua-vla.jpg",
      alt: "上层 RUA 指定子目标，下层 VLA 生成局部动作，上层核对执行后的结果。",
      note: "上层 RUA 给出当前子目标，下层 VLA 根据最新观测执行。子目标完成或出现异常时，上层复查结果。",
      actor: "上层 RUA → 下层 VLA",
      commands: {
        observe: "RUA 下发子目标“拿起红块”，VLA 生成第一段接近动作。",
        approach: "子目标仍是“拿起红块”，VLA 细调夹指的对齐位置。",
        close: "VLA 根据腕部图像预测闭合动作，继续执行抓取子目标。",
        lift: "VLA 试提后返回执行结果，RUA 用新画面核验“已拿起”。",
        carry: "RUA 将子目标切换为“把红块放进碗”，VLA 执行搬运。",
        place: "VLA 完成释放和撤手，RUA 查看碗内画面后结束任务。",
        slip: "下层返回夹持异常，RUA 暂停放置子目标并复查画面。",
        recover: "RUA 指定新抓点并重新下发抓取子目标，VLA 执行重抓和试提。"
      }
    }
  };

  const selectedTab = tabs.find(tab => tab.getAttribute("aria-selected") === "true");
  let mode = selectedTab && modes[selectedTab.dataset.mode] ? selectedTab.dataset.mode : "rua";
  let route = normal;
  let index = 0;
  let timer = null;

  function writeLabel(button, label) {
    // Keep any SVG icon supplied by the surrounding page.
    const labelNode = button.querySelector("[data-label], .control-label, .btn-label, span:last-child");
    if (labelNode && !labelNode.querySelector("svg") && !labelNode.getAttribute("aria-hidden")) {
      labelNode.textContent = label;
    } else {
      const node = Array.from(button.childNodes).find(part =>
        part.nodeType === Node.TEXT_NODE && part.textContent.trim()
      );
      if (node) node.textContent = " " + label;
      else button.append(document.createTextNode(" " + label));
    }
    button.setAttribute("aria-label", label);
  }

  function stopPlayback() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  }

  function selectStep(position) {
    stopPlayback();
    index = Math.max(0, Math.min(position, route.length - 1));
    render();
  }

  function ensureRail() {
    if (steps.dataset.route === route.join("-")) return;
    steps.dataset.route = route.join("-");
    steps.replaceChildren(...route.map((phase, stepIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "step-button";
      button.dataset.phase = phase;
      button.setAttribute("aria-label", "第 " + (stepIndex + 1) + " 步，" + phases[phase].label);
      const number = document.createElement("span");
      number.className = "step-index";
      number.textContent = String(stepIndex + 1).padStart(2, "0");
      const label = document.createElement("span");
      label.className = "step-label";
      label.textContent = phases[phase].label;
      button.append(number, label);
      button.addEventListener("click", () => selectStep(stepIndex));
      return button;
    }));
  }

  function render() {
    const phase = route[index];
    const stage = phases[phase];
    const model = modes[mode];
    const armed = route === recovery;
    byId("stage-title").textContent = stage.title;
    byId("stage-copy").textContent = stage.copy;
    byId("mode-note").textContent = model.note;
    byId("workbench").setAttribute("aria-labelledby", "tab-" + mode);
    byId("pose-legend").hidden = mode === "vla";
    byId("chunk-legend").hidden = mode === "rua";
    const illustration = byId("scheme-img");
    if (illustration.getAttribute("src") !== model.image) {
      illustration.setAttribute("src", model.image);
      illustration.alt = model.alt;
    }
    byId("actor").textContent = model.actor;
    byId("observation").textContent = stage.observation;
    byId("command").textContent = model.commands[phase];
    byId("feedback").textContent = stage.feedback;
    byId("counter").textContent = String(index + 1).padStart(2, "0") + " / " + String(route.length).padStart(2, "0");
    const status = byId("stage-status");
    status.textContent = phase === "place" ? "放置完成" : phase === "slip" ? "检测到滑落" :
      phase === "recover" ? "恢复抓取" : armed && index < 4 ? "已设定滑落" :
        armed ? "已恢复夹持" : "正常路径";
    status.dataset.state = phase === "slip" || phase === "recover" ? "recovery" : phase;

    for (const tab of tabs) {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", active);
      if (tab.getAttribute("role") === "tab") {
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
      } else {
        tab.setAttribute("aria-pressed", String(active));
      }
    }
    ensureRail();
    Array.from(steps.children).forEach((button, stepIndex) => {
      button.classList.toggle("is-current", stepIndex === index);
      button.classList.toggle("is-complete", stepIndex < index);
      if (stepIndex === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    previous.disabled = index === 0;
    next.disabled = index === route.length - 1;
    writeLabel(play, timer !== null ? "暂停" : phase === "place" ? "重播" : "播放");
    play.setAttribute("aria-pressed", String(timer !== null));
    slip.disabled = phase === "place" || (armed && index >= 4);
    const slipLabel = phase === "place" ? "本轮已结束" : armed ?
      (index < 4 ? "取消预设滑落" : "本轮已滑落") :
      (index < 3 ? "设置试提后滑落" : "模拟积木滑落");
    writeLabel(slip, slipLabel);
    window.renderGraspScene?.({mode, phase, slipped: armed && index >= 4});
  }

  function chooseMode(tab) {
    if (!modes[tab.dataset.mode]) return;
    stopPlayback();
    mode = tab.dataset.mode;
    render();
  }

  tabs.forEach((tab, tabIndex) => {
    tab.addEventListener("click", () => chooseMode(tab));
    tab.addEventListener("keydown", event => {
      if (tab.getAttribute("role") !== "tab") return;
      const destinations = {
        ArrowLeft: (tabIndex + tabs.length - 1) % tabs.length,
        ArrowRight: (tabIndex + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (!(event.key in destinations)) return;
      event.preventDefault();
      const target = tabs[destinations[event.key]];
      chooseMode(target);
      target.focus();
    });
  });
  previous.addEventListener("click", () => selectStep(index - 1));
  next.addEventListener("click", () => selectStep(index + 1));
  byId("reset").addEventListener("click", () => {
    route = normal;
    selectStep(0);
  });
  slip.addEventListener("click", () => {
    if (slip.disabled) return;
    stopPlayback();
    if (route === recovery) {
      route = normal;
    } else {
      route = recovery;
      if (index >= 3) index = 4;
    }
    render();
  });
  play.addEventListener("click", () => {
    if (timer !== null) stopPlayback();
    else {
      if (index === route.length - 1) index = 0;
      timer = window.setInterval(() => {
        index++;
        if (index === route.length - 1) stopPlayback();
        render();
      }, 3000);
    }
    render();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && timer !== null) {
      stopPlayback();
      render();
    }
  });
  render();
})();
