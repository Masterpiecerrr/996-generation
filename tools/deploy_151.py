"""
《996世代》151 库一键部署脚本：
1. 从 D:\\ai项目\\996世代\\素材样张\\151库\\ 读取全部卡牌原图
2. 自动扫描并精准裁掉四周宽窄不一的纯白外边框
3. 统一缩放到 720x960 (严格 3:4) 并压缩为渐进式 JPEG 存入 Antigravity output/assets/cards/
4. 从 调试桥/无印151-Flow提示词全集.md 自动解析对应数值、部门、技能与台词，生成 data/cards.js
"""
import json
import os
import re
from PIL import Image

ROOT = r"D:\ai项目\996世代"
SRC_DIR = os.path.join(ROOT, "素材样张", "151库")
SAMPLE_DIR = os.path.join(ROOT, "素材样张")
OUT_CARDS_DIR = os.path.join(ROOT, "Antigravity output", "assets", "cards")
OUT_DATA_JS = os.path.join(ROOT, "Antigravity output", "data", "cards.js")
PROMPT_MD = os.path.join(ROOT, "调试桥", "无印151-Flow提示词全集.md")

os.makedirs(OUT_CARDS_DIR, exist_ok=True)

# 23 张未按编号命名的文件 -> 精确图鉴号映射（经缩略图逐张核对）
EXPLICIT_MAP = {
    "Card_generation_prompt_60ea6b0e.jpg": "028",
    "Creating_Pokemon_trading_card_de…_3211c3dc.jpg": "022",
    "Creating_Pokémon_trading_card_de…_b6aef4e9.jpg": "012",
    "Creating_trading_card_design_81e73e02.jpg": "010",
    "Designing_a_Pokemon_card_graphic_84182453.jpg": "014",
    "Designing_office_pokemon_card_e30dd3e1.jpg": "030",
    "Designing_pokemon_card_design_text_63b01425.jpg": "024",
    "Designing_workplace_Pokémon_card_2e348cb5.jpg": "013",
    "Generating_Pokemon_trading_card_…_e5e2ed85.jpg": "018",
    "Generating_pokemon_trading_card_…_7a512c55.jpg": "029",
    "Generating_trading_card_design_1d2af864.jpg": "017",
    "Generating_trading_card_design_ab75d369.jpg": "020",
    "Generating_workplace_Pokemon_car…_42e8951d.jpg": "023",
    "Pokemon_trading_card_design_d9bb5e00.jpg": "011",
    "Pokemon_trading_card_game_design_a43840dd.jpg": "019",
    "Raichu_card_design_prompt_ceada68a.jpg": "026",
    "Squirtle_pushing_water_cart_06e8080d.jpg": "007",
    "大针蜂卡牌设计说明_393ca3a5.jpg": "015",
    "宝可梦卡牌设计方案_b556154b.jpg": "021",
    "水箭龟职场卡牌设计_329843e5.jpg": "009",
    "生成宝可梦卡牌插画_20a085c6.jpg": "027",
    "生成职场宝可梦卡牌_9c0ff6e9.jpg": "004",
    "职场卡牌宝可梦设计图_ed586da2.jpg": "008",
}

# 3 张经典样张保留（若 151库 尚未出现新版，自动沿用）
LEGACY_SAMPLES = {
    "054": "可达鸭.jpeg",
    "129": "鲤鱼王.jpeg",
    "143": "卡比兽.jpeg",
}


