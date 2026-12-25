(() => {
  'use strict';

  const studies = [
    { key: 'nav', name: 'RPSI-Nav', setting: '具身导航 · 仿真', title: '谁能把同一份导航程序改得更好？', source: 'RPSI-Nav，表 7–8', url: 'https://arxiv.org/html/2611.23774v1#S4.SS2' },
    { key: 'wen', name: 'Wen · RoboRSI', setting: '真机开发 · 仿真消融', title: '把动作序列固化为技能，能提高成功率吗？', source: 'Wen 等人，图 10 与附录 B', url: 'https://arxiv.org/html/2610.12424v1#S4.SS5' },
    { key: 'sense', name: 'SenseNova', setting: '仿真迭代 · 真机迁移', title: '仿真里改好的模型，换到真机还能工作吗？', source: '商汤，27B 正式版实验说明', url: 'https://sensetime.com/en/news/sensenova-roborsi-27b-full-release-20261126-1138' },
    { key: 'sear', name: 'SEAR', setting: '真机练习 · 人工重新摆位', title: '连续成功十次，换一批场景能得几分？', source: 'SEAR，附录 I 表 18', url: 'https://arxiv.org/html/2610.18792v1#A9.T18' }
  ];
  const searGroups = [
    ['Fable 5.1', [['香蕉入碗', 7], ['推 T 形块', 10], ['扶正杯子', 7], ['拼出 SEAR', 4]]],
    ['Opus 5', [['香蕉入碗', 8], ['扶正杯子', 4]]]
  ];

  const css = `
  .re-evidence {--ee-ink:#152923;--ee-muted:#4b615b;--ee-main:#087568;--ee-soft:#dceae3;--ee-border:#c7d4cc;--ee-mono:ui-monospace,"SFMono-Regular",Consolas,monospace;color:var(--ee-ink);min-width:0}
  .re-evidence *, .re-evidence *::before, .re-evidence *::after{box-sizing:border-box}
  .re-evidence button{font:inherit;cursor:pointer;color:inherit;letter-spacing:0}
  .re-evidence button:focus-visible,.re-evidence a:focus-visible{outline:3px solid #087568;outline-offset:3px}
  .re-evidence .ee-tabs{display:flex;flex-wrap:wrap;gap:7px 10px;margin:0 0 20px}
  .re-evidence .ee-tab{appearance:none;border:1px solid var(--ee-border);background:transparent;padding:9px 15px;font-size:15px;line-height:1.35;font-weight:650;border-radius:6px;min-height:42px;min-width:0}
  .re-evidence .ee-tab[aria-selected=true]{background:var(--ee-ink);color:#fff;border-color:var(--ee-ink)}
  .re-evidence .ee-tab[aria-selected=false]:hover,.re-evidence .ee-pick[aria-pressed=false]:hover{background:#e7efe8}
  .re-evidence .ee-panel{border:1px solid var(--ee-border);background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 3px 20px rgba(18,44,31,.025);padding:clamp(18px,3.1vw,38px)}
  .re-evidence .ee-panel:focus:not(:focus-visible){outline:0}
  .re-evidence .ee-setting{font-size:14px;color:var(--ee-main);font-weight:650;letter-spacing:.035em;margin:0 0 8px}
  .re-evidence .ee-title{font-size:clamp(1.3rem,2.2vw,1.9rem);line-height:1.35;letter-spacing:-.04em;color:var(--ee-ink);margin:0 0 24px}
  .re-evidence .ee-layout{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(215px,1fr);gap:clamp(18px,3vw,40px);align-items:start}
  .re-evidence .ee-layout>*{min-width:0}
  .re-evidence .ee-chart{margin:0}
  .re-evidence .ee-label,.re-evidence .ee-aside h4,.re-evidence .ee-mini-label{margin:0;font-weight:650;color:var(--ee-ink);font-size:16px;line-height:1.55;letter-spacing:0}
  .re-evidence .ee-unit{font-weight:400;color:var(--ee-muted);white-space:nowrap;font-size:.9em}
  .re-evidence .ee-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 19px}
  .re-evidence .ee-controls-label{color:var(--ee-muted);font-size:15px;margin-right:2px}
  .re-evidence .ee-pick{min-height:36px;line-height:1.3;font-size:14px;font-weight:600;border-radius:4px;border:1px solid var(--ee-border);background:transparent;padding:6px 10px}
  .re-evidence .ee-pick[aria-pressed=true]{background:#dcefe7;color:#075e4f;border-color:#78a493}
  .re-evidence .ee-bars{--ee-col:104px;margin:15px 0 0}
  .re-evidence .ee-row,.re-evidence .ee-axis{display:grid;grid-template-columns:minmax(0,var(--ee-col)) minmax(48px,1fr) minmax(47px,auto);gap:8px;align-items:center}
  .re-evidence .ee-row{min-height:39px}
  .re-evidence .ee-row-name{color:var(--ee-ink);font-size:15px;line-height:1.3}
  .re-evidence .ee-track{display:flex;align-items:center;min-height:39px;height:100%;border-left:1px solid #90a69b;border-right:1px solid #d7e1da;background-image:linear-gradient(to right, #d7e1da 1px, transparent 1px);background-size:var(--ee-grid,20%) 100%}
  .re-evidence .ee-value{display:block;width:var(--ee-w);height:16px;border-radius:0 2px 2px 0;background:var(--ee-main);transition:width .25s ease-out}
  .re-evidence .ee-num{font:600 16px/1.1 var(--ee-mono);color:#075e4f;text-align:right;white-space:nowrap}
  .re-evidence .ee-ticks{display:flex;justify-content:space-between;font:13px/1.5 var(--ee-mono);color:var(--ee-muted);margin-top:5px}
  .re-evidence .ee-aside{border-left:1px solid var(--ee-border);padding-left:clamp(16px,2.6vw,32px)}
  .re-evidence .ee-aside p,.re-evidence .ee-caption,.re-evidence .ee-source{color:var(--ee-muted);margin:5px 0 15px;font-size:16px;line-height:1.75}
  .re-evidence .ee-aside p:last-child{margin-bottom:0}
  .re-evidence .ee-source{display:block;border-top:1px solid var(--ee-border);padding-top:13px;margin:23px 0 0;font-size:14px}
  .re-evidence .ee-source a{color:#075f51;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
  .re-evidence .ee-contrast,.re-evidence .ee-wen-result{margin:17px 0 0;padding-top:14px;border-top:1px solid var(--ee-border)}
  .re-evidence .ee-contrast strong,.re-evidence .ee-wen-result strong{color:var(--ee-main);font:700 clamp(23px,2.6vw,34px)/1.2 var(--ee-mono);letter-spacing:-.07em;margin-right:7px}
  .re-evidence .ee-contrast span,.re-evidence .ee-wen-result span{color:var(--ee-ink);font-size:15px;line-height:1.65}
  .re-evidence .ee-wen-ci{position:relative;margin:20px 0 4px;height:15px;background:linear-gradient(var(--ee-soft),var(--ee-soft)) center/100% 2px no-repeat}
  .re-evidence .ee-wen-ci span{position:absolute;left:30.8333%;width:65%;height:10px;top:2px;border-left:2px solid var(--ee-main);border-right:2px solid var(--ee-main);background:linear-gradient(var(--ee-main),var(--ee-main)) center/100% 3px no-repeat}
  .re-evidence .ee-wen-ci b{position:absolute;left:62.5%;top:0;margin-left:-7px;width:14px;height:14px;border:2px solid #fff;border-radius:50%;background:#00695c}
  .re-evidence .ee-wen-ticks{font:13px/1.5 var(--ee-mono);color:var(--ee-muted);display:flex;justify-content:space-between}
  .re-evidence .ee-caption{font-size:14px;margin:13px 0 0}
  .re-evidence .ee-dot-group+.ee-dot-group{margin-top:12px}
  .re-evidence .ee-dot-row{display:grid;grid-template-columns:58px minmax(90px,1fr) 50px;align-items:center;gap:10px;max-width:390px;min-height:30px}
  .re-evidence .ee-dot-row>span:first-child{font-size:14px;color:var(--ee-muted)}
  .re-evidence .ee-dots{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
  .re-evidence .ee-dots i{display:block;justify-self:start;width:clamp(7px,1.1vw,13px);max-width:100%;aspect-ratio:1;border:1.2px solid #98a99d;border-radius:50%}
  .re-evidence .ee-dots i.on{background:var(--ee-main);border-color:var(--ee-main)}
  .re-evidence .ee-mini-label{font-size:15px;margin-bottom:4px}
  .re-evidence .ee-group-name{margin:12px 0 3px;font:600 14px/1.4 var(--ee-mono);color:var(--ee-muted)}
  .re-evidence .ee-bars.is-compact{margin-top:5px}
  .re-evidence .ee-bars.is-compact .ee-row,.re-evidence .ee-bars.is-compact .ee-track{min-height:25px}
  .re-evidence .ee-bars.is-compact .ee-value{height:11px}
  @media(max-width:760px){.re-evidence .ee-layout{grid-template-columns:1fr}.re-evidence .ee-aside{padding:16px 0 0;border-left:0;border-top:1px solid var(--ee-border)}.re-evidence .ee-source{margin-top:15px}}
  @media(max-width:430px){.re-evidence .ee-tab{padding:8px 10px;font-size:14px}.re-evidence .ee-tabs{gap:6px}.re-evidence .ee-bars{--ee-col:77px}.re-evidence .ee-row,.re-evidence .ee-axis{gap:6px}.re-evidence .ee-row-name{font-size:14px}.re-evidence .ee-num{font-size:15px}.re-evidence .ee-controls{gap:5px}.re-evidence .ee-panel{padding:15px}}
  @media(prefers-reduced-motion:reduce){.re-evidence .ee-value{transition:none}}
  `;

  let instance = 0;
  function bars(rows, max, ticks, format, compact = false) {
    const grid = 100 / (ticks.length - 1);
    const slices = rows.map(([label, value]) => `<div class="ee-row"><span class="ee-row-name">${label}</span><span class="ee-track" aria-hidden="true"><span class="ee-value" style="--ee-w:${value / max * 100}%"></span></span><strong class="ee-num">${format(value)}</strong></div>`).join('');
    return `<div class="ee-bars${compact ? ' is-compact' : ''}" style="--ee-grid:${grid}%">${slices}<div class="ee-axis" aria-hidden="true"><span></span><div class="ee-ticks">${ticks.map(t => '<span>' + t + '</span>').join('')}</div><span></span></div></div>`;
  }
  function dotRow(label, count) {
    const circles = Array.from({length: 10}, (_, n) => n < count ? '<i class="on"></i>' : '<i></i>').join('');
    return `<div class="ee-dot-row"><span>${label}</span><span class="ee-dots" aria-hidden="true">${circles}</span><strong class="ee-num">${count}/10</strong></div>`;
  }
  function note(title, copy) {
    return '<h4>' + title + '</h4><p>' + copy + '</p>';
  }
  function navContent(refined) {
    const values = refined ? [0.7, 1.7, 2.6] : [2.2, 3.1, 4.7];
    const labels = ['初始版本', '第 50 回合', '第 100 回合'];
    const controls = `<div class="ee-controls" role="group" aria-label="选择导航程序起点"><span class="ee-controls-label">导航起点</span><button type="button" data-ee-ref="0" class="ee-pick" aria-pressed="${!refined}">初始程序</button><button type="button" data-ee-ref="1" class="ee-pick" aria-pressed="${refined}">已优化程序</button></div>`;
    const fig = controls + '<p class="ee-label">改进者快照带来的导航成功率增量 <span class="ee-unit">（百分点）</span></p>' + bars(labels.map((label, i) => [label, values[i]]), 5, [0, 1, 2, 3, 4, 5], v => '+' + v.toFixed(1)) + `<div class="ee-contrast"><strong>+${refined ? '1.9' : '2.5'}</strong><span>个百分点 · 晚期快照较初始快照多带来的提升</span></div>`;
    const protocol = refined ? '这份导航程序先由固定改进者优化 50 回合。三个快照再各自修订相同的 10 个案例，产物在同一批 100 个留出仿真回合上冻结测试。' : '三个改进者快照从同一导航程序出发，各自修订 10 个匹配案例。将产物冻结，再用同一批 100 个留出仿真回合测试。';
    return [fig, note('怎样控制变量', protocol) + note('能得出什么结论', '晚期改进者在两种起点上均能产生更有效的修改。另一项五次配对实验中，让已演化的改进者继续更新，绝对成功率从 62.4% 升到 64.2%。真机部分为定性展示。')];
  }
  function wenContent() {
    const fig = '<p class="ee-label">固化复合技能前后的仿真成功率</p>' + bars([['关闭固化', 21.5], ['开启固化', 29]], 100, [0, 25, 50, 75, 100], v => v.toFixed(1) + '%') +
      '<div class="ee-wen-result"><strong>+7.5</strong><span>个百分点 · 配对成功率之差</span><div class="ee-wen-ci" aria-hidden="true"><span></span><b></b></div><div class="ee-wen-ticks" aria-hidden="true"><span>0</span><span>6</span><span>12</span></div><p class="ee-caption">点为差值估计，横线为 95% 置信区间（3.7–11.5 个百分点）。</p></div>';
    return [fig, note('真机如何参与', '系统在约 24 小时内经历 104 个真机开发回合。研究人员按需复位，系统依据故障记录修订共享技能。') + note('仿真单独测了什么', '600 对匹配回合分别开关代码固化，成功数为 174/600 与 129/600。结果支持技能固化改善执行。104 个真机开发回合没有提供对应的真机成功率分母。')];
  }
  function senseContent() {
    const tasks = [['Piper X · 叠块', 3, 9], ['Piper · 抓放', 2, 6]];
    const fig = tasks.map(([task, a, b]) => `<div class="ee-dot-group"><p class="ee-mini-label">${task}</p>${dotRow('预览版', a)}${dotRow('正式版', b)}</div>`).join('') + '<p class="ee-caption">每排为一个版本的 10 次真机测试。实心点表示成功，位置仅用于计数。</p>';
    return [fig, note('从仿真到真机', '模型与执行框架联合迭代三轮，RoboDojo 仿真得分从 10.0 分升至 34.7 分，计分含部分进度。团队保留同一套权重，并适配机械臂的观测、状态和控制接口。') + note('怎样理解十次试验', '团队自测给出了两种机械臂上迁移成功的实例。每组十次，单次结果就占十个百分点。物理结果只覆盖图中两项任务。')];
  }
  function searContent() {
    const fig = '<p class="ee-label">冻结策略在新场景上的总得分 <span class="ee-unit">（满分 10）</span></p>' + searGroups.map(([model, tasks]) => `<p class="ee-group-name">${model}</p>${bars(tasks, 10, [0, 2, 4, 6, 8, 10], n => n + ' 分', true)}`).join('');
    return [fig, note('怎样重新测试', '图中六个模型与任务组合在练习时均已连续成功十次。冻结每组的策略，由操作员重新摆放十个场景，按各场景最终评估计分。') + note('得分怎样解读', '单个场景成功计 1 分，部分完成计 0.5 分，失败计 0 分。六组只有一组满分。主要变量是测试场景的分布，每条均对应独立的任务和模型组合。')];
  }
  const bodies = [navContent, wenContent, senseContent, searContent];

  window.renderEvidence = function renderEvidence(host) {
    if (!host || typeof host.replaceChildren !== 'function') return;
    if (!document.getElementById('robot-evidence-style')) {
      const style = document.createElement('style');
      style.id = 'robot-evidence-style';
      style.textContent = css;
      document.head.appendChild(style);
    }
    const prefix = 'robot-ee-' + (++instance);
    const root = document.createElement('div');
    root.className = 're-evidence';
    const panelId = prefix + '-panel';
    root.innerHTML = `<div class="ee-tabs" role="tablist" aria-label="选择研究">${studies.map((s, i) => `<button type="button" role="tab" id="${prefix}-${s.key}" aria-controls="${panelId}" aria-selected="${i === 0}" class="ee-tab" tabindex="${i === 0 ? '0' : '-1'}">${s.name}</button>`).join('')}</div><div role="tabpanel" tabindex="0" class="ee-panel" id="${panelId}"></div>`;
    host.replaceChildren(root);
    const tabs = Array.from(root.querySelectorAll('[role=tab]'));
    const panel = root.querySelector('.ee-panel');
    let selected = 0;
    let refined = false;
    function draw() {
      const study = studies[selected];
      const [chart, interpretation] = bodies[selected](refined);
      panel.setAttribute('aria-labelledby', tabs[selected].id);
      panel.innerHTML = `<p class="ee-setting">${study.setting}</p><h3 class="ee-title">${study.title}</h3><div class="ee-layout"><figure class="ee-chart" aria-label="${study.title}">${chart}</figure><div class="ee-aside">${interpretation}</div></div><p class="ee-source">原始资料 · <a href="${study.url}" target="_blank" rel="noopener noreferrer">${study.source}</a></p>`;
      panel.querySelectorAll('[data-ee-ref]').forEach(btn => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.eeRef === '1';
          if (refined === next) return;
          refined = next;
          draw();
          panel.querySelector('[data-ee-ref="' + Number(next) + '"]').focus({ preventScroll: true });
        });
      });
    }
    function select(i, moveFocus) {
      selected = i;
      tabs.forEach((tab, j) => {
        tab.setAttribute('aria-selected', String(j === i));
        tab.tabIndex = j === i ? 0 : -1;
      });
      draw();
      if (moveFocus) tabs[i].focus({ preventScroll: true });
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', event => {
        const next = { ArrowLeft: (i + tabs.length - 1) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
      });
    });
    draw();
  };
})();
