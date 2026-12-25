(() => {
  'use strict';
  const studies=window.robotObservations;
  const pick=id=>document.getElementById(id);
  const sources=pick('cmp-sources'), toggles=pick('cmp-toggles'), content=pick('cmp-content');
  const el=(name,text,klass)=>{
    const node=document.createElement(name);
    if(text!==undefined)node.textContent=text;
    if(klass)node.className=klass;
    return node;
  };
  const makeButton=(label,action,controls)=>{
    const b=el('button',label);
    b.type='button'; b.setAttribute('aria-controls',controls); b.onclick=action;
    return b;
  };
  const selectButton=(group,index)=>Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)));
  const link=(label,href,external=true)=>{
    const a=el('a',label);a.href=href;
    if(external){a.target='_blank';a.rel='noopener noreferrer'}
    return a;
  };
  function render(study,index) {
    selectButton(toggles,index);
    const chart=study.plots[index];
    pick('cmp-info').textContent=chart.context||study.note;
    const plot=el('figure',undefined,'cmp-plot');
    const cap=el('figcaption',chart.info);
    plot.append(cap);
    const counted=chart.unit==='次';
    const segmented=counted && chart.max<=30;
    const fact=study.name==='Sisyphus';
    chart.rows.forEach(([label,value],i)=>{
      const row=el('div',undefined,'cmp-line');
      const final=i===chart.rows.length-1;
      const bar=el('div',undefined,'cmp-track');
      const tone=fact?['#086d61','#4c799d','#b76330'][i]:final?'#00685e':'#829d9b';
      bar.setAttribute('aria-hidden','true');
      bar.style.setProperty('--tone',tone);
      if(segmented){
        bar.classList.add('cmp-squares');
        bar.style.gridTemplateColumns='repeat('+chart.max+',1fr)';
        for(let j=0;j<chart.max;j++)bar.append(el('span',undefined,j<value?'cmp-full':''));
      } else {
        const fill=el('span',undefined,'cmp-full');
        fill.style.width=(value*100/chart.max)+'%';bar.append(fill);
      }
      const val=el('strong',counted&&!fact ? value+' / '+chart.max : value+chart.unit);
      if(final&&!fact)row.classList.add('is-key');
      row.append(el('span',label),bar,val);plot.append(row);
    });
    const read=el('div',undefined,'cmp-read');
    read.append(el('b',chart.lens),el('p',chart.reading));
    const footer=el('div',undefined,'cmp-footer');
    footer.append(link('查看原始实验',chart.source||study.url));
    if(fact){
      footer.append(link('复位项目演示','https://zhaooo1166.github.io/Sisyphus/'));
    } else {
      const go=link('查看工位与复现条件','#cat-scheme-detail',false);
      go.addEventListener('click',()=>pick('catalog-app').dispatchEvent(new CustomEvent('fieldguide:select-scheme',{detail:study.name})));
      footer.append(go);
    }
    content.replaceChildren(plot,read,footer);
  }
  function openStudy(i) {
    const study=studies[i];
    selectButton(sources,i);
    pick('cmp-label').textContent=study.name+'  /  '+(i===8?'复位实验':'真机实验');
    pick('cmp-title').textContent=study.question;
    toggles.replaceChildren(...study.plots.map((c,j)=>makeButton(c.title,()=>render(study,j),'cmp-content')));
    render(study,0);
  }
  studies.forEach((d,i)=>{
    const b=makeButton(d.label,()=>openStudy(i),'study');
    b.prepend(el('span',String(i+1).padStart(2,'0')));
    sources.append(b);
  });
  document.querySelectorAll('[data-jump]').forEach(a=>a.addEventListener('click',()=>openStudy(+a.dataset.jump)));
  openStudy(0);
})();
