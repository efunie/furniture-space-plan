---
name: furniture-space-plan
display_name: 全屋家具与家居品选品方案
display_name_en: Whole-Home Furnishing Plan
description: 面向室内设计师与软装从业者的全屋家具与家居品选品工具。输入空间、面积、预算、风格与硬约束，输出可直接进方案或报价单的配置清单——按空间分品类，每项含规格参数、参考价带、预算占比、选择理由、品牌方向、升降档替代与避坑提示；支持预算重排、已有物品体检、尺寸链校验、三版对比、客户版叙事、HTML 预算看板与 CSV 采购表。触发词：全屋家具、全屋配置、家具清单、软装清单、软装补全、预算分配、选品清单、风格配色、三版方案、户型图算尺寸、furnishing plan、space plan、soft furnishing list。
description_zh: 全屋家具与家居品选品工具：按空间出配置清单（规格 + 价带 + 占比 + 理由 + 品牌方向 + 替代 + 避坑），含预算重排、尺寸校核、风格卡、看板与双口径交付。
description_en: Whole-home furnishing planner for interior designers: space-by-space furniture and soft-furnishing lists with specs, price bands, budget shares, rationale, brand direction, alternatives, plus budget rebalancing, dimension checks, style cards, interactive budget dashboard and dual-audience delivery.
version: 0.5.0
author: "efunie"
examples_zh:
  - "89㎡ 两居，奶油原木风，总预算 6 万，有猫，出全屋清单"
  - "客厅开间 3.6m，只换沙发 + 地毯 + 落地灯，1.2 万"
  - "沙发定了 1.5 万，剩下 3.5 万怎么分"
  - "我已经买了胡桃木茶几，是全屋按奶油原木配，还是换掉"
  - "全屋 6 万，给我出保守 / 基准 / 进取三版让客户勾选"
examples_en:
  - "89 sqm two-bedroom, creamy oak style, ¥60,000 total budget, one cat — give me a full furnishing list"
  - "Living room 3.6m wide; only sofa, rug and floor lamp, ¥12,000"
  - "We already bought a walnut coffee table — keep it or swap it?"
agent_created: true
---

# 全屋家具与家居品选品方案

## 用途

把「89㎡ 奶油原木 6 万有猫」这种口语需求，变成一份能直接进方案或报价单的配置清单：分空间、分品类，每项给规格参数、参考价带、预算占比、选择理由、品牌方向、升降档替代、避坑。服务对象是设计师与软装从业者，所以输出要「能拿去改」：术语直接用，参数可核，价位可查，替代可换，每条都写「为什么选」和「为什么不选」。

不做：品牌史调研、实时比价爬虫、承诺成交价、替代量房、硬装 / 厨卫 / 家电 / 定制柜设计。

## 与 furniture-brand-guide 的分工

- `furniture-brand-guide` = 品牌层：这个牌子什么定位、值不值得选。
- 本 skill = 方案层：要买哪些品类、每件什么规格、钱怎么分、怎么搭。
- 需要品牌候选时只读 `brand-mapping.md`（其上游是 brand-guide 的 `references/brand-index.md` 与 `brand-archive/`），**不另建品牌库**；要展开品牌调研 → 转 brand-guide。

## 任务路由（6 种意图）

| 意图 | 典型问法 | 输出 | 必读文件 |
|---|---|---|---|
| A 全屋配置 | 89㎡ 两居，奶油原木，总预算 6 万，有猫 | 全屋清单 + 分配表 + 风格卡 +（默认）HTML 看板 | 全部 |
| B 单空间方案 | 客厅开间 3.6m，只换沙发 + 地毯 + 落地灯，1.2 万 | 单空间清单 + 尺寸 / 动线核对 | slots / budget / style / dimension / output |
| C 预算重排 | 沙发定了 1.5 万，剩下 3.5 万怎么分 | 重排后分配表 + 砍 / 降明细 + 牺牲说明 | rebudget / budget / output |
| D 软装补全 | 家具买完了，客厅总觉得空 | 家居品补全清单（五层铺满） | soft-furnishing / style / output |
| E 一致性体检 | 我已经买了这几件，还缺啥、会不会打架 | 留 / 换 / 搭判定 + 缺口清单 + 预算重排 | existing-items / style / rebudget |
| F 品牌约束下选品 | 只考虑这几个牌子，选一套黑胡桃 | 品牌约束下的品类清单（引用品牌库） | brand-mapping / budget / style |

意图不清 → 默认走 A，结尾补一句可继续的方向（换风格 / 压预算 / 出三版对比）。
附加触发（任一意图都可叠加）：要「三版对比」→ `three-option.md`；要「给客户看」→ `delivery-modes.md` + `client-narrative.md`；给了户型图 → `floorplan-read.md`；要英文 → `glossary-en.md`。

## 工作流（8 步，顺序不能跳）

1. **判意图 + 补槽位**（`requirement-slots.md`）
   - 最多问 2 个问题：**空间范围 + 预算**；其余缺失项用默认值并在清单头一行写明「假设」。
   - 风格是歧义词（低调奢华 / 轻奢 / 老钱 / 静奢…）时，按 `style-consistency.md` §别名表处理：能映射就映射，映射到两张互斥卡时问 1 句二选一（占追问额度）。
