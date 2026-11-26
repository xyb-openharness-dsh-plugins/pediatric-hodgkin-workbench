# 小童霍宝 PedHlPal · 儿童青少年霍奇金淋巴瘤医学与数据架构简报（PEDHL-DOMAIN-SPEC）

> **文档定位与诚实声明**：本简报为 Track B（NCCN #64 儿童霍奇金淋巴瘤 `pediatric-hodgkin-workbench` · **小童霍宝 PedHlPal**）的领域医学架构与前后端数据契约总纲（**0 患者访谈 / 0 临床审核**）。所有病理分型、Ann Arbor 分期、COG / EuroNet-PHL 危险度分层、9 大随访指标分组、治疗方案及临床试验粗筛规则均基于公开权威文献（NCCN Pediatric Hodgkin Lymphoma Guidelines、WHO-HAEM5 2022 淋巴造血组织肿瘤分类、COG AHOD0031/AHOD1331/SWOG S1826、EuroNet-PHL-C1/C2 及 COG Long-Term Follow-Up Guidelines v6.0）桌面整理，仅供患者与家属归档个人病历、追踪随访指标与准备复诊问题，**绝不替代儿童血液肿瘤科/放疗科主诊医师的诊断、分期、疗效判读或处方决策**。

---

## 1. 项目硬性身份与产品边界契约

### 1.1 硬性工程身份标识（Builder 必须 100% 对齐）

| 维度 | 规范值 |
|---|---|
| 包名 | `@xyb-community/pediatric-hodgkin-workbench` |
| 品牌名 | **小童霍宝 PedHlPal · 儿童霍奇金淋巴瘤工作台** |
| 指南归属 | NCCN Clinical Practice Guidelines in Oncology: Pediatric Hodgkin Lymphoma（**NCCN #64**） |
| 路由与接口前缀 | `API_PREFIX = 'pediatric-hodgkin'`，`dsh/index.js` 注册 `'/pediatric-hodgkin'`，`src/client.js` 中 `UI_ENTRY = '/pediatric-hodgkin/'` |
| 插件与数据库标识 | `PLUGIN_ID = 'pediatric-hodgkin-main'`，`DB_FILE = 'pediatric_hodgkin_workbench.sqlite'` |
| 前端全局命名空间 | `window.PEDHL_APP`（`scripts/migrate-public.mjs` 与 `public/app.js` 严格一致）；临床试验粗筛导出 `globalThis.TRIAL_MATCH` |
| 疾病概要固定出口句 | 霍奇金淋巴瘤具有明确分期与一线/复发挽救治疗线序，`public/primer-data.js` 治疗全景段统一采用标准肿瘤出口句：<br>「**以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。**」 |

### 1.2 医学安全边界（明确不做）
1. **不做病理亚型、Ann Arbor 分期或危险度自动推导**：不根据淋巴结部位、MT Ratio 或 ESR 数值自动判定患儿属于几期或低/中/高危；分期与分层字段仅支持**原话照录**主诊医师出院小结或门诊病历结论。
2. **不做中期/末期 PET-CT（Deauville 评分）疗效或免放疗自动决策**：Deauville 1–5 分仅按核医学科报告原话登记，绝不自动输出“完全缓解 CR / 复发 PD / 可以豁免放疗”等医疗指令。
3. **不给化疗/免疫/激素调量或停药指令**：ANC/PLT 下降、周围神经麻木或甲减指标波动时，仅展示就医核对提示与医生既定行动计划原话。
4. **不宣称临床试验入组资格**：展示层仅计算「登记字段符合度（`pct%`）」并附 `n / m 项对得上` 分母行，固定标注「不是入组资格，登记状态未核实」。

---

## 2. 儿童青少年霍奇金淋巴瘤核心病理分型与 Ann Arbor 分期

### 2.1 WHO-HAEM5 两大核心病理谱系与免疫表型

儿童与青少年霍奇金淋巴瘤（Pediatric & Adolescent Hodgkin Lymphoma，典型覆盖 2–21 岁人群）在年龄分布、EBV 关联度及免疫表型上具有鲜明儿科特征，分为两大类共 5 种核心亚型：

#### A. 经典型霍奇金淋巴瘤（Classic Hodgkin Lymphoma, cHL，占儿科 HL 约 85%–90%）
- **特征性肿瘤细胞**：诊断性双核/多核 Reed-Sternberg（RS）细胞及单核 Hodgkin 细胞（统称 HRS 细胞），散在分布于丰富的非肿瘤性反应性炎症细胞背景（小淋巴细胞、嗜酸性粒细胞、浆细胞、组织细胞）中。
- **典型免疫组化表型**：**CD30 强阳性（膜+高尔基区点状阳性，维布妥昔单抗靶点）**、**CD15 阳性（约 75%–85%）**、**PAX5 弱核阳性**（较背景小 B 细胞弱）、**MUM1(+)**、**CD20 阴性或局灶弱阳性**、**CD45(LCA) 阴性**、**OCT2 / BOB.1 常阴性或仅单一弱表达**；常伴 **9p24.1（*CD274*/PD-L1、*PDCD1LG2*/PD-L2、*JAK2*）拷贝数增加或扩增**（PD-1 抑制剂高敏感分子基础）。
- **cHL 四大组织学亚型**：
  1. **结节硬化型（Nodular Sclerosis, NS-cHL）**：
     - **流行病学**：青少年（10–21 岁）最常见亚型，占儿科 cHL 的 **65%–75%**，男女比例接近或青春期女性略多。
     - **病理与临床特征**：偏振光双折光胶原纤维束将淋巴组织分隔为结节，可见特征性**陷窝细胞（Lacunar cells）**；高度好发于颈部、锁骨上及**前纵隔**，常合并**巨大纵隔肿块（Mediastinal bulky disease）**，EBV（EBER）阳性率相对较低（10%–25%）。
  2. **混合细胞型（Mixed Cellularity, MC-cHL）**：
     - **流行病学**：占儿科 cHL 的 **15%–20%**，在 **<10 岁低龄儿童（尤其学龄前男童）** 中占比显著升高。
     - **病理与临床特征**：无硬化性胶原条带，典型 HRS 细胞丰富，混杂大量嗜酸性粒细胞、组织细胞与浆细胞；**EBV 感染高度相关（EBER 原位杂交 / LMP1 阳性率可达 70%–80%）**，较易累及腹膜后淋巴结、脾脏及出现全身 B 症状。
  3. **富于淋巴细胞型（Lymphocyte-Rich, LR-cHL）**：
     - **流行病学**：占儿科 cHL 的 **3%–5%**，男性居多。
     - **病理与临床特征**：结节性或弥漫性小淋巴细胞背景中散在经典 HRS 细胞（CD30+、CD15+/-，须通过免疫组化与 NLPHL 严格鉴别）；临床多表现为 **I–II 期无大包块、无 B 症状的外周淋巴结受累**，疾病进程相对和缓。
  4. **淋巴细胞消减型（Lymphocyte-Depleted, LD-cHL）**：
     - **流行病学**：儿科极罕见（**<1%–2%**），需注意与间变性大细胞淋巴瘤（ALCL，ALK+/-）或弥漫大 B 细胞淋巴瘤鉴别。
     - **病理与临床特征**：HRS 细胞密集或伴弥漫网状纤维化，反应性小淋巴细胞稀少；临床常表现为 **III–IV 期广泛播散、骨髓/肝脏受累及显著全身 B 症状**。

