(() => {
  "use strict";
  const root = document.getElementById("compare-explorer");
  if (!root) return;
  const colors = {navy: "#102945", teal: "#00746c", orange: "#c54c24", slate: "#607892", gray: "#91a2ac"};

  const studies = [
    {
      name: "Fast-RUA", topic: "仿真后训练", title: "同一套工具，训练改变了多少？",
      design: "在同一台 Franka Research 3 上，基础模型与后训练模型共用三维感知和运动接口。两者都要完成五项此前未见的真机任务。",
      sample: "每模型每任务 10 次，共 50 次。",
      finding: "后训练模型在五项任务中均有提高，总计从 9/50 增至 35/50。",
      boundary: "比较对象是同接口下的基础模型。每项只有 10 次，结果不能用于排列 RUA 与 VLA 的整体能力。",
      source: "Fast-RUA · 表 2", href: "https://arxiv.org/html/2612.06021v3#S4.T2",
      groups: ["色块分类入屉", "按盖色分试管", "放笔入杯", "递交模型树", "用字块拼算式"],
      series: [["Qwen 基础模型",colors.orange],["后训练模型",colors.teal]],
      metrics: [{label:"成功次数",title:"成功次数",direction:"每项最多 10 次",max:10,unit:"/10",
        values:[[0,5],[3,8],[2,7],[3,7],[1,8]]}]
    },
    {
      name: "Genie", topic: "商品参考图", title: "换一种商品，参考图能帮上忙吗？",
      design: "机器人在固定货架工位取货。研究者分别训练仅接收文字和接收视觉参考的策略。两种策略都用 1,000 种商品微调。",
      sample: "已见和未见商品各 25 种，每种商品、每个策略各试 1 次。",
      finding: "在未见商品上，仅文字策略取对 5/25，带视觉参考的策略取对 23/25。已见商品上的差距较小。",
      boundary: "两种策略分别训练，这个差距合并了训练条件与运行时输入的影响。该实验也只测固定工位取物。",
      source: "Genie Master-Harness · 图 3b",href:"https://arxiv.org/html/2612.06958v1#S4.F3",
      groups:["已见商品","未见商品"],series:[["仅文字",colors.orange],["视觉参考",colors.teal]],
      metrics:[{label:"成功次数",title:"成功次数",direction:"每组最多 25 次",max:25,unit:"/25",values:[[18,24],[5,23]]}]
    },
    {
      name:"InteractVLA",topic:"几何子目标",title:"给下层策略一个几何目标，有何不同？",
      design:"在同一 Dexmal 平台上比较独立 MR-0 策略、只传语言指令的智能体，以及传末端目标并核对预测轨迹的智能体。",
      sample:"每项任务 50 条训练示范。每种方法每任务测试 30 次。",
      finding:"四项任务中，几何引导的平均任务分都最高。与只传语言相比，它也都更快。独立 VLA 在这四项上的执行时间仍然最短。",
      boundary:"任务分允许部分完成，92.5 分不能换算为 92.5% 成功率。实验同时改变了目标表达与轨迹检查。",
      source:"InteractVLA · 表 6",href:"https://arxiv.org/html/2611.22584v1#S3.T6",
      groups:["整理桌面","扶正瓶子","倒水","移动方块"],
      series:[["独立 VLA",colors.slate],["语言指令",colors.orange],["几何引导",colors.teal]],
      metrics:[{label:"任务分",title:"平均任务分",direction:"满分 100，越高越好",max:100,unit:" 分",digits:1,values:[[31.2,65.5,92.5],[16.9,37.9,74.6],[41.6,38.5,79.2],[51.5,86.7,97.6]]},
        {label:"执行时间",title:"执行时间",direction:"秒，越短越好",max:400,unit:" 秒",digits:1,values:[[97.4,372.0,295.8],[63.8,226.8,217.1],[27.4,97.0,71.2],[22.9,165.2,67.5]]}]
    },
    {
      name:"WM4VLA",topic:"动态抓取",title:"小球仍在移动，预测下一帧能否帮助抓取？",
      design:"Franka Research 3 从输送带上抓取移动物体，双相机提供画面。比较同步执行、直接异步、实时动作块衔接（RTC）和用世界模型预测下个动作块开始时画面的 WM4VLA。",
      sample:"每种方法各 50 次。平均完成时间仅统计成功的试验。",
      finding:"RTC 成功 26/50，WM4VLA 成功 31/50。这两组成功试验的平均耗时分别为 19.72 秒和 18.04 秒。",
      boundary:"四种方法成功的试验集合不同。这组时间不能说明包含失败和重试时的总吞吐量。任务也限定在一套输送带工位。",
      source:"WM4VLA · 表 3",href:"https://arxiv.org/html/2612.17132v1#S5.T3",
      groups:["同步执行","直接异步","实时动作块衔接（RTC）","WM4VLA"],
      groupColors:[colors.slate,colors.gray,colors.orange,colors.teal],
      series:[["",colors.teal]],
      metrics:[{label:"成功率",title:"完整抓取成功率",direction:"每种方法 50 次",max:100,unit:"%",values:[[46],[40],[52],[62]],counts:[23,20,26,31]},
        {label:"成功轮次用时",title:"成功试验平均完成时间",direction:"秒，越短越好",max:30,unit:" 秒",digits:2,values:[[26.15],[25.36],[19.72],[18.04]],successN:[23,20,26,31]}]
    }
  ];

  const style=document.createElement("style");
  style.textContent=`
#compare-explorer {width:100%;max-width:1120px;margin-inline:auto;box-sizing:border-box;color:#102945;font-size:16px;line-height:1.64}
#compare-explorer *,#compare-explorer *::before,#compare-explorer *::after{box-sizing:border-box}
#compare-explorer .cx-picker{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 16px}
#compare-explorer button{font:inherit;cursor:pointer}
#compare-explorer .cx-study{background:#fff;border:1px solid #cbd5da;border-radius:8px;text-align:left;padding:11px 15px;color:#102945;line-height:1.45;transition:background-color .15s,border-color .15s;min-height:65px}
#compare-explorer .cx-study span,#compare-explorer .cx-study strong{display:block}
#compare-explorer .cx-study span{font-size:14px;color:#506674}
#compare-explorer .cx-study strong{font-size:17px;letter-spacing:.005em}
#compare-explorer .cx-study:hover{background:#f1f6f5}
#compare-explorer .cx-study[aria-pressed=true]{background:#102945;color:#fff;border-color:#102945}
#compare-explorer .cx-study[aria-pressed=true] span{color:#cae1df}
#compare-explorer button:focus-visible,#compare-explorer a:focus-visible{outline:3px solid #00746c;outline-offset:3px}
#compare-explorer .cx-card{background:white;border:1px solid #d7dfe2;border-radius:12px;padding:clamp(16px,2.3vw,29px);display:grid;grid-template-columns:minmax(240px,.77fr) minmax(300px,1.5fr);grid-template-rows:auto 1fr;grid-template-areas:"intro plot" "notes plot";column-gap:clamp(20px,3.3vw,45px);row-gap:20px}
#compare-explorer .cx-intro{grid-area:intro}
#compare-explorer .cx-intro h3{font-size:clamp(19px,2.1vw,24px);letter-spacing:-.02em;line-height:1.44;color:#102945;margin:0 0 8px}
#compare-explorer p{font-size:16px;line-height:1.7;margin:0;color:#354b58}
#compare-explorer .cx-sample{border-left:3px solid #00746c;padding-left:10px;margin-top:11px;color:#244753}
#compare-explorer .cx-notes{grid-area:notes}
#compare-explorer .cx-notes strong{display:block;font-size:15px;margin:0 0 2px;color:#102945}
#compare-explorer .cx-notes p+p{margin-top:12px}
#compare-explorer .cx-link{color:#006b63;text-decoration:underline;text-underline-offset:3px;font-size:15px;display:inline-block;margin-top:12px}
#compare-explorer .cx-plot{grid-area:plot;min-width:0;margin:0;padding-left:clamp(14px,2.4vw,30px);border-left:1px solid #e2e8e8}
#compare-explorer .cx-plothead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:7px 13px}
#compare-explorer .cx-plothead h4{font-size:18px;font-weight:700;line-height:1.35;margin:0;color:#102945}
#compare-explorer .cx-direction,#compare-explorer .cx-keys{font-size:14px;color:#526875}
#compare-explorer .cx-keys{display:flex;gap:4px 13px;align-items:center;flex-wrap:wrap;margin:9px 0 2px}
#compare-explorer .cx-key{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
#compare-explorer .cx-swatch{width:13px;height:7px;display:inline-block;border-radius:1px}
#compare-explorer .cx-switch{display:flex;gap:3px;background:#edf2f3;border-radius:6px;padding:3px}
#compare-explorer .cx-metric{color:#435966;background:transparent;border:1px solid transparent;font-size:14px;min-height:33px;padding:3px 9px;line-height:1.3;border-radius:4px}
#compare-explorer .cx-metric[aria-pressed=true]{background:white;color:#102945;border-color:#bccbd1;font-weight:700}
#compare-explorer .cx-groups{margin-top:9px}
#compare-explorer .cx-group{display:grid;grid-template-columns:minmax(85px,1fr) minmax(100px,2.75fr);gap:12px;align-items:center;padding:9px 0;border-top:1px solid #e8eded}
#compare-explorer .cx-group-name{font-size:15px;line-height:1.4;color:#102945;font-weight:600}
#compare-explorer .cx-bars{display:grid;gap:2px}
#compare-explorer .cx-line{display:flex;gap:8px;align-items:center;min-height:20px}
#compare-explorer .cx-track{height:7px;flex:1;position:relative;background:#eef2f2;border-radius:2px}
#compare-explorer .cx-fill{height:100%;display:block;border-radius:2px}
#compare-explorer .cx-value{width:65px;text-align:right;color:#102945;font-size:14px;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}
#compare-explorer .cx-wide .cx-value{width:117px}
#compare-explorer .cx-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(max-width:760px){#compare-explorer .cx-card{grid-template-columns:1fr;grid-template-rows:auto;grid-template-areas:"intro" "plot" "notes";gap:18px}#compare-explorer .cx-plot{border:0;border-top:1px solid #dce5e7;padding:15px 0 0}#compare-explorer .cx-picker{grid-template-columns:repeat(2,minmax(0,1fr))}#compare-explorer .cx-study{min-height:54px;padding:7px 13px}#compare-explorer .cx-notes{border-top:1px solid #dce5e7;padding-top:13px}#compare-explorer .cx-metric{min-height:40px}}
@media(max-width:400px){#compare-explorer .cx-card{padding:13px}#compare-explorer .cx-group{gap:8px;grid-template-columns:minmax(70px,.85fr) minmax(100px,2.25fr)}#compare-explorer .cx-group-name{font-size:14px}#compare-explorer .cx-line{gap:5px}#compare-explorer .cx-value{width:54px;font-size:13px}#compare-explorer .cx-wide .cx-value{width:106px}}
@media(prefers-reduced-motion:reduce){#compare-explorer .cx-study{transition:none}}
`;
  document.head.append(style);
  const picker=document.createElement("div");
  picker.className="cx-picker";
  picker.setAttribute("role","group");
  picker.setAttribute("aria-label","选择真机实验");
  const panel=document.createElement("div");
  panel.className="cx-card";
  root.replaceChildren(picker,panel);
  let selected=0, metricIndex=0;

  function valueLabel(metric, value, row) {
    if(metric.counts) return value+"% · "+metric.counts[row]+"/50";
    if(metric.successN) return value.toFixed(2)+" 秒 · "+metric.successN[row]+" 次";
    return (metric.digits === undefined ? value : value.toFixed(metric.digits))+metric.unit;
  }
  function paintStudy() {
    const study=studies[selected], metric=study.metrics[metricIndex];
    for(const [index,button] of [...picker.children].entries()){
      button.setAttribute("aria-pressed",String(index===selected));
    }
    const switcher=study.metrics.length>1 ? '<div class="cx-switch" role="group" aria-label="选择指标">'+
      study.metrics.map((m,i)=>'<button type="button" class="cx-metric" data-index="'+i+'" aria-pressed="'+(i===metricIndex)+'">'+m.label+'</button>').join("")+'</div>' : '';
    const legend=study.series.length>1 ? '<div class="cx-keys">'+study.series.map(([name,color])=>
      '<span class="cx-key"><i class="cx-swatch" style="background:'+color+'" aria-hidden="true"></i>'+name+'</span>').join("")+'</div>' : '';
    const groups=study.groups.map((name,row)=>{
      const bars=metric.values[row].map((value,col)=>{
        const [series,color]=study.series[col];
        const shade=study.groupColors?.[row] || color;
        return '<div class="cx-line"><span class="cx-hidden">'+series+'</span>'+
          '<span aria-hidden="true" class="cx-track"><i class="cx-fill" style="width:'+100*value/metric.max+'%;background:'+shade+'"></i></span>'+
          '<span class="cx-value">'+valueLabel(metric,value,row)+'</span></div>';
      }).join("");
      return '<div class="cx-group"><div class="cx-group-name">'+name+'</div><div class="cx-bars">'+bars+'</div></div>';
    }).join("");
    panel.innerHTML='<div class="cx-intro"><h3>'+study.title+'</h3><p>'+study.design+'</p><p class="cx-sample">'+study.sample+'</p></div>'+
      '<div class="cx-plot" role="group" aria-label="'+study.name+' '+metric.title+'"><div class="cx-plothead"><h4>'+metric.title+'</h4>'+switcher+'</div>'+
      '<div class="cx-direction">'+metric.direction+(metric.successN?' · 标签列出成功次数':'')+'</div>'+legend+
      '<div class="cx-groups '+(study.groupColors?'cx-wide':'')+'">'+groups+'</div></div>'+
      '<div class="cx-notes"><p><strong>结果</strong>'+study.finding+'</p><p><strong>解释边界</strong>'+study.boundary+'</p>'+
      '<a class="cx-link" href="'+study.href+'" target="_blank" rel="noopener noreferrer">'+study.source+'</a></div>';
  }
  for(const [i,s] of studies.entries()) {
    const b=document.createElement("button");
    b.type="button"; b.className="cx-study";
    b.innerHTML='<span>'+s.topic+'</span><strong>'+s.name+'</strong>';
    b.addEventListener("click",()=>{selected=i;metricIndex=0;paintStudy();});
    picker.append(b);
  }
  panel.addEventListener("click",event=>{
    const b=event.target.closest(".cx-metric");
    if (!b) return;
    metricIndex=Number(b.dataset.index);
    paintStudy();
    panel.querySelector('.cx-metric[data-index="'+metricIndex+'"]').focus({preventScroll:true});
  });
  paintStudy();
})();
