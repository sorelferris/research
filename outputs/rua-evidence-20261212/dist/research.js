(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const papers = "https://arxiv.org/html/";
  // Table 2 reports rates to one decimal. Each has a unique integer numerator at n=42 or n=20.
  const models = [
    {name:"Fast-RUA-27B", counts:[[42,0],[0,0]], median:[44.4,78.3]},
    {name:"Unified-RUA-4B", counts:[[38,36],[17,17]], median:[10.2,10.5]},
    {name:"Fast-RUA-4B", counts:[[33,10],[0,0]], median:[16.4,17.9]},
    {name:"CaPtain-4B", counts:[[34,0],[14,0]], median:[93.9,105.5]},
    {name:"PEAR-27B", counts:[[17,0],[16,0]], median:[542.1,422.6]}
  ];
  const readings = [
    [
      ["给足时间，42 次都能完成","Fast-RUA-27B 在 7 个场景中全部完成。Unified-RUA-4B 完成 38 次。前者可用深度工具，后者直接读取 RGB。"],
      ["不限时完成 42 次，限时后为 0 次","Fast-RUA-27B 的回合中位时长为 44.4 秒。换成 Unified-RUA-4B，42 次中有 36 次在限时内完成。"]
    ],
    [
      ["看到同一幅画面，要走两条路径","相同画面下，查询传感器才能区分温度。Unified-RUA-4B 完成 17 次，PEAR-27B 完成 16 次。"],
      ["17 次正确分流，都在时限内","温度任务同时要求查询、回答和放稳。其余四种方法在这项限时测试中均未完成。"]
    ]
  ];
  let suite = 0;
  let timed = 1;
  function renderTiming() {
    const total = suite === 0 ? 42 : 20;
    const [head,detail] = readings[suite][timed];
    $("takeaway").textContent=head;
    $("detail").textContent=detail;
    $("dots").innerHTML=models.map(m=>{
      const hits=m.counts[suite][timed];
      const cells=Array.from({length:total},(_,i)=>i<hits?'<b class="on"></b>':'<b></b>').join("");
      return `<div class="dot-row"><span>${m.name}<small>${hits} / ${total}</small></span><div aria-hidden="true" class="dot-matrix ${suite?'short':''}">${cells}</div><strong>${+(hits/total*100).toFixed(1)}%</strong></div>`;
    }).join("");
    const task=suite===0?"先确认指令，再把物体放稳。":"先查温度，再回复并把碗放在正确位置。";
    $("rule").textContent="MuJoCo 仿真。"+task+(timed?"推理和工具等待都计入 15 秒。":"推理时暂停仿真，不设 15 秒截止。");
  }
  function bindChoice(attribute,handler) {
    const buttons = Array.from(document.querySelectorAll("[data-"+attribute+"]"));
    for (const btn of buttons) {
      btn.addEventListener("click",()=>{
        for (const option of buttons) option.setAttribute("aria-pressed",String(option===btn));
        handler(btn.dataset[attribute]);
      });
    }
  }
  $("medians").innerHTML=models.map(m=>`<tr><td>${m.name}</td><td>${m.median[0]} 秒</td><td>${m.median[1]} 秒</td></tr>`).join("");
  bindChoice("t",v=>{timed=Number(v);renderTiming()});
  bindChoice("suite",v=>{suite=Number(v);renderTiming()});
  renderTiming();

  const cases = [
    ["识别出红块，还要量准它的三维位置","在 e²RUA 的配对测试中，二维指对物体的 90 个样本里，只有 38 个的三维中心误差在 2 cm 内。JustRUA 同时补充预测深度、相机参数和夹爪读数后，首轮 42 个回合的抓空事件从 41 次降至 16 次。","保持机械臂和物体布局一致，分别打开深度、相机参数和夹爪反馈。分开记抓空次数与抓起后滑落次数。","e²RUA · 图 4","2612.10501v1#S5.SS3","JustRUA · 表 18","2611.16009v1#A5.T18"],
    ["夹爪到了指定高度，积木可能还在桌上","JustRUA 的同一组观察变化使抓空明显减少，掉落仍有 28 次，原来为 31 次。这是回放中发生的事件数，每轮可能多次发生。","让物体离开桌面后再复核位置与夹持反馈。确认丢失后取消旧搬运，收到停止确认再重抓。比较局部恢复与上层重新规划各自耗时。","JustRUA · 表 18","2611.16009v1#A5.T18","Monitor · 执行机制","2612.12633v1#S3"],
    ["把成功判断交给独立的物理验收","Robot Daily Exam 在 960 个模拟工作日中有 410 天出现两种判定不一致，模拟用户高估 314 天，低估 96 天。下方的玩具检索第 4 轮则是真实的抓错目标后自报完成。","记录控制器完成信号、模型自报和物体最终状态。仅当抓对目标、撤手后物体在碗中保持稳定，才计入合格件。","Robot Daily Exam · 表 7","2612.15352v1#A2.T7","PyRUA-Coder · 图 11","2612.17172v1#S5.F11"]
  ];
  function diagnostic(i) {
    const [title,desc,action,first,a,second,b]=cases[i];
    $("diagnostic").innerHTML=`<h3>${title}</h3><p>${desc}</p><p class="implication"><strong>下一轮怎么测　</strong>${action}</p><a href="${papers+a}" target="_blank" rel="noopener">${first}</a>　<a href="${papers+b}" target="_blank" rel="noopener">${second}</a>`;
  }
  bindChoice("case",diagnostic);
  diagnostic(0);

  const params=["speed","age","margin"];
  function updateEstimate() {
    const [speed,age,margin]=params.map(k=>Number($(k).value));
    const offset=speed*age/1000;
    const domain=Math.max(20,Math.ceil(Math.max(offset,margin)*1.15/5)*5);
    $("speed-text").textContent=speed+" mm/s";
    $("age-text").textContent=age+" ms";
    $("margin-text").textContent=margin+" mm";
    $("distance").textContent=Number(offset.toFixed(3)).toString();
    $("point").style.left=offset/domain*100+"%";
    $("point").classList.toggle("over",offset>margin);
    $("zone").style.width=margin/domain*100+"%";
    $("end-label").textContent=domain+" mm";
    const diff=Number(Math.abs(offset-margin).toFixed(3));
    const status=offset>margin?"超过允许偏差 "+diff+" mm。":"还剩 "+diff+" mm 位置余量。";
    $("advice").textContent= speed===0?"目标保持静止，等待期间由目标平移造成的偏差为零。": status+"按当前速度，观测年龄上限约为 "+Number((1000*margin/speed).toFixed(1))+" ms。";
  }
  params.forEach(k=>$(k).addEventListener("input",updateEstimate));
  $("reset-calc").addEventListener("click",()=>{params.forEach(k=>$(k).value=$(k).defaultValue);updateEstimate()});
  updateEstimate();

  const bibliography = [
    ["11.11","JustRUA","仿真","111 回合的过程分与 42 回合的抓空、掉落事件。","2611.16009v1#S3.T1"],
    ["11.17","InteractVLA","真机","四项任务中，语言、几何与独立策略的得分和用时。","2611.22584v1#S3.T6"],
    ["11.30","Harness²","真机","已知物体几何下的精细插入和放置，每项 10 次。","2611.41846v2#S4.T3"],
    ["12.03","Fast-RUA","真机","使用同一套三维感知与控制工具，对照后训练前后。","2612.06021v3#S4.T2"],
    ["12.04","Genie Master-Harness","真机","文字与视觉参考条件，未见商品 5/25 与 23/25。","2612.06958v1#S4.F3"],
    ["12.07","Code as DAgger","仿真与真机","仿真纠错轨迹加入训练后，真机两项任务从 26/50 到 35/50。","2612.10332v1#S4.T3"],
    ["12.07","e²RUA","仿真","二维指认、三维定位及冻结工具后留出任务的表现。","2612.10501v1#S5.T5"],
    ["12.08","异步 VLA 能耗研究","真机","246 对抓放尝试，时长缩短，总能耗比的区间仍包含 1。","2612.12567v1#S4"],
    ["12.08","Monitor 混合控制","仿真","两组均有本地监测。加入任务笔记后，40 项改善，6 项下降。","2612.12633v1#S5.T3"],
    ["12.09","SpecRUA","仿真","让辅助模型预先准备测量与候选动作，减少串行等待。","2612.14929v1#S3.T1"],
    ["12.09","RoboLive","真机","积木入碗两组都完成 5/5，平均墙钟用时相差 300 秒。","2612.15093v1#S4.T6"],
    ["12.09","Robot Daily Exam","仿真","960 个工作日里，有 410 天的模拟用户评价与物理状态判定不同。","2612.15352v1#A2.T7"],
    ["12.10","Unified-RUA","仿真","限时对话抓放与传感器分流任务，含推理和工具等待。","2612.16356v1#S4.T2"],
    ["12.10","WM4VLA","真机","传送带动态取球，比较同步、朴素异步、RTC 与状态预测。","2612.17132v1#S5.T3"],
    ["12.10","PyRUA-Coder 1.0","真机","双臂连续试验的 20 张末帧、耗时、调用次数与失败原因。","2612.17172v1#S5.T7"],
    ["12.10","OpenSauce","仿真与真机","跨平台迁移时先适配、冻结程序，再测新布局。","2612.17072v1#S4.T2"]
  ];
  let filter="全部";
  function renderReferences(){
    const q=$("find").value.trim().toLowerCase();
    const rows=bibliography.filter(row=>(filter==="全部"||row[2].includes(filter))&&row.join(" ").toLowerCase().includes(q));
    $("count").textContent=rows.length+" / "+bibliography.length+" 篇";
    $("references").innerHTML=rows.length?rows.map(([date,name,type,note,id])=>`<article class="ref"><time datetime="2026-${date.replace(".","-")}">${date}</time><strong>${name}</strong><small>${type}</small><p>${note}</p><a href="${papers+id}" aria-label="阅读 ${name} 原文" target="_blank" rel="noopener">原文</a></article>`).join(""):'<p role="status">没有匹配的研究。请调整关键词或切回全部。</p>';
  }
  bindChoice("filter",v=>{filter=v;renderReferences()});
  $("find").addEventListener("input",renderReferences);
  renderReferences();
})();