#### B. 结节性淋巴细胞为主型霍奇金淋巴瘤（Nodular Lymphocyte-Predominant HL, NLPHL）
- **分类演进与流行病学**：占儿科 HL 的 **10%–15%**（在 <10 岁儿童中占比可达 20%），显著好发于**低龄男童**（男女比约 3:1）。WHO-HAEM5（2022）亦支持使用“结节性淋巴细胞为主型 B 细胞淋巴瘤（NLPBL）”术语，NCCN Pediatric HL 指南设独立分层路径管理。
- **典型肿瘤细胞与免疫表型**：肿瘤细胞为分叶核**淋巴细胞为主型细胞（LP cells，俗称“爆米花细胞 Popcorn cells”）**，常被 PD-1+/CD57+ 滤泡辅助 T 细胞花环围绕。免疫表型与 cHL 截然相反：**CD20 弥漫强阳性（CD20+）**、**CD45(+)**、**CD79a(+)**、**BCL6(+)**、**OCT2 强阳性 + BOB.1 强阳性**，而 **CD30 阴性、CD15 阴性、EBER 阴性**。
- **儿科独特临床特征**：75%–80% 首诊即为 **IA 期或 IIA 期孤立性外周淋巴结肿大**（颈部、腹股沟或腋窝），极少出现纵隔巨大肿块或 B 症状；对于**单发淋巴结完全手术切除且术后 PET-CT 阴性的 IA 期儿科 NLPHL**，指南允许严密观察随访（Watch-and-Wait），其余早期患儿多采用低毒少蒽环/无放疗方案（如 CVP×3 或联合利妥昔单抗 R-CVP）。

---

### 2.2 Ann Arbor 分期系统（Cotswolds / Lugano 儿科修订口径）与修饰符

工作台支持结构化归档主诊医师确认的 **Ann Arbor 分期（I–IV 期）** 及 **A/B、E、S、Bulk（X）** 修饰符：

| 分期 / 修饰符 | 定义口径（儿科 PET-CT + 增强 CT 联合分期标准） | 儿科临床要点说明 |
|---|---|---|
| **Stage I（I 期）** | 单一淋巴结区域受累（`I`），或单一淋巴结外器官/部位局灶受累而无区域淋巴结受累（`IE`，极少见）。 | 儿科 IA 期无大包块 NLPHL 或 cHL 治疗强度最轻，核心目标是高治愈同时零放疗或极低累积毒性。 |
| **Stage II（II 期）** | 横膈同侧 **≥2 个**淋巴结区域受累（`II`），或横膈同侧淋巴结受累伴邻近结外器官局灶直接蔓延（`IIE`，如胸膜、心包或胸壁局部受侵）。 | 青少年 NS-cHL 最常见分期（尤其颈部+锁骨上+前纵隔受累），必须同步核实**纵隔胸廓比 MT Ratio** 区分低危与中/高危。 |
| **Stage III（III 期）** | 横膈上下两侧淋巴结区域均受累（`III`）；可伴脾脏受累（`IIIS`，PET 脾局灶高代谢结节或弥漫高摄取高于肝脏）或邻近结外局灶蔓延（`IIIE`）。 | 提示全身淋巴管网跨膈肌受累，通常纳入中危（IIIA）或高危（IIIB / IIIEB）化疗路径。 |
| **Stage IV（IV 期）** | **≥1 个结外器官弥漫性或多灶性受累**（如双肺多发实质结节、骨髓局灶高代谢灶、皮质骨破坏、肝脏弥漫结节），伴或不伴远端淋巴结受累。 | **现代儿科骨髓评估变革**：FDG PET-CT 对儿科 cHL 骨髓局灶受累敏感度高于盲穿骨髓活检，多数协作组（EuroNet-PHL / COG）在基线 PET-CT 评估明确时已豁免常规双侧髂骨骨髓活检（除非伴不明原因血象多系减低）。 |
| **A / B 症状** | **A**：无下列全身症状。<br>**B**：具备以下 ≥1 项不明原因全身症状：<br>① 不明原因发热 **> 38.0°C**（连续 ≥3 天或周期性 Pel-Ebstein 热）；<br>② **浸透衣被的夜间盗汗**（Drenching night sweats）；<br>③ 确诊前 6 个月内不明原因**体重减轻 > 10%**。 | *注*：全身皮肤瘙痒（Pruritus）或饮酒后淋巴结疼痛虽具临床提示意义，但**不计入**标准 B 症状分期修饰符。 |
| **巨大纵隔肿块（Mediastinal Bulk）** | **COG / NCCN 儿科标准**：立位后前位（PA）胸片上纵隔肿块最大横径 ÷ 胸廓最大内径（或 T5/T6 椎体水平胸廓内径）即 **MT Ratio ≥ 0.33（≥ 1/3）**。<br>**EuroNet-PHL 标准**：三维影像测算连续肿瘤团块体积 **≥ 200 mL**。 | 巨大纵隔肿块首诊时须高度警惕**气道受压（气管横截面积狭窄）与上腔静脉综合征（SVCS）**——若气管严重受压，活检前**严禁盲目全身麻醉平卧插管**，常需局麻超声引导穿刺或皮质激素短程减压。 |
| **外周大包块（Peripheral Bulk）** | **COG 儿科标准**：纵隔外单个受累淋巴结或融合淋巴结团块最长径 **> 6.0 cm**。 | 与纵隔大包块共同决定 IA/IIA 期患儿是否从低危组上调至中危组。 |

---

## 3. 儿科危险度分层与中期 PET-CT 自适应机制（LR / IR / HR）

儿童青少年霍奇金淋巴瘤总体 5 年总生存率（OS）超过 **95%**，因此现代儿科协作组（**COG**、**EuroNet-PHL-C1/C2**、**NCCN Pediatric HL #64**）的核心设计哲学是 **“基线危险度分层 + 2 周期中期 PET-CT（Deauville 5 分法）反应自适应（Response-Adapted Therapy）”**：对快速早期反应者（RER）豁免放疗或减少化疗周期以保护心肺、甲状腺、乳腺与生育力；对慢速早期反应者（SER）精准强化治疗以防复发。

### 3.1 三大协作组危险度分层对照矩阵（仅供病历原话对照参考）

