/**
 * 《996世代》抽卡引擎：仅从当前真实卡牌池中抽取；扣费与重复返现分离，账目透明
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});
  const RARITY_ORDER = ['N', 'R', 'SR', 'SSR', 'UR'];

  function detectRealTimeContext(override) {
    if (override && override !== 'auto') {
      return buildTimeContext(override, true);
    }
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours();

    if (day === 1 && hour >= 6 && hour < 13) {
      return buildTimeContext('monday', false);
    }
    if ((day === 5 && hour >= 17) || day === 6 || day === 0) {
      return buildTimeContext('friday', false);
    }
    return buildTimeContext('normal', false);
  }

  function buildTimeContext(mode, isSimulated) {
    if (mode === 'monday') {
      return {
        mode: 'monday',
        isSimulated,
        badge: '🌑 周一怨气滤镜',
        title: '周一上午 · 暗黑怨气 UP 池',
        desc: '怨气与需求系卡牌概率提升！',
        upTag: 'monday_up',
        shinyMultiplier: 1.25
      };
    }
    if (mode === 'friday') {
      return {
        mode: 'friday',
        isSimulated,
        badge: '🌈 周五/周末狂欢',
        title: '带薪摸鱼 UP 池 · 金闪概率翻倍',
        desc: '摸鱼系与高稀有度 SSR/UR 概率 ×2！',
        upTag: 'friday_up',
        shinyMultiplier: 2.0
      };
    }
    return {
      mode: 'normal',
      isSimulated,
      badge: '💡 常规工位模式',
      title: '标准大厂工作日卡池',
      desc: '周一上午触发暗黑怨气池，周五 17:00 后及周末开启霓虹摸鱼 UP 池。',
      upTag: null,
      shinyMultiplier: 1.0
    };
  }

  function getAvailableRarities() {
    const set = new Set(Gen996.CARDS.map((c) => c.rarity));
    return RARITY_ORDER.filter((r) => set.has(r));
  }

  function pickRarity(pack, timeCtx, minRarity) {
    const available = getAvailableRarities();
    if (!available.length) return 'N';

    const minIdx = RARITY_ORDER.indexOf(minRarity || 'N');
    let candidates = available.filter((r) => RARITY_ORDER.indexOf(r) >= minIdx);
    if (!candidates.length) candidates = available;

    const weights = {};
    let total = 0;

    candidates.forEach((r) => {
      let w = Gen996.RARITIES[r].weight;
      if (pack.rateMultiplier && pack.rateMultiplier[r]) {
        w *= pack.rateMultiplier[r];
      }
      if ((r === 'SSR' || r === 'UR') && timeCtx.shinyMultiplier > 1) {
        w *= timeCtx.shinyMultiplier;
      }
      weights[r] = w;
      total += w;
    });

    let roll = Math.random() * total;
    for (let i = 0; i < candidates.length; i++) {
      const r = candidates[i];
      roll -= weights[r];
      if (roll <= 0) return r;
    }
    return candidates[0];
  }

  function pickCardOfRarity(rarity, timeCtx) {
    const pool = Gen996.CARDS.filter((c) => c.rarity === rarity);
    if (!pool.length) return Gen996.CARDS[0];

    let total = 0;
    const weighted = pool.map((card) => {
      let w = 1;
      if (timeCtx.upTag && card.tags && card.tags.includes(timeCtx.upTag)) {
        w = 2.4;
      }
      total += w;
      return { card, w };
    });

    let roll = Math.random() * total;
    for (let i = 0; i < weighted.length; i++) {
      roll -= weighted[i].w;
      if (roll <= 0) return weighted[i].card;
    }
    return pool[0];
  }

  function maybePickStamp(pack, rarity, timeCtx) {
    let baseChance = 0.22;
    if (rarity === 'SR') baseChance = 0.35;
    if (rarity === 'SSR') baseChance = 0.55;
    if (rarity === 'UR') baseChance = 0.9;
    if (pack.stampBonusChance) baseChance += pack.stampBonusChance;
    if (timeCtx.mode === 'friday') baseChance += 0.12;

    if (Math.random() > Math.min(baseChance, 0.96)) return null;
    const stamps = Gen996.STAMPS;
    return stamps[Math.floor(Math.random() * stamps.length)];
  }

  function openPack(state, packId) {
    if (!Gen996.CARDS.length) {
      return { ok: false, error: '当前卡池为空！请先到「卡牌管理」添加真实卡牌素材' };
    }
    const pack = Gen996.PACKS.find((p) => p.id === packId);
    if (!pack) return { ok: false, error: '未找到该卡包' };
    if (state.coins < pack.cost) return { ok: false, error: '加班费不足！快去打卡领点加班费吧' };

    // 1. 立即实扣卡包费用并记录
    const coinsBefore = state.coins;
    state.coins -= pack.cost;
    state.totalPacksOpened += 1;

    const timeCtx = detectRealTimeContext(state.timeModeOverride);
    const results = [];
    const drawCount = pack.cardsPerPack;

    for (let i = 0; i < drawCount; i++) {
      const isLast = i === drawCount - 1;
      let minRarity = isLast ? pack.guaranteeMin : 'N';

      state.pitySR += 1;
      state.pitySSR += 1;
      if (state.pitySSR >= 30) {
        minRarity = 'SSR';
      } else if (state.pitySR >= 10 && RARITY_ORDER.indexOf(minRarity) < RARITY_ORDER.indexOf('SR')) {
        minRarity = 'SR';
      }

      const rarity = pickRarity(pack, timeCtx, minRarity);
      if (RARITY_ORDER.indexOf(rarity) >= RARITY_ORDER.indexOf('SR')) state.pitySR = 0;
      if (RARITY_ORDER.indexOf(rarity) >= RARITY_ORDER.indexOf('SSR')) state.pitySSR = 0;

      const card = pickCardOfRarity(rarity, timeCtx);
      const stamp = maybePickStamp(pack, rarity, timeCtx);

      // 2. 重复卡返现先不加进 coins，等玩家翻牌时再显式到账并提示
      const meta = Gen996.Storage.addPulledCard(state, card, stamp ? stamp.id : null, false);

      results.push({
        card,
        stamp,
        ...meta
      });
    }

    let highestIdx = 0;
    results.forEach((r) => {
      const idx = RARITY_ORDER.indexOf(r.card.rarity);
      if (idx > highestIdx) highestIdx = idx;
    });

    Gen996.Storage.saveState(state);

    return {
      ok: true,
      pack,
      coinsBefore,
      cost: pack.cost,
      timeCtx,
      highestRarity: RARITY_ORDER[highestIdx],
      results
    };
  }

  Gen996.Gacha = {
    RARITY_ORDER,
    detectRealTimeContext,
    openPack
  };
})(window);
