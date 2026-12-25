(() => {
  'use strict';

  const root = document.getElementById('trial-explorer');
  if (!root) return;

  const datasets = {
    stack: {
      title: '按图堆塔', figure: 10, image: 'figures/stack.png', reported: 99.6,
      times: [137, 115, 85, 88, 232, 90, 114, 91, 111, 117],
      calls: [15, 10, 10, 10, 40, 10, 14, 10, 16, 15],
      x: [193, 425, 657, 888, 1120], width: [219, 219, 218, 220, 219],
      failures: {
        0: '操作员终止了这次试验。画面中，紫块留在塔旁，四色塔没有搭成。',
        1: '操作员终止了这次试验。红块和浅蓝块留在桌面，积木未按目标顺序站稳。',
        4: '三层塔两度倒塌。第 40 次模型调用后，本地模型服务的连接中断，重建停止。'
      },
      success: () => '从底到顶，紫、绿、浅蓝、红四块积木按目标照片的顺序站稳。'
    },
    search: {
      title: '在玩具堆中寻找目标', figure: 11, image: 'figures/search.png', reported: 108.8,
      times: [108, 123, 120, 164, 69, 146, 119, 76, 107, 71],
      calls: [16, 17, 18, 24, 15, 26, 17, 11, 20, 14],
      x: [216, 443, 671, 897, 1125], width: [214, 214, 213, 214, 214],
      failures: {
        3: '目标乌龟仍埋在玩具堆里。模型把汉堡玩具当成翻过来的乌龟，抓起后误报完成。',
        4: '右臂移开遮挡物后回撤，自碰撞保护触发。控制器停机，需要操作员清除故障。'
      },
      success: i => '夹爪把目标照片里的' + (i === 0 ? '鲨鱼' : i < 6 ? '乌龟' : '粉色圆脸玩具') + '举离桌面，末帧与目标一致。'
    }
  };

  const css = document.createElement('style');
  css.textContent = `
    #trial-explorer { --te-ink: #102945; --te-teal: #00746c; --te-orange: #c54c24; --te-rule: #ccd7d8; color: var(--te-ink); background: white; max-width: 1120px; margin-inline: auto; padding-block: .4rem; font-variant-numeric: tabular-nums; }
    #trial-explorer * { box-sizing: border-box; }
    #trial-explorer button, #trial-explorer input { font: inherit; color: inherit; }
    #trial-explorer button { cursor: pointer; }
    #trial-explorer :focus-visible { outline: 3px solid #bb5b28; outline-offset: 3px; }
    #trial-explorer .te-controls { display: flex; gap: 1rem 2rem; align-items: center; justify-content: space-between; flex-wrap: wrap; padding-bottom: 1rem; border-bottom: 1px solid var(--te-rule); }
    #trial-explorer .te-picker { display: flex; flex-wrap: wrap; gap: .3rem; }
    #trial-explorer .te-picker button { border: 1px solid transparent; border-radius: .3rem; padding: .48rem .8rem; background: #edf3f2; font-weight: 650; line-height: 1.5; }
    #trial-explorer .te-picker [aria-pressed="true"] { color: white; background: var(--te-ink); }
    #trial-explorer .te-reset { display: flex; gap: .45rem; flex-wrap: wrap; align-items: center; font-size: .89rem; }
    #trial-explorer .te-reset input { width: 5.3rem; padding: .3rem .4rem; min-height: 2rem; background: white; border: 1px solid #85999e; border-radius: .2rem; }
    #trial-explorer .te-reset button { border: 0; background: transparent; text-decoration: underline; text-underline-offset: .18em; padding: .35rem .15rem; color: var(--te-teal); }
    #trial-explorer .te-panels { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, .9fr); gap: clamp(1.25rem, 3vw, 2.7rem); align-items: start; padding-block: 1.35rem; }
    #trial-explorer .te-plot-head { display: flex; align-items: baseline; flex-wrap: wrap; justify-content: space-between; gap: .4rem 1rem; }
    #trial-explorer .te-plot-head strong { font-size: 1rem; }
    #trial-explorer .te-legend { display: inline-flex; gap: .8rem; font-size: .8rem; color: #415567; }
    #trial-explorer .te-legend span::before { content: ''; width: .64em; height: .64em; display: inline-block; background: var(--te-teal); margin-inline-end: .3rem; }
    #trial-explorer .te-legend span + span::before { background: var(--te-orange); }
    #trial-explorer .te-bars { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: clamp(1px, .45vw, 6px); margin-top: .85rem; }
    #trial-explorer .te-bar { display: flex; align-items: stretch; flex-direction: column; background: transparent; border: 0; border-radius: .15rem; min-width: 0; padding: 0 .1rem .24rem; color: var(--te-ink); }
    #trial-explorer .te-bar:hover, #trial-explorer .te-bar[aria-pressed="true"] { background: #e9f0f1; }
    #trial-explorer .te-track { height: 146px; display: flex; justify-content: flex-end; flex-direction: column; align-items: center; border-bottom: 1px solid #819497; }
    #trial-explorer .te-value, #trial-explorer .te-number { font-size: .78rem; line-height: 1.3; }
    #trial-explorer .te-value { margin-bottom: .2rem; font-weight: 600; }
    #trial-explorer .te-ink { display: block; width: min(65%, 1.9rem); background: var(--te-teal); }
    #trial-explorer .te-bar[data-result="failure"] .te-ink { background: repeating-linear-gradient(135deg, #c54c24 0 6px, #ab3d19 6px 8px); }
    #trial-explorer .te-number { display: block; text-align: center; margin-top: .32rem; }
    #trial-explorer .te-bar[aria-pressed="true"] .te-number { font-weight: 800; text-decoration: underline 2px; text-underline-offset: 3px; }
    #trial-explorer .te-hint, #trial-explorer .te-source, #trial-explorer .te-method { font-size: .86rem; color: #40596a; line-height: 1.65; margin: .75rem 0 0; }
    #trial-explorer .te-view { min-width: 0; }
    #trial-explorer .te-frame { position: relative; width: 100%; overflow: hidden; background: #ecf1ee; }
    #trial-explorer .te-frame img { display: block; position: absolute; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0; height: auto; }
    #trial-explorer .te-readout { display: flex; justify-content: space-between; gap: .3rem .65rem; flex-wrap: wrap; align-items: baseline; padding-top: .62rem; line-height: 1.5; }
    #trial-explorer .te-readout strong { font-size: 1rem; }
    #trial-explorer .te-readout span { font-size: .85rem; }
    #trial-explorer .te-readout b[data-result="failure"] { color: #a33b19; }
    #trial-explorer .te-readout b[data-result="success"] { color: var(--te-teal); }
    #trial-explorer .te-description { font-size: .94rem; margin: .34rem 0 0; line-height: 1.65; }
    #trial-explorer .te-ledger { border-top: 1px solid var(--te-rule); display: flex; gap: .85rem 3rem; flex-wrap: wrap; padding-top: 1rem; }
    #trial-explorer .te-metric { display: grid; gap: .08rem; }
    #trial-explorer .te-metric span { font-size: .84rem; line-height: 1.6; }
    #trial-explorer .te-metric strong { font-size: clamp(1.3rem, 2.6vw, 2rem); line-height: 1.22; }
    #trial-explorer .te-source { border-top: 1px solid var(--te-rule); padding-top: .6rem; }
    @media (max-width: 720px) {
      #trial-explorer .te-panels { grid-template-columns: 1fr; gap: 1rem; padding-block: 1rem; }
      #trial-explorer .te-track { height: 120px; }
      #trial-explorer .te-bars { gap: 1px; }
      #trial-explorer .te-ink { width: 64%; }
      #trial-explorer .te-ledger { gap: .7rem 1.4rem; }
    }
  `;
  document.head.append(css);

  root.innerHTML = `
    <div class="te-controls">
      <div class="te-picker" role="group" aria-label="选择试验任务">
        <button type="button" data-task="stack" aria-pressed="true">按图堆塔</button>
        <button type="button" data-task="search" aria-pressed="false">玩具堆找物</button>
      </div>
      <div class="te-reset">
        <label for="te-interval">每轮复位</label><input id="te-interval" type="number" min="0" step="any" inputmode="decimal" value="0" aria-label="每轮复位秒数"><span>秒</span>
        <button type="button" class="te-zero" aria-label="将每轮复位时间重置为零">重置</button>
      </div>
    </div>
    <div class="te-panels">
      <div>
        <div class="te-plot-head"><strong>单轮用时（秒）</strong><div class="te-legend" aria-hidden="true"><span>成功</span><span>失败</span></div></div>
        <div class="te-bars" role="group" aria-label="选择轮次查看末帧"></div>
        <p class="te-hint">点击时间条查看该轮末帧。柱高仅表示论文图中的执行时间。</p>
      </div>
      <div class="te-view">
        <div class="te-frame"><img alt=""></div>
        <div aria-live="polite" aria-atomic="true"><div class="te-readout"><strong></strong><span></span></div><p class="te-description"></p></div>
      </div>
    </div>
    <div class="te-ledger" aria-live="polite" aria-atomic="true">
      <div class="te-metric"><span>十轮总耗时</span><strong class="te-total"></strong></div>
      <div class="te-metric"><span>每次成功分摊</span><strong class="te-per"></strong></div>
      <div class="te-metric"><span>失败轮耗时占比</span><strong class="te-loss"></strong></div>
    </div>
    <p class="te-method"></p><p class="te-source"></p>
  `;

  const q = s => root.querySelector(s);
  const buttons = Array.from(root.querySelectorAll('.te-picker button'));
  const resetField = q('.te-reset input');
  const bars = q('.te-bars');
  const frame = q('.te-frame');
  const picture = q('.te-frame img');
  const normalNumber = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 2});
  let task = 'stack';
  let selected = 0;
  const data = () => datasets[task];
  const outcome = i => Object.hasOwn(data().failures, i) ? 'failure' : 'success';

  function calculate() {
    const reset = resetField.valueAsNumber;
    // Keep an empty in-progress edit distinct from an intentional zero.
    const valid = Number.isFinite(reset) && reset >= 0 && Number.isFinite(reset * 10);
    resetField.setAttribute('aria-invalid', String(!valid));
    const times = data().times;
    const base = times.reduce((sum, t) => sum + t, 0);
    const lost = times.filter((_, i) => outcome(i) === 'failure');
    const lostSeconds = lost.reduce((sum, t) => sum + t, 0);
    const good = times.length - lost.length;
    const total = base + times.length * reset;
    const failed = lostSeconds + lost.length * reset;
    q('.te-total').textContent = valid ? normalNumber.format(total) + ' 秒' : '—';
    q('.te-per').textContent = valid ? (total / good).toFixed(1) + ' 秒' : '—';
    q('.te-loss').textContent = valid ? (failed / total * 100).toFixed(1) + '%' : '—';
    q('.te-method').textContent = valid
      ? '假定十轮各计一次复位。' + base + ' 秒执行时间加上 ' + normalNumber.format(10 * reset) + ' 秒复位，分摊给 ' + good + ' 次成功。' + lost.length + ' 个失败轮共占用 ' + normalNumber.format(failed) + ' 秒，含各自的复位。'
      : '请输入大于或等于 0 的复位秒数，即可计算分摊用时。';
    const chartMean = (base - lostSeconds) / good;
    q('.te-source').textContent = '表 7 报告成功轮平均 ' + data().reported.toFixed(1) + ' 秒。按图 ' + data().figure + ' 所列整秒复算为 ' + chartMean.toFixed(task === 'search' ? 2 : 1) + ' 秒' + (task === 'stack' ? '，与表中相差约 0.2 秒。' : '，保留一位小数同为 108.8 秒。');
  }

  function showTrial(i) {
    selected = i;
    const d = data();
    const success = outcome(i) === 'success';
    Array.from(bars.children).forEach((b, pos) => b.setAttribute('aria-pressed', String(pos === i)));
    const col = i % 5, w = d.width[col], h = 124;
    const left = d.x[col], top = i < 5 ? 44 : 217;
    frame.style.aspectRatio = w + ' / ' + h;
    // Percent offsets refer to the cropped frame. Retain the original aspect ratio.
    picture.style.width = (1350 / w * 100) + '%';
    picture.style.left = (-left / w * 100) + '%';
    picture.style.top = (-top / h * 100) + '%';
    const title = '图 ' + d.figure + ' · 第 ' + (i + 1) + ' 轮';
    picture.alt = d.title + '，' + title + '的真实末帧。';
    q('.te-readout strong').textContent = title;
    const resultLabel = document.createElement('b');
    resultLabel.dataset.result = outcome(i);
    resultLabel.textContent = success ? '成功' : '失败';
    q('.te-readout span').replaceChildren(resultLabel, document.createTextNode(' · ' + d.times[i] + ' 秒 · ' + d.calls[i] + ' 次模型调用'));
    q('.te-description').textContent = success ? d.success(i) : d.failures[i];
  }

  function showTask(key) {
    task = key;
    const d = data();
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.task === key)));
    picture.src = d.image;
    bars.replaceChildren(...d.times.map((seconds, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'te-bar';
      b.dataset.result = outcome(i);
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 轮，' + seconds + ' 秒，' + (outcome(i) === 'success' ? '成功' : '失败'));
      // One scale for both tasks, reserving space above bars for duration labels.
      b.innerHTML = '<span class="te-track"><span class="te-value">' + seconds + '</span><span class="te-ink" style="height:' + (seconds / 250 * 79) + '%"></span></span><span class="te-number">' + String(i + 1).padStart(2, '0') + '</span>';
      b.addEventListener('click', () => showTrial(i));
      return b;
    }));
    showTrial(0);
    calculate();
  }

  buttons.forEach(b => b.addEventListener('click', () => showTask(b.dataset.task)));
  bars.addEventListener('keydown', event => {
    const positions = {ArrowLeft: Math.max(0, selected - 1), ArrowRight: Math.min(9, selected + 1), Home: 0, End: 9};
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    const i = positions[event.key];
    showTrial(i);
    bars.children[i].focus();
  });
  resetField.addEventListener('input', calculate);
  q('.te-zero').addEventListener('click', () => { resetField.value = '0'; calculate(); });
  showTask(task);
})();