| 分层档位 | COG（AHOD0431 / AHOD0031 / AHOD1331）与 NCCN Pediatric HL 参考口径 | EuroNet-PHL-C1 / C2 治疗组（Treatment Level）参考口径 | 典型总疗程强度与放疗豁免策略 |
|---|---|---|---|
| **低危（Low Risk, LR）** | **IA 期或 IIA 期**，且同时满足：<br>• 无全身 B 症状；<br>• 无巨大纵隔肿块（MT Ratio < 0.33）且无外周 >6 cm 大包块；<br>• 无 E 结外直接受侵；<br>• 受累淋巴结区 ≤2–3 个（依具体方案）。 | **TL-1（Treatment Level 1）**：<br>**IA 或 IIA 期**，且 **ESR < 30 mm/h**、**最大连续肿瘤体积 < 200 mL**、**无 E 病灶**。 | **2–3 周期轻量化疗**（如 OEPA×2，或 ABVD×2–4 / AVPC×3）。<br>若 iPET2 达 **Deauville 1–3 分（RER）**，绝大多数患儿可**完全豁免放疗**；若 iPET 阳性（SER），补充 1–2 周期化疗（如 COPDAC）或低剂量 ISRT（19.8 Gy）。 |
| **中危（Intermediate Risk, IR）** | 不满足低危且未达高危的所有阶段，典型涵盖：<br>• **IA / IIA 期伴巨大纵隔肿块（MT Ratio ≥ 0.33）或外周 >6 cm 大包块**；<br>• **IAE / IIAE 期**（伴邻近结外直接受侵）；<br>• **IB 期**（及部分中心无大包块的 **IIB 期**）；<br>• **IIIA 期**（无论有无大包块）。 | **TL-2（Treatment Level 2）**：<br>• **IA / IIA 期**伴以下任一风险因子：**ESR ≥ 30 mm/h**、**肿瘤体积 ≥ 200 mL** 或 **E 病灶**；<br>• **IB 期**、无 E 病灶的 **IIB 期**；<br>• 无 E 病灶的 **IIIA 期**。 | **4 周期化疗骨架**（如 COG **ABVE-PC×4**，或 EuroNet **OEPA×2 → COPDAC×2**）。<br>iPET2 达 **Deauville 1–3 分（RER）** 且无残余大包块者可豁免放疗；iPET2 为 **Deauville 4–5 分（SER）** 者进入强化分支（如 DECOPDAC×2 或化疗结束后行 ISRT 19.8–25.5 Gy）。 |
| **高危（High Risk, HR）** | • **IIB 期伴巨大肿块（IIB with bulk）**；<br>• **IIIB 期**；<br>• **IVA 期**；<br>• **IVB 期**。 | **TL-3（Treatment Level 3）**：<br>• **IIEB 期**；<br>• **IIIEA 期、IIIEB 期、IIIB 期**；<br>• **IVA 期、IVB 期**。 | **5–6 周期现代靶向/免疫联合或密集化疗**：<br>• **COG AHOD1331**：**Bv-AVEPC×5**（维布妥昔单抗替代博来霉素，仅 SER 或大纵隔慢反应病灶行 ISRT 21 Gy）；<br>• **SWOG S1826（≥12 岁 III–IV 期）**：**Nivolumab + AVD×6**（<1% 需放疗）；<br>• **EuroNet TL-3**：**OEPA×2 → COPDAC×4 或 DECOPDAC×4**。 |

### 3.2 Deauville 5 分法（5-Point Scale, 5-PS）儿科核医学评估标准
- **1 分**：无任何异常 FDG 摄取（不高于背景组织）；
- **2 分**：病灶残余 FDG 摄取 **≤ 纵隔血池（Mediastinal blood pool）**；
- **3 分**：病灶残余 FDG 摄取 **> 纵隔血池，但 ≤ 正常肝脏背景（Liver physiological uptake）**；
- **4 分**：病灶 FDG 摄取**中度高于正常肝脏**；
- **5 分**：病灶 FDG 摄取**显著高于正常肝脏（通常 > 肝脏 SUVmax 的 2–3 倍）或出现新发 HL 代谢病灶**。
- *儿科特别临床鉴别提示*：儿童青少年化疗/放疗结束后前纵隔极易出现**反应性胸腺增生（Thymic rebound hyperplasia，呈倒 V 字均匀轻度高摄取）**及颈肩部**棕色脂肪（Brown adipose tissue）生理性摄取**，必须由儿童核医学与肿瘤医师鉴别，严禁家长单凭 SUV 数值误判为复发！

---

## 4. 9 大随访指标分组规范（`METRIC_GROUPS` × `METRIC_DEFS` 全量字典）

为完整支撑儿童青少年霍奇金淋巴瘤从**首诊分期 → 中期 PET 自适应评估 → 化疗骨髓与神经安全 → 心肺/甲状腺/生殖与身高远期幸存者（Survivorship）随访**的全周期管理，本工作台严格定义 **9 大指标分组（共 20 项核心指标，含 2 项强制离散散点指标 `chartMode: 'dots'`）**。

> **前端一图秀渲染硬契约**：
> 1. 连续型指标使用 `chartMode: 'curve'`（5 刻度归一化折线，右侧末端标签做碰撞错位防重叠）；
> 2. 等级/分值型离散量表（`DEAUVILLE_SCORE`、`CIPN_GRADE`）必须设置 **`chartMode: 'dots'`**（及 `discrete: true`），在一图秀中**仅绘制独立圆点（discrete dots），严禁画折线连接**！

### 4.1 9 大分组（`METRIC_GROUPS`）总表

```js
const METRIC_GROUPS = [
  { key: 'pet_metabolic', title: '1. PET-CT 代谢活性评估' },
  { key: 'mediastinal_bulk', title: '2. 纵隔与靶病灶负荷' },
  { key: 'inflam_burden', title: '3. 炎症与肿瘤负荷标志物' },
  { key: 'heme_marrow', title: '4. 血液学与骨髓抑制监测' },
  { key: 'lymph_neuro', title: '5. 淋巴免疫与周围神经毒性' },
  { key: 'cardiac_late', title: '6. 心脏远期毒性监测（蒽环/纵隔放疗）' },
  { key: 'pulmonary_late', title: '7. 肺弥散功能监测（博来霉素/纵隔放疗）' },
  { key: 'thyroid_endo', title: '8. 甲状腺与内分泌随访（颈部放疗/PD-1）' },
  { key: 'gonadal_growth', title: '9. 生殖储备与生长发育随访' }
]
```

### 4.2 20 项指标临床定义、参考范围与 5 点趋势/离散散点完整示例

以下 5 点时间轴对齐典型儿科 cHL 全周期随访节点：`T1 首诊基线（2026-01-15）` → `T2 诱导2周期iPET2（2026-03-12）` → `T3 巩固化疗结束（2026-05-20）` → `T4 放疗/结疗后3月（2026-08-18）` → `T5 结疗后6月随访（2026-11-15）`。

#### 第 1 组：PET-CT 代谢活性评估（`pet_metabolic`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `DEAUVILLE_SCORE` | PET-CT Deauville 5 分法评分 | Deauville 5-PS | `分` | `1–3 分`（代谢缓解区间）；`4–5 分`（残余高代谢需核） | **`dots`（离散散点，无连线）** | iPET2（化疗 2 周期后）及结疗 PET 核心反应分层依据，决定 RER 免放疗或 SER 巩固强化；注意鉴别儿童胸腺反跳增生。 | **离散散点示例**：<br>`[5, 4, 2, 2, 1]`（档案 A：基线 5 分 → iPET2 4 分 SER → COPDAC 后 2 分 → ISRT 后 2 分 → 随访 1 分） |
| `PET_SUVMAX` | 病灶最大标准摄取值 | SUVmax | `SUV` | 纵隔血池参考 `≤ 2.0–2.5`；肝脏参考 `2.5–3.5` | `curve` | 定量反映残余淋巴结最高糖酵解活性；须同中心规范血糖与显像时间窗对比，不单独替代 Deauville 分值。 | `[14.8, 4.2, 1.9, 1.6, 1.4]` |

