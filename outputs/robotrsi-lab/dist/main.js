(() => {
  'use strict';
  const select = (query) => document.querySelector(query);
  const sceneSteps = [
    ['夹爪闭合','机械臂停在正确的垃圾桶旁，包装纸仍留在夹爪里。'],
    ['位姿已到达','运动接口返回容差错误。关节记录和第三方视频都显示手臂已到观察位姿，恢复程序却耗尽了调用预算。'],
    ['离线复核','系统给放置技能增加位姿复查，复用完整的释放序列。发布前回放最近四个开发回合，并运行回归测试。'],
    ['释放成功','人员重新布置场景。下一次放置成功释放包装纸，修订后的放置技能可继续调用。']
  ];
  const viewport = select('#scene-viewport');
  if (window.RobotScene) window.RobotScene.mount(viewport);
  let activeStep = 0;
  const sceneTabs = Array.from(document.querySelectorAll('[data-step]'));
  function showStep(index) {
    activeStep = index;
    sceneTabs.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === index)));
    select('#scene-state').textContent = sceneSteps[index][0];
    select('#scene-caption').textContent = sceneSteps[index][1];
    select('#begin span').textContent = ['逐步看案例','查看修订','查看复测','重看案例'][index];
    if (window.RobotScene) window.RobotScene.setStep(index);
  }
  sceneTabs.forEach((button,i)=>button.addEventListener('click',()=>showStep(i)));
  select('#begin').addEventListener('click',()=>{
    const next = (activeStep+1) % sceneSteps.length;
    showStep(next);
    sceneTabs[next].focus({preventScroll:true});
    if (window.matchMedia('(max-width:720px)').matches) select('.viewer').scrollIntoView({block:'nearest'});
  });
  const iconPaths = {
    target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    inspect:'<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5M7 10h6"/>',
    tune:'<path d="M3 7h10m3 0h5M3 17h4m4 0h10"/><circle cx="14" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
    check:'<path d="M7 4h10v2h3v15H4V6h3zM8 13l3 3 5-6"/>',
    log:'<path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4"/>',
    branches:'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10m0-3c7.5 0 12-1 12-5"/>',
    scale:'<path d="M4 7h16M12 4v15m-4 1h8M7 8l-3 6h6zm10 0-3 6h6z"/>',
    archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-9 4h4"/>'
  };
  const loops = {
    skill:{name:'执行回路',returnText:'通过复测的技能进入下一次执行',nodes:[
      ['target','尝试抓取','先记录物理尝试','在同一时间轴记录相机、末端位姿、夹爪开度和指令。记录物体是在接触前偏移、闭合时滑出，还是抬升时才脱落。'],
      ['inspect','定位失败','把失手定位到动作阶段','教学示例中，接近与闭合都成功，包装物在加速抬升后滑落。相同的最终失败标签，也可能对应完全不同的修复。'],
      ['tune','修订动作','一次试验改变一个因素','先固定夹持点与夹爪设置，只调整抬升动作。把修改保存为有版本的抓取技能，以便回到上一版，复查是哪项改变产生了效果。'],
      ['check','复测技能','用新摆位检验修复','让旧版和新版在匹配的新摆位上分别尝试，记录首次成功率、掉落和人工接管。检查旧任务是否退化，再决定是否采纳。']
    ]},
    research:{name:'研究回路',returnText:'经检验的诊断方法主持后续技能修订',nodes:[
      ['log','汇总修订','找到反复出现的诊断失误','聚合多次修订的证据，检查哪些故障被误判成抓取位置错误，哪些记录缺少判断滑落时刻所需的观测。'],
      ['branches','改诊断规则','修改产生修复的流程','例如在归因为抓取位置之前，增加接触前后状态核对。记录规则版本、触发条件和依据，再交给下一轮修复流程实际使用。'],
      ['scale','匹配起点','让两代改进者面对同一难题','复制同一版策略。旧规则和新规则各自使用等额机器人小时、算力与人工支持，修订自己的副本。固定数据和主动采数可分开比较。'],
      ['archive','评价产物','用独立物理试验判断研发收益','冻结两边产物，由独立人员布置留出场景。比较成对成功率差、所需机时、接管和旧技能保留。这个对照能检验新规则是否产生了更好的产物。']
    ]}
  };
  let currentLoop='skill', currentNode=0;
  const loopButtons=Array.from(document.querySelectorAll('[data-loop]'));
  function showNode(index) {
    currentNode=index;
    const node=loops[currentLoop].nodes[index];
    select('#loop-sub').textContent=node[2];
    select('#loop-detail').textContent=node[3];
    Array.from(select('#loop-steps').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
  }
  function showLoop(kind) {
    currentLoop=kind;
    const loop=loops[kind];
    loopButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.loop===kind)));
    const parent=select('#loop-steps');
    parent.replaceChildren();
    loop.nodes.forEach(([icon,name],i)=>{
      const btn=document.createElement('button');
      btn.type='button'; btn.className='loop-node';
      btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+iconPaths[icon]+'</svg><span></span>';
      btn.lastChild.textContent=name;
      btn.addEventListener('click',()=>showNode(i)); parent.append(btn);
    });
    select('#return-text').textContent=loop.returnText;
    showNode(0);
  }
  loopButtons.forEach(btn=>btn.addEventListener('click',()=>showLoop(btn.dataset.loop)));
  showLoop(currentLoop);
  const routes=[
    ['技能代码与工具','技能可以保留为版本化的程序。ASPIRE 将仿真发现的技能迁入真机，举起易拉罐的留出测试由 13/20 升至 19/20，放碗任务两组均为 20/20。同一项复用对不同任务的帮助有明显差异。','ASPIRE 实验','https://research.nvidia.com/labs/gear/aspire/'],
    ['动作策略与执行框架','区分选错工具与低层动作能力不足，再决定改代码还是动权重。Robo-COP 在三项真机任务中只采纳一项更新，另外两项分别回滚或跳过训练；每项都保留独立测试。','Robo-COP 表 2','https://arxiv.org/html/2610.09228v1#S4.SS3'],
    ['采数策略与世界模型','根据失败重新选择练习场景，或用真机轨迹校正模拟器。VLAW 在已经使用真实在线轨迹的条件下，加入生成数据额外提高 11.6 个百分点。检验模型时需单独看它对失败接触的预测。','VLAW','https://proceedings.mlr.press/v306/guo26i.html'],
    ['验收与恢复经验','REVOLVE 将经人工核实的错判写入评判记忆，并同时报告任务成功率和评判准确率。实践中应保留独立裁判，避免越来越宽松的验收规则掩盖真实退化。','REVOLVE','https://arxiv.org/html/2609.14633v1'],
    ['改进程序本身','RPSI-Nav 修改提出导航补丁的程序。把早期和晚期快照放到同一份导航策略、相同案例和测试集上，才能比较它们各自产出的改进。定量对照发生在仿真。','RPSI-Nav 表 7–9','https://arxiv.org/html/2611.23774v1#S4.SS2'],
    ['夹具与硬件设计','HardwareRSI 依据宽盒举升失败设计夹爪指套。实物改装后成功举箱。跨任务评估还应记录打印、安装、校准和报废成本，检验下一次机械设计的效率。','HardwareRSI','https://arxiv.org/html/2611.39816v1']
  ];
  const routeList=select('#route-list');
  routes.forEach(([name,detail,label,url])=>{
    const entry=document.createElement('details'); entry.className='route';
    const heading=document.createElement('summary'); heading.textContent=name;
    const p=document.createElement('p'); p.append(detail+' ');
    const link=document.createElement('a'); link.href=url; link.textContent=label; link.target='_blank';link.rel='noreferrer';
    p.append(link); entry.append(heading,p);routeList.append(entry);
  });
  if (typeof window.renderEvidence==='function') window.renderEvidence(select('#evidence-module'));
  if (typeof window.renderLab==='function') window.renderLab(select('#lab-module'));
})();
