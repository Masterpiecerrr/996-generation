/**
 * 《996世代》本地持久化存档、自定义卡牌库与工龄等级系统
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});
  const STORAGE_KEY = 'gen996_save_v1';
  const CARDS_KEY = 'gen996_custom_cards_v1';
  const CONFIG_KEY = 'gen996_custom_config_v1';

  // 快照默认配置，供后台「恢复默认」使用
  if (!Gen996.DEFAULT_RARITIES) {
    Gen996.DEFAULT_RARITIES = JSON.parse(JSON.stringify(Gen996.RARITIES));
  }
  if (!Gen996.DEFAULT_PACKS) {
    Gen996.DEFAULT_PACKS = JSON.parse(JSON.stringify(Gen996.PACKS));
  }

  function createDefaultSave() {
    return {
      version: 1,
      coins: 500,
      totalPacksOpened: 0,
      pitySR: 0,
      pitySSR: 0,
      timeModeOverride: 'auto',
      soundEnabled: true,
      collection: {}
    };
  }

  function loadSave() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      return Object.assign(createDefaultSave(), parsed, {
        collection: parsed.collection || {}
      });
    } catch (e) {
      return createDefaultSave();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota errors
    }
  }

  // 加载用户自定义管理的真实卡牌清单（若无自定义记录则使用 DEFAULT_CARDS）
  function loadCards() {
    try {
      const raw = global.localStorage.getItem(CARDS_KEY);
      if (!raw) {
        Gen996.CARDS = Gen996.DEFAULT_CARDS.slice();
        return Gen996.CARDS;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        Gen996.CARDS = parsed;
        return Gen996.CARDS;
      }
    } catch (e) {
      // fallback
    }
    Gen996.CARDS = Gen996.DEFAULT_CARDS.slice();
    return Gen996.CARDS;
  }

  function saveCards(cards) {
    Gen996.CARDS = cards;
    try {
      global.localStorage.setItem(CARDS_KEY, JSON.stringify(cards));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetCardsToDefault() {
    try {
      global.localStorage.removeItem(CARDS_KEY);
    } catch (e) {
      // ignore
    }
    Gen996.CARDS = Gen996.DEFAULT_CARDS.slice();
    return Gen996.CARDS;
  }

  function loadConfig() {
    try {
      const raw = global.localStorage.getItem(CONFIG_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.rarities) {
        Object.keys(parsed.rarities).forEach((k) => {
          if (Gen996.RARITIES[k]) {
            Object.assign(Gen996.RARITIES[k], parsed.rarities[k]);
          }
        });
      }
      if (Array.isArray(parsed.packs)) {
        Gen996.PACKS = parsed.packs;
      }
    } catch (e) {
      // ignore
    }
  }

  function saveConfig(rarities, packs) {
    if (rarities) Gen996.RARITIES = rarities;
    if (packs) Gen996.PACKS = packs;
    try {
      global.localStorage.setItem(CONFIG_KEY, JSON.stringify({ rarities: Gen996.RARITIES, packs: Gen996.PACKS }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetConfigToDefault() {
    try {
      global.localStorage.removeItem(CONFIG_KEY);
    } catch (e) {
      // ignore
    }
    Gen996.RARITIES = JSON.parse(JSON.stringify(Gen996.DEFAULT_RARITIES));
    Gen996.PACKS = JSON.parse(JSON.stringify(Gen996.DEFAULT_PACKS));
  }

  function getSeniority(count) {
    const levels = Gen996.SENIORITY_LEVELS;
    let current = levels[0];
    for (let i = 0; i < levels.length; i++) {
      if (count >= levels[i].minCopies) current = levels[i];
    }
    return current;
  }

  /**
   * 记录抽到的卡牌；重复卡返现改为由翻牌阶段显式调用结算，避免开包瞬间余额“看似没扣”
   */
  function addPulledCard(state, card, stampId, applyRefundImmediately) {
    const entry = state.collection[card.id];
    let isNew = false;
    let refund = 0;
    let leveledUp = false;
    let newStamp = false;

    if (!entry) {
      isNew = true;
      state.collection[card.id] = {
        count: 1,
        stamps: stampId ? [stampId] : [],
        firstObtainedAt: Date.now()
      };
    } else {
      const prevLevel = getSeniority(entry.count).level;
      entry.count += 1;
      const nextLevel = getSeniority(entry.count).level;
      if (nextLevel > prevLevel) leveledUp = true;

      if (stampId && !entry.stamps.includes(stampId)) {
        entry.stamps.push(stampId);
        newStamp = true;
      }
      const rarityMeta = Gen996.RARITIES[card.rarity];
      refund = rarityMeta ? rarityMeta.refund : 5;
      if (applyRefundImmediately) {
        state.coins += refund;
      }
    }

    return {
      isNew,
      refund,
      refundApplied: !!applyRefundImmediately,
      leveledUp,
      newStamp,
      totalCopies: state.collection[card.id].count,
      seniority: getSeniority(state.collection[card.id].count)
    };
  }

  function getCollectionStats(state) {
    const cardIds = new Set(Gen996.CARDS.map((c) => c.id));
    const totalCards = Gen996.CARDS.length;
    const ownedIds = Object.keys(state.collection).filter((id) => cardIds.has(id));
    let totalStamps = 0;
    ownedIds.forEach((id) => {
      totalStamps += (state.collection[id].stamps || []).length;
    });
    return {
      ownedCount: ownedIds.length,
      totalCards,
      percent: totalCards ? Math.round((ownedIds.length / totalCards) * 100) : 0,
      totalStamps
    };
  }

  function resetSave() {
    const fresh = createDefaultSave();
    saveState(fresh);
    return fresh;
  }

  Gen996.Storage = {
    createDefaultSave,
    loadSave,
    saveState,
    loadCards,
    saveCards,
    resetCardsToDefault,
    loadConfig,
    saveConfig,
    resetConfigToDefault,
    getSeniority,
    addPulledCard,
    getCollectionStats,
    resetSave
  };
})(window);