def trim_white_border(im: Image.Image) -> Image.Image:
    """自动从四周向内检测并裁掉宽窄不一的纯白/近白外边框。"""
    rgb = im.convert("RGB")
    w, h = rgb.size
    pix = rgb.load()

    def is_white_row(y):
        # 采样检查该行是否绝大部分为近白背景（> 242）
        white = 0
        total = 0
        step = max(1, w // 80)
        for x in range(0, w, step):
            r, g, b = pix[x, y]
            total += 1
            if r >= 238 and g >= 238 and b >= 238:
                white += 1
        return (white / total) >= 0.92

    def is_white_col(x):
        white = 0
        total = 0
        step = max(1, h // 80)
        for y in range(0, h, step):
            r, g, b = pix[x, y]
            total += 1
            if r >= 238 and g >= 238 and b >= 238:
                white += 1
        return (white / total) >= 0.92

    max_trim_x = int(w * 0.12)
    max_trim_y = int(h * 0.12)

    top = 0
    while top < max_trim_y and is_white_row(top):
        top += 1
    bottom = h - 1
    while h - 1 - bottom < max_trim_y and is_white_row(bottom):
        bottom -= 1
    left = 0
    while left < max_trim_x and is_white_col(left):
        left += 1
    right = w - 1
    while w - 1 - right < max_trim_x and is_white_col(right):
        right -= 1

    # 多往里切 2px，彻底去除抗锯齿白边残留
    if top > 0:
        top = min(top + 2, max_trim_y)
    if bottom < h - 1:
        bottom = max(bottom - 2, h - 1 - max_trim_y)
    if left > 0:
        left = min(left + 2, max_trim_x)
    if right < w - 1:
        right = max(right - 2, w - 1 - max_trim_x)

    if right > left + 100 and bottom > top + 100:
        return rgb.crop((left, top, right + 1, bottom + 1))
    return rgb


def fit_3x4(im: Image.Image, target_w=720, target_h=960) -> Image.Image:
    """等比缩放 + 居中微裁为严格 720x960 (3:4)。"""
    tw_ratio = target_w / target_h
    w, h = im.size
    ratio = w / h
    if ratio > tw_ratio:
        new_w = int(h * tw_ratio)
        x0 = (w - new_w) // 2
        im = im.crop((x0, 0, x0 + new_w, h))
    elif ratio < tw_ratio:
        new_h = int(w / tw_ratio)
        y0 = (h - new_h) // 2
        im = im.crop((0, y0, w, y0 + new_h))
    return im.resize((target_w, target_h), Image.Resampling.LANCZOS)


def parse_prompt_metadata():
    txt = open(PROMPT_MD, encoding="utf-8").read()
    meta = {}
    for line in txt.splitlines():
        m = re.match(r"^\|\s*(\d{3})\s*\|\s*(N|R|SR|SSR|UR)\s*\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$", line)
        if not m:
            continue
        cid, rarity, hp, attr, dept, title, _scene, part1, part2, flavor = m.groups()
        meta[cid] = {
            "id": cid,
            "number": f"{cid}/151",
            "dexId": int(cid),
            "name": title.strip(),
            "category": "pokemon",
            "rarity": rarity.strip(),
            "attribute": map_attr(dept.strip()),
            "san": int(hp),
            "role": dept.strip(),
            "tags": build_tags(dept.strip(), rarity.strip()),
            "ability": {"name": "核心机制", "desc": part1.strip()} if rarity != "N" else None,
            "skills": (
                [{"name": "技能一", "cost": 1, "damage": "-", "desc": part1.strip()},
                 {"name": "技能二", "cost": 2, "damage": "-", "desc": part2.strip()}]
                if rarity == "N"
                else [{"name": "主动技能", "cost": 2, "damage": "-", "desc": part2.strip()}]
            ),
            "flavor": flavor.strip(),
        }
    return meta


def map_attr(dept: str) -> str:
    if "熬夜" in dept:
        return "coffee"
    if "需求" in dept:
        return "pie"
    if "高管" in dept or "甩锅" in dept:
        return "bonus"
    return "slack"


def build_tags(dept: str, rarity: str):
    tags = []
    if "摸鱼" in dept or "行政" in dept or rarity == "UR":
        tags.append("friday_up")
    if "熬夜" in dept or "需求" in dept or "甩锅" in dept:
        tags.append("monday_up")
    return tags


def main():
    meta_map = parse_prompt_metadata()
    deployed = {}

    # 1. 处理 151库 全部图片
    for fname in sorted(os.listdir(SRC_DIR)):
        if not fname.lower().endswith((".jpg", ".jpeg", ".png")):
            continue
        m_num = re.match(r"^(\d{3})\.(jpg|jpeg|png)_", fname, re.I)
        if m_num:
            cid = m_num.group(1)
        elif fname in EXPLICIT_MAP:
            cid = EXPLICIT_MAP[fname]
        else:
            print(f"[SKIP UNKNOWN] {fname}")
            continue

        src_path = os.path.join(SRC_DIR, fname)
        im = Image.open(src_path)
        orig_sz = im.size
        trimmed = trim_white_border(im)
        final = fit_3x4(trimmed, 720, 960)
        out_name = f"{cid}.jpg"
        out_path = os.path.join(OUT_CARDS_DIR, out_name)
        final.save(out_path, "JPEG", quality=80, optimize=True, progressive=True)
        kb = os.path.getsize(out_path) / 1024
        print(f"[OK] {cid} <- {fname[:28]:28s} | {orig_sz} -> trimmed {trimmed.size} -> 720x960 ({kb:.0f} KB)")
        deployed[cid] = f"./assets/cards/{out_name}"

    # 2. 补充尚未重做的 3 张经典样张
    for cid, sname in LEGACY_SAMPLES.items():
        if cid in deployed:
            continue
        src_path = os.path.join(SAMPLE_DIR, sname)
        if not os.path.exists(src_path):
            continue
        im = Image.open(src_path)
        trimmed = trim_white_border(im)
        final = fit_3x4(trimmed, 720, 960)
        out_name = f"{cid}.jpg"
        out_path = os.path.join(OUT_CARDS_DIR, out_name)
        final.save(out_path, "JPEG", quality=80, optimize=True, progressive=True)
        kb = os.path.getsize(out_path) / 1024
        print(f"[LEGACY] {cid} <- {sname} -> 720x960 ({kb:.0f} KB)")
        deployed[cid] = f"./assets/cards/{out_name}"

    # 3. 按编号排序生成 data/cards.js
    cards = []
    for cid in sorted(deployed.keys()):
        if cid not in meta_map:
            print(f"[WARN] No metadata for {cid}")
            continue
        card = dict(meta_map[cid])
        card["image"] = deployed[cid]
        cards.append(card)

    # 读取固定配置结构并写出 data/cards.js
    rarities = {
        "N": {"code": "N", "label": "N · 外包/实习", "short": "N", "weight": 46, "color": "#64a8d1", "glow": "rgba(100,168,209,0.55)", "refund": 5},
        "R": {"code": "R", "label": "R · 正式工", "short": "R", "weight": 30, "color": "#56c288", "glow": "rgba(86,194,136,0.55)", "refund": 10},
        "SR": {"code": "SR", "label": "SR · 业务骨干", "short": "SR", "weight": 16, "color": "#b072ff", "glow": "rgba(176,114,255,0.65)", "refund": 25},
        "SSR": {"code": "SSR", "label": "SSR · 摸鱼宗师", "short": "SSR", "weight": 6.5, "color": "#f5b82e", "glow": "rgba(245,184,46,0.8)", "refund": 50},
        "UR": {"code": "UR", "label": "UR · 准点传说", "short": "UR", "weight": 1.5, "color": "#ff4fd8", "glow": "rgba(255,79,216,0.85)", "refund": 100},
    }
    attributes = {
        "coffee": {"id": "coffee", "name": "冰美式", "icon": "☕", "color": "#8b5e3c"},
        "pie": {"id": "pie", "name": "画的大饼", "icon": "🫓", "color": "#e09f3e"},
        "bonus": {"id": "bonus", "name": "年终奖预期", "icon": "🧧", "color": "#d94f4f"},
        "slack": {"id": "slack", "name": "带薪摸鱼", "icon": "🐟", "color": "#3b82c4"},
    }
    stamps = [
        {"id": "read_no_reply", "label": "已读不回", "desc": "首回合免疫 10 点职场消息骚扰伤害", "color": "#f5b82e"},
        {"id": "friday_limited", "label": "周五限定", "desc": "倒计时最后 30 秒移速 +20%", "color": "#ff5ea8"},
        {"id": "ten_year_vet", "label": "十年老油条", "desc": "San 值上限 +15，抗画饼能力极强", "color": "#fb923c"},
        {"id": "paid_poop", "label": "带薪如厕", "desc": "在【公司厕所隔间】内回血效率翻倍", "color": "#38bdf8"},
        {"id": "scapegoat_pro", "label": "专业背锅", "desc": "承受黑锅时额外回复 1 点续命精力", "color": "#a78bfa"},
        {"id": "on_time_legend", "label": "18:00 弹射", "desc": "撤退与换人冷却时间减少 40%", "color": "#34d399"},
    ]
    seniority = [
        {"level": 1, "minCopies": 1, "title": "试用期", "badge": "Lv.1"},
        {"level": 2, "minCopies": 2, "title": "已转正", "badge": "Lv.2"},
        {"level": 3, "minCopies": 4, "title": "资深老油条", "badge": "Lv.3"},
        {"level": 4, "minCopies": 7, "title": "工位钉子户", "badge": "MAX"},
    ]
    packs = [
        {"id": "salary_slip", "name": "绝密薪资单", "subtitle": "标准 5 连绩效卡包 · 保底 R 及以上", "cost": 100, "cardsPerPack": 5, "guaranteeMin": "R", "theme": "classic", "sealText": "机密 · 仅限本人拆阅 · 严禁互相打听薪资", "tag": "常规卡池"},
        {"id": "headhunter_letter", "name": "猎头密信", "subtitle": "高阶 5 连密信 · SR/SSR/UR 概率大幅 UP", "cost": 240, "cardsPerPack": 5, "guaranteeMin": "SR", "rateMultiplier": {"SR": 1.8, "SSR": 2.4, "UR": 2.8}, "theme": "gold", "sealText": "绝密 OFFER · 薪资 Open · 速来聊聊", "tag": "高爆率 UP"},
        {"id": "kpi_blindbox", "name": "周五摸鱼盲盒", "subtitle": "轻量 3 连小包 · 钢印爆率大幅提升", "cost": 65, "cardsPerPack": 3, "guaranteeMin": "N", "stampBonusChance": 0.45, "theme": "neon", "sealText": "摸鱼部特供 · 拆完立刻准备下班", "tag": "钢印特化"},
    ]
    work_logs = [
        {"text": "帮老板把 Excel 表格拉宽了一列，获赞“很有技术含量”", "reward": 150},
        {"text": "在茶水间精准偷听到 Q4 不裁员八卦，精神振奋", "reward": 180},
        {"text": "假装加班到 20:30 顺利白嫖一份公司晚饭和打车报销", "reward": 220},
        {"text": "把“再改一版”拖到了明天，成功保住今天下班时间", "reward": 160},
        {"text": "在周报里把“修了一个按钮”写成了“重构核心交互链路”", "reward": 200},
        {"text": "精准卡点 18:00:00 打卡，避开了老板的眼神锁定", "reward": 240},
        {"text": "带薪在公司厕所隔间刷完 15 分钟短视频，效率拉满", "reward": 140},
    ]

    js_out = (
        "/**\n"
        f" * 《996世代》正式卡牌与数值配置（已部署 {len(cards)} 张真实卡牌，由 tools/deploy_151.py 自动生成）\n"
        " */\n"
        "(function (global) {\n"
        "  const Gen996 = (global.Gen996 = global.Gen996 || {});\n\n"
        f"  Gen996.RARITIES = {json.dumps(rarities, ensure_ascii=False, indent=2)};\n"
        f"  Gen996.ATTRIBUTES = {json.dumps(attributes, ensure_ascii=False, indent=2)};\n"
        f"  Gen996.STAMPS = {json.dumps(stamps, ensure_ascii=False, indent=2)};\n"
        f"  Gen996.SENIORITY_LEVELS = {json.dumps(seniority, ensure_ascii=False, indent=2)};\n"
        f"  Gen996.PACKS = {json.dumps(packs, ensure_ascii=False, indent=2)};\n"
        f"  Gen996.DEFAULT_CARDS = {json.dumps(cards, ensure_ascii=False, indent=2)};\n"
        "  Gen996.CARDS = Gen996.DEFAULT_CARDS.slice();\n"
        f"  Gen996.WORK_LOGS = {json.dumps(work_logs, ensure_ascii=False, indent=2)};\n"
        "})(window);\n"
    )
    open(OUT_DATA_JS, "w", encoding="utf-8").write(js_out)
    print(f"\nDONE! Deployed {len(cards)} cards -> {OUT_DATA_JS}")


if __name__ == "__main__":
    main()
