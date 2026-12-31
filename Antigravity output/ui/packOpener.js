/**
 * 《996世代》手撕绝密薪资单开包演出与粒子特效
 * 扣费与重复返现严格分离：翻开重复卡时才到账返现，账目清晰无剧透。
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});

  function spawnParticles(color, count) {
    const layer = document.getElementById('particleLayer');
    if (!layer) return;
    const cx = global.innerWidth / 2;
    const cy = global.innerHeight / 2;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 'spark';
      const angle = Math.random() * Math.PI * 2;
      const dist = 90 + Math.random() * 280;
      dot.style.left = cx + 'px';
      dot.style.top = cy + 'px';
      dot.style.background =
        color === 'rainbow'
          ? `hsl(${Math.floor(Math.random() * 360)}, 95%, 65%)`
          : color;
      dot.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      dot.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      layer.appendChild(dot);
      setTimeout(() => dot.remove(), 950);
    }
  }

  function rarityColor(rarity) {
    if (rarity === 'UR') return 'rainbow';
    const meta = Gen996.RARITIES[rarity];
    return meta ? meta.color : '#38bdf8';
  }

  function openPackStage(pullOutcome, callbacks) {
    const stage = document.getElementById('packStage');
    stage.innerHTML = '';
    stage.classList.add('open');

    const { pack, highestRarity, cost } = pullOutcome;
    const glowColor =
      highestRarity === 'UR'
        ? '#ff4fd8'
        : (Gen996.RARITIES[highestRarity]?.color || '#38bdf8');

    const wrap = document.createElement('div');
    wrap.className = 'tear-envelope-wrap';
    wrap.innerHTML = `
      <div style="text-align:center;">
        <div style="font-size:13px; color:#fda4af; font-weight:700; margin-bottom:4px;">已实扣 -${cost} 加班费</div>
        <h2 style="font-size:24px; font-weight:900;">${pack.name}</h2>
        <div style="font-size:12px; color:#94a3b8; margin-top:4px;">按住上方虚线封条向右滑动，手撕拆封</div>
      </div>
      <div class="tear-envelope theme-${pack.theme}" id="tearEnvelope">
        <div class="tear-strip" id="tearStrip" style="--tear-color:${glowColor}; --tear-pct:8%;">
          <span class="tear-hint">✂️ 向右拖动撕开封条 ➔</span>
          <div class="tear-progress-glow"></div>
          <div class="tear-handle">✂</div>
        </div>
        <div class="envelope-body">
          <div class="envelope-secret-stamp">绝 密 薪 资</div>
          <div>
            <div class="envelope-title">${pack.name}</div>
            <div style="font-size:12px; color:#cbd5e1; margin-top:8px;">${pack.sealText}</div>
          </div>
          <div class="envelope-barcode"></div>
        </div>
      </div>
      <div style="display:flex; gap:12px;">
        <button class="btn-primary" id="quickTearBtn" style="width:auto; padding:10px 22px;">⚡ 一键秒撕</button>
        <button class="btn-secondary" id="cancelPackBtn">直接翻牌</button>
      </div>
    `;
    stage.appendChild(wrap);

    const strip = document.getElementById('tearStrip');
    let dragging = false;
    let torn = false;
    let lastTickPct = 0;

    function finishTear() {
      if (torn) return;
      torn = true;
      strip.style.setProperty('--tear-pct', '100%');
      Gen996.SFX.playPackBurst(highestRarity);
      spawnParticles(
        rarityColor(highestRarity),
        highestRarity === 'UR' || highestRarity === 'SSR' ? 56 : 28
      );
      if (highestRarity === 'SSR' || highestRarity === 'UR') {
        document.body.classList.add('screen-shake');
        setTimeout(() => document.body.classList.remove('screen-shake'), 460);
      }
      setTimeout(() => renderRevealPhase(stage, pullOutcome, callbacks), 240);
    }

    function updateTearByClientX(clientX) {
      if (!dragging || torn) return;
      const rect = strip.getBoundingClientRect();
      const pct = Math.max(8, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      strip.style.setProperty('--tear-pct', pct.toFixed(1) + '%');
      if (pct - lastTickPct > 9) {
        lastTickPct = pct;
        Gen996.SFX.playTearTick(pct / 100);
      }
      if (pct >= 78) finishTear();
    }

    strip.addEventListener('pointerdown', (e) => {
      dragging = true;
      strip.setPointerCapture(e.pointerId);
      updateTearByClientX(e.clientX);
    });
    strip.addEventListener('pointermove', (e) => updateTearByClientX(e.clientX));
    strip.addEventListener('pointerup', () => { dragging = false; });

    document.getElementById('quickTearBtn').addEventListener('click', () => {
      Gen996.SFX.playTearTick(0.6);
      finishTear();
    });

    document.getElementById('cancelPackBtn').addEventListener('click', finishTear);
  }

  function renderRevealPhase(stage, pullOutcome, callbacks) {
    stage.innerHTML = '';
    const { results, pack, cost } = pullOutcome;
    const onRefund = callbacks && callbacks.onRefund;
    const onClose = callbacks && callbacks.onClose;
    let totalRefunded = 0;

    const wrap = document.createElement('div');
    wrap.className = 'reveal-wrap';

    const title = document.createElement('div');
    title.style.textAlign = 'center';
    title.innerHTML = `
      <h2 style="font-size:24px; font-weight:900;">${pack.name} · 点击逐张翻牌</h2>
      <div id="revealLedger" style="font-size:13px; color:#cbd5e1; margin-top:4px;">
        本次消费 <strong style="color:#fda4af;">-${cost}</strong> · 重复返现 <strong style="color:#fde68a;">+0</strong>
      </div>
    `;

    const grid = document.createElement('div');
    grid.className = 'reveal-cards';

    const slots = [];

    function updateLedger() {
      const ledger = document.getElementById('revealLedger');
      if (ledger) {
        ledger.innerHTML = `本次消费 <strong style="color:#fda4af;">-${cost}</strong> · 重复返现 <strong style="color:#fde68a;">+${totalRefunded}</strong> · 净变动 <strong>${totalRefunded - cost}</strong>`;
      }
    }

    function settleItemRefund(item) {
      if (!item.refund || item.refundApplied) return;
      item.refundApplied = true;
      totalRefunded += item.refund;
      if (typeof onRefund === 'function') onRefund(item.refund);
      updateLedger();
    }

    results.forEach((item) => {
      const col = document.createElement('div');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.alignItems = 'center';

      const slot = document.createElement('div');
      slot.className = 'flip-slot';

      const meta = Gen996.RARITIES[item.card.rarity];
      const inner = document.createElement('div');
      inner.className = 'flip-inner';

      const back = document.createElement('div');
      back.className = 'flip-face flip-back';
      back.style.setProperty('--back-border', meta.color);
      back.style.setProperty('--back-glow', meta.glow);
      back.innerHTML = `
        <div class="flip-back-emblem">996</div>
        <div style="font-weight:800; font-size:14px;">点击翻开</div>
        <div style="font-size:11px; color:${meta.color}; font-weight:800;">${item.card.rarity === 'UR' || item.card.rarity === 'SSR' ? '✦ 高能预警 ✦' : '996 GENERATION'}</div>
      `;

      const front = document.createElement('div');
      front.className = 'flip-face flip-front';
      const cardEl = Gen996.CardRenderer.createCardElement(item.card, {
        stamp: item.stamp,
        isNew: item.isNew,
        interactive: true
      });
      front.appendChild(cardEl);

      inner.appendChild(back);
      inner.appendChild(front);
      slot.appendChild(inner);

      const caption = document.createElement('div');
      caption.className = 'pull-caption';

      function flipOne() {
        if (slot.classList.contains('flipped')) return;
        slot.classList.add('flipped');
        settleItemRefund(item);
        Gen996.SFX.playCardFlip(item.card.rarity);
        if (item.card.rarity === 'SSR' || item.card.rarity === 'UR') {
          spawnParticles(rarityColor(item.card.rarity), 36);
          document.body.classList.add('screen-shake');
          setTimeout(() => document.body.classList.remove('screen-shake'), 420);
        }
        const notes = [];
        if (item.isNew) notes.push('🆕 首次入职');
        else notes.push(`重复 +${item.refund} 加班费`);
        if (item.leveledUp) notes.push(`⬆ 晋升${item.seniority.title}`);
        if (item.stamp) notes.push(`✦ ${item.stamp.label}`);
        caption.textContent = notes.join(' · ');
      }

      slot.addEventListener('click', flipOne);
      slots.push(flipOne);

      col.appendChild(slot);
      col.appendChild(caption);
      grid.appendChild(col);
    });

    const actions = document.createElement('div');
    actions.className = 'reveal-actions';
    actions.innerHTML = `
      <button class="btn-secondary" id="flipAllBtn">✨ 一键全翻</button>
      <button class="btn-primary" id="doneRevealBtn" style="width:auto; padding:10px 26px;">收进图鉴并返回</button>
    `;

    wrap.appendChild(title);
    wrap.appendChild(grid);
    wrap.appendChild(actions);
    stage.appendChild(wrap);

    document.getElementById('flipAllBtn').addEventListener('click', () => {
      slots.forEach((fn, idx) => setTimeout(fn, idx * 95));
    });

    document.getElementById('doneRevealBtn').addEventListener('click', () => {
      // 若有未翻的卡，返回时也统一结算返现，绝不漏算
      results.forEach(settleItemRefund);
      stage.classList.remove('open');
      if (typeof onClose === 'function') onClose();
    });
  }

  Gen996.PackOpener = {
    openPackStage,
    spawnParticles
  };
})(window);