#### 第 2 组：纵隔与靶病灶负荷（`mediastinal_bulk`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点趋势示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `MT_RATIO` | 纵隔胸廓最大横径比 | MT Ratio | `比值` | `< 0.33`（非巨大纵隔肿块）；**`≥ 0.33` 巨大纵隔肿块（Bulky）** | `curve` | 立位 PA 胸片纵隔肿块横径÷胸廓内径；NS-cHL 首诊常见胶原纤维化基质，代谢完全缓解后仍可残留无活性纤维化包块，切勿误判未缓解。 | `[0.39, 0.27, 0.21, 0.18, 0.17]` |
| `MAX_NODAL_DIAM` | 最大靶淋巴结长径 | SPD / Max Nodal Diam | `cm` | `< 1.5 cm`（正常大小区间）；**`> 6.0 cm` 儿科外周大包块阈值** | `curve` | 颈部/锁骨上/腹膜后代表性靶病灶长径（CT/超声复测）；结疗后前 2 年每 3–6 个月颈胸腹盆超声或低剂量影像随访，避免频繁常规 PET-CT 辐射暴露。 | `[7.4, 3.8, 2.2, 1.6, 1.4]` |

#### 第 3 组：炎症与肿瘤负荷标志物（`inflam_burden`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点趋势示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `ESR` | 红细胞沉降率（血沉） | ESR | `mm/h` | 正常 `0–15 mm/h`；EuroNet-PHL 分层切点 **`≥ 30 mm/h`** | `curve` | cHL HRS 细胞分泌 IL-6/TNF-α 等细胞因子驱动的核心全身炎症指标；不仅用于 EuroNet TL-1/TL-2 分层，也是结疗后无辐射随访中最敏感的早期生化复发线索之一。 | `[68, 24, 14, 11, 9]` |
| `LDH` | 血清乳酸脱氢酶 | LDH | `U/L` | 儿童青少年 `120–250 U/L`（各实验室略有差异） | `curve` | 反映淋巴瘤细胞周转速率与全身肿瘤负荷；结疗后每次门诊随访常规复查（第 1–2 年每 3–4 个月）。 | `[386, 232, 198, 185, 176]` |
| `FERRITIN` | 血清铁蛋白 | Ferritin | `ng/mL` | 儿童青少年 `15.0–150.0 ng/mL` | `curve` | cHL 经典急性期反应蛋白及肿瘤微环境巨噬细胞活化指标；治疗有效后由基线高值回落正常，若多次红细胞输注需同步警惕继发铁过载。 | `[420.0, 185.0, 112.0, 86.0, 68.0]` |
| `ALBUMIN` | 血清白蛋白 | ALB | `g/L` | 正常 `38.0–54.0 g/L`；IPS 风险切点 **`< 40.0 g/L`** | `curve` | 反映慢性炎症消耗（IL-6 抑制肝白蛋白合成）与营养状态；首诊低白蛋白随肿瘤控制与营养支持稳步回升。 | `[34.2, 38.6, 41.5, 43.8, 45.2]` |

#### 第 4 组：血液学与骨髓抑制监测（`heme_marrow`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点趋势示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `ANC` | 中性粒细胞绝对值 | ANC | `×10⁹/L` | 正常 `1.50–8.00 ×10⁹/L`；**`< 0.50` 重度粒缺（伴 ≥38.0°C 发热须急诊）** | `curve` | OEPA、ABVE-PC 及 Bv-AVEPC（常规联用 G-CSF 一级预防）期间核心感染防线；开新周期化疗前必须核对血象恢复门槛。 | `[5.40, 0.85, 1.35, 2.68, 3.45]` |
| `PLT` | 血小板计数 | PLT | `×10⁹/L` | 正常 `150–400 ×10⁹/L`；`< 50` 运动/出血防护，`< 20` 输注评估警戒 | `curve` | 环磷酰胺、依托泊苷及大范围受累部位放疗期间骨髓巨核系监测指标。 | `[365, 118, 146, 215, 248]` |
| `HGB` | 血红蛋白 | Hb | `g/L` | 儿童青少年 `115–160 g/L`；`< 105 g/L` 贫血关注，`< 80 g/L` 重度贫血 | `curve` | 首诊常呈细胞因子介导的慢性病性贫血（ACD），化疗期叠加骨髓抑制，结疗后恢复至年龄正常水平。 | `[104, 96, 108, 124, 134]` |

#### 第 5 组：淋巴免疫与周围神经毒性（`lymph_neuro`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `ALC` | 淋巴细胞绝对值 | ALC | `×10⁹/L` | 正常 `1.20–4.00 ×10⁹/L`；IPS 淋巴细胞减少切点 **`< 0.60 ×10⁹/L`** | `curve` | 首诊严重淋巴细胞减少与高肿瘤负荷相关；糖皮质激素、环磷酰胺、放疗及利妥昔单抗（NLPHL）治疗期免疫抑制深，需指导复方新诺明预防肺孢子菌肺炎（PJP）及禁接种减毒活疫苗（结疗后免疫重建满 6–12 个月再由医生评估补种）。 | `[0.92, 0.58, 0.76, 1.34, 1.88]` |
| `CIPN_GRADE` | 周围神经病变分度（CTCAE） | CIPN Grade | `级` | `0 级` 无症状；`1 级` 轻度指趾麻木/腱反射减弱；`2 级` 影响精细动作（扣纽扣/写字）；`≥3 级` 影响行走/足下垂 | **`dots`（离散散点，无连线）** | **长春新碱（Vincristine）/ 长春花碱（Vinblastine）及维布妥昔单抗（Brentuximab vedotin，MMAE 微管毒素）** 特异性剂量限制性毒性（含自主神经性便秘），多在停药后数月逐步逆转。 | **离散散点示例**：<br>`[0, 1, 2, 1, 0]`（档案 B Bv-AVEPC 期间：基线 0 级 → 第 2 周期 1 级指尖麻 → 第 5 周期 2 级写字稍慢 → 停药 3 月回落 1 级 → 6 月完全恢复 0 级） |

#### 第 6 组：心脏远期毒性监测 — 蒽环类与纵隔放疗（`cardiac_late`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点趋势示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `LVEF` | 超声心动图左室射血分数 | LVEF | `%` | 正常 `55%–70%`；**`< 50%` 或较基线绝对下降 `≥ 10%` 提示心肌收缩功能受损** | `curve` | **阿霉素（Doxorubicin）累积剂量（如 OEPA 160 mg/m²、ABVE-PC 200–250 mg/m²）+ 前纵隔放疗（心脏受照剂量）** 是儿童 HL 幸存者远期充血性心力衰竭、瓣膜病与早发冠心病的首要诱因；COG LTFU v6.0 要求按蒽环等效剂量与胸部放疗史每 2–5 年终身随访超声心动图。 | `[66, 64, 62, 63, 64]` |
| `NT_PROBNP` | 氨基末端脑钠肽前体 | NT-proBNP | `pg/mL` | 儿童青少年 `< 125 pg/mL` | `curve` | 心室壁张力与亚临床蒽环类心肌损伤早期血液标志物，与超声心动图（含斑点追踪 GLS 应变）及 QTc 心电图协同监测。 | `[48, 76, 92, 64, 52]` |

