/**
 * 《996世代》3D 倾斜镭射卡面渲染器（纯真实素材版，已移除纯代码 Emoji 占位卡）
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});

  function bindTiltPhysics(wrap) {
    const cardEl = wrap.querySelector('.card-3d');
    if (!cardEl) return;

    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const ry = (px - 0.5) * 26;
      const rx = (0.5 - py) * 26;
      cardEl.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      cardEl.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      cardEl.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      cardEl.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });

    wrap.addEventListener('mouseleave', () => {
      cardEl.style.setProperty('--rx', '0deg');
      cardEl.style.setProperty('--ry', '0deg');
      cardEl.style.setProperty('--mx', '50%');
      cardEl.style.setProperty('--my', '50%');
    });
  }

  function createCardElement(card, options) {
    const opts = Object.assign(
      {
        size: 'md',
        stamp: null,
        isNew: false,
        locked: false,
        interactive: true
      },
      options
    );

    const wrap = document.createElement('div');
    wrap.className = 'card-3d-wrap' + (opts.size === 'lg' ? ' size-lg' : '');

    const cardEl = document.createElement('div');
    cardEl.className = `card-3d rarity-${card.rarity}` + (opts.locked ? ' locked' : '');

    if (card.image) {
      const img = document.createElement('img');
      img.className = 'card-real-img';
      img.src = card.image;
      img.alt = card.name;
      img.loading = 'lazy';
      img.onerror = () => {
        img.style.display = 'none';
        const missing = document.createElement('div');
        missing.className = 'card-missing-img';
        missing.innerHTML = `<div>未找到图片</div><div style="font-size:10px;opacity:0.75;word-break:break-all;">${card.image}</div>`;
        cardEl.appendChild(missing);
      };
      cardEl.appendChild(img);
    } else {
      const missing = document.createElement('div');
      missing.className = 'card-missing-img';
      missing.innerHTML = `<div>${card.name}</div><div style="font-size:11px;opacity:0.75;">未绑定图片素材</div>`;
      cardEl.appendChild(missing);
    }

    // 全息镭射反光层
    const holo = document.createElement('div');
    holo.className = 'card-holo';
    cardEl.appendChild(holo);

    // 烫金工龄/状态钢印
    let stampObj = opts.stamp;
    if (typeof stampObj === 'string') {
      stampObj = Gen996.STAMPS.find((s) => s.id === stampObj) || null;
    }
    if (stampObj && !opts.locked) {
      const foil = document.createElement('div');
      foil.className = 'card-stamp-foil';
      foil.textContent = `✦ ${stampObj.label}`;
      cardEl.appendChild(foil);
    }

    if (opts.isNew && !opts.locked) {
      const badge = document.createElement('div');
      badge.className = 'card-new-badge';
      badge.textContent = 'NEW!';
      cardEl.appendChild(badge);
    }

    if (opts.locked) {
      const lockOverlay = document.createElement('div');
      lockOverlay.className = 'card-locked-overlay';
      lockOverlay.innerHTML = `<div style="font-size:28px;">🔒</div><div>${card.number || card.id} · 未入职</div>`;
      cardEl.appendChild(lockOverlay);
    }

    wrap.appendChild(cardEl);

    if (opts.interactive && !opts.locked) {
      bindTiltPhysics(wrap);
    }

    return wrap;
  }

  Gen996.CardRenderer = {
    createCardElement,
    bindTiltPhysics
  };
})(window);
