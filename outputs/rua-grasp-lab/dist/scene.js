(() => {
  "use strict";
  const host = document.getElementById("scene");
  if (!host) return;
  const canvas = host instanceof HTMLCanvasElement ? host : host.appendChild(document.createElement("canvas"));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.style.display = "block";
  if (canvas !== host) {
    canvas.style.width = "100%";
    canvas.style.height = "100%";
  }
  canvas.setAttribute("role", "img");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const groundY = 241;
  const cubeX = 297;
  const bowlX = 469;
  const droppedX = 345;
  const names = {
    observe: "积木在工作台上，平行夹爪张开",
    approach: "夹爪从上方对准积木两侧",
    close: "两根夹指闭合，接触仍在桌面上的积木",
    lift: "积木随闭合的夹爪离开桌面",
    carry: "闭合的夹爪把积木移到碗口上方",
    place: "积木已经放在碗里，夹爪张开并撤离",
    slip: "积木从夹指间滑出，落到新的桌面位置",
    recover: "夹爪在新的位置重抓并提起积木"
  };
  const modeLabels = {rua: "直接 RUA", vla: "独立 VLA", hybrid: "RUA 与 VLA 协作"};
  // x/y locate the midpoint between the fingertip pads, not the wrist.
  function pose(x, y, gap, bx, by) { return {x, y, gap, bx, by}; }
  function held(x, y) { return pose(x, y, 14, x, y); }
  const poses = {
    observe: pose(238, 152, 25, cubeX, groundY),
    approach: pose(cubeX, groundY, 25, cubeX, groundY),
    close: held(cubeX, groundY), lift: held(cubeX + 7, 176),
    carry: held(bowlX, 177), place: pose(bowlX - 11, 156, 25, bowlX, 235),
    slip: pose(droppedX - 8, 175, 22, droppedX, groundY),
    recover: held(droppedX, 176)
  };
  let state = {mode: "rua", phase: "observe", slipped: false};
  let current = poses.observe;
  let frames = null;
  let frameId = 0;
  let startTime = 0;
  let duration = 0;

  function line(points, color, width = 1, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke(); ctx.restore();
  }
  function polygon(points, fill, edge = null, width = 1) {
    ctx.beginPath(); ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(); }
  }
  function ellipse(x, y, rx, ry, fill, edge = null, width = 1) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(); }
  }
  function gradient(x1, y1, x2, y2, stops) {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
    return grad;
  }
  function shadow(x, y, rx, ry, opacity) {
    ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(53,54,45,' + opacity + ')');
    g.addColorStop(1, 'rgba(53,54,45,0)');
    ellipse(0, 0, 1, 1, g); ctx.restore();
  }
  function workSurface() {
    ctx.fillStyle = gradient(0, 0, 600, 315, [[0,'#faf8ef'],[0.65,'#f4f1e6'],[1,'#e6e2d4']]);
    ctx.fillRect(-1500,-1500,3600,3400);
    ctx.save();
    ctx.beginPath(); ctx.rect(-400,177,1400,185); ctx.clip();
    ctx.fillStyle = gradient(0,177,0,328,[[0,'#efecdf'],[1,'#e8e4d7']]);
    ctx.fillRect(-400,177,1400,185);
    for (let x=-1250; x<=2000; x+=87) {
      line([[300+(x-300)*0.38,177],[x,361]],'rgba(130,126,107,0.17)',0.85);
    }
    for (const y of [177,188,202,218,237,259,287,321,360]) {
      line([[-500,y],[1100,y]],'rgba(130,126,107,0.17)',0.85);
    }
    ctx.restore();
  }
  function base() {
    shadow(119,248,85,12,0.28);
    polygon([[66,235],[83,224],[147,224],[162,233],[160,242],[142,248],[79,248],[65,241]],'#777a74','#565a56');
    polygon([[67,234],[84,226],[146,226],[160,233],[142,240],[79,240]],'#c6c6bc','#666c66');
    for (const x of [80,144]) ellipse(x,235,2.6,1.5,'#565c58');
    ctx.fillStyle = gradient(83,0,141,0,[[0,'#8e9690'],[0.18,'#dfe0d7'],[0.58,'#f5f2e6'],[1,'#9b9f97']]);
    ctx.beginPath();
    ctx.moveTo(85,230); ctx.lineTo(88,206); ctx.quadraticCurveTo(89,198,103,196);
    ctx.lineTo(127,196); ctx.quadraticCurveTo(141,199,142,210);
    ctx.lineTo(145,230); ctx.bezierCurveTo(145,241,85,242,85,230); ctx.fill();
    ctx.strokeStyle='#626962'; ctx.lineWidth=1.2; ctx.stroke();
    ellipse(114,211,27,5.5,null,'#757c73',2);
  }
  function pivot(x,y,r,small=false) {
    ellipse(x+2,y+2,r+1,r+1,'#515a58','#464e4c');
    const g=gradient(x-r,y-r,x+r,y+r,[[0,'#faf9f0'],[0.53,'#d4d5cc'],[1,'#939b94']]);
    ellipse(x,y,r,r,g,'#636b66',1.15);
    ellipse(x,y,r*0.67,r*0.67,'#555e59','#f5f3e7',1.6);
    ellipse(x,y,r*0.49,r*0.49,'#8b948c','#323b37',1);
    ellipse(x,y,r*0.28,r*0.28,'#c9cdc2');
    if (!small) for (let i=0;i<4;i++) {
      const a=Math.PI*0.25+i*Math.PI*0.5;
      ellipse(x+Math.cos(a)*r*0.82,y+Math.sin(a)*r*0.82,1.15,1.15,'#666e66');
    }
  }
  function link(a,b,thick,thin) {
    ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    ctx.beginPath();
    ctx.moveTo(2,-thick); ctx.bezierCurveTo(length*0.35,-thick,length*0.72,-thin,length-3,-thin);
    ctx.quadraticCurveTo(length+3,-thin,length+3,0);
    ctx.lineTo(length-1,thin+2); ctx.bezierCurveTo(length*0.63,thin+3,length*0.26,thick+3,2,thick+4);
    ctx.quadraticCurveTo(-5,thick+4,-5,0); ctx.closePath();
    ctx.fillStyle=gradient(0,-thick,0,thick+4,[[0,'#fffdf3'],[0.24,'#f0efe4'],[0.60,'#dadcd0'],[0.80,'#bfc5b8'],[1,'#899488']]);
    ctx.fill(); ctx.strokeStyle='#59645c'; ctx.lineWidth=1.55; ctx.stroke();
    line([[length*0.18,-thick*0.64],[length*0.65,-thin*0.64],[length*0.83,-thin*0.70]],'rgba(255,255,248,.82)',1.7);
    line([[length*0.16,thick*0.59],[length*0.68,thin*0.68],[length*0.86,thin*0.52]],'rgba(104,115,103,.55)',1);
    for (let i=0;i<3;i++) {
      const bx=length*0.20+i*4;
      line([[bx,thick*0.14],[bx+1,thick*0.43]],'#7c877c',1.2);
    }
    ctx.restore();
  }
  function arm(p) {
    const shoulder={x:114,y:198};
    const wrist={x:p.x,y:p.y-54};
    const dx=wrist.x-shoulder.x, dy=wrist.y-shoulder.y, distance=Math.hypot(dx,dy);
    const upper=157, fore=226;
    const along=(upper*upper-fore*fore+distance*distance)/(2*distance);
    const height=Math.sqrt(Math.max(0,upper*upper-along*along));
    const elbow={x:shoulder.x+(along*dx+height*dy)/distance,y:shoulder.y+(along*dy-height*dx)/distance};
    base();
    link(shoulder,elbow,15,12.5); pivot(shoulder.x,shoulder.y,22.5);
    link(elbow,wrist,12,8.3); pivot(elbow.x,elbow.y,17.2);
    ctx.save(); ctx.translate(wrist.x,wrist.y);
    ctx.fillStyle='#454e49'; ctx.fillRect(-8,-1,16,20);
    ctx.fillStyle='#929a90'; ctx.fillRect(-6,7,12,9);
    for(const y of [8,11,14]) line([[-6,y],[6,y]],'#566057',1);
    pivot(0,0,11,true);
    const span=p.gap+8;
    polygon([[-12,17],[12,17],[17,20],[16,28],[-16,28],[-17,20]],'#747f77','#4d5850',1.2);
    polygon([[-span,28],[span,28],[span,33],[-span,33]],'#b9beb2','#566056',1.2);
    for (const side of [-1,1]) {
      const k=side*p.gap;
      polygon([[k,32],[k+side*7,32],[k+side*7,49],[k+side*4,61],[k,61]],'#4a554c','#424c45',0.85);
      line([[k+side*5,34],[k+side*5,48]],'#bcc4b6',1.5);
      line([[k+side,49],[k+side,60]],'#252e28',1.6);
    }
    ctx.restore();
  }
  function bowlBack() {
    shadow(bowlX+3,261,59,8,0.29);
    ellipse(bowlX,235,43,12,'#83aaf1','#274685',1.5);
    ellipse(bowlX,235,39,8.9,gradient(0,226,0,243,[[0,'#304e93'],[1,'#7799d5']]));
    ctx.beginPath();ctx.ellipse(bowlX,235,40.7,10.8,0,Math.PI,2*Math.PI);
    ctx.strokeStyle='#d6e3ff';ctx.lineWidth=1.6;ctx.stroke();
  }
  function bowlFront() {
    const x=bowlX,y=235;
    ctx.beginPath();ctx.moveTo(x-43,y);
    ctx.bezierCurveTo(x-39,y+16,x-26,y+26,x-8,y+28);ctx.quadraticCurveTo(x,y+30,x+10,y+28);
    ctx.bezierCurveTo(x+28,y+25,x+39,y+15,x+43,y);
    ctx.bezierCurveTo(x+35,y+15,x-35,y+15,x-43,y);
    ctx.closePath();ctx.fillStyle=gradient(x-43,y,x+40,y+25,[[0,'#6f98e6'],[0.27,'#426dcc'],[0.60,'#3358ab'],[1,'#223e88']]);ctx.fill();
    ctx.strokeStyle='#344c84';ctx.lineWidth=1.1;ctx.stroke();
    ctx.beginPath();ctx.ellipse(x,y,42,11.7,0,0,Math.PI);ctx.strokeStyle='#9dbbf4';ctx.lineWidth=2.3;ctx.stroke();
  }
  function cube(p) {
    const x=p.bx,y=p.by;
    if (Math.abs(x-bowlX)>34) {
      const altitude=Math.max(0,groundY-y);
      shadow(x+3,groundY+12,21+altitude*.05,4+altitude*.035,Math.max(.07,.37-altitude*.003));
    }
    polygon([[x-14,y-9],[x+7,y-9],[x+14,y-14],[x-7,y-14]],'#f28b72','#ae493c',0.85);
    polygon([[x-14,y-9],[x+7,y-9],[x+7,y+12],[x-14,y+12]],'#df5b48','#a64135',0.85);
    polygon([[x+7,y-9],[x+14,y-14],[x+14,y+7],[x+7,y+12]],'#b64a39','#a64135',0.85);
    line([[x-13,y-8],[x+6,y-8]],'#f5a18c',1);
  }
  function overlay(p) {
    const f=state.phase;
    if (f === 'place') return;
    const target = (f==='carry') ? {x:bowlX,y:225} :
      (f==='lift'||f==='recover') ? {x:bowlX,y:177} :
      {x:p.bx,y:f==='observe' ? groundY-5 : p.by};
    const color = '#38796e';
    if (state.mode !== 'rua') {
      // Show a short horizon: successive action samples along the current command.
      const ax=p.x+13, ay=p.y+12;
      const dir=(f==='lift'||f==='recover') ? {x:2,y:-27} :
        (f==='close') ? {x:-15,y:0} :
        (f==='carry') ? {x:25,y:0} :
        (f==='approach') ? {x:0,y:20} :
        {x:(target.x-p.x)*0.55,y:(target.y-p.y)*0.52};
      const path=[];
      for(let i=0;i<=4;i++){
        const t=i/4, x=ax+dir.x*t, y=ay+dir.y*t-3*Math.sin(t*Math.PI);
        path.push([x,y]);
      }
      line(path,'rgba(167,105,43,.7)',1.1,[2,3]);
      for (let i=1;i<path.length;i++) ellipse(path[i][0],path[i][1],2.4,2.4,'#c88340','#faf5e7',.65);
    }
    if (state.mode !== 'vla') {
      const x=target.x, y=target.y, r=21,n=7;
      for(const i of [-1,1]) for(const j of [-1,1]) {
        line([[x+i*(r-n),y+j*r],[x+i*r,y+j*r],[x+i*r,y+j*(r-n)]],color,1.5);
      }
    }
  }
  function paint() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    const dpi=Math.min(3,Math.max(1,window.devicePixelRatio||1));
    const bw=Math.round(w*dpi),bh=Math.round(h*dpi);
    if (canvas.width!==bw || canvas.height!==bh) { canvas.width=bw;canvas.height=bh; }
    const scale=Math.min(w/586,h/289);
    // Center a fixed physical frame; never change apparent grasp or bowl size with viewport ratio.
    ctx.setTransform(dpi*scale,0,0,dpi*scale,dpi*(w/2-268*scale),dpi*(h/2-152*scale));
    ctx.lineJoin='round';ctx.lineCap='round';
    workSurface();
    bowlBack();
    cube(current);
    arm(current);
    bowlFront();
    overlay(current);
  }
  function animate(now) {
    if (!frames) return;
    const t=Math.min(1,(now-startTime)/duration);
    let i=1;
    while (i<frames.length-1 && t>frames[i][0]) i++;
    const [ta,a]=frames[i-1], [tb,b]=frames[i];
    const fraction=Math.max(0,(t-ta)/(tb-ta));
    const eased=fraction*fraction*(3-2*fraction);
    const next={};
    for (const k of Object.keys(a)) next[k]=a[k]+(b[k]-a[k])*eased;
    current=next; paint();
    if (t<1) frameId=requestAnimationFrame(animate);
    else { current=b;frames=null;frameId=0; }
  }
  function pathFor(from,to) {
    if (to==='slip' && from==='lift') return [[.33,held(droppedX-10,171)],[.84,poses.slip]];
    if (to==='recover' && from==='slip') return [
      [.4,pose(droppedX,groundY,25,droppedX,groundY)],
      [.66,held(droppedX,groundY)]
    ];
    if (to==='place' && from==='carry') return [
      [.42,held(bowlX,227)],[.66,pose(bowlX,227,25,bowlX,235)]
    ];
    return [];
  }
  function render(options={}) {
    const mode=Object.hasOwn(modeLabels,options.mode) ? options.mode : 'rua';
    const phase=Object.hasOwn(poses,options.phase) ? options.phase : 'observe';
    const from=state.phase;
    state={mode,phase,slipped:Boolean(options.slipped)};
    const cue={rua:'绿色角标表示当前目标',vla:'赭色点列表示一小段预测动作',hybrid:'绿色角标为上层目标，赭色点列为下层动作'};
    canvas.setAttribute('aria-label',modeLabels[mode]+'。'+names[phase]+'。'+(phase==='place'?'':cue[mode]+'。'));
    if (from===phase) { paint();return; }
    if (frameId) {
      cancelAnimationFrame(frameId);
      // Scrubbing can finish a contact step before its transition has played out.
      current=poses[from];
    }
    const adjacent = ['observe/approach','approach/close','close/lift','lift/carry','carry/place','lift/slip','slip/recover','recover/carry'].includes(from+'/'+phase);
    if (!adjacent || reduceMotion.matches) { current=poses[phase];frames=null;frameId=0; paint();return; }
    const mid=pathFor(from,phase);
    duration=mid.length?750:490;
    startTime=performance.now();frames=[[0,current],...mid,[1,poses[phase]]];
    frameId=requestAnimationFrame(animate);
  }
  window.renderGraspScene=render;
  new ResizeObserver(paint).observe(host);
  reduceMotion.addEventListener('change',() => {
    if (reduceMotion.matches && frameId) {
      cancelAnimationFrame(frameId); frameId=0;frames=null;current=poses[state.phase];
    }
    paint();
  });
  render(state);
})();