2. **读图（可选）**（`floorplan-read.md`）：用户给了户型图 / 平面图才做；读出开间、进深、层高、门窗宽，回填第 1 步的尺寸；每条标「图读」+ 置信度，不得当实测。
3. **不可行检测**（`infeasibility.md`）：预算 < 最低线 / 预算与材质品牌冲突 / 硬约束无解 → 停下，出 4 个放宽选项，**不硬凑清单**。
4. **预算分配**（`budget-model.md`）：先分空间（含缺项归并）→ 再分品类 → 留机动金 8–10% → 过护栏（大件 ≤ 全屋 15% 等）。
5. **定风格卡 + 选品**（`style-consistency.md` + `soft-furnishing-rules.md`）
   - 整单共用一张风格卡（5 维度）；每件的选择理由必须回指卡上的一条。
   - 家居品按五层（地面 / 墙面 / 顶面 / 织物 / 陈设）铺满，每空间 ≥ 3 层。
   - 品牌方向按 `brand-mapping.md` 填「首选 / 备选 / 升档」，不写具体型号。
6. **尺寸链校验**（`dimension-check.md`）：带尺寸的品类逐条代入公式，触线标「不合格」并回改规格；每条结果带数字代入式。
7. **重排（按需）**（`rebudget-rules.md`）：压预算 / 升预算 / 换风格；也可由第 8 步 C 意图入口直接调用。输出固定三块：重排表 → 砍 / 降明细 → 牺牲说明。
8. **输出**（`output-templates.md` + `delivery-modes.md`）
   - 内部版为默认；客户版同源另渲染。差异列见 `delivery-modes.md`。
   - 意图 A 默认附 HTML 看板（`dashboard-rules.md` + `assets/dashboard.template.html`）；CSV 采购表随内部版。
   - 清单尾附所选品类的到货验收要点（`inspection-checklist.md`）。
   - 要三版对比 → `three-option.md`；要客户叙事 → `client-narrative.md`。

## 硬性规则（不可破，与优先级）

1. **不越预算**：总额 ≤ 总预算；机动金 8–10% 单独列，不计入品类。
2. **护栏优先于比例带**：大件（沙发 / 床垫 / 床架 / 衣柜 / 餐桌）单项 ≤ 全屋 15%；沙发 ≥ 客厅 30%；主卧床垫 ≥ 全屋 4%；床垫 + 床架 ≥ 全屋 8%。触发就输出一行 `护栏触发：…`。
3. **不编造价格与型号**：参考价带必带口径（渠道、是否含安装、`refDate`、状态）与固定句「参考价带 ≠ 成交价」；查不到写「未核验」。
4. **风格不破**：所有选品回指同一张风格卡；互斥卡不混；混搭按 7:3 且只混辅材 / 点缀色 / 单件。
5. **尺寸不合格必须改**：没有「建议注意」，只有合格 / 不合格 / 未确认（缺 xx）。
6. **假设显性**：所有默认假设写在清单头一行，不藏正文。
7. **不静默重算**：任何金额变化走档位顺序（降档 / 升档 / 砍），留「重排日志」与「牺牲说明」；不得等比例缩放。
8. **不可行就说不可行**：不通过调护栏 / 破风格卡硬凑。
9. **双口径不串**：客户版不出现成本、护栏、机动金、降档链、归并说明等内部列或术语。
10. **诚实分级**：事实（尺寸公式、材质参数）与判断（搭配理由、优劣）分开写；品牌候选标依据类型，厂商稿不能单独作推荐依据。
11. **价带过期要说**：`refDate` 超过 6 个月标「待复核」；客户版降级为区间或写「待核价」。
12. **英文不换汇**：保留 ¥；品牌候选为中国渠道要在页首声明。

## 文件索引（按需读，不要全量加载）

```
references/
  requirement-slots.md      槽位表、追问上限、默认假设标定表（面积 → 空间尺寸）、追问话术
  budget-model.md           分空间 / 分品类比例带、缺项归并、护栏、机动金、降档顺序
  infeasibility.md          不可行触发条件、输出模板、放宽顺序
  style-consistency.md      5 维度、10 张预置卡、自定义卡、混搭与互斥、别名与歧义、自检
  soft-furnishing-rules.md  五层规则、尺寸公式、每空间覆盖要求
  brand-mapping.md          品牌候选层：字段、取数顺序、种子表
  rebudget-rules.md         压预算 / 升预算 / 换风格、输出三块
  existing-items.md         已有物品体检（E 意图）：入表、冲突判定、留换搭
  dimension-check.md        尺寸链硬校验公式库 12 条、执行顺序、输出表
  output-templates.md       清单头 / 主表 / 清单尾、内部版字段
  delivery-modes.md         客户版 / 内部版字段差、CSV 采购表字段
  dashboard-rules.md        HTML 预算看板：数据结构、rebalance 算法、验收
  inspection-checklist.md   到货验收 checklist（7 类品类）
  client-narrative.md       客户版一页叙事（五段）
  three-option.md           三版对比（保守 / 基准 / 进取）
  floorplan-read.md         户型图 / 平面图读取与回填
  glossary-en.md            中英术语表
  price-snapshots/          价格快照归档（YYYY-MM.json，只追加）
  regression/               回归 case TC-01 ～ TC-08 与记分卡
assets/
  dashboard.template.html   单文件看板模板（内联 CSS / JS，可直接打开）
```

## 输出语言与格式

- 跟随用户提问语言；英文输出过 `glossary-en.md`，金额保留 ¥，不做汇率换算。
- 表格优先，表格里不写「高级感」「氛围感拉满」这类空话；每句要么是数字，要么是能看出来的事实。
- 清单开头固定 5 字段（需求摘要 / 范围声明 / 本次假设 / 风格卡 / 预算分配表），结尾固定 4 项（未确认项 / 采购顺序 / 机动金状态 / 下一步可做）。
- 每次交付结尾都给一句「下一步可做」：压预算 k% / 换风格 / 出三版对比 / 出客户版。