#### 第 7 组：肺弥散功能监测 — 博来霉素与纵隔放疗（`pulmonary_late`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点趋势示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `DLCO_PCT` | 肺一氧化碳弥散量占预计值百分比（血红蛋白校正） | DLCO% | `%` | 正常 `≥ 80%`；`< 60%` 或较基线下降 `≥ 20%` 高度警示肺弥散障碍 | `curve` | **博来霉素肺毒性（Bleomycin Pulmonary Toxicity, BPT）与纵隔放疗放射性肺炎/肺纤维化** 最敏感的早期指标（早于胸片与用力肺活量变化）；注意：**既往暴露博来霉素的患儿围手术期麻醉或潜水应避免不必要的高浓度吸氧（FiO₂）**，且终身严格禁烟（含电子烟与二手烟）。 | `[96, 88, 82, 84, 89]` |
| `FVC_PCT` | 用力肺活量占预计值百分比 | FVC% | `%` | 正常 `≥ 80%` | `curve` | 评估巨大纵隔肿块压迫解除后的胸廓扩张恢复及纵隔放疗后限制性通气功能变化。 | `[78, 86, 90, 91, 94]` |

#### 第 8 组：甲状腺与内分泌随访 — 颈部放疗与 PD-1 免疫治疗（`thyroid_endo`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点趋势示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `TSH` | 促甲状腺激素 | TSH | `mIU/L` | 儿童青少年 `0.50–4.50 mIU/L`；`> 4.50` 提示亚临床/原发性甲减，`< 0.10` 警惕免疫性甲亢期 | `curve` | **双侧颈部/锁骨上受累部位放疗（ISRT）后 20%–50% 患儿可在 1–10 年内发生原发性或亚临床甲状腺功能减退**；同时也是 **纳武利尤单抗（Nivolumab）** 最常见的内分泌 irAE。COG LTFU 要求颈部放疗后**每年复查 TSH + FT4 及颈部触诊/超声**（排查辐射相关甲状腺结节与继发甲状腺乳头状癌）。 | `[2.10, 2.35, 2.80, 4.85, 3.60]`（T4 放疗后轻度升高，复查随访） |
| `FT4` | 游离甲状腺素 | FT4 | `pmol/L` | 儿童青少年 `12.0–22.0 pmol/L` | `curve` | 与 TSH 配对判读甲状腺激素真实外周供给水平，保障儿童青少年脑认知、代谢与青春期骨骼发育。 | `[16.8, 16.2, 15.6, 13.4, 15.1]` |

#### 第 9 组：生殖储备与生长发育随访（`gonadal_growth`）

| 指标键名 `key` | 中文名 | 英文缩写 | 单位 | 儿科参考范围 / 临床节点 | 图表模式 | 临床意义与儿科随访要点 | 5 点趋势示例数据（`T1 → T5`） |
|---|---|---|---|---|---|---|---|
| `AMH` | 抗缪勒管激素（女童卵巢储备）/ 抑制素 B | AMH | `ng/mL` | 青春期及育龄女性参考 `1.50–6.50 ng/mL`；`< 1.00 ng/mL` 提示卵巢储备下降 | `curve` | 定量反映原始卵泡池储备；EuroNet-PHL 以达卡巴嗪（COPDAC）替代甲基苄肼后卵巢早衰（POI）发生率显著下降，但高危多周期环磷酰胺（CED 环磷酰胺等效剂量）或盆腔放疗前仍须在**首次化疗前完成生育力保存咨询**（青春期男童精子冻存、青春期女童卵母细胞冻存或儿童卵巢组织冻存评估）。 | `[3.85, 1.42, 1.15, 1.96, 2.74]`（化疗期暂时受抑，结疗后部分恢复） |
| `FSH` | 促卵泡生成素（配对记录 LH） | FSH | `IU/L` | 青春期后基线参考 `1.5–12.4 IU/L`（依性别与 Tanner 分期）；持续 `> 25 IU/L` 警示原发性性腺功能减退 | `curve` | 青春期及青春期后男童生精上皮损伤（Sertoli 细胞受损致 FSH 升高）与女童卵巢功能监测核心指标（卡片背面或明细同步记录 `LH` 数值与 Tanner 分期）。 | `[4.2, 6.8, 9.4, 6.5, 5.1]` |
| `HEIGHT_SDS` | 身高标准差积分（Z-score） | Height SDS | `SD` | 同龄同性别正常范围 `-2.00 至 +2.00 SD` | `curve` | 儿童与生长突增期青少年专属指标：大剂量泼尼松脉冲、全身化疗营养波动、甲减及颈胸椎体照射（椎体终板软骨生长抑制）均可影响终身高，需每 3–6 个月绘制身高/体重生长曲线。 | `[+0.25, +0.18, +0.08, +0.14, +0.22]` |

> **注（分组数量与卡片密度适配建议）**：`METRIC_GROUPS` 严格保持上述 **9 大分组**；前端 `METRIC_DEFS` 可全量纳入以上 **20 项指标**（或每组精选 2 项核心代表共 18–20 项，确保题目点名的 `DEAUVILLE_SCORE`、`PET_SUVMAX`、`MT_RATIO`、`ESR`、`LDH`、`FERRITIN`、`ALBUMIN`、`ANC`、`PLT`、`HGB`、`ALC`、`CIPN_GRADE`、`LVEF`、`DLCO_PCT`、`TSH`、`FT4`、`FSH`、`LH`/`AMH`、`HEIGHT_SDS` 全部可查、可翻转、可在一图秀叠加对比！）。

---

## 5. 代表性儿科与青少年霍奇金淋巴瘤治疗方案全景

工作台「治疗与用药（`treatment`）」模块（顶部+底部双 `add-treatment` 按钮 + `<dialog>` 原生弹窗落库 SQLite）预置以下 **6 大儿科标准治疗方案模板**及毒副反应监测映射：

