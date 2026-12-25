(() => {
  'use strict';
  const spotText = [
    '零件卡住时，操作员接管。记录接管的起止帧，才能找到真正需要纠正的动作。',
    '相机观测、执行动作和策略版本需要按时间对齐。同一段轨迹里，人和模型可能先后控制同一只夹爪。',
    '换上候选策略，在固定起始姿态下关闭人工接管。单独统计自主成功、复位和用时，检查改进是否保留下来。'
  ];
  const routes = [
    {name:'HIL-SERL', title:'把接管和成败变成动作价值', steps:[['采集','人接管纠正卡住的动作，保留自主与纠正片段。'],['更新','用回合成败估计动作的未来回报，把反馈传回更早的对齐动作。'],['验证','关闭接管，匹配起始位姿，统计独立成功次数和复位人力。']], source:'https://arxiv.org/html/2410.21845v3#S4.SS3'},
    {name:'TIDE', title:'记下每段动作是谁做的', steps:[['采集','人救回卡住的回合，完成后由操作员确认成功。'],['更新','给动作段标记人或策略的来源，与旧数据一起做监督更新。'],['验证','每五个确认回合发布策略权重，在下一回合切换。另用无接管试验测整项成功。']], source:'https://arxiv.org/html/2610.29264#S3'},
    {name:'CEL', title:'用失败姿态找到成功的对照', steps:[['采集','保存失败前的图像与关节状态，作为检索线索。'],['更新','从机群经验库检索相似状态下的成功片段，提高这些片段的训练权重。'],['验证','与均匀抽样对照，再放到未参与采集的同型号机器人上复测。']], source:'https://arxiv.org/html/2610.25736v3#S4'}
  ];
  for (const button of document.querySelectorAll('[data-spot]')) {
    button.addEventListener('click', () => {
      for (const b of document.querySelectorAll('[data-spot]')) b.setAttribute('aria-pressed',String(b.dataset.spot===button.dataset.spot));
      document.querySelector('#spot-text').textContent=spotText[Number(button.dataset.spot)];
    });
  }
  const detail=document.querySelector('#route-detail');
  const routeButtons=[...document.querySelectorAll('[data-route]')];
  function showRoute(index) {
    const route=routes[index];
    routeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const heading=document.createElement('h3');
    heading.textContent=route.title;
    const list=document.createElement('dl');
    route.steps.forEach(([label,copy])=>{
      const row=document.createElement('div'), t=document.createElement('dt'), c=document.createElement('dd');
      t.textContent=label; c.textContent=copy; row.append(t,c); list.append(row);
    });
    const link=document.createElement('a');
    link.href=route.source; link.textContent=route.name+' 方法原文'; link.target='_blank'; link.rel='noopener noreferrer';
    const open=document.createElement('a');
    open.href='#catalog'; open.textContent='查看 '+route.name+' 接入条件';
    open.addEventListener('click',()=>{
      document.querySelector('#catalog-app').dispatchEvent(new CustomEvent('fieldguide:select-scheme',{detail:route.name}));
    });
    const more=document.createElement('div');
    more.className='route-links'; more.append(open,link);
    detail.replaceChildren(heading,list,more);
  }
  routeButtons.forEach((b,i)=>b.addEventListener('click',()=>showRoute(i)));
  showRoute(0);
  for (const shortcut of document.querySelectorAll('[data-study]')) {
    shortcut.addEventListener('click',()=>{
      const button=[...document.querySelectorAll('#evidence-app .ev-studies button')].find(b=>b.textContent===shortcut.dataset.study);
      if(button) button.click();
    });
  }
  const links=[...document.querySelectorAll('.navlinks a')];
  const targets=links.map(a=>document.querySelector(a.hash));
  let scheduled=false;
  function indicateSection(){
    scheduled=false;
    const y=window.scrollY+Math.min(200,window.innerHeight*.3);
    let current=null;
    targets.forEach(el=>{if(el.offsetTop<=y)current=el.id});
    links.forEach(link=>{
      if(link.hash==='#'+current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(indicateSection)}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('load',schedule);
  indicateSection();
})();
