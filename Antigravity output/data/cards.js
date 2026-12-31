/**
 * 《996世代》正式卡牌与数值配置（由 admin.html 控制台导出）
 */
(function (global) {
  const Gen996 = (global.Gen996 = global.Gen996 || {});

  Gen996.RARITIES = {
  "N": {
    "code": "N",
    "label": "N · 外包/实习",
    "short": "N",
    "weight": 46,
    "color": "#64a8d1",
    "glow": "rgba(100,168,209,0.55)",
    "refund": 5
  },
  "R": {
    "code": "R",
    "label": "R · 正式工",
    "short": "R",
    "weight": 30,
    "color": "#56c288",
    "glow": "rgba(86,194,136,0.55)",
    "refund": 10
  },
  "SR": {
    "code": "SR",
    "label": "SR · 业务骨干",
    "short": "SR",
    "weight": 16,
    "color": "#b072ff",
    "glow": "rgba(176,114,255,0.65)",
    "refund": 15
  },
  "SSR": {
    "code": "SSR",
    "label": "SSR · 摸鱼宗师",
    "short": "SSR",
    "weight": 6.5,
    "color": "#f5b82e",
    "glow": "rgba(245,184,46,0.8)",
    "refund": 20
  },
  "UR": {
    "code": "UR",
    "label": "UR · 准点传说",
    "short": "UR",
    "weight": 1.5,
    "color": "#ff4fd8",
    "glow": "rgba(255,79,216,0.85)",
    "refund": 30
  }
};
  Gen996.ATTRIBUTES = {
  "coffee": {
    "id": "coffee",
    "name": "冰美式",
    "icon": "☕",
    "color": "#8b5e3c"
  },
  "pie": {
    "id": "pie",
    "name": "画的大饼",
    "icon": "🫓",
    "color": "#e09f3e"
  },
  "bonus": {
    "id": "bonus",
    "name": "年终奖预期",
    "icon": "🧧",
    "color": "#d94f4f"
  },
  "slack": {
    "id": "slack",
    "name": "带薪摸鱼",
    "icon": "🐟",
    "color": "#3b82c4"
  }
};
  Gen996.STAMPS = [
  {
    "id": "read_no_reply",
    "label": "已读不回",
    "desc": "首回合免疫 10 点职场消息骚扰伤害",
    "color": "#f5b82e"
  },
  {
    "id": "friday_limited",
    "label": "周五限定",
    "desc": "倒计时最后 30 秒移速 +20%",
    "color": "#ff5ea8"
  },
  {
    "id": "ten_year_vet",
    "label": "十年老油条",
    "desc": "San 值上限 +15，抗画饼能力极强",
    "color": "#fb923c"
  },
  {
    "id": "paid_poop",
    "label": "带薪如厕",
    "desc": "在【公司厕所隔间】内回血效率翻倍",
    "color": "#38bdf8"
  },
  {
    "id": "scapegoat_pro",
    "label": "专业背锅",
    "desc": "承受黑锅时额外回复 1 点续命精力",
    "color": "#a78bfa"
  },
  {
    "id": "on_time_legend",
    "label": "18:00 弹射",
    "desc": "撤退与换人冷却时间减少 40%",
    "color": "#34d399"
  }
];
  Gen996.SENIORITY_LEVELS = [
  {
    "level": 1,
    "minCopies": 1,
    "title": "试用期",
    "badge": "Lv.1"
  },
  {
    "level": 2,
    "minCopies": 2,
    "title": "已转正",
    "badge": "Lv.2"
  },
  {
    "level": 3,
    "minCopies": 4,
    "title": "资深老油条",
    "badge": "Lv.3"
  },
  {
    "level": 4,
    "minCopies": 7,
    "title": "工位钉子户",
    "badge": "MAX"
  }
];
  Gen996.PACKS = [
  {
    "id": "salary_slip",
    "name": "绝密薪资单",
    "subtitle": "标准 3 连卡包 · 仅从你已导入的真实素材卡池抽取",
    "cost": 100,
    "cardsPerPack": 3,
    "guaranteeMin": "N",
    "theme": "classic",
    "sealText": "机密 · 仅限本人拆阅 · 严禁互相打听薪资",
    "tag": "常规卡池",
    "stampBonusChance": 0
  },
  {
    "id": "headhunter_letter",
    "name": "猎头密信",
    "subtitle": "高阶 3 连密信 · SR/SSR/UR 概率大幅 UP",
    "cost": 240,
    "cardsPerPack": 10,
    "guaranteeMin": "SR",
    "rateMultiplier": {
      "SR": 1.8,
      "SSR": 2.4,
      "UR": 2.8
    },
    "theme": "gold",
    "sealText": "绝密 OFFER · 薪资 Open · 速来聊聊",
    "tag": "高爆率 UP",
    "stampBonusChance": 0
  },
  {
    "id": "kpi_blindbox",
    "name": "周五摸鱼盲盒",
    "subtitle": "轻量单抽小包 · 钢印爆率大幅提升",
    "cost": 45,
    "cardsPerPack": 1,
    "guaranteeMin": "N",
    "stampBonusChance": 0.5,
    "theme": "neon",
    "sealText": "摸鱼部特供 · 拆完立刻准备下班",
    "tag": "钢印特化"
  }
];
  Gen996.DEFAULT_CARDS = [
  {
    "id": "001",
    "number": "001/151",
    "dexId": 1,
    "name": "刚入职·妙蛙种子",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 60,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "认真记笔记（无伤）：为己方1名队友贴上1层【成长】。若目标正处于【过载】状态，额外回复20 HP。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "新人递茶（20）：造成20点伤害。若己方备战区有【小火龙】或【杰尼龟】，额外回复自身10 HP。"
      }
    ],
    "flavor": "“前辈好！我看小火龙前辈昨晚又过载了，先给您泡杯枸杞茶！”",
    "image": "./assets/cards/001.jpg"
  },
  {
    "id": "002",
    "number": "002/151",
    "dexId": 2,
    "name": "熬夜浇水·妙蛙草",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "slack",
    "san": 90,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "根系兜底：回合结束时，己方场上每有1层【成长】，为全队回复5 HP。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "藤蔓稳场（40）：造成40点伤害，并清除己方出战角色身上1层【过载】扣血副作用。"
      }
    ],
    "flavor": "“再扛一个版本，背上的花应该就能准点开了。”",
    "image": "./assets/cards/002.jpg"
  },
  {
    "id": "003",
    "number": "003/151",
    "dexId": 3,
    "name": "部门老黄牛·妙蛙花",
    "category": "pokemon",
    "rarity": "SSR",
    "attribute": "slack",
    "san": 190,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "光合福利：在场时己方【行政福利组】与【熬夜研发组】队友免疫【过载】扣血，每回合全队回15 HP。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "阳光兜底炮（100）：消耗场上所有【成长】，每消耗1层额外+20伤害并为全队生成20护盾。"
      }
    ],
    "flavor": "“别慌，这摊活儿我接了，研发组的先去喝杯热茶。”",
    "image": "./assets/cards/003.jpg"
  },
  {
    "id": "004",
    "number": "004/151",
    "dexId": 4,
    "name": "热血加班·小火龙",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "coffee",
    "san": 50,
    "role": "熬夜研发组",
    "tags": [
      "monday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "燃尽冲刺（无伤）：主动扣除10 HP，立刻进入【过载】状态并获得1层【成长】。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "火花提交（25）：造成25点伤害；若处于【过载】或备战区有【妙蛙种子】，伤害+15。"
      }
    ],
    "flavor": "“趁年轻多学点！……等等怎么已经十点半了？”",
    "image": "./assets/cards/004.jpg"
  },
  {
    "id": "005",
    "number": "005/151",
    "dexId": 5,
    "name": "脾气渐长·火恐龙",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "coffee",
    "san": 85,
    "role": "熬夜研发组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "暴躁热机：每当己方使用【续命冰美式】或进入【过载】，本卡立刻获得1点续命精力。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "怒火重构（50）：造成50点伤害；若处于【过载】状态，额外无视敌方20点护盾。"
      }
    ],
    "flavor": "“这屎山代码谁写的？别让我查到提交记录！”",
    "image": "./assets/cards/005.jpg"
  },
  {
    "id": "006",
    "number": "006/151",
    "dexId": 6,
    "name": "掀桌离职·喷火龙",
    "category": "pokemon",
    "rarity": "SSR",
    "attribute": "coffee",
    "san": 180,
    "role": "熬夜研发组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "满载燃爆：只要处于【过载】状态，技能伤害+35且免疫敌方一切【头痛】干扰。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "爆裂掀桌焰（120）：造成120点超高爆发伤害；若本回合喝过【续命冰美式】，额外对Boss造成30灼烧。"
      }
    ],
    "flavor": "“这个破需求爱谁接谁接，老子今天直接掀桌！”",
    "image": "./assets/cards/006.jpg"
  },
  {
    "id": "007",
    "number": "007/151",
    "dexId": 7,
    "name": "端茶倒水·杰尼龟",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 60,
    "role": "摸鱼宗师组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "顺手划水（无伤）：进入【睡眠】状态1回合，回复15 HP并减少自身换人冷却。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "水枪推活（20）：造成20点伤害；若备战区有【妙蛙种子】或【小火龙】，顺手把1层【黑锅】推给敌方。"
      }
    ],
    "flavor": "“收到收到，马上给您倒杯温水顺便去茶水间逛逛。”",
    "image": "./assets/cards/007.jpg"
  },
  {
    "id": "008",
    "number": "008/151",
    "dexId": 8,
    "name": "稳如老狗·卡咪龟",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "bonus",
    "san": 100,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "龟壳免扰：处于【睡眠】或装备【防蓝光墨镜】时，受到的所有精神与弹幕伤害减半。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "旋涡推诿（40）：造成40点伤害，并将自身1层【黑锅】转移给敌方Boss。"
      }
    ],
    "flavor": "“这事不急，先挂在需求池里慢慢沉淀一下。”",
    "image": "./assets/cards/008.jpg"
  },
  {
    "id": "009",
    "number": "009/151",
    "dexId": 9,
    "name": "双炮甩锅·水箭龟",
    "category": "pokemon",
    "rarity": "SSR",
    "attribute": "bonus",
    "san": 190,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "完美闭环：己方场上每转移1层【黑锅】，本卡立刻回复15 HP并减少技能2秒冷却。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "左右开弓炮（100）：将己方全员所有【黑锅】瞬间轰回Boss脸上，每层额外造成30点重击伤害。"
      }
    ],
    "flavor": "“前端说后端的问题，后端说接口没对齐，绝不粘锅。”",
    "image": "./assets/cards/009.jpg"
  },
  {
    "id": "010",
    "number": "010/151",
    "dexId": 10,
    "name": "纯粹社畜·绿毛虫",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 40,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "吐丝填表（15）：造成15点伤害并使敌方移速下降20%，持续3秒。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "默默攒资历（无伤）：自身获得2层【成长】，下回合可低费进化为【铁甲蛹】。"
      }
    ],
    "flavor": "“只要表格填得够满，就没人知道我在工位发呆。”",
    "image": "./assets/cards/010.jpg"
  },
  {
    "id": "011",
    "number": "011/151",
    "dexId": 11,
    "name": "佛系躺平·铁甲蛹",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 70,
    "role": "摸鱼宗师组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "变硬装死（无伤）：获得30点护盾并进入【睡眠】状态，免疫消息弹窗骚扰。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "悄然破茧（15）：造成15点伤害；若自身已有2层【成长】，回复全队15 HP。"
      }
    ],
    "flavor": "“你叫吧，你骂吧，我已经在人体工学椅上入定了。”",
    "image": "./assets/cards/011.jpg"
  },
  {
    "id": "012",
    "number": "012/151",
    "dexId": 12,
    "name": "漂亮方案·巴大蝶",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "pie",
    "san": 90,
    "role": "需求评审组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "炫目动画：出场时为敌方附加1层【头痛】，并使己方【需求评审组】技能提速。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "催眠汇报粉（45）：造成45点精神伤害，并使敌方陷入【睡眠】或眩晕2秒。"
      }
    ],
    "flavor": "“业务没涨多少，但这页切换动画做得真丝滑。”",
    "image": "./assets/cards/012.jpg"
  },
  {
    "id": "013",
    "number": "013/151",
    "dexId": 13,
    "name": "小刺头·独角虫",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "bonus",
    "san": 40,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "暗中吐槽（15）：造成15点伤害，并给敌方附加1层【头痛】。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "溜之大吉（10）：造成10点伤害后立刻获得1层【成长】，下回合换人零冷却。"
      }
    ],
    "flavor": "“偷偷建了个没领导的3人吐槽小群，快进！”",
    "image": "./assets/cards/013.jpg"
  },
  {
    "id": "014",
    "number": "014/151",
    "dexId": 14,
    "name": "沉默旁听·铁壳蛹",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 65,
    "role": "摸鱼宗师组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "静音挂机（无伤）：进入【睡眠】状态并获得25护盾，免疫【头痛】叠加。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "敷衍点头（15）：造成15点伤害，己方每有1名【摸鱼宗师组】队友额外+5伤。"
      }
    ],
    "flavor": "“嗯嗯，我这边没有补充，大家都说得很好。”",
    "image": "./assets/cards/014.jpg"
  },
  {
    "id": "015",
    "number": "015/151",
    "dexId": 15,
    "name": "精准背刺·大针蜂",
    "category": "pokemon",
    "rarity": "SR",
    "attribute": "bonus",
    "san": 115,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "毒舌挑刺：攻击带有【头痛】或【黑锅】的目标时，伤害固定+25。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "连环红叉刺（65）：连续2段穿刺造成65点伤害，并给目标再贴1层【黑锅】。"
      }
    ],
    "flavor": "“这个按钮颜色不对，再往左移1像素重新评审。”",
    "image": "./assets/cards/015.jpg"
  },
  {
    "id": "016",
    "number": "016/151",
    "dexId": 16,
    "name": "跑腿传话·波波",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "bonus",
    "san": 50,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "传话筒（15）：造成15点伤害，并使己方下一次换人冷却清零。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "顺风抄送（20）：造成20点伤害，将自身1层【黑锅】或【头痛】传给敌方。"
      }
    ],
    "flavor": "“张总说让李总看，李总说让王总先签字。”",
    "image": "./assets/cards/016.jpg"
  },
  {
    "id": "017",
    "number": "017/151",
    "dexId": 17,
    "name": "消息速递·比比鸟",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "slack",
    "san": 85,
    "role": "摸鱼宗师组",
    "tags": [
      "friday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "急速拉群：切换上场时立刻回复1点续命精力，全队移速+15%。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "疾风转发（45）：造成45点伤害；若处于【下班倒计时】最后30秒，伤害+25。"
      }
    ],
    "flavor": "“已拉群！相关同事都在里面，直接语音对齐！”",
    "image": "./assets/cards/017.jpg"
  },
  {
    "id": "018",
    "number": "018/151",
    "dexId": 18,
    "name": "空中飞人·大比鸟",
    "category": "pokemon",
    "rarity": "SR",
    "attribute": "slack",
    "san": 130,
    "role": "摸鱼宗师组",
    "tags": [
      "friday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "飞行模式：切换上场后3秒内免疫地面红圈与【临时拉会】锁定。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "暴风出差斩（75）：造成75点伤害；临近【下班倒计时】结束时冷却时间减半。"
      }
    ],
    "flavor": "“我在飞机上，落地看消息，有事先找我下属。”",
    "image": "./assets/cards/018.jpg"
  },
  {
    "id": "019",
    "number": "019/151",
    "dexId": 19,
    "name": "偷吃零食·小拉达",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 45,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "顺手薅羊毛（无伤）：回复15 HP并获得1层【成长】，额外小幅增加本局加班费。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "门牙啃单（20）：造成20点伤害；若己方有【开放式茶水间】场地，伤害翻倍。"
      }
    ],
    "flavor": "“茶水间刚补了黄油曲奇，手慢无！”",
    "image": "./assets/cards/019.jpg"
  },
  {
    "id": "020",
    "number": "020/151",
    "dexId": 20,
    "name": "啃老本·拉达",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "bonus",
    "san": 90,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "吃老本：己方场上每有1层【成长】，本卡普通技能伤害+10。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "必杀资历牙（50）：造成50点稳定伤害，无视敌方一半护盾。"
      }
    ],
    "flavor": "“当年那个核心系统，到现在还在靠我维护呢。”",
    "image": "./assets/cards/020.jpg"
  },
  {
    "id": "021",
    "number": "021/151",
    "dexId": 21,
    "name": "抢功小鸟·烈雀",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "bonus",
    "san": 45,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "抢先发言（20）：必定先手造成20点伤害，并偷取敌方1层【成长】。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "嘴硬甩锅（25）：造成25点伤害，若自身有【黑锅】则顺手甩回1层。"
      }
    ],
    "flavor": "“领导！刚才那个绝妙想法其实我上周也想过！”",
    "image": "./assets/cards/021.jpg"
  },
  {
    "id": "022",
    "number": "022/151",
    "dexId": 22,
    "name": "咄咄逼人·大嘴雀",
    "category": "pokemon",
    "rarity": "SR",
    "attribute": "pie",
    "san": 120,
    "role": "需求评审组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "催命甲方：在场时敌方每次出招前都会额外获得1层【头痛】。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "极限压期啄（70）：造成70点伤害；目标每有1层【头痛】额外追加15点精神伤。"
      }
    ],
    "flavor": "“预算没有，时间减半，明天早上我要看到成品。”",
    "image": "./assets/cards/022.jpg"
  },
  {
    "id": "023",
    "number": "023/151",
    "dexId": 23,
    "name": "盘踞工位·阿柏蛇",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 55,
    "role": "摸鱼宗师组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "盘成一团（无伤）：获得20护盾并进入【睡眠】，降低被Boss点名的概率。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "暗箭冷笑（20）：造成20点伤害并附加1层【头痛】。"
      }
    ],
    "flavor": "“只要椅子转得够慢，领导就以为我没刷手机。”",
    "image": "./assets/cards/023.jpg"
  },
  {
    "id": "024",
    "number": "024/151",
    "dexId": 24,
    "name": "笑面虎·阿柏怪",
    "category": "pokemon",
    "rarity": "SR",
    "attribute": "bonus",
    "san": 125,
    "role": "高管传说组",
    "tags": [],
    "ability": {
      "name": "核心机制",
      "desc": "威慑凝视：出场时降低敌方25%攻击力，并给目标附加1层【黑锅】。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "饱和度拷打（70）：造成70点伤害；若目标带有【黑锅】或【头痛】，使其减速3秒。"
      }
    ],
    "flavor": "“最近团队氛围挺轻松啊，大家是不是不够饱和？”",
    "image": "./assets/cards/024.jpg"
  },
  {
    "id": "025",
    "number": "025/151",
    "dexId": 25,
    "name": "黑眼圈·皮卡丘",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "coffee",
    "san": 70,
    "role": "熬夜研发组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "咖啡因过载：每使用1张【续命冰美式】或主动扣10 HP，进入【过载】且本回合伤害+20。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "凌晨三点十万伏特（50）：造成50点伤害；处于【过载】且HP低于一半时改为双倍暴击。"
      }
    ],
    "flavor": "“别跟我谈理想，我现在的血管里流的全是冰美式和静电。”",
    "image": "./assets/cards/025.jpg"
  },
  {
    "id": "026",
    "number": "026/151",
    "dexId": 26,
    "name": "满电卷王·雷丘",
    "category": "pokemon",
    "rarity": "SR",
    "attribute": "coffee",
    "san": 130,
    "role": "熬夜研发组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "架构护航：处于【过载】时不仅不掉血，反而每3秒回复1点续命精力。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "雷霆全量上线（80）：清空场上所有敌方小型弹幕并造成80点雷电爆发伤害。"
      }
    ],
    "flavor": "“重启解决90%的问题，剩下10%我今晚重写。”",
    "image": "./assets/cards/026.jpg"
  },
  {
    "id": "027",
    "number": "027/151",
    "dexId": 27,
    "name": "低头干活·穿山鼠",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 60,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "专注结界（无伤）：获得20护盾与1层【成长】，免疫本回合【头痛】。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "扎实交付（25）：造成25点伤害；若装备了【防蓝光墨镜】，伤害+15。"
      }
    ],
    "flavor": "“你们吵你们的，我先把手里这版流程图画完。”",
    "image": "./assets/cards/027.jpg"
  },
  {
    "id": "028",
    "number": "028/151",
    "dexId": 28,
    "name": "抗压刺猬·穿山王",
    "category": "pokemon",
    "rarity": "SR",
    "attribute": "bonus",
    "san": 130,
    "role": "甩锅接口组",
    "tags": [
      "monday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "阻塞拦截：受到攻击时反弹20点伤害，并给攻击者贴上1层【黑锅】。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "铁刺回滚斩（70）：造成70点伤害，强制打断Boss正在蓄力的范围红圈。"
      }
    ],
    "flavor": "“这个阻塞级缺陷不修好，谁来求情也不准上线。”",
    "image": "./assets/cards/028.jpg"
  },
  {
    "id": "029",
    "number": "029/151",
    "dexId": 29,
    "name": "谨慎小心·尼多兰",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 55,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "反复核对（无伤）：回复自身15 HP并为全队清除1层【头痛】。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "发票防身（20）：造成20点伤害；若备战区有【尼多朗】，额外获得1层【成长】。"
      }
    ],
    "flavor": "“请问这张深夜打车票需要附带行程单截图吗？”",
    "image": "./assets/cards/029.jpg"
  },
  {
    "id": "030",
    "number": "030/151",
    "dexId": 30,
    "name": "稳妥把关·尼多娜",
    "category": "pokemon",
    "rarity": "R",
    "attribute": "slack",
    "san": 95,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "流程合规：每当己方回复HP时，额外附加10点护盾。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "驳回重填（45）：造成45点伤害并清除敌方1个强力增益状态。"
      }
    ],
    "flavor": "“抬头写错了，请拿回去重新走一遍审批流。”",
    "image": "./assets/cards/030.jpg"
  },
  {
    "id": "035",
    "number": "035/151",
    "dexId": 35,
    "name": "可爱摸鱼·皮皮",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "slack",
    "san": 65,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "奶茶安抚（无伤）：为己方全员回复15 HP，并安抚1层【过载】心悸。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "甜甜撒娇（20）：造成20点伤害；若己方有【下午茶杨枝甘露】，回复量翻倍。"
      }
    ],
    "flavor": "“大家辛苦啦，先喝口奶茶歇五分钟嘛！”",
    "image": "./assets/cards/035.jpg"
  },
  {
    "id": "056",
    "number": "056/151",
    "dexId": 56,
    "name": "易燃易爆·猴怪",
    "category": "pokemon",
    "rarity": "N",
    "attribute": "coffee",
    "san": 50,
    "role": "熬夜研发组",
    "tags": [
      "monday_up"
    ],
    "ability": null,
    "skills": [
      {
        "name": "技能一",
        "cost": 1,
        "damage": "-",
        "desc": "炸毛进入（无伤）：立刻进入【过载】状态，获得1层【成长】并提高15%移速。"
      },
      {
        "name": "技能二",
        "cost": 2,
        "damage": "-",
        "desc": "怒敲回车（25）：造成25点伤害；若处于【过载】或受到攻击后反击，伤害+15。"
      }
    ],
    "flavor": "“谁动了我昨晚刚调好的配置文件？！出来单挑！”",
    "image": "./assets/cards/056.jpg"
  },
  {
    "id": "148",
    "number": "148/151",
    "dexId": 148,
    "name": "优雅骨干·哈克龙",
    "category": "pokemon",
    "rarity": "SR",
    "attribute": "slack",
    "san": 130,
    "role": "行政福利组",
    "tags": [
      "friday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "顺滑赋能：每次消耗或获得【成长】时，为全队回复15 HP并净化1个负面状态。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "优雅龙息波（70）：造成70点穿透伤害并使敌方减速2.5秒。"
      }
    ],
    "flavor": "“从容优雅地解决难题，才是高级打工人的修养。”",
    "image": "./assets/cards/148.jpg"
  },
  {
    "id": "150",
    "number": "150/151",
    "dexId": 150,
    "name": "准点下班·超梦",
    "category": "pokemon",
    "rarity": "UR",
    "attribute": "bonus",
    "san": 190,
    "role": "高管传说组",
    "tags": [
      "friday_up"
    ],
    "ability": {
      "name": "核心机制",
      "desc": "劳动法护体：己方全员免疫【黑锅】与无偿扣血；【下班倒计时】末段全队每回合回30 HP。"
    },
    "skills": [
      {
        "name": "主动技能",
        "cost": 2,
        "damage": "-",
        "desc": "双休精神冲击（150）：造成150点虹光毁灭伤害；若场上有【睡眠】或【头痛】，敌方全员眩晕。"
      }
    ],
    "flavor": "“我不是来改变世界的，我只是来按时打卡周末消失的。”",
    "image": "./assets/cards/150.jpg"
  }
];
  Gen996.CARDS = Gen996.DEFAULT_CARDS.slice();
  Gen996.WORK_LOGS = [
  {
    "text": "帮老板把 Excel 表格拉宽了一列，获赞“很有技术含量”",
    "reward": 150
  },
  {
    "text": "在茶水间精准偷听到 Q4 不裁员八卦，精神振奋",
    "reward": 180
  },
  {
    "text": "假装加班到 20:30 顺利白嫖一份公司晚饭和打车报销",
    "reward": 220
  },
  {
    "text": "把“再改一版”拖到了明天，成功保住今天下班时间",
    "reward": 160
  },
  {
    "text": "在周报里把“修了一个按钮”写成了“重构核心交互链路”",
    "reward": 200
  },
  {
    "text": "精准卡点 18:00:00 打卡，避开了老板的眼神锁定",
    "reward": 240
  },
  {
    "text": "带薪在公司厕所隔间刷完 15 分钟短视频，效率拉满",
    "reward": 140
  }
];
})(window);