| 方案代码 | 方案名称与适用人群（指南出处） | 药物组成 / 照射技术 | 标准周期与自适应节点 | 核心累积毒性核算与长期专护要点 |
|---|---|---|---|---|
| `oepa_copdac` | **OEPA / COPDAC-28（或 DECOPDAC-21）**<br>欧洲 EuroNet-PHL-C1/C2 儿科标准无甲基苄肼方案（覆盖 TL-1/2/3） | **OEPA**：长春新碱（Vincristine）+ 依托泊苷（Etoposide）+ 泼尼松（Prednisone）+ 阿霉素（Doxorubicin，40 mg/m²×2/周期）<br>**COPDAC**：环磷酰胺 + 长春新碱 + 泼尼松 + **达卡巴嗪（Dacarbazine）** | 低危：OEPA×2（RER 免放疗，SER 补 COPDAC×1 或 ISRT）；<br>中危：OEPA×2 + COPDAC×2；<br>高危：OEPA×2 + COPDAC×4（或 DECOPDAC×4）。 | • **无博来霉素**（零博来霉素肺毒性）；<br>• **达卡巴嗪替代甲基苄肼**，显著保护男童生育力与女童 AMH；<br>• 重点监测：阿霉素累积剂量 `160 mg/m²`（LVEF）、长春新碱周围神经痛/便秘、大剂量泼尼松血糖血压与情绪波动。 |
| `abve_pc` | **ABVE-PC（联用右雷佐生 Dexrazoxane）**<br>北美 COG 经典剂量密集反应自适应方案（AHOD0031 / AHOD0831） | 阿霉素（Doxorubicin）+ **博来霉素（Bleomycin）** + 长春新碱（Vincristine）+ 依托泊苷（Etoposide）+ 泼尼松（Prednisone）+ 环磷酰胺（Cyclophosphamide），q21d | 中危 3–4 周期，高危 5 周期；第 2 周期后行 iPET2 评估 RER vs SER。 | • 给阿霉素前常规静脉输注 **右雷佐生（Dexrazoxane）** 心脏保护；<br>• 含博来霉素，必须随访 **DLCO%** 并警示高浓度吸氧风险；<br>• 核算环磷酰胺累积等效剂量（CED）与依托泊苷继发髓系肿瘤极低概率长期血象随访。 |
| `bv_avepc` | **Brentuximab vedotin（维布妥昔单抗）+ AVEPC / Bv-AVD**<br>COG AHOD1331 儿科高危 cHL 一线标准（FDA 批准 ≥2 岁高危 cHL） | **维布妥昔单抗（抗 CD30 ADC，1.8 mg/kg）** + 阿霉素 + 长春新碱 + 依托泊苷 + 泼尼松 + 环磷酰胺，q21d（青少年亦可用 **Bv + AVD**） | 高危 IIB（伴大包块）/ IIIB / IV 期共 **5 周期**，常规联合 G-CSF（非格司亭/聚乙二醇化 G-CSF）一级预防粒缺。 | • **彻底剔除博来霉素**，消除 BPT 肺纤维化风险；<br>• 双微管抑制剂（维布妥昔单抗 MMAE + 长春新碱）叠加，需每周期细致评估 **CIPN 周围神经病变（指趾麻木、扣扣子困难、足下垂）** 与粒缺发热（ANC）。 |
| `nivo_avd` | **Nivolumab（纳武利尤单抗）免疫联合方案（N-AVD / Nivo + Bv）**<br>SWOG S1826（≥12 岁 III–IV 期一线新标杆）及 CheckMate 744（儿科 R/R 免化疗桥接） | **N-AVD**：纳武利尤单抗（抗 PD-1）+ 阿霉素 + 长春花碱（Vinblastine）+ 达卡巴嗪，q28d×6 周期；<br>**Nivo + Bv**：复发/难治儿科 cHL 免疫+ADC 无传统细胞毒诱导。 | 初治 ≥12 岁 III–IV 期 6 周期（S1826 中 **<1% 患者需巩固放疗**）；复发难治 4 周期诱导评估反应。 | • 无博来霉素、无烷化剂且几乎免除放疗；<br>• 重点监测 **免疫相关不良事件（irAEs）**：每周期查 **TSH/FT4**（免疫性甲炎/甲减）、ALT/AST（免疫性肝炎）、干咳气促（免疫性肺炎）及腹泻（免疫性结肠炎）。 |
| `abvd` | **ABVD 方案**<br>青春期晚期（Post-pubertal）及年轻成人局限期/中危常用方案 | 阿霉素（Adriamycin）+ **博来霉素（Bleomycin）** + 长春花碱（Vinblastine）+ 达卡巴嗪（Dacarbazine），d1 & d15 / q28d | 低危 2–4 周期，中高危 4–6 周期（iPET2 若阴性，成人/大龄青少年常在后 4 周期降阶梯为去博来霉素的 **AVD**，即 RATHL 策略）。 | • **零烷化剂**，男女生育力保留极佳；<br>• 核心关注阿霉素累积剂量（LVEF）与博来霉素肺毒性（DLCO%，若 iPET2 阴性及时与主诊医生确认是否按方案转为 AVD）。 |
| `isrt_proton` | **儿科受累部位放疗（ISRT） / 质子放疗（Proton Therapy）**<br>iPET2 慢反应（SER）或残余活性病灶巩固治疗 | 现代三维适形调强 **ISRT**、深吸气屏气（DIBH）或**笔形束扫描质子放疗（PBS Proton）**，替代历史扩大野（斗篷野 Mantle field） | 儿科标准低剂量：**19.8–21.0 Gy**（每次 1.5–1.8 Gy，约 11–14 次），残余 PET 阳性区局部推量至 **25.5–30.0 Gy**。 | • 剂量仅为历史成人剂量的 50%–65%，显著保护发育中骨骼与脏器；<br>• **长期幸存者筛查铁律（COG LTFU v6.0）**：① 颈部受照每年查 TSH/FT4 + 甲状腺超声；② 胸部/腋窝受照女童自放疗后 8 年或满 25 岁（取较晚者）起**每年乳腺 MRI + 钼靶筛查**；③ 纵隔受照定期复查血脂血压与超声心动图。 |

---

## 6. 精准临床试验入排粗筛规则与真实试验样本（`globalThis.TRIAL_MATCH`）

### 6.1 6 项结构化粗筛规则（完全对齐 `scripts/check-trial-matching.mjs` 与 `test/trial-match.test.mjs`）

`public/trial-match.js`（自 `prototypes/v0.1/trial-match.js` 定点同步）必须挂载到 `globalThis.TRIAL_MATCH = { items, summarize, score }`，满足 ESM `import '../public/trial-match.js'` 单测断言，并严格执行以下 **6 条规则**：

1. **规则 1（硬性条件 `hard: true`）—— 疾病谱相关性校验**：
   - 匹配正则 `RELEVANT`：`/hodgkin|reed[-\s]?sternberg|\bchl\b|\bnlphl\b|\bnlpbl\b|cd30\+?\s*lymphoma|brentuximab|oepa|copdac|abve[-\s]?pc|霍奇金|芦可替尼.*霍奇金|维布妥昔/i`（或快照显式标记 `isPedHlSpecific === true`）。
   - 若标题与 `conditions` 均不命中霍奇金淋巴瘤词条，标记 `state: '✕', hard: true`。
2. **规则 2（硬性红线 `hard: true`）—— 健康志愿者与预防性疫苗硬性排除**：
   - 只要满足以下任一条件：
     - `facts.healthyVolunteers === true`；
     - 标题或适应症匹配 `/healthy\s+(volunteer|participant|subject|child|adolescent|adult)s?|健康(人群|志愿者|受试者|儿童)/i`；
     - 标题或干预含疫苗词条 `/vaccin|疫苗/i` 且含 `/immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i`（且非明确淋巴瘤治疗性肿瘤疫苗）。
   - **强制动作**：追加 `{ state: '✕', hard: true, label: '受试人群为霍奇金淋巴瘤患者（非健康志愿者 / 预防性疫苗试验）', ... }`，`summarize()` 检测到任意 `hard && state === '✕'` 时，**立即返回 `{ pct: 0, tier: '硬性条件不满足', ... }`**！
