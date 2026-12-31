/**
 * 《996世代》后台管理控制台主逻辑
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});
  const TITLES = {
    overview: '📊 概览与发布',
    cards: '🃏 卡牌素材库',
    rates: '🎲 爆率与返现',
    packs: '🧧 卡包配置',
    debug: '🛠️ 前台调试'
  };

  function toast(msg) {
    const bar = document.getElementById('toastBar');
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    bar.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function exportFormalCardsJs() {
    const cleanCards = Gen996.CARDS.map((c) => {
      const copy = Object.assign({}, c);
      if (typeof copy.image === 'string' && copy.image.startsWith('data:')) {
        copy.image = `./assets/cards/${copy.id}.jpg`;
      }
      return copy;
    });

    const code = `/**
 * 《996世代》正式卡牌与数值配置（由 admin.html 控制台导出）
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});

  Gen996.RARITIES = ${JSON.stringify(Gen996.RARITIES, null, 2)};
  Gen996.ATTRIBUTES = ${JSON.stringify(Gen996.ATTRIBUTES, null, 2)};
  Gen996.STAMPS = ${JSON.stringify(Gen996.STAMPS, null, 2)};
  Gen996.SENIORITY_LEVELS = ${JSON.stringify(Gen996.SENIORITY_LEVELS, null, 2)};
  Gen996.PACKS = ${JSON.stringify(Gen996.PACKS, null, 2)};
  Gen996.DEFAULT_CARDS = ${JSON.stringify(cleanCards, null, 2)};
  Gen996.CARDS = Gen996.DEFAULT_CARDS.slice();
  Gen996.WORK_LOGS = ${JSON.stringify(Gen996.WORK_LOGS, null, 2)};
})(window);
`;
    const blob = new Blob([code], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cards.js';
    a.click();
    URL.revokeObjectURL(url);
    toast('已导出 cards.js，覆盖到 data/cards.js 即可正式生效！');
  }

  function renderOverview() {
    const state = Gen996.Storage.loadSave();
    const stats = Gen996.Storage.getCollectionStats(state);
    const el = document.getElementById('overviewStats');
    el.innerHTML = `
      <div class="stat-card"><div class="stat-label">卡池真实卡牌数</div><div class="stat-value">${Gen996.CARDS.length}</div></div>
      <div class="stat-card"><div class="stat-label">本机玩家已收集</div><div class="stat-value">${stats.ownedCount} / ${stats.totalCards}</div></div>
      <div class="stat-card"><div class="stat-label">本机累计拆包</div><div class="stat-value">${state.totalPacksOpened}</div></div>
      <div class="stat-card"><div class="stat-label">本机当前加班费</div><div class="stat-value" style="color:#f5b82e;">${state.coins}</div></div>
    `;
  }

  function renderCardsTable() {
    const tbody = document.getElementById('cardsTbody');
    tbody.innerHTML = '';

    if (!Gen996.CARDS.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:20px;">卡池为空，请在上方添加真实卡牌。</td></tr>`;
      return;
    }

    Gen996.CARDS.forEach((card, idx) => {
      const tr = document.createElement('tr');
      const isData = card.image && card.image.startsWith('data:');
      tr.innerHTML = `
        <td><img class="thumb" src="${card.image || ''}" alt="${card.name}" /></td>
        <td><strong>${card.id}</strong></td>
        <td><input class="a-input" data-f="name" value="${card.name}" style="width:145px;" /></td>
        <td>
          <select class="a-select" data-f="rarity">
            ${['N', 'R', 'SR', 'SSR', 'UR'].map((r) => `<option value="${r}" ${card.rarity === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select>
        </td>
        <td><input class="a-input" data-f="number" value="${card.number || ''}" style="width:82px;" /></td>
        <td style="font-size:11px;color:#94a3b8;max-width:210px;word-break:break-all;">${isData ? '本地导入预览图' : card.image}</td>
        <td>
          <div style="display:flex;gap:6px;">
            <button class="btn save-row">保存</button>
            <button class="btn btn-danger del-row">删除</button>
          </div>
        </td>
      `;

      tr.querySelector('.save-row').addEventListener('click', () => {
        const next = Gen996.CARDS.slice();
        next[idx] = Object.assign({}, card, {
          name: tr.querySelector('[data-f="name"]').value.trim() || card.name,
          rarity: tr.querySelector('[data-f="rarity"]').value,
          number: tr.querySelector('[data-f="number"]').value.trim() || card.number
        });
        Gen996.Storage.saveCards(next);
        toast(`已保存「${next[idx].name}」`);
        renderOverview();
      });

      tr.querySelector('.del-row').addEventListener('click', () => {
        if (!confirm(`确认从卡池移除「${card.name}」？`)) return;
        Gen996.Storage.saveCards(Gen996.CARDS.filter((_, i) => i !== idx));
        toast(`已移除「${card.name}」`);
        renderCardsTable();
        renderOverview();
      });

      tbody.appendChild(tr);
    });
  }

  function renderRatesTable() {
    const tbody = document.getElementById('ratesTbody');
    tbody.innerHTML = '';
    const keys = ['N', 'R', 'SR', 'SSR', 'UR'];
    const totalW = keys.reduce((sum, k) => sum + Number(Gen996.RARITIES[k].weight || 0), 0) || 1;

    keys.forEach((k) => {
      const r = Gen996.RARITIES[k];
      const pct = ((Number(r.weight || 0) / totalW) * 100).toFixed(2);
      const tr = document.createElement('tr');
      tr.dataset.rarity = k;
      tr.innerHTML = `
        <td><strong>${k}</strong></td>
        <td>${r.label}</td>
        <td><input class="a-input" type="number" step="0.5" min="0" data-f="weight" value="${r.weight}" style="width:90px;" /></td>
        <td class="pct-cell">${pct}%</td>
        <td><input class="a-input" type="number" min="0" data-f="refund" value="${r.refund}" style="width:90px;" /></td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('[data-f="weight"]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const rows = Array.from(tbody.querySelectorAll('tr'));
        const sum = rows.reduce((s, row) => s + Number(row.querySelector('[data-f="weight"]').value || 0), 0) || 1;
        rows.forEach((row) => {
          const w = Number(row.querySelector('[data-f="weight"]').value || 0);
          row.querySelector('.pct-cell').textContent = ((w / sum) * 100).toFixed(2) + '%';
        });
      });
    });
  }

  function renderPacksTable() {
    const tbody = document.getElementById('packsTbody');
    tbody.innerHTML = '';

    Gen996.PACKS.forEach((pack, idx) => {
      const tr = document.createElement('tr');
      tr.dataset.idx = String(idx);
      tr.innerHTML = `
        <td><strong>${pack.name}</strong></td>
        <td><input class="a-input" type="number" min="0" data-f="cost" value="${pack.cost}" style="width:90px;" /></td>
        <td><input class="a-input" type="number" min="1" max="10" data-f="cardsPerPack" value="${pack.cardsPerPack}" style="width:70px;" /></td>
        <td>
          <select class="a-select" data-f="guaranteeMin">
            ${['N', 'R', 'SR', 'SSR', 'UR'].map((r) => `<option value="${r}" ${pack.guaranteeMin === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select>
        </td>
        <td><input class="a-input" type="number" step="0.05" min="0" max="1" data-f="stampBonusChance" value="${pack.stampBonusChance || 0}" style="width:80px;" /></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderDebug() {
    const state = Gen996.Storage.loadSave();
    document.getElementById('dbgCoins').textContent = state.coins;
    document.getElementById('dbgTimeMode').value = state.timeModeOverride || 'auto';
  }

  function bindEvents() {
    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = btn.dataset.sec;
        document.querySelectorAll('.admin-nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.admin-section').forEach((s) => s.classList.toggle('active', s.id === `sec-${sec}`));
        document.getElementById('secTitle').textContent = TITLES[sec] || '';
        if (sec === 'overview') renderOverview();
        if (sec === 'cards') renderCardsTable();
        if (sec === 'rates') renderRatesTable();
        if (sec === 'packs') renderPacksTable();
        if (sec === 'debug') renderDebug();
      });
    });

    document.getElementById('exportCardsJsBtn').addEventListener('click', exportFormalCardsJs);

    // 新增卡牌
    let pendingImgData = null;
    document.getElementById('cImageFile').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        pendingImgData = String(reader.result);
        document.getElementById('cFileHint').textContent = `已选：${file.name}`;
        const pInput = document.getElementById('cImagePath');
        if (!pInput.value.trim()) pInput.value = `./assets/cards/${file.name}`;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('addCardForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('cId').value.trim();
      const name = document.getElementById('cName').value.trim();
      const number = document.getElementById('cNumber').value.trim() || `${id}/050`;
      const rarity = document.getElementById('cRarity').value;
      const category = document.getElementById('cCategory').value;
      const image = pendingImgData || document.getElementById('cImagePath').value.trim();
      if (!id || !name || !image) {
        toast('请填齐 ID、名称，并提供图片路径或选择本地图片');
        return;
      }
      if (Gen996.CARDS.some((c) => c.id === id)) {
        toast(`ID ${id} 已存在`);
        return;
      }
      const next = Gen996.CARDS.concat([{
        id, number, dexId: null, name, category, rarity, attribute: 'slack',
        san: category === 'pokemon' ? 100 : null,
        role: category === 'pokemon' ? '待补充定位' : `${category} 卡`,
        image, tags: [], ability: null, skills: [], flavor: ''
      }]);
      if (!Gen996.Storage.saveCards(next)) {
        toast('存储空间不足，建议把大图放进 assets/cards/ 再填路径');
        return;
      }
      pendingImgData = null;
      e.target.reset();
      document.getElementById('cFileHint').textContent = '未选择本地图片';
      toast(`已新增「${name}」，刷新前台即可看到`);
      renderCardsTable();
      renderOverview();
    });

    document.getElementById('resetCardsBtn').addEventListener('click', () => {
      if (!confirm('确定恢复默认 3 张样张卡牌吗？')) return;
      Gen996.Storage.resetCardsToDefault();
      toast('已恢复默认 3 张样张');
      renderCardsTable();
      renderOverview();
    });

    document.getElementById('saveRatesBtn').addEventListener('click', () => {
      const nextRarities = JSON.parse(JSON.stringify(Gen996.RARITIES));
      document.querySelectorAll('#ratesTbody tr').forEach((tr) => {
        const k = tr.dataset.rarity;
        nextRarities[k].weight = Math.max(0, Number(tr.querySelector('[data-f="weight"]').value || 0));
        nextRarities[k].refund = Math.max(0, Number(tr.querySelector('[data-f="refund"]').value || 0));
      });
      Gen996.Storage.saveConfig(nextRarities, Gen996.PACKS);
      toast('爆率与返现配置已保存，刷新前台即刻生效！');
    });

    document.getElementById('savePacksBtn').addEventListener('click', () => {
      const nextPacks = JSON.parse(JSON.stringify(Gen996.PACKS));
      document.querySelectorAll('#packsTbody tr').forEach((tr) => {
        const idx = Number(tr.dataset.idx);
        nextPacks[idx].cost = Math.max(0, Number(tr.querySelector('[data-f="cost"]').value || 0));
        nextPacks[idx].cardsPerPack = Math.max(1, Number(tr.querySelector('[data-f="cardsPerPack"]').value || 1));
        nextPacks[idx].guaranteeMin = tr.querySelector('[data-f="guaranteeMin"]').value;
        nextPacks[idx].stampBonusChance = Math.max(0, Math.min(1, Number(tr.querySelector('[data-f="stampBonusChance"]').value || 0)));
      });
      Gen996.Storage.saveConfig(Gen996.RARITIES, nextPacks);
      toast('卡包配置已保存，刷新前台即刻生效！');
    });

    document.getElementById('resetConfigBtn').addEventListener('click', () => {
      if (!confirm('确定恢复默认爆率与卡包配置吗？')) return;
      Gen996.Storage.resetConfigToDefault();
      renderRatesTable();
      renderPacksTable();
      toast('已恢复默认爆率与卡包配置');
    });

    // 调试发币与时间模拟
    function addCoins(delta) {
      const s = Gen996.Storage.loadSave();
      s.coins += delta;
      Gen996.Storage.saveState(s);
      renderDebug();
      renderOverview();
      toast(`已为本机玩家发放 +${delta} 加班费`);
    }
    document.getElementById('grant500Btn').addEventListener('click', () => addCoins(500));
    document.getElementById('grant5000Btn').addEventListener('click', () => addCoins(5000));

    document.getElementById('resetPlayerSaveBtn').addEventListener('click', () => {
      if (!confirm('确定清空本机玩家存档？')) return;
      Gen996.Storage.resetSave();
      renderDebug();
      renderOverview();
      toast('已清空本机玩家存档');
    });

    document.getElementById('dbgTimeMode').addEventListener('change', (e) => {
      const s = Gen996.Storage.loadSave();
      s.timeModeOverride = e.target.value;
      Gen996.Storage.saveState(s);
      toast('已更新前台时间卡池模拟模式');
    });
  }

  function boot() {
    Gen996.Storage.loadCards();
    Gen996.Storage.loadConfig();
    bindEvents();
    renderOverview();
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window);
