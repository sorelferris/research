(() => {
  'use strict';

  const studies = {
    RAPID: {
      title: '同样的交互预算，加入 RL 后多完成几次？',
      label: '比较任务',
      options: ['取果', '挂杯'],
      source: ['原论文 · 表 IV', 'https://arxiv.org/html/2611.41658v1#S5.SS2.SSS4']
    },
    FIND: {
      title: '六小时的自主练习，哪些情况还需要人？',
      label: '统计范围',
      options: ['全部回合', '人工恢复原因'],
      source: ['原论文 · 表 II', 'https://arxiv.org/html/2609.32069v2#S4']
    },
    LaND: {
      title: '机器人能连续走多远才需要接管？',
      label: '评测路线',
      options: ['同路更新', '未见路线'],
      source: ['原论文 · 表 I、II', 'https://arxiv.org/pdf/2010.04689#page=6']
    }
  };

  const css = `
    #evidence-app { --e-ink:#172c2d; --e-teal:#00685e; --e-muted:#526a68; --e-line:#cfdfda; --e-wash:#f2f7f5; --e-orange:#ad4b21; color:var(--e-ink); text-align:left; min-width:0; }
    #evidence-app *, #evidence-app *::before, #evidence-app *::after { box-sizing:border-box; }
    #evidence-app button { color:inherit; font:inherit; cursor:pointer; }
    #evidence-app :is(button,a):focus-visible { outline:3px solid #007e70; outline-offset:3px; }
    #evidence-app .ev-studies { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
    #evidence-app .ev-choice { border:1px solid var(--e-line); border-radius:8px; background:white; line-height:1.28; font-size:.93rem; min-height:42px; padding:8px 19px; font-weight:650; letter-spacing:0; }
    #evidence-app .ev-choice:hover { border-color:#799c91; }
    #evidence-app .ev-studies .ev-choice[aria-pressed=true] { color:white; background:var(--e-teal); border-color:var(--e-teal); }
    #evidence-app .ev-card { background:white; border:1px solid var(--e-line); padding:clamp(16px,3vw,32px); border-radius:14px; }
    #evidence-app .ev-card h3 { margin:0 0 16px; color:var(--e-ink); font:inherit; font-size:clamp(1.15rem,2vw,1.52rem); font-weight:720; line-height:1.46; }
    #evidence-app .ev-control { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
    #evidence-app .ev-control-label { color:var(--e-muted); font-size:.85rem; }
    #evidence-app .ev-options { display:flex; gap:5px; flex-wrap:wrap; }
    #evidence-app .ev-options .ev-choice { border-radius:6px; padding:5px 13px; font-size:.88rem; min-height:38px; }
    #evidence-app .ev-options .ev-choice[aria-pressed=true] { background:#e5f2ed; color:#00574d; border-color:#76a79a; }
    #evidence-app .ev-readout { display:grid; grid-template-columns:minmax(145px,.77fr) minmax(0,2.2fr); gap:clamp(15px,3.4vw,44px); align-items:center; padding:clamp(16px,2.8vw,29px); margin:18px 0; border-radius:10px; background:var(--e-wash); }
    #evidence-app .ev-label { display:block; margin:0 0 6px; font-size:.86rem; font-weight:600; line-height:1.45; color:var(--e-muted); }
    #evidence-app .ev-number { margin:0; color:var(--e-teal); display:flex; flex-wrap:wrap; align-items:baseline; gap:.2em; line-height:1.1; }
    #evidence-app .ev-number b { font-family:ui-sans-serif,system-ui,sans-serif; font-size:clamp(2.05rem,4.5vw,3.55rem); font-weight:660; font-variant-numeric:tabular-nums; letter-spacing:-.055em; }
    #evidence-app .ev-number span { font-size:1.02rem; font-weight:650; }
    #evidence-app .ev-metric-detail { margin:8px 0 0; font-size:.85rem; line-height:1.55; color:var(--e-muted); }
    #evidence-app .ev-chart { min-width:0; display:grid; gap:12px; }
    #evidence-app .ev-chart-row { min-width:0; }
    #evidence-app .ev-chart-line { display:flex; gap:.8em; align-items:baseline; justify-content:space-between; margin-bottom:5px; line-height:1.45; font-size:.9rem; }
    #evidence-app .ev-chart-line b { color:var(--e-ink); font-size:.94rem; font-variant-numeric:tabular-nums; white-space:nowrap; font-weight:680; }
    #evidence-app .ev-track { height:12px; background:#dfe9e4; overflow:hidden; border-radius:2px; }
    #evidence-app .ev-bar { height:100%; background:var(--e-teal); }
    #evidence-app .ev-neutral { background:#68827e; }
    #evidence-app .ev-alert { background:#d4703b; }
    #evidence-app .ev-trials { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); gap:2px; }
    #evidence-app .ev-trials i { height:16px; background:#dbe5e1; border-radius:1px; font-style:normal; }
    #evidence-app .ev-trials i.ev-ok { background:var(--e-teal); }
    #evidence-app .ev-trials i.ev-ok.ev-neutral { background:#68827e; }
    #evidence-app .ev-figure-note { color:var(--e-muted); font-size:.78rem; line-height:1.55; margin:0; }
    #evidence-app .ev-reading { color:var(--e-ink); font-size:.96rem; line-height:1.72; margin:0; }
    #evidence-app .ev-qualifier { margin:9px 0 14px; line-height:1.65; font-size:.9rem; color:var(--e-muted); }
    #evidence-app .ev-qualifier strong { font-size:inherit; font-weight:680; color:var(--e-ink); margin-right:.55em; }
    #evidence-app .ev-paper { display:inline-block; font-size:.88rem; font-weight:620; color:var(--e-teal); text-decoration:underline; text-underline-offset:.2em; }
    @media(max-width:620px) {
      #evidence-app .ev-readout { grid-template-columns:1fr; gap:17px; }
      #evidence-app .ev-figure-note { font-size:.8rem; }
      #evidence-app .ev-choice { min-height:44px; }
      #evidence-app .ev-options .ev-choice { min-height:42px; }
    }
    @media print {
      #evidence-app .ev-readout, #evidence-app .ev-track, #evidence-app .ev-bar, #evidence-app .ev-trials i { print-color-adjust:exact; }
    }
  `;

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function group(names, current, label, onChange, className) {
    const wrap = element('div', className);
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', label);
    names.forEach((name, index) => {
      const button = element('button', 'ev-choice', name);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(index === current));
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        Array.from(wrap.children).forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        onChange(index);
      });
      wrap.append(button);
    });
    return wrap;
  }

  function metric(label, value, unit, detail) {
    const block = element('div');
    const number = element('p', 'ev-number');
    number.append(element('b', '', value), element('span', '', unit));
    block.append(element('span', 'ev-label', label), number, element('p', 'ev-metric-detail', detail));
    return block;
  }

  function row(label, value, graphic) {
    const item = element('div', 'ev-chart-row');
    const line = element('div', 'ev-chart-line');
    line.append(element('span', '', label), element('b', '', value));
    graphic.setAttribute('aria-hidden', 'true');
    item.append(line, graphic);
    return item;
  }

  function bar(label, count, max, suffix, colour = '') {
    const track = element('div', 'ev-track');
    const fill = element('div', 'ev-bar ' + colour);
    fill.style.width = (100 * count / max) + '%';
    track.append(fill);
    const value = suffix === ' 米' ? count.toFixed(1) : String(count);
    return row(label, value + suffix, track);
  }

  function trials(label, count, total, neutral) {
    const dots = element('div', 'ev-trials');
    for (let i = 0; i < total; ++i) {
      dots.append(element('i', i < count ? 'ev-ok' + (neutral ? ' ev-neutral' : '') : ''));
    }
    return row(label, count + ' / ' + total, dots);
  }

  function rapid(view, chart) {
    const [imitation, rl, total] = view === 0 ? [18, 24, 27] : [13, 16, 20];
    chart.append(
      trials('在线模仿学习', imitation, total, true),
      trials('在线强化学习', rl, total, false),
      element('p', 'ev-figure-note', '每格代表一次评测，深色格表示成功次数。')
    );
    return {
      metric: metric('RL 比在线模仿多完成', '+' + (rl - imitation), '次', '相同真机交互预算'),
      reading: view === 0
        ? '取果在九个预设位置各测三次。两种方法都能用人工纠正，加入奖励学习后，成功数从 18 次升到 24 次。'
        : '挂杯的两组各测 20 次。在相同交互预算下，加入奖励学习后，成功率从 65% 升到 80%。',
      limit: '这是两项受控任务的终评。取果教师先前用过 260 条人工示范，后训练的用时只覆盖学生阶段。'
    };
  }

  function find(view, chart) {
    if (view === 0) {
      chart.append(bar('无需人工恢复', 426, 456, ' 回合'), bar('需要人工恢复', 30, 456, ' 回合', 'ev-alert'));
      return {
        metric: metric('人工恢复场景', '30', '次', '6 小时 · 共 456 回合'),
        reading: '八项桌面任务能相互创造下一次练习的起点。这次运行有 426 回合能直接继续，最长连续无人干预时段为 48 分钟。',
        limit: '这是一次代表性运行。回合无需人工恢复，仍可能没有完成原来的任务。'
      };
    }
    chart.append(bar('掉落后姿态不利', 21, 30, ' 次', 'ev-alert'), bar('物体难以分离', 7, 30, ' 次', 'ev-neutral'), bar('超出可达范围', 2, 30, ' 次', 'ev-neutral'));
    return {
      metric: metric('掉落后姿态不利', '70', '%', '21 / 30 次人工恢复'),
      reading: '30 次人工恢复中，21 次是物体掉落后停在不利姿态，7 次是物体难以分离，另外 2 次是物体超出机械臂的可达范围。',
      limit: '这里的分母是 30 次人工恢复。任务成功率应单独评估，论文另以人工独立评测报告平均成功率从 55.0% 升到 71.9%。'
    };
  }

  function land(view, chart) {
    if (view === 0) {
      chart.append(bar('更新前', 101.2, 240, ' 米', 'ev-neutral'), bar('现场数据微调后', 218.3, 240, ' 米'));
      return {
        metric: metric('更新后的接管间距', '2.16', '倍', '相对于更新前的距离'),
        reading: '机器人先跑一条新的 1.3 公里人行道，用现场记录微调接管风险模型，再重跑同一路线。每次接管前的平均行驶距离从 101.2 米升至 218.3 米。',
        limit: '这里只比较同一路线的一次微调。监督员仍须全程监看，接管后将机器人放回可行位置。'
      };
    }
    chart.append(bar('LaND', 87.5, 100, ' 米'), bar('行为克隆', 13.4, 100, ' 米', 'ev-neutral'), bar('DDPG 基线', 2.0, 100, ' 米', 'ev-neutral'));
    return {
      metric: metric('LaND 平均接管间距', '87.5', '米', '2.3 公里未见路线'),
      reading: '用同一份数据训练三种方法，再到训练时未走过的人行道上测量平均接管间距。LaND 达到行为克隆的约 6.5 倍。',
      limit: '这组数据比较不同方法在新路线上的表现，与另一项 1.3 公里路线的更新前后对照属于两个实验。'
    };
  }

  function mount() {
    const root = document.getElementById('evidence-app');
    if (!root || root.dataset.evidenceReady) return;
    root.dataset.evidenceReady = 'true';
    const style = element('style', '', css);
    const card = element('div', 'ev-card');
    const title = element('h3');
    const control = element('div', 'ev-control');
    const panel = element('div');
    panel.setAttribute('aria-live', 'polite');
    panel.setAttribute('aria-atomic', 'true');
    const keys = Object.keys(studies);
    const views = { RAPID: 0, FIND: 0, LaND: 0 };
    let study = keys[0];

    function updateChart() {
      const figure = element('div', 'ev-readout');
      const chart = element('div', 'ev-chart');
      const data = { RAPID: rapid, FIND: find, LaND: land }[study](views[study], chart);
      figure.append(data.metric, chart);
      const limit = element('p', 'ev-qualifier');
      limit.append(element('strong', '', '证据边界'), document.createTextNode(data.limit));
      const [label, url] = studies[study].source;
      const source = element('a', 'ev-paper', label);
      source.href = url;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      panel.replaceChildren(figure, element('p', 'ev-reading', data.reading), limit, source);
    }

    function setStudy(index) {
      study = keys[index];
      const config = studies[study];
      title.textContent = config.title;
      control.replaceChildren(element('span', 'ev-control-label', config.label),
        group(config.options, views[study], config.label, choice => {
          views[study] = choice;
          updateChart();
        }, 'ev-options'));
      updateChart();
    }

    const choices = group(keys, 0, '选择真机实验', setStudy, 'ev-studies');
    card.append(title, control, panel);
    root.replaceChildren(style, choices, card);
    setStudy(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once:true });
  else mount();
})();
