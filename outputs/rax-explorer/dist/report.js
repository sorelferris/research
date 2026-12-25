(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const facts = JSON.parse($("facts").textContent);
  const number = n => n.toLocaleString("zh-CN");
  const pct = (n, of) => (n * 100 / of).toFixed(1) + "%";
  const meter = (value, style = "") => '<span class="rail '+style+'"><span style="width:'+value+'%"></span></span>';
  function choose(group, index, render) {
    const buttons = [...$(group).querySelectorAll("button")];
    function select(i) {
      buttons.forEach((button,j) => button.setAttribute("aria-pressed",String(j === i)));
      render(i);
    }
    buttons.forEach((button,i) => button.addEventListener("click", () => select(i)));
    select(index);
  }

  const changes = ["圆盘质量 ±25%", "更换桌面纹理", "改变光照", "移动相机", "三种视觉变化", "圆盘换色"];
  const explanations = [
    "净少 1 次，实际有 5 个布局翻转。只看总数，会漏掉新出现的 3 次失败。",
    "摆法和圆盘相同，换掉桌面纹理后，7 个原先成功的布局失败了。",
    "光照改变后，原先成功的 73 次中只保住了 52 次。可以先检查图像分割是否依赖亮度。",
    "原来做对的 73 次里有 45 次失败。同时有 1 次原先失败的测试成功了。",
    "同时改变相机、光照和桌面纹理。组合测试无法单独确定每个因素的贡献。",
    "大小和摆法没变，换色后全部失败。可以用尺寸和轮廓重新识别，再用新颜色盲测。"
  ];
  $("stress-list").innerHTML = facts.stress.map(([count],i) =>
    '<button class="stress-row"><span>'+changes[i]+'</span>'+meter(count/75*100)+'<b>'+count+'<small> / 75</small></b></button>'
  ).join("");
  choose("stress-list", 3, i => {
    const [count, lost, gained] = facts.stress[i];
    const cells = [73-lost,lost,gained,2-gained];
    const labels = ["仍然成功","转为失败","转为成功","仍然失败"];
    $("transition").innerHTML = '<div class="topline"><h3>'+changes[i]+'</h3><span>配对结果 · 75 个布局</span></div>'+
      '<div class="transition-num"><b>'+count+'<small> / 75</small></b><span>比原场景少 '+(73-count)+' 次成功</span></div>'+
      '<div class="dots" aria-hidden="true">'+cells.map((v,k)=>('<span class="c'+k+'"></span>').repeat(v)).join("")+'</div>'+
      '<div class="legend">'+cells.map((v,k)=>'<span><i class="c'+k+'"></i>'+labels[k]+' <b>'+v+'</b></span>').join("")+'</div>'+
      '<p>'+explanations[i]+'</p><small>每格代表一个布局，按结果分组，非原始编号顺序。</small>';
  });

  const taskNames = facts.names.concat("全部均值");
  const heat = $("heat");
  heat.innerHTML = '<div class="heat-head"><span>任务 / 回合</span>'+facts.budget.map(n=>'<b>'+n+'</b>').join("")+'</div>'+
    taskNames.map((name,r) => '<div class="heat-row"><span>'+name+'</span>'+facts.dex.map((column,c)=>{
      const value=column[r];
      const light = 96 - .72*value;
      return '<button aria-label="'+name+'，'+facts.budget[c]+' 回合，成功率 '+value+'%" style="background:hsl(162 46% '+light+'%);color:'+(light<48?"white":"#122c27")+'">'+value+'</button>';
    }).join("")+'</div>').join("");
  choose("heat", 8*5+4, index => {
    const r=Math.floor(index/5), c=index%5, value=facts.dex[c][r];
    const [interactive,rehearsal,early,median]=facts.effort[c];
    const delta=c === 0 ? null : +(value-facts.dex[c-1][r]).toFixed(1);
    const diff = delta === null ? "最低探索预算" : delta === 0 ? "与上一档持平" :
      "较 "+facts.budget[c-1]+" 回合"+(delta<0?"降低 ":"提高 ")+Math.abs(delta)+" 个百分点";
    $("budget-detail").innerHTML='<div class="mini-title">'+taskNames[r]+' · '+facts.budget[c]+' 回合</div>'+
      '<div class="big">'+value+'%</div><strong class="'+(delta<0?"loss":"gain")+'">'+diff+'</strong>'+
      '<p>这一档的 11 项任务共使用 '+interactive+' 次交互和 '+rehearsal+' 次排练，'+early+' 项提前交卷。单会话耗时中位数为 '+median+' 小时。</p>';
  });
  choose("slices",0,i=>{
    const means=[2,3].map(c=> i ? facts.dex[c].slice(0,11).reduce((s,v,j)=>s+(j===8?0:v),0)/10 : facts.dex[c][11]);
    const [a,b]=means;
    $("recalc").innerHTML='<div class="statline"><strong>'+a.toFixed(i?2:1)+'%</strong><span>到</span><strong>'+b.toFixed(i?2:1)+'%</strong></div><p>'+
      (i?"另外十项均值下降 4.73 个百分点。组装任务从 0 升至 96%，改变了整体趋势。":"均值提高 4.4 个百分点。逐项看，4 项提高、5 项降低、2 项持平。")+'</p>';
  });
  choose("scope",0,i=>{
    const gaps=i?[53.4,38.3,7.9,31.4,21.2]:[53.4,38.3,7.9,45.5,42.1];
    const labels=["RoboDojo","BEHAVIOR-1K","HumanoidArena",i?"DexJoCo 全部":"DexJoCo 双臂","LIBERO-Pro"];
    $("margin").innerHTML='<div class="gap-rows">'+gaps.map((v,j)=>'<div><span>'+labels[j]+'</span>'+meter(v/60*100)+'<b>+'+v+'</b></div>').join("")+
      '</div><p><strong>平均领先 '+(gaps.reduce((s,v)=>s+v,0)/5).toFixed(2)+' 分。</strong>'+
      (i?'本文复算将 DexJoCo 扩至 11 项，LIBERO-Pro 的对照换成编程智能体 ASPIRE。各方探索条件有差异。':'原论文取 DexJoCo 的五个双臂任务，LIBERO-Pro 和学习型模型 VPP2 比较。')+'</p>';
  });

  const repairNames=["放碗并关抽屉","两壶放上炉子","放杯并关微波炉","把碗放上炉子","盘子推至炉前"];
  $("adapt-list").innerHTML='<div class="repair-row heading"><span>计入补练的任务</span><span>回合</span><span>成功次数 / 50</span><span>净增</span></div>'+
    facts.adapt.map(([key,episodes,before,after],i)=>'<label class="repair-row"><span><input type="checkbox" checked><span>'+repairNames[i]+'<small>'+key+'</small></span></span><span>'+episodes+'</span><span>'+before+' 到 '+after+'</span><b>+'+(after-before)+'</b></label>').join("");
  const boxes=[...$("adapt-list").querySelectorAll("input")];
  function calculate() {
    let gain=0, episodes=0;
    boxes.forEach((box,i)=>{
      box.parentElement.parentElement.classList.toggle("unticked",!box.checked);
      if (box.checked) {
        const [,n,x,y]=facts.adapt[i];
        gain+=y-x;
        episodes+=n;
      }
    });
    $("total").innerHTML='<div class="mini-title">计入 '+episodes+' 回合补练后的合计</div><div class="big">'+((1519+gain)/20).toFixed(2)+'%</div>'+
      '<b>'+number(1519+gain)+' / 2,000　净增 '+gain+' 次</b>'+meter((1519+gain)/20)+
      '<p>以扰动后原有的 1,519 次成功为起点。取消勾选时按该项补练前的结果计入。这是按原表重算的组合，未运行新实验。</p>';
  }
  $("adapt-list").addEventListener("change",calculate);
  $("best-three").onclick=()=>{boxes.forEach((b,i)=>b.checked=[0,1,3].includes(i));calculate()};
  $("show-all").onclick=()=>{boxes.forEach(b=>b.checked=true);calculate()};
  calculate();

  const tasks=["拧盖 · 瓶 1","拧盖 · 瓶 2","拧盖 · 瓶 3","闪光下取放","取盐八步"];
  const groupings=[[0,1,2,3,4],[3],[0,1,2],[4]];
  const observations=["五组中有三组是拧瓶盖。换一个任务组合，汇总比例就会跟着改变。","只差一次。拿取与释放就能完成这项任务，每种方法仅有 10 次测试。","需要稳定瓶身，反复转动、松开、回正。DaP 借助接触片段与指尖反馈，窄颈瓶仍只有 4 次成功。","取盐、搅拌、擦勺和归位等 8 个阶段都完成才记一次成功。"];
  choose("mix",0,i=>{
    const ids=groupings[i], n=ids.length*10;
    const [a,b]=[0,1].map(j=>ids.reduce((s,id)=>s+facts.dap[id][j],0));
    $("pair-bars").innerHTML=ids.map(id=>'<div class="pair"><span>'+tasks[id]+'</span><div>'+facts.dap[id].map((v,k)=>'<div aria-label="'+(k?"DaP":"RAX")+' 成功 '+v+' 次">'+meter(v*10,k?"blue":"")+'<b>'+v+'/10</b></div>').join("")+'</div></div>').join("");
    $("mix-stat").innerHTML='<div class="versus"><div>RAX<strong>'+pct(a,n)+'</strong>'+a+' / '+n+'</div><div>DaP<strong>'+pct(b,n)+'</strong>'+b+' / '+n+'</div></div><p>'+observations[i]+'</p>';
  });
  const records=[
    ["任务完成",true,"success","记录与指定的程序版本一致，结果有效，任务也已完成。"],
    ["任务未完成",true,"unsuccessful","程序独立跑完，评估器明确给出了失败。可以提供排练凭证，任务仍记失败。"],
    ["缺少结论",false,"error","没有明确的布尔结果。先排查评估器、记录写入与退出时序。"],
    ["程序版本变化",false,"success","原记录成功，但哈希不一致。新版本要重新排练。"],
    ["评估器出错",false,"error","评估证据不完整，应单列错误。"],
    ["异常退出",false,"error","非零退出且无收尾超时标志。此次记录不符合排练要求。"]
  ];
  $("cases").innerHTML=records.map(([title])=>'<button>'+title+'</button>').join("");
  choose("cases",1,i=>{
    const [,ok,status,hint]=records[i];
    $("outcomes").innerHTML='<div class="gate"><div>排练凭证<b>'+(ok?"有效":"无效")+'</b></div><div>任务判定<b>'+status+'</b></div></div><p>'+hint+'</p>';
  });
  function trials() {
    const n=+$("trials").value;
    $("trial-count").textContent=n+" 次";
    $("confidence").innerHTML='<div class="big">'+(100*(1-Math.pow(0.05,1/n))).toFixed(2)+'%</div><p>零失败时，真实失败率的单侧 95% 上限。若中途改程序或重复相同场景，这个界限可能不适用。</p>';
    document.querySelectorAll("#presets button").forEach(b=>b.setAttribute("aria-pressed",String(parseInt(b.textContent)===n)));
  }
  $("trials").oninput=trials;
  document.querySelectorAll("#presets button").forEach(b=>b.onclick=()=>{$("trials").value=parseInt(b.textContent);trials()});
  trials();
  $("csv").onclick=()=>{
    const rows=[["trial_id","layout_id","condition","program_sha","calibration_id","session_id","planned","task_success","intervention","protective_stop","first_failed_stage","elapsed_s","reset_s","api_cost","artifact_path"]];
    const conditions=["基准","位置","光照","视角","外观"];
    for(let r=0;r<20;r++) {
      const order=conditions.slice();
      for(let i=4;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [order[i],order[j]]=[order[j],order[i]];
      }
      order.forEach(c=>rows.push([rows.length,"L"+String(r+1).padStart(2,"0"),c,"","","",1,...Array(8).fill("")]));
    }
    const url=URL.createObjectURL(new Blob(["\uFEFF"+rows.map(row=>row.join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a"); a.href=url; a.download="RAX-工位配对试验.csv";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const reader=$("reader"), full=$("full");
  const headings=[...full.querySelectorAll("h2")];
  function goTo(i) {
    full.scrollTop=i===0?0:headings[i].offsetTop-16;
    $("toc").querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-current",String(j===i)));
  }
  headings.forEach((h,i)=>{
    const b=document.createElement("button");
    b.textContent=h.textContent; b.onclick=()=>goTo(i);
    $("toc").appendChild(b);
  });
  $("toc").setAttribute("role","navigation");
  function chooseHeading() {
    const i=headings.reduce((current,h,k)=>h.offsetTop<full.scrollTop+32?k:current,0);
    $("toc").querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-current",String(j===i)));
  }
  full.onscroll=chooseHeading;
  document.querySelectorAll("[data-read]").forEach(b=>b.onclick=()=>{
    reader.showModal();document.body.classList.add("reading");goTo(+b.dataset.read);
  });
  $("close").onclick=()=>reader.close();
  reader.onclose=()=>document.body.classList.remove("reading");
  reader.onclick=e=>{if(e.target===reader)reader.close()};
  const links=[...document.querySelectorAll("nav a")];
  const indicate=()=>{
    const current=links.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<window.innerHeight*.38).pop();
    links.forEach(a=>a===current?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
  };
  window.addEventListener("scroll",indicate,{passive:true});
  indicate();
})();
