/**
 * 《996世代》真实卡牌清单（仅保留有真实图片素材的卡牌，已移除纯代码占位卡）
 *
 * 新增卡牌方式（二选一）：
 * 1. 把图片放进 ./assets/cards/，然后在本文件 CARDS 数组里新增一条记录；
 * 2. 直接在网页右上角「🗂️ 卡牌管理」标签页里可视化新增/编辑/删除，并点击「导出 cards.js」覆盖本文件。
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});

  Gen996.RARITIES = {
    N:   { code: 'N',   label: 'N · 外包/实习',   short: 'N',   weight: 46,  color: '#64a8d1', glow: 'rgba(100,168,209,0.55)', refund: 5 },
    R:   { code: 'R',   label: 'R · 正式工',      short: 'R',   weight: 30,  color: '#56c288', glow: 'rgba(86,194,136,0.55)',  refund: 10 },
    SR:  { code: 'SR',  label: 'SR · 业务骨干',   short: 'SR',  weight: 16,  color: '#b072ff', glow: 'rgba(176,114,255,0.65)', refund: 25 },
    SSR: { code: 'SSR', label: 'SSR · 摸鱼宗师',  short: 'SSR', weight: 6.5, color: '#f5b82e', glow: 'rgba(245,184,46,0.8)',   refund: 50 },
    UR:  { code: 'UR',  label: 'UR · 准点传说',   short: 'UR',  weight: 1.5, color: '#ff4fd8', glow: 'rgba(255,79,216,0.85)',  refund: 100 }
  };

  Gen996.ATTRIBUTES = {
    coffee: { id: 'coffee', name: '冰美式',     icon: '☕', color: '#8b5e3c' },
    pie:    { id: 'pie',    name: '画的大饼',   icon: '🫓', color: '#e09f3e' },
    bonus:  { id: 'bonus',  name: '年终奖预期', icon: '🧧', color: '#d94f4f' },
    slack:  { id: 'slack',  name: '带薪摸鱼',   icon: '🐟', color: '#3b82c4' }
  };

  Gen996.STAMPS = [
    { id: 'read_no_reply',  label: '已读不回',   desc: '首回合免疫 10 点职场消息骚扰伤害', color: '#f5b82e' },
    { id: 'friday_limited', label: '周五限定',   desc: '倒计时最后 30 秒移速 +20%',         color: '#ff5ea8' },
    { id: 'ten_year_vet',   label: '十年老油条', desc: 'San 值上限 +15，抗画饼能力极强',    color: '#fb923c' },
    { id: 'paid_poop',      label: '带薪如厕',   desc: '在【公司厕所隔间】内回血效率翻倍',   color: '#38bdf8' },
    { id: 'scapegoat_pro',  label: '专业背锅',   desc: '承受黑锅时额外回复 1 点续命精力',    color: '#a78bfa' },
    { id: 'on_time_legend', label: '18:00 弹射', desc: '撤退与换人冷却时间减少 40%',         color: '#34d399' }
  ];

  Gen996.SENIORITY_LEVELS = [
    { level: 1, minCopies: 1, title: '试用期',     badge: 'Lv.1' },
    { level: 2, minCopies: 2, title: '已转正',     badge: 'Lv.2' },
    { level: 3, minCopies: 4, title: '资深老油条', badge: 'Lv.3' },
    { level: 4, minCopies: 7, title: '工位钉子户', badge: 'MAX' }
  ];

  Gen996.PACKS = [
    {
      id: 'salary_slip',
      name: '绝密薪资单',
      subtitle: '标准 3 连卡包 · 仅从你已导入的真实素材卡池抽取',
      cost: 100,
      cardsPerPack: 3,
      guaranteeMin: 'N',
      theme: 'classic',
      sealText: '机密 · 仅限本人拆阅 · 严禁互相打听薪资',
      tag: '常规卡池'
    },
    {
      id: 'headhunter_letter',
      name: '猎头密信',
      subtitle: '高阶 3 连密信 · SR/SSR/UR 概率大幅 UP',
      cost: 240,
      cardsPerPack: 3,
      guaranteeMin: 'SR',
      rateMultiplier: { SR: 1.8, SSR: 2.4, UR: 2.8 },
      theme: 'gold',
      sealText: '绝密 OFFER · 薪资 Open · 速来聊聊',
      tag: '高爆率 UP'
    },
    {
      id: 'kpi_blindbox',
      name: '周五摸鱼盲盒',
      subtitle: '轻量单抽小包 · 钢印爆率大幅提升',
      cost: 45,
      cardsPerPack: 1,
      guaranteeMin: 'N',
      stampBonusChance: 0.5,
      theme: 'neon',
      sealText: '摸鱼部特供 · 拆完立刻准备下班',
      tag: '钢印特化'
    }
  ];

  // 初始默认真实卡牌（全部来自你的 素材样张/）
  Gen996.DEFAULT_CARDS = [
    {
      id: '001',
      number: '001/050',
      dexId: 129,
      name: '实习生·鲤鱼王',
      category: 'pokemon',
      rarity: 'N',
      attribute: 'slack',
      san: 30,
      role: '外包实习生',
      image: './assets/cards/001-magikarp.jpg',
      tags: ['slack', 'scapegoat'],
      ability: null,
      skills: [
        { name: '收到请回复', cost: 1, damage: '?', desc: '翻硬币，正面全组无视你；反面替别人背黑锅并承受 10 点情绪伤害。' },
        { name: '带薪划水', cost: 1, damage: '-', desc: '回复 10 点 San 值，但下回合无法行动。' }
      ],
      flavor: '“虽然没有什么输出，但只要挨够 3 次黑锅，就能申请提离职进化为暴鲤龙。”'
    },
    {
      id: '012',
      number: '012/050',
      dexId: 54,
      name: '需求评审·可达鸭',
      category: 'pokemon',
      rarity: 'SR',
      attribute: 'pie',
      san: 70,
      role: '业务执行组',
      image: './assets/cards/012-psyduck.jpg',
      tags: ['control', 'monday_up'],
      ability: { name: '越听越懵', desc: '每当对手打出【临时改需求】或事件卡，头痛值 +1 层；满 3 层强制触发【全员失忆】。' },
      skills: [
        { name: '抱头崩溃', cost: 2, damage: '30', desc: '造成 30 点精神伤害，并使对方下回合无法作出决策。' }
      ],
      flavor: '“别问了，脑子已经宕机了。PPT 上写的每个字我都认识，连起来我就听不懂了。”'
    },
    {
      id: '035',
      number: '035/050',
      dexId: 143,
      name: '带薪午休·卡比兽',
      category: 'pokemon',
      rarity: 'SSR',
      attribute: 'slack',
      san: 220,
      role: '资深摸鱼宗师',
      image: './assets/cards/035-snorlax.jpg',
      tags: ['slack', 'friday_up'],
      ability: { name: '免打扰模式', desc: '只要处于睡眠状态，本卡无法成为对手攻击或【钉钉弹窗】的目标，每回合回复 30 San 值。' },
      skills: [
        { name: '雷打不动', cost: 3, damage: '80', desc: '翻身压顶造成 80 伤害；如果被吵醒，对全场敌方单位造成 20 点起床气溅射伤害。' }
      ],
      flavor: '“只要闭上眼，公司就与我无关。只要睡得足够沉，老板就以为我在深度思考。”'
    }
  ];

  Gen996.CARDS = Gen996.DEFAULT_CARDS.slice();

  Gen996.WORK_LOGS = [
    { text: '帮老板把 Excel 表格拉宽了一列，获赞“很有技术含量”', reward: 150 },
    { text: '在茶水间精准偷听到 Q4 不裁员八卦，精神振奋', reward: 180 },
    { text: '假装加班到 20:30 顺利白嫖一份公司晚饭和打车报销', reward: 220 },
    { text: '把“再改一版”拖到了明天，成功保住今天下班时间', reward: 160 },
    { text: '在周报里把“修了一个按钮”写成了“重构核心交互链路”', reward: 200 },
    { text: '精准卡点 18:00:00 打卡，避开了老板的眼神锁定', reward: 240 },
    { text: '带薪在公司厕所隔间刷完 15 分钟短视频，效率拉满', reward: 140 }
  ];
})(window);