3. **规则 3 —— 儿科与青少年年龄段覆盖对照（Pediatric / Adolescent Age Eligibility）**：
   - 若患者档案填写了 `ageYears`（如 14 岁）且试验快照具备结构化 `minAgeYears` / `maxAgeYears`（或标题/人群明确标注 `Pediatric` / `Children` / `Adolescent` / `≥12 years`）：在年龄窗内判 `state: '✓'`，明确超出年龄上下限（如仅收 `≥18 岁` 成人且不收青少年）判 `state: '✕'`；若快照未结构化提供年龄上下限，判 `state: '?'`（待确认，不进分母）。
4. **规则 4 —— 病理分型与治疗线序情景对照（严守 T2d：不将“药物靶点”列作 `cat`）**：
   - 按建档情景偏好 `prefs.scenario` 对照（`newly_diagnosed_lr_ir` 初治低/中危 cHL、`newly_diagnosed_hr` 初治高危 III–IV 期 cHL、`relapsed_refractory` 复发/难治 cHL、`nlphl_cd20` 结节性淋巴细胞为主型 NLPHL）：命中对应情景关键词判 `'✓'`，明确冲突（如初治患者对照仅收复发难治 R/R 试验）判 `'✕'`，摘要未写明则判 `'?'`（待确认，需核方案原文）。
   - **门禁红线 T2d**：判据对象的 `cat` 字段严禁写 `'研究靶点'` 或含 `'靶点'` 字样！
5. **规则 5 —— 研究类型与研究中心地区偏好（`prefs.type` & `prefs.region`）**：
   - 对照 `INTERVENTIONAL`（干预性）vs `OBSERVATIONAL`（观察性）；若用户选择优先中国中心（`prefs.region === 'china'`），对照 `facts.hasChinaSite`（`true → '✓'`，`false → '✕'`）。
6. **规则 6（固定第三态 `state: '?'`）—— 实时招募状态与心肺骨髓器官入排待核**：
   - 始终压入一条 `state: '?'` 项：说明快照登记状态（如 `RECRUITING`）**一律未核实**，且具体入排细则（如基线 LVEF ≥ 50%、DLCO ≥ 60%、ANC ≥ 1.0×10⁹/L、既往蒽环/博来霉素暴露上限）条目无法结构化替代人工审核，**标为待确认，需核方案原文，不计入已对照分母**。
   - **T2b / T2c 计分与卡片文案硬规则**：
     - 仅统计 `state === '✓'` 或 `state === '✕'` 的条目作为已对照分母 `checked`；
     - 若存在 `hard && state === '✕'` → `pct = 0, tier = '硬性条件不满足'`；
     - 否则若 **`checked < 2`** → **`pct = null, tier = '需补充信息'`**（严禁在可对照项不足 2 项时输出百分数！）；
     - 否则 `pct = Math.round((matched / checked) * 100)`，档位词使用 35 号 v3 标准词：**`'字段都对得上'`** / **`'部分对得上'`** / **`'需补充信息'`**；
     - UI 卡片必须同时呈现 **`.tc-score`「登记字段符合度」百分数方块**、**`${matched} / ${checked} 项对得上` 分母行**，以及声明句 **「不是入组资格，也不代表效果 · 登记状态未核实，以官方登记页为准 · 快照 2026-11-26」**。

### 6.2 内置代表性儿童青少年霍奇金淋巴瘤临床试验样本（供 `demo-data.js` 与离线快照基准使用）

| NCT 编号 | 真实研究标题与核心设计 | 分期 / 类型 | 覆盖人群与情景 | 中国/国际中心 |
|---|---|---|---|---|
| `NCT05675410` | **COG AHOD2131**：维布妥昔单抗联合纳武利尤单抗（Bv + Nivo）用于儿童与年轻成人早期（I–II 期）经典型霍奇金淋巴瘤中期 PET 反应自适应 III 期随机研究 | Phase 3 · `INTERVENTIONAL` | 5–30 岁初治 I–II 期 cHL（探索免传统化疗/免放疗免疫靶向组合） | 国际多中心（北美/澳新协作组） |
| `NCT02166463` | **COG AHOD1331**：维布妥昔单抗联合 AVEPC（Bv-AVEPC）对比标准 ABVE-PC 一线治疗儿童青少年高危霍奇金淋巴瘤的 III 期随机对照试验 | Phase 3 · `INTERVENTIONAL` | 2–21 岁初治高危 cHL（IIB 伴大包块、IIIB、IVA、IVB） | 国际多中心 |
| `NCT03907488` | **SWOG S1826**：纳武利尤单抗 + AVD（N-AVD）对比维布妥昔单抗 + AVD（Bv-AVD）治疗 ≥12 岁青少年及成人初治晚期（III–IV 期）经典型霍奇金淋巴瘤 III 期研究 | Phase 3 · `INTERVENTIONAL` | ≥12 岁青少年及成人初治 III–IV 期 cHL | 国际多中心 |
| `NCT02684708` | **EuroNet-PHL-C2**：儿童与青少年经典型霍奇金淋巴瘤中期 FDG-PET 反应自适应强化化疗（COPDAC-28 vs DECOPDAC-21）以减少放疗应用的国际多中心试验 | Phase 3 · `INTERVENTIONAL` | <18–25 岁初治中危（TL-2）与高危（TL-3）cHL | 欧洲及国际儿童淋巴瘤协作组 |
| `NCT02927769` | **CheckMate 744**：纳武利尤单抗联合维布妥昔单抗风险分层、反应自适应挽救治疗儿童、青少年及年轻成人复发/难治经典型霍奇金淋巴瘤 II 期研究 | Phase 2 · `INTERVENTIONAL` | 5–30 岁首次复发或难治 cHL（免高剂量细胞毒化疗桥接自体移植/巩固） | 国际多中心 |
| `NCT05253495` / 中国儿童青少年 HL 队列 | 替雷利珠单抗 / 信迪利单抗或维布妥昔单抗联合方案治疗中国儿童青少年复发难治或高危经典型霍奇金淋巴瘤及抗 CD30 CAR-T 临床探索研究 | Phase 2 · `INTERVENTIONAL` | 儿童青少年高危或复发/难治 CD30+ cHL（`hasChinaSite: true`） | 中国多中心（北京/广州/上海/天津儿童血液肿瘤中心） |

---

## 7. 双演示患儿档案与 SQLite Schema 防踩坑指南（供 `@pedhl-builder` 直接建模）

### 7.1 内置双演示患儿档案（100% 合成虚构示例，覆盖高低危、放疗与免疫靶向全场景）

1. **档案 A（林知夏 · 14 岁女童 · 青春期 Tanner IV）—— NS-cHL IIA 期伴巨大纵隔肿块 · EuroNet-PHL 反应自适应 + 低剂量 ISRT 随访**：
   - **病历原话摘录**：右颈部、右锁骨上及前纵隔结节硬化型经典型霍奇金淋巴瘤（NS-cHL，CD30+、CD15+、PAX5 弱+、CD20-、EBER-），Ann Arbor IIA 期伴巨大纵隔肿块（基线立位胸片 MT Ratio `0.39`，最大团块 `7.4 cm`，无 B 症状，基线 ESR `68 mm/h`），主诊团队归入中危组（EuroNet TL-2）。
   - **治疗与随访时间轴**：完成 `OEPA × 2` 周期诱导 → 中期 PET-CT（iPET2）评估 `Deauville 4 分`（前纵隔局部残余 SUVmax `4.2`，慢速早期反应 SER）→ 序贯完成 `COPDAC-28 × 2` 周期巩固化疗（PET 复查降为 `Deauville 2 分`）→ 前纵隔及右锁骨上受累部位深吸气屏气低剂量放疗 `ISRT 19.8 Gy / 11f`。
   - **当前随访重点**：结疗后 6 个月门诊复查，追踪 `TSH`（放疗后一度轻度升至 `4.85 mIU/L` 后回落 `3.60 mIU/L`）与 `FT4`、超声心动图 `LVEF 64%`、卵巢储备 `AMH 2.74 ng/mL` 回升，以及远期乳腺与甲状腺防癌随访日历。
