/**
 * 《996世代》“活着的”一键老板键（可编辑高仿 Excel 进度甘特图）
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});
  let active = false;
  let initialized = false;
  let getStateFn = null;

  const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  function buildRows(state) {
    const stats = Gen996.Storage.getCollectionStats(state);
    return [
      { isHeader: true, cells: ['任务编号', '核心交付模块', '负责人', '状态', '完成度', 'W1', 'W2', 'W3', 'W4 里程碑'] },
      { cells: ['PRJ-01', '用户增长漏斗颗粒度对齐', '张伟', '已完成', '100%', { t: '已完成', c: 'xl-gantt-done' }, { t: '联调', c: 'xl-gantt-done' }, '', '已验收'] },
      { cells: ['PRJ-02', 'Q4 降本增效底表数据重构', '李娜', '进行中', '85%', '', { t: '开发', c: 'xl-gantt-wip' }, { t: '压测', c: 'xl-gantt-wip' }, '周五上线'] },
      { cells: ['PRJ-03', '跨部门协同接口链路打通', '王强', '风险预警', '60%', '', '', { t: '阻塞', c: 'xl-gantt-risk' }, '待评审'] },
      { cells: ['PRJ-04', '移动端首屏渲染性能优化', '赵敏', '进行中', '72%', '', { t: '优化', c: 'xl-gantt-wip' }, { t: '灰度', c: 'xl-gantt-wip' }, '观察中'] },
      { cells: ['PRJ-05', 'BI 看板周报自动汇总脚本', '陈晨', '已完成', '100%', { t: '上线', c: 'xl-gantt-done' }, '', '', '稳定运行'] },
      { cells: ['PRJ-06', '核心业务异常监控告警升级', '刘洋', '进行中', '50%', '', '', { t: '排期', c: 'xl-gantt-wip' }, '下周提测'] },
      { cells: ['PRJ-07', '年度 OKR 复盘材料整理 v8', '我', '进行中', '90%', '', '', { t: '撰写', c: 'xl-gantt-wip' }, '18:00 前提交'] },
      { cells: ['', '', '', '', '', '', '', '', ''] },
      { isHeader: true, cells: ['指标项', '当前核算值', '口径说明', '核对人', '专项预算(元)', '状态', '备注', '', ''] },
      {
        cells: [
          '整体需求覆盖率',
          `${stats.percent}% (${stats.ownedCount}/${stats.totalCards})`,
          '按第一弹全量基线核算',
          'PMO',
          String(state.coins),
          '正常',
          '实时自动汇总',
          '',
          ''
        ]
      },
      {
        cells: [
          '累计评审轮次',
          `${state.totalPacksOpened} 次`,
          '含绩效盲盒与专项复核',
          'QA',
          `${stats.totalStamps} 项`,
          '正常',
          '已归档本地缓存',
          '',
          ''
        ]
      },
      { cells: ['', '', '', '', '', '', '', '', ''] },
      { cells: ['', '', '', '', '', '', '', '', ''] },
      { cells: ['', '', '', '', '', '', '', '', ''] }
    ];
  }

  function renderExcel() {
    const overlay = document.getElementById('bossOverlay');
    if (!overlay) return;
    const state = getStateFn ? getStateFn() : Gen996.Storage.loadSave();
    const rows = buildRows(state);

    overlay.innerHTML = `
      <div class="xl-titlebar">
        <div class="xl-titlebar-left">
          <span>📗</span>
          <span>2026_Q4重点项目进度与甘特图_终版v8.xlsx - Excel</span>
        </div>
        <div style="opacity:0.85;">自动保存：已开启</div>
      </div>
      <div class="xl-ribbon-tabs">
        <div class="xl-tab">文件</div>
        <div class="xl-tab active">开始</div>
        <div class="xl-tab">插入</div>
        <div class="xl-tab">页面布局</div>
        <div class="xl-tab">公式</div>
        <div class="xl-tab">数据</div>
        <div class="xl-tab">审阅</div>
        <div class="xl-tab">视图</div>
      </div>
      <div class="xl-toolbar">
        <span>剪贴板</span>
        <span>微软雅黑 · 10</span>
        <span><strong>B</strong> <em>I</em> <u>U</u></span>
        <span>对齐方式</span>
        <span>条件格式</span>
        <span>套用表格格式</span>
        <span>自动求和 Σ</span>
      </div>
      <div class="xl-formula-bar">
        <div class="xl-name-box" id="xlNameBox">A1</div>
        <div class="xl-fx">fx</div>
        <input class="xl-formula-input" id="xlFormulaInput" value="任务编号" />
      </div>
      <div class="xl-grid-wrap">
        <table class="xl-table" id="xlTable">
          <thead>
            <tr>
              <th style="width:38px;"></th>
              ${COLS.map((c) => `<th>${c}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map((row, rIdx) => {
                const trCls = row.isHeader ? 'xl-head-row' : '';
                const tds = row.cells
                  .map((cell, cIdx) => {
                    const coord = `${COLS[cIdx]}${rIdx + 1}`;
                    if (cell && typeof cell === 'object') {
                      return `<td contenteditable="true" data-coord="${coord}" class="${cell.c}">${cell.t}</td>`;
                    }
                    let extraCls = '';
                    if (cell === '已完成') extraCls = 'xl-status-ok';
                    else if (cell === '进行中') extraCls = 'xl-status-warn';
                    else if (cell === '风险预警') extraCls = 'xl-status-risk';
                    return `<td contenteditable="true" data-coord="${coord}" class="${extraCls}">${cell || ''}</td>`;
                  })
                  .join('');
                return `<tr class="${trCls}"><td class="row-num">${rIdx + 1}</td>${tds}</tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
      <div class="xl-footer">
        <div class="xl-sheets">
          <div class="xl-sheet-tab active">Q4项目排期</div>
          <div class="xl-sheet-tab">甘特图明细</div>
          <div class="xl-sheet-tab">资源核算</div>
        </div>
        <div style="display:flex; align-items:center; gap:12px;">
          <span>就绪 · 平均值: 83.4% · 计数: 7</span>
          <button class="xl-exit-btn" id="xlExitBtn" title="快捷键 Esc">恢复视图 (Esc)</button>
        </div>
      </div>
    `;

    const nameBox = document.getElementById('xlNameBox');
    const formulaInput = document.getElementById('xlFormulaInput');
    let focusedCell = null;

    overlay.querySelectorAll('td[contenteditable="true"]').forEach((td) => {
      td.addEventListener('focus', () => {
        focusedCell = td;
        nameBox.textContent = td.dataset.coord;
        formulaInput.value = td.textContent;
      });
      td.addEventListener('input', () => {
        formulaInput.value = td.textContent;
      });
    });

    formulaInput.addEventListener('input', () => {
      if (focusedCell) focusedCell.textContent = formulaInput.value;
    });

    document.getElementById('xlExitBtn').addEventListener('click', () => setActive(false));
  }

  function setActive(flag) {
    active = !!flag;
    const overlay = document.getElementById('bossOverlay');
    if (!overlay) return;
    if (active) {
      renderExcel();
      overlay.classList.add('active');
      document.title = '2026_Q4重点项目进度与甘特图_终版v8.xlsx - Excel';
    } else {
      overlay.classList.remove('active');
      document.title = '996世代 · 职场宝可梦开包收藏';
    }
  }

  function toggle() {
    setActive(!active);
  }

  function init(stateProvider) {
    if (initialized) return;
    initialized = true;
    getStateFn = stateProvider;

    document.addEventListener('keydown', (e) => {
      const target = e.target;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (e.key === 'Escape' && active) {
        e.preventDefault();
        setActive(false);
        return;
      }
      if (e.code === 'Space' && !isEditing) {
        e.preventDefault();
        toggle();
      }
    });
  }

  Gen996.BossKey = {
    init,
    toggle,
    setActive,
    isActive: () => active
  };
})(window);
