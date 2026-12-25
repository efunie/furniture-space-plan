# furniture-space-plan · 全屋家具与家居品选品方案

面向室内设计师与软装从业者的 WorkBuddy Skill。输入空间、面积、预算、风格与硬约束，输出一份**能直接进方案或报价单**的配置清单：按空间列品类，每项含规格参数、参考价带、预算占比、选择理由、品牌方向、升降档替代与避坑提示。

> 方案层（本仓库）↔ 品牌层（[furniture-brand-guide](https://github.com/efunie/furniture-brand-guide)）：品牌是什么定位、值不值得选，看品牌库；我要买哪些品类、每件什么规格、钱怎么分、怎么搭，看这里。需要品牌候选时从品牌库索引取数，不另建品牌库。

## 能做的六类事

| 意图 | 一句话说法 | 输出 |
|---|---|---|
| A 全屋配置 | 89㎡ 两居，奶油原木，6 万，有猫 | 分空间配置清单 + 预算分配 + 尺寸校核 + 品牌方向 |
| B 单空间方案 | 客厅开间 3.6m，只换沙发 + 地毯 + 落地灯，1.2 万 | 单空间清单 |
| C 预算重排 | 砍到 4.8 万 / 沙发定了 1.5 万，剩下的怎么分 | 重排表 + 砍降明细 + 牺牲说明 |
| D 软装补全 | 家具买完了，客厅总觉得空 | 家居品五层补全（地面 / 墙面 / 顶面 / 织物 / 陈设） |
| E 一致性体检 | 已有胡桃木茶几，按奶油原木配会不会打架 | 留 / 换 / 搭判定 + 缺口清单 |
| F 品牌内选品 | 只在源氏木语里选 | 品牌约束下的清单 |

## 安装

克隆到 WorkBuddy 的 skills 目录（新会话生效）：

```bash
git clone https://github.com/efunie/furniture-space-plan.git ~/.workbuddy/skills/furniture-space-plan
```

也可以直接下载 ZIP，解压到 `~/.workbuddy/skills/furniture-space-plan/`。

试一句：`89㎡ 两居，奶油原木风，总预算 6 万，有猫，出全屋清单`

## 目录结构

```
SKILL.md                       入口：意图路由 / 8 步工作流 / 12 条硬性规则 / 文件索引
references/
  requirement-slots.md         需求槽位、追问上限（最多 2 问）、默认假设标定表
  budget-model.md              分空间 / 分品类比例带、归并规则、护栏、机动金、降档顺序
  infeasibility.md             不可行检测与放宽顺序
  style-consistency.md         风格卡 5 维度 + 10 张预置卡 + 混搭互斥 + 别名歧义处理
  soft-furnishing-rules.md     家居品五层规则与尺寸公式
  brand-mapping.md             品牌候选层（种子表 + 取数规则）
  rebudget-rules.md            压预算 / 升级 / 换风格算法
  existing-items.md            已有物品体检算法（E 意图）
  dimension-check.md           尺寸链硬校验公式库
  output-templates.md          清单头 / 主表 / 清单尾
  delivery-modes.md            客户版 / 内部版双口径 + CSV 采购表
  dashboard-rules.md           HTML 预算看板规格
  inspection-checklist.md      到货验收 checklist（7 类品类）
  client-narrative.md          客户一页叙事（≤400 字）
  three-option.md              保守 / 基准 / 进取 三版对比
  floorplan-read.md            户型图读取与置信度
  glossary-en.md               中英术语表
  price-snapshots/2026-12.json 价带快照（只追加不覆盖）
  regression/                  回归 case TC-01 ~ TC-08
assets/
  dashboard.template.html      单文件预算看板（内联 CSS/JS，离线可开，拖预算即重算）
test/
  dashboard.test.mjs           看板纯逻辑回归（node，无依赖）
.github/workflows/regression.yml
```

## 几个硬性口径

- **推荐粒度**：品类 + 规格参数 + 参考价带 + 品牌方向，**不落到具体型号 / SKU**（价格时效太短，维护不住）。
- **参考价带 ≠ 成交价**：每条价带带 `refDate` 与复核状态，超过 6 个月标「待复核」，客户版降级为「待核价」。
- **护栏优先于比例带**：沙发 / 床垫 / 床架 / 衣柜 / 餐桌 任一大件 ≤ 全屋 15%；沙发 ≥ 客厅 30%；主卧床垫 ≥ 全屋 4%；床垫 + 床架 ≥ 8%。
- **不可行就说不可行**：不靠调护栏或破风格卡硬凑清单，固定给 4 个放宽选项（降材质 → 减品类 → 换渠道 → 加预算）。
- **重排不是等比缩放**：拖动预算按档位顺序砍 / 升，输出重排日志与牺牲说明；保底项只升不降。
- **范围声明固定输出**：覆盖家具 + 家居品；不含硬装、厨卫、家电、定制柜。

## 本地回归

```bash
node test/dashboard.test.mjs
```

校验看板模板：示例数据 54,600 + 机动金 5,400 = 60,000；42k–90k 各预算点不超支、护栏全过、索引不越界；tier 4 只升不降；压到 4.8 万有实际砍降而非等比缩放。推送到 main 或提 PR 时由 GitHub Actions 自动跑。

`references/regression/` 里的 TC-01 ~ TC-08 是对话级记分卡（语义断言），靠人工或执行时的 agent 自检，不进 CI。

## 数据与边界

- 价带来源为公开渠道检索 + 行业经验带，用于方案阶段的预算分配，下单前以实际渠道核价为准。
- 品牌候选为中国大陆渠道；英文输出保留 ¥，不做汇率换算。
- 客户版默认隐藏成本、护栏、机动金与降档链，品牌首选 / 备选可选择性隐藏（防止客户绕过设计师）。

## 版本

v0.5.0 · 2026-12 · 配套 [furniture-brand-guide](https://github.com/efunie/furniture-brand-guide)

暂未指定开源协议，默认保留所有权利；需要开放请提 issue。
