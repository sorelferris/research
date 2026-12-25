(() => {
  'use strict';

  const repo = 'https://github.com/rail-berkeley/hil-serl/blob/main/';
  const recipe = repo + 'examples/experiments/ram_insertion/';
  const recipeDirectory = 'examples/experiments/ram_insertion/';
  const guide = repo + 'docs/franka_walkthrough.md#1-ram-insertion';
  const paper = 'https://www.science.org/doi/10.1126/scirobotics.ads5033';
  const steps = [
    {
      label: '接入硬件', title: '让执行端看到机械臂和两路腕部图像',
      input: 'Franka 机械臂、夹爪、主板与内存条、两台腕部 RealSense 相机，以及用于示范和接管的 SpaceMouse。',
      action: '按本机安装路径配置机器人服务器，在 Franka Desk 中计入腕部相机的负载，启用 FCI 控制接口。启动服务器，再检查两路相机的实时画面。',
      check: '读取当前末端位姿，对照实物区分两路图像。操作员分别试用遥操作和停止控制，确认画面、操作方向与实物一致。',
      links: [['硬件安装说明', repo + 'serl_robot_infra/README.md'], ['服务器启动脚本', repo + 'serl_robot_infra/robot_servers/launch_right_server.sh']]
    },
    {
      label: '标定与复位', title: '在本站重新测量插槽、夹具和复位点',
      input: '固定的主板与料架、能返回末端位姿的机器人服务器，以及两台腕部相机的序列号。',
      action: '在 config.py 填入本机相机编号与图像裁剪范围，记录完全插入位置 TARGET_POSE、料架取件位置 GRASP_POSE、复位位置 RESET_POSE，再设置探索边界与随机复位范围。',
      check: '从几种偏移试跑常规脚本复位。为改变夹持姿态，作者还会定期按 F1 请求重新抓取，由人把内存条放回料架，脚本在下次复位时取件。把这段人工操作计入工位记录。',
      links: [['RAM 工位配置', recipe + 'config.py'], ['复位与重新抓取实现', recipe + 'wrapper.py']]
    },
    {
      label: '标定奖励', title: '让成功信号能区分插稳与虚插',
      input: '两路腕部图像及操作者对任务终点的判定。论文的 RAM 任务要求内存条完全插入，同时保留脚本拔出复位的条件。',
      action: '用 record_success_fail.py 采集正反例，成功画面按空格标记，再运行 train_reward_classifier.py。指南示例收集 200 个正样本时间步，一次演示可提供多个时间步。',
      check: '留下独立样例，包含悬在槽上方、只插入一端和完全插入。逐例查看分类结果，对误判情形补采样本。若工位另需锁扣闭合或电测，把这一项纳入现场质检。',
      commands: [
        ['采集正反例', 'python ../../record_success_fail.py --exp_name ram_insertion --successes_needed 200'],
        ['训练成功分类器', 'python ../../train_reward_classifier.py --exp_name ram_insertion']
      ],
      commandNote: '两个脚本都从当前目录读写数据。在同一 RAM 任务目录执行，采集文件会进入 classifier_data/，训练结果写入 classifier_ckpt/。',
      links: [['采集正反例', repo + 'examples/record_success_fail.py'], ['训练奖励分类器', repo + 'examples/train_reward_classifier.py']]
    },
    {
      label: '录制示范', title: '积累 20 次完整、成功的插入演示',
      input: '已检查的奖励分类器、SpaceMouse 和能返回起点的工位。',
      action: '进入 RAM 任务目录，运行 record_demos.py，设置 --exp_name ram_insertion 与 --successes_needed 20。操作员从不同起始偏差完成插入，达到成功条件或超时后由脚本复位。',
      check: '回放保存的示范，核对奖励触发的最后一帧，检查轨迹里是否有对齐、接触和压入动作。记录示范目录，下一步将它传给学习端。',
      commands: [['采集成功轨迹', 'python ../../record_demos.py --exp_name ram_insertion --successes_needed 20']],
      commandNote: '录制结果写入本目录的 demo_data/，文件名含 ram_insertion_20_demos_ 和录制时间。把实际生成的 .pkl 文件路径交给学习端。',
      links: [['示范录制脚本', repo + 'examples/record_demos.py'], ['RAM 示范与复位指南', guide]]
    },
    {
      label: '在线训练', title: '执行端采样，学习端回传新策略',
      input: '20 条示范、奖励分类器、可用的检查点目录，以及能用 SpaceMouse 接管的操作员。',
      action: '在 RAM 任务目录配置 demo_path 和 checkpoint_path，分别启动 run_actor.sh 与 run_learner.sh。策略在真机尝试插入，操作员可接管纠正。学习端混合自主与人工经验，更新后同步回执行端。',
      check: '分别记录自主成功、接管及复位，按策略版本保存。出现反复虚插时，对照录像检查奖励误判，再检查动作。观察接管是否随训练下降。',
      commands: [['终端一 · 学习端', 'bash run_learner.sh'], ['终端二 · 执行端', 'bash run_actor.sh']],
      commandNote: '两个终端都进入此目录。先把 run_learner.sh 内的 demo_path 改为已录制的 .pkl 路径，再核对两个脚本的 checkpoint_path。新训练选用新目录，续训才指向旧目录。学习端启动后保持运行，再启动执行端。',
      links: [['执行端脚本', recipe + 'run_actor.sh'], ['学习端脚本', recipe + 'run_learner.sh']]
    },
    {
      label: '回测与发布', title: '冻结检查点，比较两版自主完成能力',
      input: '旧版与候选检查点、相同的工件和初始偏移范围、独立质检记录。冻结版指用于比较的原策略。',
      action: '在作者执行端脚本上用 --eval_checkpoint_step 和 --eval_n_trajs 指定版本与次数。两版交替分配可比的工件和偏移，单列人工接管、复位和停机，记录每版完整班次时长。',
      check: '论文 RAM 评测为 100/100，匹配示范和纠正预算的 HG-DAgger 为 29/100。现场发布另看班次产出、质检及人力。保留旧版与回退记录，再决定是否扩大运行。',
      evalPreview: true,
      commandNote: '结束在线训练，确认 run_actor.sh 的 checkpoint_path 指向要回测的版本。查看目录里实际保存的 checkpoint_ 文件或目录，填写后缀步数和计划试验数，再查看命令。',
      links: [['真机回测参数', guide], ['论文表 1 与评测条件', paper]]
    }
  ];

  const shiftFields = [
    {key:'hours', label:'班次时长', unit:'小时', sample:[4,4]},
    {key:'attempts', label:'总尝试', unit:'次', sample:[40,48]},
    {key:'good', label:'自主合格', unit:'次', sample:[32,42]},
    {key:'labor', label:'人工投入', unit:'人分', sample:[40,28]}
  ];
  const versions = [{key:'base', label:'冻结版'}, {key:'candidate', label:'候选版'}];
  const metrics = [
    {key:'rate', label:'自主合格率', unit:'%', diffUnit:' 个百分点'},
    {key:'throughput', label:'自主产出', unit:' 次/小时', diffUnit:' 次/小时'},
    {key:'laborRate', label:'人工投入强度', unit:' 人分/小时', diffUnit:' 人分/小时'}
  ];
  const css = `
    #pilot-app { --p-ink:#172c2d; --p-teal:#00685e; --p-muted:#50675f; --p-line:#d2dfd8; --p-light:#edf5f1; color:var(--p-ink); text-align:left; min-width:0; }
    #pilot-app *, #pilot-app *::before, #pilot-app *::after { box-sizing:border-box; }
    #pilot-app button, #pilot-app input { font:inherit; color:inherit; }
    #pilot-app :is(a,input,button):focus-visible { outline:3px solid #007e70; outline-offset:3px; }
    #pilot-app .pilot-tabs { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:6px; margin:0 0 10px; }
    #pilot-app .pilot-tab { min-height:48px; padding:6px 5px; display:flex; align-items:center; justify-content:center; gap:6px; cursor:pointer; border:1px solid var(--p-line); border-radius:8px; background:white; color:var(--p-muted); font-weight:650; font-size:clamp(.78rem,1.2vw,.96rem); line-height:1.3; }
    #pilot-app .pilot-tab span { font-family:ui-monospace,monospace; font-weight:500; font-size:.83em; }
    #pilot-app .pilot-tab:hover { border-color:#80a296; }
    #pilot-app .pilot-tab[aria-selected=true] { background:var(--p-teal); border-color:var(--p-teal); color:white; }
    #pilot-app .pilot-card { padding:clamp(19px,3.2vw,34px); border:1px solid var(--p-line); background:#fff; border-radius:14px; }
    #pilot-app .pilot-card h3, #pilot-app .pilot-calculator h3 { font:inherit; font-size:clamp(1.18rem,2.1vw,1.48rem); line-height:1.4; color:var(--p-ink); font-weight:700; margin:0 0 16px; }
    #pilot-app .pilot-card dl { margin:0; }
    #pilot-app .pilot-card dl>div { display:grid; grid-template-columns:5em minmax(0,1fr); gap:12px; padding:9px 0; border-top:1px solid var(--p-line); }
    #pilot-app .pilot-card dt { color:var(--p-teal); font-weight:700; }
    #pilot-app .pilot-card dd, #pilot-app .pilot-card dt { margin:0; font-size:.96rem; line-height:1.65; overflow-wrap:anywhere; }
    #pilot-app .pilot-sources { display:flex; flex-wrap:wrap; gap:3px 18px; margin-top:12px; }
    #pilot-app .pilot-sources a { font:inherit; font-size:.87rem; line-height:1.65; font-weight:650; color:var(--p-teal); text-decoration:underline; text-underline-offset:.22em; }
    #pilot-app .pilot-command { background:#f2f7f4; padding:13px 15px; border-radius:9px; margin-top:12px; }
    #pilot-app .pilot-command .pilot-cwd, #pilot-app .pilot-command .pilot-command-note { margin:0 0 9px; color:var(--p-muted); font-size:.86rem; line-height:1.55; overflow-wrap:anywhere; }
    #pilot-app .pilot-command .pilot-cwd { color:var(--p-ink); }
    #pilot-app .pilot-command .pilot-cwd code { background:transparent; padding:0; font:600 .9em ui-monospace,monospace; }
    #pilot-app .pilot-command-group { margin:8px 0 0; }
    #pilot-app .pilot-command-group figcaption { margin:0 0 4px; font-size:.83rem; font-weight:650; color:var(--p-teal); }
    #pilot-app .pilot-command pre { margin:0; max-width:100%; padding:9px 11px; border-radius:6px; background:#fff; border:1px solid var(--p-line); color:var(--p-ink); text-align:left; white-space:pre-wrap; overflow-wrap:anywhere; overflow-x:auto; }
    #pilot-app .pilot-command pre code { display:inline; color:inherit; background:transparent; padding:0; border:none; font:500 .84rem/1.55 ui-monospace,monospace; white-space:inherit; }
    #pilot-app .pilot-command pre code span { display:inline-block; max-width:100%; vertical-align:top; overflow-wrap:anywhere; }
    #pilot-app .pilot-eval-fields { display:flex; flex-wrap:wrap; gap:8px 16px; margin:8px 0; }
    #pilot-app .pilot-eval-fields label { flex:1 1 150px; max-width:245px; font-size:.83rem; font-weight:650; line-height:1.4; color:var(--p-ink); }
    #pilot-app .pilot-eval-fields input { display:block; background:#fff; width:100%; min-width:0; padding:7px 9px; margin-top:4px; border:1px solid #9cafaa; border-radius:6px; min-height:40px; font-variant-numeric:tabular-nums; }
    #pilot-app .pilot-eval-status { margin:6px 0 0; font-size:.85rem; line-height:1.55; color:var(--p-muted); }
    #pilot-app .pilot-command [hidden] { display:none!important; }
    #pilot-app .pilot-calculator { margin-top:26px; padding:clamp(17px,3.2vw,34px); background:#f5f8f6; border:1px solid var(--p-line); border-radius:14px; }
    #pilot-app .pilot-calculator h3 { margin-bottom:4px; }
    #pilot-app .pilot-calc-top { display:flex; justify-content:space-between; align-items:start; gap:16px; }
    #pilot-app .pilot-reset { flex:none; cursor:pointer; border:1px solid #a5bab1; background:#fff; color:var(--p-teal); font-size:.86rem; line-height:1.2; font-weight:650; min-height:40px; padding:6px 12px; border-radius:7px; }
    #pilot-app .pilot-details, #pilot-app .pilot-method { margin:6px 0 16px; color:var(--p-muted); font-size:.9rem; line-height:1.65; }
    #pilot-app .pilot-inputs, #pilot-app .pilot-result { width:100%; border-collapse:collapse; table-layout:fixed; font-size:.91rem; margin:0; color:var(--p-ink); font-variant-numeric:tabular-nums; }
    #pilot-app :is(.pilot-inputs,.pilot-result) :is(th,td) { padding:7px 10px; border:0; border-bottom:1px solid var(--p-line); text-align:left; vertical-align:middle; background:transparent; }
    #pilot-app :is(.pilot-inputs,.pilot-result) th { font-weight:650; }
    #pilot-app :is(.pilot-inputs,.pilot-result) th:first-child { padding-left:0; }
    #pilot-app .pilot-inputs th:first-child { width:38%; }
    #pilot-app .pilot-inputs th small { color:var(--p-muted); font-size:.81em; margin-left:.4em; font-weight:500; white-space:nowrap; }
    #pilot-app .pilot-inputs input { width:100%; max-width:220px; min-width:0; border:1px solid #9cafaa; border-radius:6px; padding:7px 10px; min-height:40px; line-height:1.3; background:#fff; font-weight:600; }
    #pilot-app .pilot-inputs input[aria-invalid=true] { border:2px solid #a4461f; }
    #pilot-app .pilot-result th:first-child { width:28%; }
    #pilot-app .pilot-result td { overflow-wrap:anywhere; }
    #pilot-app .pilot-result td:last-child { color:var(--p-teal); font-weight:700; }
    #pilot-app .pilot-result .pilot-downside { color:#98461d; }
    #pilot-app .pilot-summary { padding:12px 14px; background:#fff; border-left:3px solid var(--p-teal); color:var(--p-ink); line-height:1.6; font-size:.94rem; margin-top:16px; }
    #pilot-app .pilot-summary[data-status=check] { border-left-color:#ac5127; }
    #pilot-app .pilot-error { padding:0; margin:8px 0; font-size:.89rem; line-height:1.55; font-weight:600; color:#913a19; }
    #pilot-app .pilot-method { margin-bottom:0; }
    #pilot-app .pilot-sr { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip:rect(0,0,0,0); border:0; white-space:nowrap; }
    @media(max-width:700px) {
      #pilot-app .pilot-tabs {grid-template-columns:repeat(3,minmax(0,1fr));}
      #pilot-app .pilot-tab {font-size:.86rem;}
    }
    @media(max-width:490px) {
      #pilot-app .pilot-card dl>div {grid-template-columns:1fr; gap:1px;}
      #pilot-app .pilot-card dd, #pilot-app .pilot-card dt {font-size:.92rem;}
      #pilot-app .pilot-calc-top {gap:6px; flex-wrap:wrap;}
      #pilot-app .pilot-calculator {padding:15px 12px;}
      #pilot-app :is(.pilot-inputs,.pilot-result) :is(th,td) {padding:8px 4px;}
      #pilot-app .pilot-result {font-size:.82rem;}
      #pilot-app .pilot-inputs th small {display:block; margin-left:0;}
      #pilot-app .pilot-result th:first-child {width:25%;}
    }
    @media(max-width:380px) {
      #pilot-app .pilot-command {padding:11px 9px;}
      #pilot-app .pilot-command pre {padding:8px;}
      #pilot-app .pilot-command pre code {font-size:.78rem; letter-spacing:0;}
      #pilot-app .pilot-command pre code span {word-break:break-all;}
    }
  `;

  function mount() {
    const root = document.getElementById('pilot-app');
    if (!root || root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';
    const styles = document.createElement('style');
    styles.textContent = css;
    document.head.append(styles);

    const tabMarkup = steps.map((s, i) => `
      <button class="pilot-tab" type="button" role="tab" id="pilot-tab-${i}" aria-controls="pilot-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span aria-hidden="true">${i + 1}</span>${s.label}</button>
    `).join('');
    const inputRows = shiftFields.map(field => `
      <tr><th scope="row">${field.label}<small>${field.unit}</small></th>${versions.map((v, i) => `
        <td><input id="pilot-${v.key}-${field.key}" aria-label="${v.label}的${field.label}（${field.unit}）" type="number" min="0" step="${['good','attempts'].includes(field.key) ? 1 : 'any'}" inputmode="${['good','attempts'].includes(field.key) ? 'numeric' : 'decimal'}" value="${field.sample[i]}"></td>`).join('')}</tr>
    `).join('');
    root.innerHTML = `
      <div class="pilot-tabs" role="tablist" aria-label="RAM 插接工位步骤">${tabMarkup}</div>
      <div class="pilot-card" id="pilot-panel" role="tabpanel" aria-labelledby="pilot-tab-0" tabindex="0"></div>
      <div class="pilot-calculator">
        <div class="pilot-calc-top"><h3>比较两个版本的班次表现</h3><button type="button" class="pilot-reset">恢复示例</button></div>
        <p class="pilot-details">工程验收示例。初始值为演算数据，可替换为同一工位两个版本的真实班次记录。输入仅在当前页面计算。</p>
        <table class="pilot-inputs"><caption class="pilot-sr">两版班次记录</caption><thead><tr><th scope="col">班次记录</th><th scope="col">冻结版</th><th scope="col">候选版</th></tr></thead><tbody>${inputRows}</tbody></table>
        <p class="pilot-error" id="pilot-errors" aria-live="polite"></p>
        <p class="pilot-details">班次时长包含复位、等待与停机。每次发起插接算一次尝试，计入自主合格须全程无接管且通过同一质检。人工投入合计接管、复位与现场确认的人分钟。</p>
        <table class="pilot-result"><caption class="pilot-sr">两版计算结果，差值为候选版减冻结版</caption><thead><tr><th scope="col">比较指标</th><th scope="col">冻结版</th><th scope="col">候选版</th><th scope="col">候选版差值</th></tr></thead><tbody></tbody></table>
        <div class="pilot-summary" aria-live="polite"></div>
        <p class="pilot-method">合格率按全部尝试计算，产出和人工投入强度按完整班次小时计算。发布前还需复核工件质量、故障与回退记录。</p>
      </div>`;

    const tabs = [...root.querySelectorAll('.pilot-tab')];
    const panel = root.querySelector('#pilot-panel');
    const evalValues = {step:'', count:''};
    function commandWords(command) {
      return command.split(' ').map(word => `<span>${word}</span>`).join(' ');
    }
    function commandSection(step) {
      if (!step.commands && !step.evalPreview) return '';
      const blocks = (step.commands || []).map(([label, command]) =>
        `<figure class="pilot-command-group"><figcaption>${label}</figcaption><pre><code>${commandWords(command)}</code></pre></figure>`
      ).join('');
      const preview = step.evalPreview ? `
        <div class="pilot-eval-fields">
          <label>已保存的检查点步数<input id="pilot-eval-step" type="number" min="1" step="1" inputmode="numeric" aria-describedby="pilot-eval-status"></label>
          <label>计划回测次数<input id="pilot-eval-count" type="number" min="1" step="1" inputmode="numeric" aria-describedby="pilot-eval-status"></label>
        </div>
        <p class="pilot-eval-status" id="pilot-eval-status" role="status"></p>
        <figure class="pilot-command-group" id="pilot-eval-command" hidden><figcaption>执行端 · 回测命令预览</figcaption><pre><code></code></pre></figure>` : '';
      return `<div class="pilot-command"><p class="pilot-cwd">工作目录（相对 HIL-SERL 仓库根目录）<br><code>${recipeDirectory}</code></p><p class="pilot-command-note">${step.commandNote}</p>${blocks}${preview}</div>`;
    }
    function bindEvalPreview() {
      const stepField = panel.querySelector('#pilot-eval-step');
      const countField = panel.querySelector('#pilot-eval-count');
      const status = panel.querySelector('#pilot-eval-status');
      const command = panel.querySelector('#pilot-eval-command');
      stepField.value = evalValues.step;
      countField.value = evalValues.count;
      function updatePreview() {
        evalValues.step = stepField.value;
        evalValues.count = countField.value;
        const values = [stepField, countField].map(field => {
          const n = field.valueAsNumber;
          const valid = /^\d+$/.test(field.value) && Number.isSafeInteger(n) && n > 0;
          field.setAttribute('aria-invalid', String(!valid && (field.value !== '' || field.validity.badInput)));
          return valid ? n : null;
        });
        const [step, count] = values;
        command.hidden = !step || !count;
        command.querySelector('code').innerHTML = command.hidden ? '' :
          commandWords('bash run_actor.sh --eval_checkpoint_step=' + step + ' --eval_n_trajs=' + count);
        status.textContent = command.hidden ? '请填写两个大于零的整数。步数为 0 时，作者脚本会进入训练分支。' :
          '命令已按输入生成，仅供阅读。请在工位核对检查点和机器人状态后使用。';
      }
      stepField.addEventListener('input', updatePreview);
      countField.addEventListener('input', updatePreview);
      updatePreview();
    }
    function selectStep(i, moveFocus = false) {
      const step = steps[i];
      tabs.forEach((tab, n) => {
        tab.tabIndex = n === i ? 0 : -1;
        tab.setAttribute('aria-selected', String(n === i));
      });
      const links = step.links.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('');
      panel.setAttribute('aria-labelledby', tabs[i].id);
      panel.innerHTML = `<h3>${step.title}</h3><dl><div><dt>需要准备</dt><dd>${step.input}</dd></div><div><dt>实际操作</dt><dd>${step.action}</dd></div><div><dt>如何检查</dt><dd>${step.check}</dd></div></dl>${commandSection(step)}<div class="pilot-sources">${links}</div>`;
      if (step.evalPreview) bindEvalPreview();
      if (moveFocus) tabs[i].focus();
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectStep(i));
      tab.addEventListener('keydown', event => {
        let target;
        if (event.key === 'ArrowRight') target = (i + 1) % steps.length;
        if (event.key === 'ArrowLeft') target = (i + steps.length - 1) % steps.length;
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = steps.length - 1;
        if (target !== undefined) {
          event.preventDefault();
          selectStep(target, true);
        }
      });
    });
    selectStep(0);

    const fields = Object.fromEntries(versions.map(v => [v.key, Object.fromEntries(
      shiftFields.map(f => [f.key, root.querySelector('#pilot-' + v.key + '-' + f.key)])
    )]));
    const resultBody = root.querySelector('.pilot-result tbody');
    const summary = root.querySelector('.pilot-summary');
    const errors = root.querySelector('#pilot-errors');
    const format = new Intl.NumberFormat('zh-CN', {maximumFractionDigits:2});

    function readShift(version, messages) {
      const controls = fields[version.key];
      const value = {};
      let valid = true;
      function flag(key, message) {
        messages.push(version.label + '的' + message);
        controls[key].setAttribute('aria-invalid', 'true');
        controls[key].setAttribute('aria-describedby', 'pilot-errors');
        valid = false;
      }
      shiftFields.forEach(field => {
        const el = controls[field.key];
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        const n = el.valueAsNumber;
        value[field.key] = n;
        if (!el.value.trim() || !Number.isFinite(n)) flag(field.key, field.label + '须填写有效数字');
        else if (field.key === 'hours' && n <= 0) flag(field.key, '班次时长须大于 0');
        else if (n < 0) flag(field.key, field.label + '不能为负数');
        else if (['attempts','good'].includes(field.key) && !Number.isSafeInteger(n)) flag(field.key, field.label + '须为整数');
      });
      if (valid && value.good > value.attempts) flag('good', '自主合格次数超过了总尝试次数');
      if (!valid) return null;
      const numbers = {
        rate: value.attempts > 0 ? 100 * (value.good / value.attempts) : null,
        throughput: value.good / value.hours,
        laborRate: value.labor / value.hours
      };
      if (Object.values(numbers).some(n => n !== null && !Number.isFinite(n))) {
        flag('hours', '数值超出可计算范围，请核对时长和记录');
        return null;
      }
      return numbers;
    }
    function update() {
      const messages = [];
      const [base, candidate] = versions.map(v => readShift(v, messages));
      errors.textContent = messages.length ? messages.join('。') + '。' : '';
      resultBody.innerHTML = metrics.map(m => {
        const a = base?.[m.key], b = candidate?.[m.key];
        const delta = a == null || b == null ? null : b - a;
        const downside = delta !== null && (m.key === 'laborRate' ? delta > 0 : delta < 0);
        const valueText = x => x == null ? '—' : format.format(x) + m.unit;
        const diffText = delta === null ? '—' : (delta > 0 ? '+' : '') + format.format(delta) + m.diffUnit;
        return `<tr><th scope="row">${m.label}</th><td>${valueText(a)}</td><td>${valueText(b)}</td><td class="${downside ? 'pilot-downside' : ''}">${diffText}</td></tr>`;
      }).join('');
      let note;
      let check = true;
      if (messages.length) note = '请修正上方记录，再比较两个版本。有效版本的指标仍可查看。';
      else if (base.rate === null || candidate.rate === null) note = '有班次记录了零次尝试。该版自主合格率暂无分母，两版仍可比较每小时产出和人力。';
      else {
        const worse = metrics.filter(m => m.key === 'laborRate' ? candidate[m.key] > base[m.key] : candidate[m.key] < base[m.key]);
        if (worse.length) note = '与冻结版相比，候选版的' + worse.map(m => m.label).join('、') + '表现较差。请按版本回看失败与接管回合，再决定是否扩大试行。';
        else if (metrics.every(m => candidate[m.key] === base[m.key])) note = '三个指标在本次比较中相同。可增加轮换班次，观察不同工件与起始偏移下的表现。';
        else {
          note = '候选版在本次记录中至少改善一项指标，其余持平或改善。可用另一组匹配班次复测，再作发布决定。';
          check = false;
        }
      }
      summary.dataset.status = check ? 'check' : 'improved';
      summary.textContent = note;
    }
    root.querySelector('.pilot-inputs').addEventListener('input', update);
    root.querySelector('.pilot-reset').addEventListener('click', () => {
      versions.forEach((v, i) => shiftFields.forEach(f => { fields[v.key][f.key].value = f.sample[i]; }));
      update();
    });
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
