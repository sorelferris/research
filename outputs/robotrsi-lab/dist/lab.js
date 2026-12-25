(() => {
  'use strict';

  const fields = [
    { key: 'scenes', label: '留出场景', unit: '个', min: 2, max: 200, step: 1, value: 24 },
    { key: 'reps', label: '每组每场景重复', unit: '次', min: 1, max: 20, step: 1, value: 2 },
    { key: 'minutes', label: '单次试验含复位', unit: '分钟', min: 0.5, max: 120, step: 0.5, value: 3 },
    { key: 'hours', label: '可用评测机时', unit: '小时', min: 0.1, max: 1000, step: 0.1, value: 6 }
  ];
  const seedField = { key: 'seed', label: '排程种子', unit: '', min: 1, max: 999999, step: 1, value: 202612 };
  const allFields = [...fields, seedField];
  const fmt = x => new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 3 }).format(x);
  const fmtHours = x => fmt(Math.abs(x) < 0.0001 ? 0 : x);
  const versionNames = { A: '初代改进者的产物', B: '后期改进者的产物' };
  const csvFields = [
    ['run_order', '全表执行顺序，按此编号推进'],
    ['block_id', '重复轮次，每轮包含所有预定场景'],
    ['pair_id', '同一场景同一轮的 A/B 配对编号'],
    ['scene_id', '查阅封存摆位表的场景编号'],
    ['repetition', '本场景的重复序号'],
    ['pair_position', '本次在该配对中的先后次序'],
    ['group', 'A 为初代改进者的产物，B 为后期改进者的产物'],
    ['schedule_seed', '生成本表的排程种子'],
    ['research_run_id', '独立研发运行编号，同一配对使用相匹配的运行'],
    ['policy_version', '实际执行的冻结技能或策略版本'],
    ['improver_version', '产生该策略的改进程序版本'],
    ['robot_id', '机器人与夹爪编号'],
    ['operator_id', '操作员代号'],
    ['timestamp', '本次开始时间及所在时区'],
    ['reset_ok', '按封存摆位完成复位填 1，复位失败填 0'],
    ['outcome', 'success / failure / interrupted / reset_failure'],
    ['first_attempt_success', '首次自主释放成功填 1，失败或执行中接管填 0，尚未启动留空'],
    ['interventions', '执行中的人工介入次数，计划内摆位另记'],
    ['elapsed_s', '试验开始至结束的秒数，不含复位'],
    ['reset_s', '恢复预定摆位耗时，单位为秒'],
    ['contact_event', '非预期碰撞、掉落等事件及严重程度'],
    ['evidence_ref', '相机录像和状态日志的本地编号'],
    ['notes', '偏离协议、无法启动、复测原因等']
  ];

  const css = `
    .rsl{--rl-ink:#102b27;--rl-muted:#506661;--rl-edge:#d0dbd5;--rl-accent:#006e57;color:var(--rl-ink);font:inherit;font-style:normal;container-type:inline-size}
    .rsl *{box-sizing:border-box}.rsl [hidden]{display:none!important}
    .rsl .rl-main{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);border:1px solid var(--rl-edge);border-radius:12px;overflow:hidden;background:#fff}
    .rsl .rl-setup,.rsl .rl-ledger{padding:clamp(19px,3.1vw,35px)}
    .rsl h3,.rsl h4,.rsl h5,.rsl p,.rsl dl,.rsl dd,.rsl ol{margin:0}
    .rsl .rl-title{font-size:clamp(1.23rem,2vw,1.45rem);font-weight:650;letter-spacing:-.035em;line-height:1.4;color:inherit}
    .rsl .rl-intro,.rsl .rl-small,.rsl .rl-formnote{font-size:1rem;line-height:1.65;color:var(--rl-muted)}
    .rsl .rl-intro{margin-top:8px}.rsl .rl-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px 15px;margin:22px 0 12px}
    .rsl .rl-field{display:block;min-width:0;text-align:left}
    .rsl .rl-tag{display:block;font-size:1rem;font-weight:600;line-height:1.4;margin-bottom:6px;color:var(--rl-ink)}
    .rsl .rl-inputbox{display:flex;align-items:center;border:1px solid #a5b5ae;border-radius:7px;overflow:hidden;background:#fff;min-width:0;min-height:46px}
    .rsl .rl-inputbox:focus-within{outline:2px solid #00755b;outline-offset:2px}
    .rsl .rl-inputbox:has(input[aria-invalid="true"]){border:2px solid #953d29}
    .rsl .rl-inputbox input{appearance:auto;width:100%;min-width:0;margin:0;padding:9px 0 9px 12px;border:0;background:transparent;color:var(--rl-ink);font:600 1.12rem/1.25 ui-monospace,"SFMono-Regular",monospace;font-variant-numeric:tabular-nums;box-shadow:none}
    .rsl .rl-inputbox input:focus{outline:none}.rsl .rl-unit{flex-shrink:0;font-size:.88rem;line-height:1.4;color:#425951;padding:0 11px 0 5px}
    .rsl .rl-seed{border-top:1px solid var(--rl-edge);margin-top:18px;padding-top:12px}
    .rsl summary{cursor:pointer;color:var(--rl-ink);font-size:1rem;font-weight:600;line-height:1.65}
    .rsl summary:focus-visible,.rsl button:focus-visible{outline:2px solid #00755b;outline-offset:3px}
    .rsl .rl-seed .rl-field{max-width:10rem;margin:12px 0 6px}
    .rsl .rl-ledger{background:#123830;color:#f4faf6;display:flex;flex-direction:column;justify-content:center}
    .rsl .rl-ledger .rl-title{color:#f0faf3}.rsl .rl-hero-value{display:flex;gap:9px;align-items:baseline;margin:16px 0 4px;flex-wrap:wrap;color:#b9f88d}
    .rsl .rl-hero-value strong{color:inherit;font:650 clamp(2.85rem,6.6vw,4.25rem)/1 ui-monospace,"SFMono-Regular",monospace;letter-spacing:-.07em;overflow-wrap:anywhere}
    .rsl .rl-hero-value span{font-size:1rem;color:#e0eddf}
    .rsl .rl-meter{width:100%;height:7px;border-radius:5px;background:#456157;overflow:hidden;margin:12px 0 19px}
    .rsl .rl-fill{height:100%;width:0;background:#b2f489}.rsl .rl-fill.over{background:#ffcfa0}
    .rsl .rl-stats{display:grid;gap:0}.rsl .rl-stats div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid #426357;font-size:1rem;line-height:1.45}
    .rsl .rl-stats dt{color:#d6e5db}.rsl .rl-stats dd{color:#fff;font-weight:650;font-variant-numeric:tabular-nums}
    .rsl .rl-ledger .rl-small{color:#d1e3d6;margin-top:12px}.rsl .rl-invalid{color:#8a3825;font-size:1rem;margin-top:10px;line-height:1.55}
    .rsl .rl-workflow{margin-top:25px}.rsl .rl-workflow>.rl-title{margin:0 0 10px}
    .rsl .rl-step{border-bottom:1px solid var(--rl-edge);padding:12px 0}
    .rsl .rl-step summary{font-size:1.04rem}.rsl .rl-step p{font-size:1rem;line-height:1.75;color:var(--rl-muted);margin:9px 0 0}
    .rsl .rl-exports{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:20px}
    .rsl button{appearance:none;border-radius:7px;border:1px solid #779085;padding:11px 16px;background:white;color:#193e34;cursor:pointer;font-family:inherit;font-weight:600;font-size:1rem;line-height:1.4}
    .rsl button.rl-primary{background:#133c32;border-color:#133c32;color:#f3faf5}.rsl button:hover:enabled{background:#e9f5e7;color:#16392e}.rsl button.rl-primary:hover:enabled{background:#205446;color:#fff}
    .rsl button:disabled{opacity:.5;cursor:not-allowed}.rsl .rl-exportnote{font-size:.9rem;color:var(--rl-muted);line-height:1.55}
    .rsl .rl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
    @container(max-width:710px){.rsl .rl-main{grid-template-columns:1fr}.rsl .rl-setup,.rsl .rl-ledger{padding:21px}.rsl .rl-fields{gap:15px 12px}.rsl .rl-ledger{justify-content:flex-start}}
    @container(max-width:355px){.rsl .rl-fields{grid-template-columns:1fr}.rsl .rl-setup,.rsl .rl-ledger{padding:15px}}
    @media(max-width:740px){.rsl .rl-main{grid-template-columns:1fr}.rsl .rl-setup,.rsl .rl-ledger{padding:20px}}
    @media print{.rsl .rl-exports,.rsl .rl-seed{display:none}.rsl .rl-ledger{background:#fff;color:#102b27;border-left:1px solid #aaa}.rsl .rl-ledger *{color:#102b27!important}}
  `;

  function fieldHTML(f) {
    return `<label class="rl-field"><span class="rl-tag">${f.label}</span><span class="rl-inputbox"><input type="number" data-key="${f.key}" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.value}" aria-label="${f.label}${f.unit ? '（' + f.unit + '）' : ''}" required><span class="rl-unit" aria-hidden="true">${f.unit}</span></span></label>`;
  }

  function totals(p) {
    const perGroup = p.scenes * p.reps;
    const hours = (2 * perGroup * p.minutes) / 60;
    return { perGroup, trials: 2 * perGroup, hours, spare: p.hours - hours };
  }

  // Fisher–Yates shuffling and a deterministic PRNG keep downloads reproducible.
  function schedule(p) {
    let state = p.seed >>> 0;
    function random() {
      state = (state + 0x6d2b79f5) >>> 0;
      let n = Math.imul(state ^ (state >>> 15), state | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    }
    function permute(a) {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    const sceneIds = Array.from({ length: p.scenes }, (_, i) => i + 1);
    const firstGroup = new Map(permute([...sceneIds]).map((s, i) => [s, i % 2]));
    const rows = [];
    for (let r = 1; r <= p.reps; r++) {
      const block = 'R' + String(r).padStart(2, '0');
      for (const scene of permute([...sceneIds])) {
        const sid = 'S' + String(scene).padStart(3, '0');
        const groups = (firstGroup.get(scene) + r - 1) % 2 ? ['B', 'A'] : ['A', 'B'];
        groups.forEach((group, i) => {
          rows.push([rows.length + 1, block, sid + '-' + block, sid, r, i + 1, group, p.seed]);
        });
      }
    }
    return rows;
  }

  function csv(p) {
    const header = csvFields.map(f => f[0]);
    const rows = schedule(p).map(row => [...row, ...Array(header.length - row.length).fill('')]);
    return '\ufeff' + [header, ...rows].map(row => row.join(',')).join('\r\n') + '\r\n';
  }

  function prereg(p) {
    const t = totals(p);
    return `# RobotRSI 真机配对评测预注册草案

**状态为试验前草案。** 请补充负责人和冻结日期。任务示例为将包装纸释放进目标桶。请在看留出结果之前确认操作定义、研发预算和通过门槛。

## 研究问题与分组

在相同起点和研发预算下，后期改进程序产生的放置技能，能否在新摆位上提高首次自主成功率？

- A 组使用${versionNames.A}，B 组使用${versionNames.B}。两组给定同一初始策略、开发任务集、机器人小时、算力和现场协助预算。预先指定每组研发预算（机时、计算、人工分钟，均待填）。分别记录实际消耗。
- 冻结两组修改产物、改进者、依赖和相机标定，在留出测试期间禁止使用结果继续调参。记录代码提交、模型标识、技能配置和冻结时间。
- 本表对应一对冻结产物。拟外推改进方法时，需要独立重复完整研发流程，为每对产物分配 research_run_id，记录种子与数据来源，并复制相同的配对测试设计。单对产物只支持对这两个版本的比较。

## 场景、随机化与排程

- 本表有 ${p.scenes} 个不同留出场景，每场景每组 ${p.reps} 次，每组 ${t.perGroup} 次，两组合计 ${t.trials} 次。总数按计划执行次数计算。
- 生成排程前封存独立摆位表，将 scene_id 映射到桶位、包装纸类型与姿态、光照、夹爪起点和操作员摆位参照图。不同编号须对应实际不同的留出场景。开发人员不可查看留出结果后再修改摆位。
- 排程种子 ${p.seed}。每轮随机打乱场景，尽量等分 A/B 先后次序，同一场景在相邻轮交换先后。两个版本之间按参照图重置，保持相机、标定、控制周期和操作员规范一致。
- 如有多个操作员或跨日，预先分配轮次并记录，避免版本固定与某个操作员或某一天绑定。如可行，以盲化视频检查最终结果。

## 资源预算

预估每次含复位 ${p.minutes} 分钟。所需评测机时 = 2 × ${p.scenes} × ${p.reps} × ${p.minutes} ÷ 60 = ${fmtHours(t.hours)} 小时。可用 ${fmtHours(p.hours)} 小时，${t.spare >= 0 ? '余量' : '缺口'} ${fmtHours(Math.abs(t.spare))} 小时。研发、标定、额外旧技能复测、独立研发重复和人工复核另计。并行排程会改变日历用时，总机器人小时仍需相加。正式样本量应结合试跑的场景间差异和想检出的效应确定。

## 开机与结果记录

1. 用夹取包装纸、越过桶沿、松爪的独立试跑建立可达范围和超时值。检查急停、夹爪限力和复位参照图，按设备规程设定这些限值。录像须看到桶口与夹爪，并与关节、末端位姿和工具调用时间对齐。
2. 每次起动前拍摄摆位，检查夹爪初始状态，切换到排程表所列冻结版本。若超时、掉落、碰撞或执行中接管，按预注册结果记录，保留原试次。
3. 示例主指标为在固定超时内，包装纸脱离夹爪并留在目标桶内，且执行中无人介入。正式超时与确认停留时长待填。重试单列，不覆盖首次结果。
4. 复位失败且动作未启动，记录 reset_failure 和 reset_ok=0，首次成功字段留空。已启动且执行中接管按失败计。两边发生未启动或证据缺失须报告，规定补测条件，保留原行和对应补测行。另报将所有计划未完成计为失败的敏感性分析。

## 统计与采纳标准

对每个摆位，先在各组内求重复试验的首次成功率，再取 B−A，对各场景差值等权平均。按场景成对重采样整组重复，报告 95% 区间与有效配对数，避免把同摆位重复当作独立样本。预先写明缺失或不完整配对的处理。若重复了独立研发流程，再报告跨运行估计和区间，小样本保留原始配对表。

可在试验前确认以下示例门槛。主指标点估计提高至少 10 个百分点，配对 95% 区间下限大于 0。封存的旧任务平均成功率下降不超过 5 个百分点，且没有新增严重碰撞或更高的执行中介入率。分别列出旧任务分母、严重事件定义与计划的旧任务机时。样本太少或未达到门槛时，保留现用版本并记录待验证原因。

## 配套 CSV 字段

| 字段 | 填写说明 |
| --- | --- |
${csvFields.map(([key, desc]) => '| ' + key + ' | ' + desc + ' |').join('\n')}

每条排程只预填前八列，全部实际结果在真机运行后填写。请将预注册、CSV、摆位表和原始证据一同版本化留存。
`;
  }

  function download(filename, type, content) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  window.renderLab = function renderLab(host) {
    if (!host) return;
    if (!document.getElementById('robotrsi-lab-styles')) {
      const style = document.createElement('style');
      style.id = 'robotrsi-lab-styles';
      style.textContent = css;
      document.head.appendChild(style);
    }
    host.innerHTML = `<div class="rsl"><div class="rl-main"><div class="rl-setup">
      <h3 class="rl-title">配置配对试验</h3>
      <p class="rl-intro">初代与后期改进程序各自修订同一份放置技能。冻结两个产物，在同一组新摆位上逐对测试。</p>
      <div class="rl-fields">${fields.map(fieldHTML).join('')}</div>
      <details class="rl-seed"><summary>场景顺序与随机种子</summary><p class="rl-small">每轮打乱场景顺序。同场景的两组连续测试，复位后换组。下一轮交换先后顺序。</p>${fieldHTML(seedField)}</details>
      <p class="rl-invalid" role="status" hidden></p>
    </div><div class="rl-ledger">
      <h3 class="rl-title">预计评测机时</h3><div class="rl-hero-value"><strong data-out="required">—</strong><span>机器人小时</span></div>
      <div class="rl-meter" aria-hidden="true"><div class="rl-fill"></div></div>
      <dl class="rl-stats"><div><dt>每组试验</dt><dd data-out="per">—</dd></div><div><dt>两组合计</dt><dd data-out="total">—</dd></div><div><dt data-out="balanceLabel">可用机时余量</dt><dd data-out="balance">—</dd></div></dl>
      <p class="rl-small">机时包括执行与复位。研发、标定和旧任务复测另行计入。</p>
      <p class="rl-sr" role="status" aria-live="polite" data-out="summary"></p>
    </div></div>
    <div class="rl-workflow"><h3 class="rl-title">从工位到验收</h3>
      <details class="rl-step" open><summary>搭建放置工位，封存两个版本</summary><p>用包装纸与目标桶做独立试跑，检查可达范围、夹爪限力和急停。相机要能看清桶口和松爪时刻，视频与位姿、工具调用共用时间基准。分别保存初始策略、改进程序、最终技能和标定版本。</p></details>
      <details class="rl-step"><summary>匹配研发预算，独立摆放留出场景</summary><p>给两组相同开发任务、机时、算力和人工协助额度。由操作员按封存照片复位，记录日期、操作员、首次结果、介入和复位用时。动作中接管记失败，复位未完成单列。若要判断改进方法在更多项目中是否有效，还须独立重做两组研发流程。</p></details>
      <details class="rl-step"><summary>按场景比较收益，检查旧技能是否退化</summary><p>先在每个场景分别求两组首次成功率，再计算 B 减 A 的差值，按场景成对重采样求 95% 区间。例如，可约定平均提高至少 10 个百分点，区间下限高于 0，旧任务平均成功率下降不超过 5 个百分点，严重碰撞与执行中介入率满足预设约束。正式门槛和样本量需在测试前确定。</p></details>
    </div>
    <div class="rl-exports"><button type="button" class="rl-primary" data-file="md">下载预注册草案</button><button type="button" data-file="csv">下载 CSV 排程</button><span class="rl-exportnote">当前参数随文件导出</span></div>
    <p class="rl-sr" role="status" data-out="download"></p></div>`;

    const panel = host.querySelector('.rsl');
    const outputs = Object.fromEntries([...panel.querySelectorAll('[data-out]')].map(el => [el.dataset.out, el]));
    const inputs = Object.fromEntries([...panel.querySelectorAll('input[data-key]')].map(el => [el.dataset.key, el]));
    const buttons = [...panel.querySelectorAll('button[data-file]')];
    const fill = panel.querySelector('.rl-fill');
    const error = panel.querySelector('.rl-invalid');
    let params = null;

    function refresh() {
      const values = {};
      const errors = [];
      for (const field of allFields) {
        const el = inputs[field.key];
        const n = el.valueAsNumber;
        const wrongStep = Math.abs((n - field.min) / field.step - Math.round((n - field.min) / field.step)) > 1e-7;
        const valid = Number.isFinite(n) && n >= field.min && n <= field.max && !wrongStep;
        el.setAttribute('aria-invalid', String(!valid));
        if (!valid) errors.push(field.label + '请填 ' + field.min + ' 至 ' + field.max + '，步长 ' + field.step);
        values[field.key] = n;
      }
      params = errors.length ? null : values;
      error.hidden = !errors.length;
      error.textContent = errors.join('。');
      buttons.forEach(b => { b.disabled = !params; });
      const t = params && totals(params);
      outputs.required.textContent = t ? fmtHours(t.hours) : '—';
      outputs.per.textContent = t ? fmt(t.perGroup) + ' 次' : '—';
      outputs.total.textContent = t ? fmt(t.trials) + ' 次' : '—';
      outputs.balanceLabel.textContent = t && t.spare < -0.0000001 ? '机时缺口' : '可用机时余量';
      outputs.balance.textContent = t ? fmtHours(Math.abs(t.spare)) + ' 小时' : '—';
      outputs.summary.textContent = t ? `两组合计 ${t.trials} 次，需 ${fmtHours(t.hours)} 小时，${outputs.balanceLabel.textContent} ${outputs.balance.textContent}。` : '';
      fill.style.width = t ? Math.min(100, 100 * t.hours / params.hours) + '%' : '0%';
      fill.classList.toggle('over', Boolean(t && t.spare < -0.0000001));
    }
    panel.addEventListener('input', refresh);
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        refresh();
        if (!params) return;
        const isMd = button.dataset.file === 'md';
        const name = 'RobotRSI-' + (isMd ? '真机评测预注册-' : '配对试验排程-') + params.seed + (isMd ? '.md' : '.csv');
        download(name, isMd ? 'text/markdown;charset=utf-8' : 'text/csv;charset=utf-8', isMd ? prereg(params) : csv(params));
        outputs.download.textContent = '已生成 ' + name;
      });
    });
    refresh();
  };
})();