2. **档案 B（周翊然 · 16 岁青少年男孩）—— NS-cHL IVB 期（伴双肺结节与盗汗发热）· Bv-AVEPC 一线靶向化疗 RER 免放疗随访**：
   - **病历原话摘录**：左颈部、纵隔、脾门及双肺多发结节受累经典型霍奇金淋巴瘤（NS-cHL，CD30 强+、9p24.1 增益），Ann Arbor IVB 期（发病前持续 38.5°C 午后发热与夜间盗汗，MT Ratio `0.30`），主诊团队归入高危组（HR）。化疗前已完成青春期精子冷冻保存。
   - **治疗与随访时间轴**：采用 COG AHOD1331 标准方案 **维布妥昔单抗 + AVEPC（Bv-AVEPC）× 5 周期**（联合右雷佐生心脏保护与聚乙二醇化 G-CSF 一级预防粒缺，全程无博来霉素）→ 第 2 周期后 iPET2 即达 `Deauville 2 分`（SUVmax `1.8`，快速早期反应 RER）→ 完成 5 周期后结疗 PET `Deauville 1 分`，按主诊医嘱**完全豁免巩固放疗**。
   - **当前随访重点**：追踪长春新碱+维布妥昔单抗致 2 级指尖麻木（`CIPN_GRADE` 由 `2 级` 恢复至 `0 级`）、淋巴细胞免疫重建 `ALC`（停用复方新诺明 PJP 预防与灭活疫苗补种评估）、`LVEF 65%`、`FSH 5.1 IU/L` 与身高追赶生长 `HEIGHT_SDS +0.32 SD`。

### 7.2 SQLite 专病表推荐结构与门禁禁词避坑对照（关键！）

> **门禁告警（必读）**：
> 1. `scripts/check-schema-words.mjs` 会扫描 `schema/*.sql` 所有列名，命中 `/\bdiagnosis\b/i`、`/\brisk_level\b/i`、`/\bactivity_score\b/i`、`/\bgrade\b/i`、`/\bstaging?\b/i`、`/\bline_of_treatment\b/i`、`/\befficacy\b/i`、`/\bresponse_status\b/i`、`/\bmrd\b/i`、`/\bprognosis\b/i` 任一即报 FAIL！
> 2. `scripts/check-wording.mjs` 会扫描 `prototypes/`、`lib/`、`public/`，命中 `/(?:diagnosis|riskLevel|risk_level|severity|severityLevel|judgment|conclusion|verdict)\s*[:=]/i` 即报 FAIL！
> 3. **严禁残留底本词条**：`cns-cancer`（IDH1/2、1p/19q、MGMT、Vorasidenib、RANO、FLAIR_AREA、胶质瘤、脑膜瘤、小脑宝 CNSPal）与 `west-syndrome`（婴儿痉挛、氨己烯酸、ACTH、BASED_EEG_SCORE、小痉宝 WestPal）在 `schema/`、`lib/`、`public/`、`prototypes/`、`dsh/`、`src/` 中必须 **0 命中**！

| 易踩雷禁用列名 / JS 键名 | 合规替代列名（SQL） | 合规替代键名（JS） | 用途说明 |
|---|---|---|---|
| ~~`diagnosis`~~ / ~~`staging`~~ | `histology_subtype_verbatim TEXT`, `ann_arbor_code TEXT` | `histologyVerbatim`, `annArborCode` | 原话照录病理亚型（NS-cHL/MC-cHL/NLPHL）与 Ann Arbor 期别代码（如 `'IIA'`、`'IVB'`） |
| ~~`risk_level`~~ / ~~`riskLevel`~~ | `cohort_tier_verbatim TEXT` | `cohortTierVerbatim` | 原话照录主诊团队确认的治疗组别（如 `'中危组（EuroNet TL-2 · 病历原话）'`） |
| ~~`response_status`~~ / ~~`efficacy`~~ | `deauville_score INTEGER`, `pet_note_verbatim TEXT` | `deauvilleScore`, `petNoteVerbatim` | 核医学科 PET-CT Deauville 1–5 分与医生原话摘录 |
| ~~`cipn_grade`~~ / ~~`severity`~~ | `neuro_symptom_scale INTEGER` | `cipnScale`（指标 `key: 'CIPN_GRADE'` 字符串值合法，勿作 SQL 列名 `grade`） | 注意 SQL 列名勿含单词 `grade`，用 `neuro_symptom_scale` 或 `ctcae_level_num` |

推荐核心专病 SQLite 表清单（写入 `schema/0001_initial.sql` 与 `schema/schema.sql`，并同步更新 `schema/freeze-contract.md` 的 SHA-256）：
1. `patient_profiles`：患儿基础信息、年龄、Tanner 分期备注、基线主诊原话与行动计划原话（`action_plan_verbatim`）；
2. `pedhl_pathology_ann_arbor`：活检部位、WHO-HAEM5 亚型原话（`histology_subtype_verbatim`）、CD30/CD15/PAX5/CD20/EBER 表型文本、Ann Arbor 代码（`ann_arbor_code`）、A/B 症状标记、MT Ratio 基线值、外周最大径、主诊分层原话（`cohort_tier_verbatim`）；
3. `pet_ct_deauville_logs`：基线 PET、中期 iPET2、结疗 PET 日期、`deauville_score`（1–5）、`suvmax_val`、`mt_ratio_val`、核医学与临床原话（`pet_note_verbatim`）；
4. `treatment_courses`：OEPA、COPDAC、ABVE-PC、Bv-AVEPC、Nivo-AVD、ABVD、ISRT/质子放疗记录（含阿霉素累积 `mg/m²`、博来霉素暴露标记、放疗部位与 `Gy/f` 备注，支持顶/底 `+ 添加治疗记录` 弹窗写入）；
5. `lab_metric_logs`：承载 9 大分组全部连续与离散指标时间序列（`metric_key`、`observed_on`、`care_phase`、`numeric_value`、`unit`、`ref_low`、`ref_high`、`org_name`）；
6. `late_effects_survivorship_logs`：超声心动图（`LVEF`）、肺弥散功能（`DLCO%`）、甲状腺（`TSH`/`FT4`/颈部超声）、生殖生育力保存（精子/卵子/卵巢组织冻存咨询、`AMH`/`FSH`/`LH`）及疫苗补种/乳腺筛查随访台账；
7. `symptom_diary_entries` & `private_notes`：发热/盗汗/指趾麻木日常记录与严格隔离的私密心情笔记（复诊导出默认排除私密区）。
