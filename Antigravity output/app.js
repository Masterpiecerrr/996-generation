/**
 * 《996世代》Phase 1 主控逻辑：大厅开包、图鉴鉴赏、时间滤镜、摸鱼补贴与存档管理
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});
  let state = null;
  let currentTab = 'packs';
  let dexFilterRarity = 'ALL';
  let dexFilterOwned = 'ALL';

  function showToast(msg) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      el.style.transition = 'all 0.22s';
      setTimeout(() => el.remove(), 240);
    }, 2600);
  }

  function applyTimeTheme() {
    const ctx = Gen996.Gacha.detectRealTimeContext(state.timeModeOverride);
    document.body.dataset.timeMode = ctx.mode;

    const badgeEl = document.getElementById('timeBadge');
    const descEl = document.getElementById('timeDesc');
    const selectEl = document.getElementById('timeModeSelect');
    if (badgeEl) badgeEl.textContent = ctx.badge + (ctx.isSimulated ? ' (演示)' : ' (实时)');
    if (descEl) descEl.textContent = `${ctx.title} — ${ctx.desc}`;
    if (selectEl) selectEl.value = state.timeModeOverride || 'auto';
  }

  function renderTopStats() {
    document.getElementById('coinAmount').textContent = state.coins;
    document.getElementById('pitySR').textContent = `${state.pitySR}/10`;
    document.getElementById('pitySSR').textContent = `${state.pitySSR}/30`;
    const soundBtn = document.getElementById('soundToggleBtn');
    if (soundBtn) soundBtn.textContent = state.soundEnabled ? '🔊 音效开' : '🔇 静音';
    Gen996.SFX.setEnabled(state.soundEnabled);
  }

  function renderPackHall() {
    const grid = document.getElementById('packGrid');
    grid.innerHTML = '';

    Gen996.PACKS.forEach((pack) => {
      const card = document.createElement('div');
      card.className = `pack-card theme-${pack.theme}`;
      const canAfford = state.coins >= pack.cost;

      card.innerHTML = `
        <div class="pack-preview">
          <div class="pack-preview-top">
            <span class="pack-tag">${pack.tag} · ${pack.cardsPerPack}张</span>
            <span class="pack-stamp-mark">绝密</span>
          </div>
          <div class="pack-preview-title">${pack.name}</div>
          <div class="pack-preview-seal">✂️ ${pack.sealText}</div>
        </div>
        <div class="pack-desc">${pack.subtitle}</div>
        <button class="btn-primary" data-pack-id="${pack.id}" ${canAfford ? '' : 'disabled'}>
          撕开此包 · 消耗 💰 ${pack.cost} 加班费
        </button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        const outcome = Gen996.Gacha.openPack(state, pack.id);
        if (!outcome.ok) {
          showToast(outcome.error);
          return;
        }
        renderTopStats();
        showToast(`已扣除 -${outcome.cost} 加班费，正在拆封「${outcome.pack.name}」`);
        Gen996.PackOpener.openPackStage(outcome, {
          onRefund: (amount) => {
            state.coins += amount;
            Gen996.Storage.saveState(state);
            renderTopStats();
          },
          onClose: () => {
            renderAll();
          }
        });
      });

      grid.appendChild(card);
    });
  }

  function openInspector(card) {
    const modal = document.getElementById('inspectorModal');
    const entry = state.collection[card.id];
    const isOwned = !!entry;
    const seniority = isOwned ? Gen996.Storage.getSeniority(entry.count) : null;
    const attr = Gen996.ATTRIBUTES[card.attribute] || Gen996.ATTRIBUTES.slack;

    const previewHost = document.getElementById('inspectorCardHost');
    previewHost.innerHTML = '';
    const cardEl = Gen996.CardRenderer.createCardElement(card, {
      size: 'lg',
      stamp: isOwned && entry.stamps.length ? entry.stamps[0] : null,
      locked: !isOwned,
      interactive: isOwned
    });
    previewHost.appendChild(cardEl);

    const info = document.getElementById('inspectorInfo');
    const stampHtml = isOwned && entry.stamps.length
      ? entry.stamps
          .map((sid) => {
            const st = Gen996.STAMPS.find((s) => s.id === sid);
            return st ? `<div class="stamp-item"><strong>✦ ${st.label}</strong>：${st.desc}</div>` : '';
          })
          .join('')
      : `<div style="font-size:12px; color:#94a3b8;">暂未盖章（继续抽卡或开启周五摸鱼盲盒有高概率附带烫金钢印）</div>`;

    const abilityHtml = card.ability
      ? `<div class="skill-block"><div class="skill-block-title"><span>🔴 特性 · ${card.ability.name}</span></div><div>${card.ability.desc}</div></div>`
      : '';

    const skillsHtml = (card.skills || [])
      .map(
        (sk) => `
      <div class="skill-block">
        <div class="skill-block-title">
          <span>⚡ 技能 · ${sk.name}</span>
          <span>精力 ${sk.cost} / 威力 ${sk.damage}</span>
        </div>
        <div>${sk.desc}</div>
      </div>`
      )
      .join('');

    info.innerHTML = `
      <h2>${card.name}</h2>
      <div class="inspector-pills">
        <span class="info-pill">${Gen996.RARITIES[card.rarity].label}</span>
        <span class="info-pill">${attr.icon} ${attr.name}</span>
        <span class="info-pill">${card.role}</span>
        ${card.san ? `<span class="info-pill">SAN ${card.san}</span>` : ''}
        ${isOwned ? `<span class="info-pill" style="border-color:#f5b82e; color:#fde68a;">工龄：${seniority.title} (${seniority.badge}) · 持有 ×${entry.count}</span>` : ''}
      </div>
      ${abilityHtml}
      ${skillsHtml}
      <div>
        <div style="font-size:12px; font-weight:800; margin-bottom:6px; color:#cbd5e1;">已解锁烫金钢印</div>
        <div class="stamp-list">${stampHtml}</div>
      </div>
      <div style="font-size:12px; color:#94a3b8; font-style:italic; margin-top:4px;">${card.flavor}</div>
    `;

    modal.classList.add('open');
  }

  function renderDex() {
    const stats = Gen996.Storage.getCollectionStats(state);
    document.getElementById('dexStats').innerHTML = `
      <span>图鉴收集：<strong>${stats.ownedCount} / ${stats.totalCards}</strong> (${stats.percent}%)</span>
      <span>累计拆包：<strong>${state.totalPacksOpened}</strong> 包</span>
      <span>已获钢印：<strong>${stats.totalStamps}</strong> 枚</span>
    `;

    const grid = document.getElementById('dexGrid');
    grid.innerHTML = '';

    const list = Gen996.CARDS.filter((card) => {
      if (dexFilterRarity !== 'ALL' && card.rarity !== dexFilterRarity) return false;
      const owned = !!state.collection[card.id];
      if (dexFilterOwned === 'OWNED' && !owned) return false;
      if (dexFilterOwned === 'LOCKED' && owned) return false;
      return true;
    });

    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:40px; color:#94a3b8;">当前筛选条件下暂无卡牌，快去开包大厅撕几份绝密薪资单吧！</div>`;
      return;
    }

    list.forEach((card) => {
      const entry = state.collection[card.id];
      const isOwned = !!entry;
      const seniority = isOwned ? Gen996.Storage.getSeniority(entry.count) : null;

      const slot = document.createElement('div');
      slot.className = 'dex-slot';

      const cardEl = Gen996.CardRenderer.createCardElement(card, {
        stamp: isOwned && entry.stamps.length ? entry.stamps[0] : null,
        locked: !isOwned,
        interactive: isOwned
      });

      cardEl.addEventListener('click', () => openInspector(card));

      const meta = document.createElement('div');
      meta.className = 'dex-slot-meta';
      meta.innerHTML = isOwned
        ? `<span>${card.name}</span><span style="color:#fde68a;">${seniority.title} ×${entry.count}</span>`
        : `<span>${card.number}</span><span>未入职</span>`;

      slot.appendChild(cardEl);
      slot.appendChild(meta);
      grid.appendChild(slot);
    });
  }

  function switchTab(tabName) {
    currentTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${tabName}`);
    });
    if (tabName === 'dex') renderDex();
    if (tabName === 'packs') renderPackHall();
  }

  function claimWorkSubsidy() {
    const logs = Gen996.WORK_LOGS;
    const item = logs[Math.floor(Math.random() * logs.length)];
    state.coins += item.reward;
    Gen996.Storage.saveState(state);
    Gen996.SFX.playCoin();
    showToast(`💼 ${item.text}（+${item.reward} 加班费）`);
    renderAll();
  }

  function renderAll() {
    applyTimeTheme();
    renderTopStats();
    renderPackHall();
    if (currentTab === 'dex') renderDex();
  }

  function bindEvents() {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('workSubsidyBtn').addEventListener('click', claimWorkSubsidy);

    const timeSelect = document.getElementById('timeModeSelect');
    if (timeSelect) {
      timeSelect.addEventListener('change', (e) => {
        state.timeModeOverride = e.target.value;
        Gen996.Storage.saveState(state);
        applyTimeTheme();
        showToast('已切换时间卡池模式');
      });
    }

    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      Gen996.Storage.saveState(state);
      renderTopStats();
    });

    document.getElementById('bossKeyBtn').addEventListener('click', () => {
      Gen996.BossKey.toggle();
    });

    // 图鉴筛选按钮
    document.querySelectorAll('[data-filter-rarity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dexFilterRarity = btn.dataset.filterRarity;
        document.querySelectorAll('[data-filter-rarity]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderDex();
      });
    });

    document.querySelectorAll('[data-filter-owned]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dexFilterOwned = btn.dataset.filterOwned;
        document.querySelectorAll('[data-filter-owned]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderDex();
      });
    });

    // 鉴赏弹窗关闭
    const modal = document.getElementById('inspectorModal');
    document.getElementById('inspectorCloseBtn').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    // 存档导出 / 导入 / 重置
    document.getElementById('exportSaveBtn').addEventListener('click', () => {
      const json = JSON.stringify(state, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '996-generation-save.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('已导出本地存档 JSON');
    });

    document.getElementById('importSaveInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state = Object.assign(Gen996.Storage.createDefaultSave(), parsed);
          Gen996.Storage.saveState(state);
          renderAll();
          showToast('存档导入成功！');
        } catch (err) {
          showToast('存档文件格式无效');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('resetSaveBtn').addEventListener('click', () => {
      if (!confirm('确定要提桶跑路并清空全部图鉴与加班费存档吗？')) return;
      state = Gen996.Storage.resetSave();
      renderAll();
      showToast('已重置存档，重新以 500 加班费入职！');
    });
  }

  function boot() {
    Gen996.Storage.loadCards();
    Gen996.Storage.loadConfig();
    state = Gen996.Storage.loadSave();
    Gen996.BossKey.init(() => state);
    bindEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window);
