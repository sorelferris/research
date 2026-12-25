(() => {
  'use strict';
  const host = document.getElementById('method-module');
  if (!host || host.querySelector('.rxm-layout')) return;

  const steps = [
    {name:'观察', title:'先找出物块和托盘', body:'给智能体的任务是把物块放进托盘。它先读取画面，找出两者的位置，为接下来的动作定一个目标。', input:'桌面画面、任务要求', output:'物块中心、托盘中心'},
    {name:'试做', title:'抓偏之后，再看一眼', body:'第一次用偏移的落点尝试抓取，夹爪落空。智能体可以再次观察，把落点移到物块中心，然后重新抓取。', input:'物块位置、试抓后的画面', output:'经过试验的抓取落点'},
    {name:'写程序', title:'把成功动作写成程序', body:'把按顺序做过的事写成可重复运行的步骤。程序每次先定位，再抓取、放置，最后检查物块是否落在托盘内。', input:'之前试验过的动作与检查', output:'带有观察和验证步骤的程序'},
    {name:'换布局', title:'用同一段程序换桌面测试', body:'物块和托盘换了位置。程序重新读取它们的中心坐标，计算新的移动路径，再用放置后的画面检查结果。', input:'新摆法、同一段程序', output:'新布局上的放置结果'},
  ];
  const layouts = [
    {name:'A', block:[129,118], tray:[313,88]},
    {name:'B', block:[315,133], tray:[118,81]},
    {name:'C', block:[201,74], tray:[317,166]},
  ];
  const home = [206,159], shoulder = [209,238];
  const state = {step:0, layout:0, block:[...layouts[0].block], origin:[...layouts[0].block], tray:[...layouts[0].tray], arm:[...home], goal:null, scan:null, selected:null, busy:false, closed:false, custom:false, run:0};
  const icon = (paths) => '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
  const swapIcon = icon('<path d="M3 6h13m-3-3 3 3-3 3M17 14H4m3-3-3 3 3 3"/>');
  const playIcon = icon('<path d="m6 3.5 10 6.5-10 6.5z" fill="currentColor" stroke="none"/>');
  const focusIcon = icon('<path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4"/><circle cx="10" cy="10" r="1.6"/>');

  host.innerHTML = `
    <div class="rxm-tabs" role="tablist" aria-label="探索步骤">${steps.map((s,i)=>`<button type="button" role="tab" id="rxm-tab-${i}" aria-controls="rxm-panel" data-step="${i}">${s.name}</button>`).join('')}</div>
    <div class="rxm-layout">
      <div class="rxm-figure">
        <div class="rxm-figure-head"><span>${focusIcon}桌面俯视图</span><span class="rxm-layout-name"></span></div>
        <svg class="rxm-stage" viewBox="0 0 420 276" preserveAspectRatio="xMidYMid meet" role="group" aria-label="互动桌面。可选中物块或托盘，再点击空白位置更改摆法。">
          <defs>
            <pattern id="rxm-grid" x="13" y="13" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#c4dcd0" stroke-width=".75"/></pattern>
            <pattern id="rxm-tray-lines" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" fill="none" stroke="#c6dbce" stroke-width=".7"/></pattern>
          </defs>
          <rect x="6" y="6" width="408" height="264" rx="9" fill="#ecf4ed" stroke="#bdd2c3"/>
          <rect x="7" y="7" width="406" height="262" rx="8" fill="url(#rxm-grid)"/>
          <g fill="none" stroke="#88a798" stroke-width="1"><path d="M17 33V18h17m352 0h17v15M17 244v14h17m352 0h17v-14"/></g>
          <g class="rxm-tray" role="button" tabindex="0" aria-label="选择托盘">
            <rect x="-46" y="-34" width="92" height="68" fill="transparent"/>
            <rect x="-40" y="-27" width="80" height="54" rx="8" fill="#b3c9ba" transform="translate(1.5 3)"/>
            <rect x="-40" y="-27" width="80" height="54" rx="8" fill="#edf4ec" stroke="#45715f" stroke-width="1.7"/>
            <rect x="-34" y="-21" width="68" height="42" rx="5" fill="url(#rxm-tray-lines)" stroke="#8ea999"/>
            <path d="M-5 0H5m-5-5v10" stroke="#739a83" stroke-width="1.2"/>
          </g>
          <path class="rxm-route" fill="none" stroke="#43856b" stroke-width="1.5" stroke-dasharray="4 6" pointer-events="none"/>
          <g class="rxm-block" role="button" tabindex="0" aria-label="选择物块">
            <circle r="23" fill="transparent"/>
            <rect x="-11" y="-9" width="25" height="25" rx="3" fill="#ac9566" opacity=".45"/>
            <rect x="-13" y="-13" width="26" height="26" rx="3" fill="#edb450" stroke="#7e5a20" stroke-width="1.65"/>
            <path d="M-8 7V-8H7" stroke="#ffda8b" fill="none" stroke-width="2"/>
          </g>
          <g class="rxm-hardware" pointer-events="none">
            <circle cx="209" cy="238" r="23" fill="#b9c9bf" stroke="#789080"/>
            <path class="rxm-arm-shadow" fill="none" stroke="#496657" stroke-opacity=".15" stroke-width="23" stroke-linecap="round" stroke-linejoin="round" transform="translate(2 4)"/>
            <path class="rxm-arm-border" fill="none" stroke="#4c6c5b" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
            <path class="rxm-arm-fill" fill="none" stroke="#dce7dd" stroke-width="15.5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="209" cy="238" r="12" fill="#e7ede6" stroke="#637e71" stroke-width="1.5"/>
            <circle cx="209" cy="238" r="4" fill="#678976"/>
            <g class="rxm-elbow"><circle r="10" fill="#bad0c0" stroke="#526f60" stroke-width="1.5"/><circle r="4.5" fill="#668372"/></g>
            <g class="rxm-grip"><path d="M-13 -9H13v6h-26Z" fill="#5f796c" stroke="#3f5b4d"/><path class="rxm-fingers" fill="none" stroke="#365b48" stroke-width="3" stroke-linecap="round"/></g>
          </g>
          <g class="rxm-reticle" fill="none" stroke="#13775d" stroke-width="2" pointer-events="none"><path d="M-21-11v-10h10m22 0h10v10m0 22v10H11m-22 0h-10V11"/></g>
        </svg>
        <div class="rxm-figure-foot"><span class="rxm-legend-block">物块</span><span class="rxm-legend-tray">托盘</span><span class="rxm-sim">浏览器示意</span></div>
        <p class="rxm-interaction-tip">点击物块或托盘，再点桌面可移动它。</p>
      </div>
      <div class="rxm-panel" id="rxm-panel" role="tabpanel">
        <h3 class="rxm-title"></h3><p class="rxm-body"></p>
        <dl class="rxm-io"><div><dt>输入</dt><dd class="rxm-input"></dd></div><div><dt>输出</dt><dd class="rxm-output"></dd></div></dl>
        <div class="rxm-controls"><button type="button" class="rxm-run">${playIcon}<span></span></button><button type="button" class="rxm-swap">${swapIcon}切换摆法</button></div>
        <p class="rxm-status" role="status" aria-live="polite"></p>
      </div>
    </div>`;

  const get = (selector) => host.querySelector(selector);
  const stage = get('.rxm-stage'), trayNode = get('.rxm-tray'), blockNode = get('.rxm-block');
  const tabs = [...host.querySelectorAll('[role="tab"]')];
  const write = (selector, value) => { get(selector).textContent = value; };
  const status = (message) => { write('.rxm-status',message); };
  const translate = ([x,y]) => `translate(${x.toFixed(1)} ${y.toFixed(1)})`;

  function draw() {
    trayNode.setAttribute('transform',translate(state.tray));
    blockNode.setAttribute('transform',translate(state.block));
    [trayNode,blockNode].forEach((node,i) => {
      const active = state.selected === ['tray','block'][i];
      node.setAttribute('aria-pressed',String(active));
      node.classList.toggle('rxm-picked', active);
    });
    const [ax,ay] = state.arm, [bx,by] = shoulder;
    const dx = ax-bx, dy=ay-by, distance=Math.hypot(dx,dy);
    const angle=Math.atan2(dy,dx)-Math.acos(Math.min(1,distance/(2*123)));
    const elbow=[bx+123*Math.cos(angle),by+123*Math.sin(angle)];
    const path=`M${bx} ${by} L${elbow.join(' ')} L${ax} ${ay}`;
    ['.rxm-arm-shadow','.rxm-arm-border','.rxm-arm-fill'].forEach((s)=>get(s).setAttribute('d',path));
    get('.rxm-elbow').setAttribute('transform',translate(elbow));
    get('.rxm-grip').setAttribute('transform',translate(state.arm));
    const gap=state.closed?12.5:18;
    get('.rxm-fingers').setAttribute('d',`M-9 -5H-${gap}V8M9 -5H${gap}V8`);
    const recticle = get('.rxm-reticle');
    const marked = state.scan || (state.selected && state[state.selected]);
    recticle.style.display = marked ? '' : 'none';
    if (marked) recticle.setAttribute('transform',translate(marked));
    get('.rxm-route').setAttribute('d',state.goal?`M${state.arm.join(' ')}L${state.goal.join(' ')}`:'');
    get('.rxm-stage').classList.toggle('rxm-placing',Boolean(state.selected));
    write('.rxm-layout-name', state.custom ? '自定义摆法' : '摆法 ' + layouts[state.layout].name);
  }

  function still() {
    state.run++;
    state.busy=false;
    state.selected=null;
    state.arm=[...home];
    state.goal=null;
    state.scan=null;
    state.closed=false;
    get('.rxm-run').disabled=false;
  }
  function restore(index) {
    state.layout=index;
    state.block=[...layouts[index].block];
    state.tray=[...layouts[index].tray];
    state.custom=false;
    state.origin=[...state.block];
  }
  function redrawPanel() {
    const s=steps[state.step];
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(i===state.step));
      tab.tabIndex=i===state.step?0:-1;
    });
    get('.rxm-panel').setAttribute('aria-labelledby','rxm-tab-'+state.step);
    write('.rxm-title',s.title); write('.rxm-body',s.body);
    write('.rxm-input',s.input); write('.rxm-output',s.output);
    write('.rxm-run span',state.step>=2?'运行程序':'运行此步');
    draw();
  }
  function chooseStep(i) {
    if (state.step===i) return;
    still();
    if (i===3) restore((state.layout+1)%layouts.length);
    else state.block=[...state.origin];
    state.step=i;
    redrawPanel();
    status(i===3?'布局已换，等待同一段程序重新定位。':'');
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>chooseStep(i));
    tab.addEventListener('keydown',(event)=>{
      const dest={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[event.key];
      if (dest===undefined) return;
      event.preventDefault(); chooseStep(dest); tabs[dest].focus();
    });
  });
  get('.rxm-swap').addEventListener('click',()=>{
    still(); restore((state.layout+1)%layouts.length); draw();
    status('物块和托盘都已换位，可以重新运行。');
  });

  function selectObject(which) {
    if (state.busy) return;
    state.selected=state.selected===which?null:which;
    state.scan=null;
    status(state.selected?'已选中'+(which==='block'?'物块':'托盘')+'。点桌面新位置，或用方向键移动。':'');
    draw();
  }
  function place(x,y) {
    const selected=state.selected;
    if (!selected || state.busy) return false;
    const next=[Math.max(77,Math.min(341,x)),Math.max(65,Math.min(175,y))];
    const other=state[selected==='block'?'tray':'block'];
    if (Math.abs(next[0]-other[0])<55 && Math.abs(next[1]-other[1])<42) {
      status('两个物体要分开放。请再选一个空位。'); return false;
    }
    state[selected]=next; state.custom=true;
    if (selected==='block') state.origin=[...next];
    state.scan=null; state.goal=null; draw();
    return true;
  }
  [blockNode,trayNode].forEach((node,i)=>{
    const kind=['block','tray'][i];
    node.addEventListener('click',event=>{event.stopPropagation();selectObject(kind);});
    node.addEventListener('keydown',event=>{
      if (event.key==='Enter' || event.key===' ') {event.preventDefault();selectObject(kind);return;}
      const delta={ArrowLeft:[-10,0],ArrowUp:[0,-10],ArrowRight:[10,0],ArrowDown:[0,10]}[event.key];
      if (!delta || state.selected!==kind) return;
      event.preventDefault();
      const [x,y]=state[kind]; if (place(x+delta[0],y+delta[1])) status('已移动'+(kind==='block'?'物块':'托盘')+'。');
    });
  });
  stage.addEventListener('click',event=>{
    if (!state.selected) return;
    const p=stage.createSVGPoint(); p.x=event.clientX; p.y=event.clientY;
    const local=p.matrixTransform(stage.getScreenCTM().inverse());
    if (place(local.x,local.y)) {state.selected=null;status('新位置已记录。');draw();}
  });

  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function motion(to,ms,id,carry=false) {
    const start=performance.now(), from=[...state.arm];
    const duration=reduceMotion.matches?0:ms;
    return new Promise(resolve=>{
      function tick(now) {
        if (id!==state.run) {resolve(false);return;}
        const fraction=duration?Math.min(1,(now-start)/duration):1;
        const t=fraction*fraction*(3-2*fraction);
        state.arm=[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t];
        if (carry) state.block=[...state.arm];
        draw();
        if (fraction===1) resolve(true); else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  const pause=(ms,id)=>new Promise(resolve=>setTimeout(()=>resolve(id===state.run),reduceMotion.matches?35:ms));
  async function run() {
    if (state.busy) return;
    state.block=[...state.origin];
    still();
    const id=state.run, step=state.step;
    state.busy=true;
    get('.rxm-run').disabled=true;
    const source=[...state.block], target=[...state.tray];
    let message='';
    try {
      state.scan=source; draw(); status('观察桌面，定位物块。');
      if (!await pause(450,id)) return;
      state.scan=target;draw();status('观察桌面，定位托盘。');
      if (!await pause(450,id)) return;
      if (step===0) { message='已定位物块和托盘，画面中的绿色框标出托盘中心。'; return; }
      state.scan=null;
      if (step===1) {
        const miss=[source[0]+34,source[1]-5];
        state.goal=miss;status('第一次抓取偏向右侧。');
        if (!await motion(miss,420,id)) return;
        state.closed=true;draw();
        if (!await pause(280,id)) return;
        state.scan=source;state.closed=false;draw();status('复查画面发现物块未动，重新对准中心。');
        if (!await pause(460,id)) return;
      }
      state.scan=null;state.goal=source;status('夹爪移到物块中心。');
      if (!await motion(source,470,id)) return;
      state.closed=true;draw();
      const grasped=Math.hypot(state.arm[0]-state.block[0],state.arm[1]-state.block[1])<4;
      if (!grasped) {message='复查发现夹爪与物块错开，请重新定位。';return;}
      if (!await pause(260,id)) return;
      if (step===1) {
        if (!await motion([source[0],source[1]-14],230,id,true)) return;
        state.scan=[...state.block];message='物块随夹爪移动，复查确认第二次抓取成功。';return;
      }
      state.goal=target;status('物块随夹爪移动，目标是刚刚测得的托盘中心。');
      if (!await motion(target,610,id,true)) return;
      state.closed=false;state.goal=null;draw();
      if (!await pause(220,id)) return;
      if (!await motion(home,360,id)) return;
      state.scan=target;
      const inside=Math.abs(state.block[0]-target[0])<=34 && Math.abs(state.block[1]-target[1])<=21;
      message=inside?'放置后再次观察，确认物块中心位于托盘内。':'复查发现物块在托盘外，需要重新定位。';
    } finally {
      if (id===state.run) {
        state.goal=null;state.busy=false;
        get('.rxm-run').disabled=false;
        draw();status(message);
      }
    }
  }
  get('.rxm-run').addEventListener('click',run);
  redrawPanel();
})();
