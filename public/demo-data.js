/* 儿童青少年霍奇金淋巴瘤（Pediatric Hodgkin Lymphoma · 小童霍宝 PedHlPal · NCCN #64）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互演示与单元测试；
 * 档案 A（林知夏）：14 岁女童，NS-cHL IIA 期伴巨大纵隔肿块（MT Ratio 0.39），OEPA×2 → iPET2 Deauville 4 分（SER）→ COPDAC-28×2 + ISRT 19.8 Gy；
 * 档案 B（周翊然）：16 岁男孩，NS-cHL IVB 期高危（伴双肺结节与 B 症状），Bv-AVEPC×5，iPET2 Deauville 2 分（RER）豁免放疗。
 */
;(function (global) {
  'use strict'

  var METRIC_GROUPS = [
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

  var METRIC_DEFS = [
    {
      key: 'DEAUVILLE_SCORE', title: 'PET-CT Deauville 5 分法评分', shortTitle: 'Deauville 评分',
      category: 'pet_metabolic', catTitle: '1. PET-CT 代谢活性评估',
      unit: '分', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs',
      color: '#2b5f8e', ctcaeTerm: null,
      refNote: '1–3 分多归为代谢缓解（RER）；4–5 分需核残余高代谢。儿童前纵隔易见反应性胸腺反跳增生，须由核医学与主诊医师鉴别（仅画离散散点）'
    },
    {
      key: 'PET_SUVMAX', title: '病灶最大标准摄取值（SUVmax）', shortTitle: 'SUVmax',
      category: 'pet_metabolic', catTitle: '1. PET-CT 代谢活性评估',
      unit: 'SUV', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#3c77ab', ctcaeTerm: null,
      refNote: '纵隔血池参考 ≤2.0–2.5，肝脏参考 2.5–3.5；须同中心规范血糖与显像时间窗对比'
    },
    {
      key: 'MT_RATIO', title: '纵隔胸廓最大横径比（MT Ratio）', shortTitle: '纵隔 MT Ratio',
      category: 'mediastinal_bulk', catTitle: '2. 纵隔与靶病灶负荷',
      unit: '比值', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#1f6f78', ctcaeTerm: null,
      refNote: '<0.33 非巨大纵隔肿块；≥0.33 为 COG 儿科巨大纵隔肿块阈值。NS-cHL 结疗后常残留无活性纤维化包块'
    },
    {
      key: 'MAX_NODAL_DIAM', title: '最大靶淋巴结长径', shortTitle: '最大淋巴结长径',
      category: 'mediastinal_bulk', catTitle: '2. 纵隔与靶病灶负荷',
      unit: 'cm', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#2d8a8a', ctcaeTerm: null,
      refNote: '<1.5 cm 正常大小区间；>6.0 cm 为儿科外周大包块阈值'
    },
    {
      key: 'ESR', title: '红细胞沉降率（血沉 ESR）', shortTitle: '血沉 ESR',
      category: 'inflam_burden', catTitle: '3. 炎症与肿瘤负荷标志物',
      unit: 'mm/h', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#b45309', ctcaeTerm: null,
      refNote: '正常 0–15 mm/h；EuroNet-PHL 分层切点 ≥30 mm/h，也是无辐射随访中最敏感的炎症线索之一'
    },
    {
      key: 'LDH', title: '血清乳酸脱氢酶（LDH）', shortTitle: '乳酸脱氢酶 LDH',
      category: 'inflam_burden', catTitle: '3. 炎症与肿瘤负荷标志物',
      unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#c26d1f', ctcaeTerm: null,
      refNote: '儿童青少年参考 120–250 U/L；结疗后前 2 年每 3–4 个月常规复查'
    },
    {
      key: 'FERRITIN', title: '血清铁蛋白（Ferritin）', shortTitle: '铁蛋白',
      category: 'inflam_burden', catTitle: '3. 炎症与肿瘤负荷标志物',
      unit: 'ng/mL', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#9a5b13', ctcaeTerm: null,
      refNote: '儿童青少年参考 15–150 ng/mL；cHL 急性期反应蛋白，有效治疗后由高值回落'
    },
    {
      key: 'ALBUMIN', title: '血清白蛋白（ALB）', shortTitle: '白蛋白 ALB',
      category: 'inflam_burden', catTitle: '3. 炎症与肿瘤负荷标志物',
      unit: 'g/L', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#4f7a65', ctcaeTerm: '低白蛋白血症',
      refNote: '正常 38.0–54.0 g/L；<40.0 g/L 为全身炎症消耗参考切点'
    },
    {
      key: 'ANC', title: '中性粒细胞绝对值（ANC）', shortTitle: '中性粒 ANC',
      category: 'heme_marrow', catTitle: '4. 血液学与骨髓抑制监测',
      unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#2d7d6b', ctcaeTerm: '中性粒细胞计数降低',
      refNote: '正常 1.50–8.00 ×10⁹/L；<0.50 重度粒缺（伴 ≥38.0°C 发热须立即急诊）'
    },
    {
      key: 'PLT', title: '血小板计数（PLT）', shortTitle: '血小板 PLT',
      category: 'heme_marrow', catTitle: '4. 血液学与骨髓抑制监测',
      unit: '×10⁹/L', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#5b5ea6', ctcaeTerm: '血小板计数降低',
      refNote: '正常 150–400 ×10⁹/L；<50 需出血防护，开新周期化疗前核对恢复门槛'
    },
    {
      key: 'HGB', title: '血红蛋白（Hb）', shortTitle: '血红蛋白 Hb',
      category: 'heme_marrow', catTitle: '4. 血液学与骨髓抑制监测',
      unit: 'g/L', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#a84458', ctcaeTerm: '贫血',
      refNote: '儿童青少年 115–160 g/L；<80 g/L 为重度贫血警戒线'
    },
    {
      key: 'ALC', title: '淋巴细胞绝对值（ALC）', shortTitle: '淋巴细胞 ALC',
      category: 'lymph_neuro', catTitle: '5. 淋巴免疫与周围神经毒性',
      unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#3b7a8c', ctcaeTerm: '淋巴细胞计数降低',
      refNote: '正常 1.20–4.00 ×10⁹/L；免疫抑制期注意 PJP 预防及禁接种减毒活疫苗'
    },
    {
      key: 'CIPN_GRADE', title: '周围神经病变分度（CTCAE）', shortTitle: '周围神经 CIPN',
      category: 'lymph_neuro', catTitle: '5. 淋巴免疫与周围神经毒性',
      unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs',
      color: '#c05621', ctcaeTerm: '外周感觉/运动神经病变',
      refNote: '0 无症状 · 1 轻度指趾麻木 · 2 影响精细动作（扣扣子/写字） · ≥3 影响行走或足下垂（仅画离散散点）'
    },
    {
      key: 'LVEF', title: '超声心动图左室射血分数（LVEF）', shortTitle: '心功能 LVEF',
      category: 'cardiac_late', catTitle: '6. 心脏远期毒性监测（蒽环/纵隔放疗）',
      unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs',
      color: '#b8324f', ctcaeTerm: '左心室射血分数降低',
      refNote: '正常 55%–70%；<50% 或较基线下降 ≥10% 提示心肌收缩受损，COG LTFU 要求长期复查'
    },
    {
      key: 'NT_PROBNP', title: '氨基末端脑钠肽前体（NT-proBNP）', shortTitle: 'NT-proBNP',
      category: 'cardiac_late', catTitle: '6. 心脏远期毒性监测（蒽环/纵隔放疗）',
      unit: 'pg/mL', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#9c4260', ctcaeTerm: null,
      refNote: '儿童青少年参考 <125 pg/mL；协同超声心动图监测亚临床蒽环心肌负荷'
    },
    {
      key: 'DLCO_PCT', title: '肺一氧化碳弥散量占预计值（DLCO%）', shortTitle: '肺弥散 DLCO%',
      category: 'pulmonary_late', catTitle: '7. 肺弥散功能监测（博来霉素/纵隔放疗）',
      unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs',
      color: '#2563eb', ctcaeTerm: '一氧化碳弥散量降低',
      refNote: '正常 ≥80%；<60% 或下降 ≥20% 警示肺弥散障碍。暴露博来霉素者麻醉避免高浓度吸氧（FiO₂）'
    },
    {
      key: 'FVC_PCT', title: '用力肺活量占预计值（FVC%）', shortTitle: '肺活量 FVC%',
      category: 'pulmonary_late', catTitle: '7. 肺弥散功能监测（博来霉素/纵隔放疗）',
      unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs',
      color: '#4f83cc', ctcaeTerm: null,
      refNote: '正常 ≥80%；反映巨大纵隔肿块缓解后胸廓扩张恢复及纵隔放疗后通气功能'
    },
    {
      key: 'TSH', title: '促甲状腺激素（TSH）', shortTitle: '促甲素 TSH',
      category: 'thyroid_endo', catTitle: '8. 甲状腺与内分泌随访（颈部放疗/PD-1）',
      unit: 'mIU/L', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#6d5aa6', ctcaeTerm: '甲状腺功能减退症',
      refNote: '儿童青少年 0.50–4.50 mIU/L；颈部 ISRT 或 PD-1 治疗后每年必查 TSH + FT4 及甲状腺超声'
    },
    {
      key: 'FT4', title: '游离甲状腺素（FT4）', shortTitle: '游离 T4',
      category: 'thyroid_endo', catTitle: '8. 甲状腺与内分泌随访（颈部放疗/PD-1）',
      unit: 'pmol/L', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#8470bd', ctcaeTerm: null,
      refNote: '儿童青少年参考 12.0–22.0 pmol/L；与 TSH 配对评估甲状腺外周激素水平'
    },
    {
      key: 'AMH', title: '抗缪勒管激素（AMH）', shortTitle: 'AMH 储备',
      category: 'gonadal_growth', catTitle: '9. 生殖储备与生长发育随访',
      unit: 'ng/mL', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#a855f7', ctcaeTerm: null,
      refNote: '青春期及育龄女性参考 1.50–6.50 ng/mL；化疗期可暂时受抑，结疗后随访恢复情况'
    },
    {
      key: 'FSH', title: '促卵泡生成素（FSH · 配对 LH）', shortTitle: 'FSH',
      category: 'gonadal_growth', catTitle: '9. 生殖储备与生长发育随访',
      unit: 'IU/L', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#7e3af2', ctcaeTerm: null,
      refNote: '青春期后基线参考 1.5–12.4 IU/L；持续 >25 IU/L 警示原发性性腺功能减退'
    },
    {
      key: 'HEIGHT_SDS', title: '身高标准差积分（Height SDS）', shortTitle: '身高 SDS',
      category: 'gonadal_growth', catTitle: '9. 生殖储备与生长发育随访',
      unit: 'SD', decimals: 2, chartMode: 'curve', changeMode: 'abs',
      color: '#059669', ctcaeTerm: null,
      refNote: '同龄同性别正常范围 -2.00 至 +2.00 SD；每 3–6 个月追踪生长曲线'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-26',
    source: 'ClinicalTrials.gov API v2',
    total: 6,
    recruiting: 3,
    chinaCount: 1,
    honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页与主诊医生核实；健康人群/预防性疫苗试验已做硬性排除。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT05675410',
      nctId: 'NCT05675410',
      title: 'COG AHOD2131：维布妥昔单抗联合纳武利尤单抗（Bv + Nivo）用于儿童与年轻成人早期（I–II 期）cHL 中期 PET 自适应 III 期研究',
      fullTitle: 'A Phase 3 Study of Brentuximab Vedotin and Nivolumab for Early-Stage Classic Hodgkin Lymphoma (AHOD2131)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Classic Hodgkin Lymphoma', 'Early Stage Hodgkin Lymphoma'],
      interventions: ['Brentuximab Vedotin', 'Nivolumab', 'ABVD', 'ISRT'],
      countries: ['United States', 'Canada', 'Australia', 'New Zealand'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedHlSpecific: true,
      purposeSummary: '探索 5–30 岁初治 I–II 期 cHL 患儿在 2 周期化疗后，依据中期 PET 反应引入 Bv + Nivo 以进一步减少传统化疗与放疗暴露。',
      routeSummary: '静脉输注（Bv + Nivo）± 标准诱导化疗',
      regimenSummary: 'iPET2 阴性者有机会豁免巩固放疗，降低远期心肺与甲状腺毒性。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05675410',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-26'
    },
    {
      recordId: 'CTGOV:NCT02166463',
      nctId: 'NCT02166463',
      title: 'COG AHOD1331：维布妥昔单抗联合 AVEPC（Bv-AVEPC）对比标准 ABVE-PC 一线治疗儿童高危霍奇金淋巴瘤 III 期研究',
      fullTitle: 'Brentuximab Vedotin With Combination Chemotherapy in Treating Children and Younger Patients With High-Risk Hodgkin Lymphoma (AHOD1331)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE3'],
      conditions: ['High-Risk Classic Hodgkin Lymphoma', 'Pediatric Hodgkin Lymphoma'],
      interventions: ['Brentuximab Vedotin', 'Doxorubicin', 'Vincristine', 'Etoposide', 'Prednisone', 'Cyclophosphamide'],
      countries: ['United States', 'Canada', 'Australia'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedHlSpecific: true,
      purposeSummary: '确立 Bv-AVEPC 在 2–21 岁初治高危（IIB 伴大包块、IIIB、IVA/IVB 期）cHL 中的无事件生存优势并剔除博来霉素。',
      routeSummary: '静脉输注（每 21 天 1 周期，共 5 周期 + G-CSF）',
      regimenSummary: '第 2 周期后行 iPET2 评估 RER vs SER，仅慢反应或大纵隔残余病灶行 ISRT 21 Gy。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02166463',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-26'
    },
    {
      recordId: 'CTGOV:NCT03907488',
      nctId: 'NCT03907488',
      title: 'SWOG S1826：纳武利尤单抗 + AVD（N-AVD）对比维布妥昔单抗 + AVD 治疗 ≥12 岁初治 III–IV 期 cHL 的 III 期研究',
      fullTitle: 'Nivolumab + AVD vs Brentuximab Vedotin + AVD in Treating Patients With Stage III or Stage IV Classic Hodgkin Lymphoma (S1826)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Stage III Classic Hodgkin Lymphoma', 'Stage IV Classic Hodgkin Lymphoma'],
      interventions: ['Nivolumab', 'Brentuximab Vedotin', 'Doxorubicin', 'Vinblastine', 'Dacarbazine'],
      countries: ['United States', 'Canada'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedHlSpecific: true,
      purposeSummary: '对比 ≥12 岁青少年及成人初治晚期 cHL 接受 N-AVD 与 Bv-AVD 的无进展生存与耐受性（N-AVD 组 <1% 需巩固放疗）。',
      routeSummary: '静脉输注（每 28 天 1 周期，共 6 周期）',
      regimenSummary: '无博来霉素、无烷化剂且几乎免除放疗，须每周期监测 TSH/FT4 等免疫相关不良事件。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03907488',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-26'
    },
    {
      recordId: 'CTGOV:NCT02684708',
      nctId: 'NCT02684708',
      title: 'EuroNet-PHL-C2：儿童青少年 cHL 中期 PET 反应自适应强化化疗（COPDAC-28 vs DECOPDAC-21）国际多中心研究',
      fullTitle: 'Second International Inter-Group Study for Classical Hodgkin Lymphoma in Children and Adolescents (EuroNet-PHL-C2)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Classical Hodgkin Lymphoma', 'Children and Adolescents'],
      interventions: ['OEPA', 'COPDAC-28', 'DECOPDAC-21', 'Radiotherapy'],
      countries: ['Germany', 'United Kingdom', 'France', 'Italy', 'Spain', 'Australia'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedHlSpecific: true,
      purposeSummary: '验证 OEPA×2 诱导后依据 iPET2 分流至 COPDAC-28 或 DECOPDAC-21，在中高危患儿中进一步降低放疗比例。',
      routeSummary: '口服泼尼松 + 静脉化疗方案',
      regimenSummary: '以达卡巴嗪替代甲基苄肼，显著保护男女患儿远期生育力。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02684708',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-26'
    },
    {
      recordId: 'CTGOV:NCT02927769',
      nctId: 'NCT02927769',
      title: 'CheckMate 744：纳武利尤单抗联合维布妥昔单抗风险分层挽救治疗儿童及年轻成人复发/难治 cHL II 期研究',
      fullTitle: 'Study of Nivolumab Plus Brentuximab Vedotin in Children, Adolescents, and Young Adults With Relapsed or Refractory cHL (CheckMate 744)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Relapsed Hodgkin Lymphoma', 'Refractory Hodgkin Lymphoma'],
      interventions: ['Nivolumab', 'Brentuximab Vedotin', 'Bendamustine'],
      countries: ['United States', 'United Kingdom', 'France', 'Germany', 'Italy'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedHlSpecific: true,
      purposeSummary: '评估 5–30 岁首次复发或难治 cHL 接受 Nivo + Bv 免高剂量细胞毒化疗诱导后的完全代谢缓解率与巩固策略。',
      routeSummary: '静脉输注（每 21 天 1 周期，4 周期诱导）',
      regimenSummary: '低危复发组达完全代谢缓解后可探讨豁免自体干细胞移植。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02927769',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-26'
    },
    {
      recordId: 'CTGOV:NCT05253495',
      nctId: 'NCT05253495',
      title: '中国多中心抗 CD30 CAR-T / PD-1 单抗联合维布妥昔单抗治疗儿童青少年复发难治经典型霍奇金淋巴瘤研究',
      fullTitle: 'CD30-Targeted Immunotherapy and PD-1 Blockade in Chinese Pediatric and Adolescent Relapsed/Refractory Classic Hodgkin Lymphoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Hodgkin Lymphoma', 'CD30 Positive Lymphoma', 'Relapsed/Refractory'],
      interventions: ['Anti-CD30 CAR-T', 'Tislelizumab / Sintilimab', 'Brentuximab Vedotin'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPedHlSpecific: true,
      purposeSummary: '探索儿童青少年复发难治 CD30+ 霍奇金淋巴瘤在中国多中心接受抗 CD30 免疫靶向治疗的缓解深度与安全性。',
      routeSummary: '静脉输注（中国儿科血液肿瘤中心）',
      regimenSummary: '须核对年龄下限、既往 PD-1/Bv 暴露史及基线心肺功能要求。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05253495',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-26'
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      name: '林知夏（14岁女童）',
      ageYears: 14,
      tag: 'NS-cHL IIA 期（巨大纵隔肿块）· OEPA×2 → COPDAC×2 + ISRT 19.8 Gy',
      headline: '右颈/锁骨上及前纵隔结节硬化型 cHL（Ann Arbor IIA-Bulk · EuroNet TL-2）；iPET2 Deauville 4 分（SER）后行 COPDAC×2 + 低剂量 ISRT 19.8 Gy，结疗 6 月追踪甲功、LVEF 与 AMH',
      anchorDate: '2026-01-15',
      anchorLabel: '确诊启治（OEPA 首周期）起点',
      actionPlan: '【主诊医嘱原话照录】① 结疗后前 2 年每 3 个月复查血常规、ESR、LDH、TSH/FT4 及颈胸腹超声；② 若出现 ≥38.0°C 发热或持续干咳气促，及时返院排查；③ 胸部放疗后满 8 年或满 25 岁（取较晚者）启动每年乳腺 MRI + 钼靶筛查。',
      isDemo: true,
      pathology: {
        biopsyDate: '2026-01-08',
        biopsySite: '右锁骨上淋巴结完整切除活检',
        whoSubtypeVerbatim: '经典型霍奇金淋巴瘤，结节硬化型（NS-cHL）',
        ihcMarkersText: 'CD30 强(+), CD15(+), PAX5 弱(+), MUM1(+), CD20(-), CD45(-), EBER(-)',
        annArborCode: 'IIA 期伴巨大纵隔肿块（IIA-Bulk）',
        cohortTierVerbatim: '中危组（EuroNet-PHL TL-2）',
        subtypeLabel: 'NS-cHL · IIA-Bulk · EuroNet TL-2',
        mtRatioBaseline: 0.39,
        maxNodalCm: 7.4,
        pathologyOrg: '儿科血液肿瘤中心病理科',
        reportRef: 'PATH-2026-0108'
      },
      ipetAssessments: [
        {
          assessedOn: '2026-01-12', timepointLabel: 'baseline', deauvilleScale: 5, suvMax: 14.8, mtRatio: 0.39, maxNodalDiamCm: 7.4,
          nuclearNoteVerbatim: '右颈部、右锁骨上及前纵隔巨大融合成团淋巴结高代谢（SUVmax 14.8），立位胸片 MT Ratio 0.39，膈下及骨髓未见局灶高摄取。',
          scanOrg: '核医学科 PET-CT 中心', note: '基线分期评估'
        },
        {
          assessedOn: '2026-03-12', timepointLabel: 'ipet2', deauvilleScale: 4, suvMax: 4.2, mtRatio: 0.27, maxNodalDiamCm: 3.8,
          nuclearNoteVerbatim: 'OEPA×2 周期后前纵隔残余软组织内见局灶轻中度高摄取（SUVmax 4.2，高于肝脏本底 3.1），评分 Deauville 4 分（SER），按方案转入 COPDAC×2 + ISRT。',
          scanOrg: '核医学科 PET-CT 中心', note: 'iPET2 中期评估'
        },
        {
          assessedOn: '2026-05-20', timepointLabel: 'post_chemo', deauvilleScale: 2, suvMax: 1.9, mtRatio: 0.21, maxNodalDiamCm: 2.2,
          nuclearNoteVerbatim: 'COPDAC-28×2 巩固后前纵隔残余纤维化影摄取 ≤ 纵隔血池（SUVmax 1.9），Deauville 2 分。',
          scanOrg: '核医学科 PET-CT 中心', note: '化疗结束评估'
        },
        {
          assessedOn: '2026-08-18', timepointLabel: 'post_rt', deauvilleScale: 2, suvMax: 1.6, mtRatio: 0.18, maxNodalDiamCm: 1.6,
          nuclearNoteVerbatim: 'ISRT 19.8 Gy 后 3 月前纵隔及胸腺区轻度对称摄取（考虑胸腺反跳可能），Deauville 2 分。',
          scanOrg: '核医学科 PET-CT 中心', note: '放疗后 3 月随访'
        }
      ],
      treatments: [
        {
          courseKind: 'oepa_copdac', title: 'OEPA 诱导化疗 × 2 周期',
          regimenText: '长春新碱 + 依托泊苷 + 泼尼松 + 阿霉素（40 mg/m²×2/周期，无博来霉素）',
          startDate: '2026-01-15', endDate: '2026-03-10', cycleCount: 2, doxoCumMgM2: 160, cedCumMgM2: 0, rtDoseGy: null,
          statusText: '已完成', org: '儿童血液肿瘤病房', note: '第 1 周期后出现 1 度中性粒细胞下降，予 G-CSF 支持顺利恢复'
        },
        {
          courseKind: 'oepa_copdac', title: 'COPDAC-28 巩固化疗 × 2 周期',
          regimenText: '环磷酰胺 + 长春新碱 + 泼尼松 + 达卡巴嗪（无甲基苄肼保护生育力）',
          startDate: '2026-03-18', endDate: '2026-05-15', cycleCount: 2, doxoCumMgM2: 160, cedCumMgM2: 2000, rtDoseGy: null,
          statusText: '已完成', org: '儿童血液肿瘤病房', note: '达卡巴嗪替代甲基苄肼，耐受良好'
        },
        {
          courseKind: 'isrt_proton', title: '前纵隔及右锁骨上受累部位放疗（ISRT）',
          regimenText: '深吸气屏气（DIBH）调强 ISRT 19.8 Gy / 11 次（iPET2 SER 巩固）',
          startDate: '2026-05-28', endDate: '2026-06-12', cycleCount: 11, doxoCumMgM2: 160, cedCumMgM2: 2000, rtDoseGy: 19.8,
          statusText: '已完成', org: '放射治疗科', note: '心肺及乳腺受照剂量严格限制，放疗后 2 月出现亚临床甲减趋势并密切复查'
        }
      ],
      labs: [
        /* T1: 2026-01-15, T2: 2026-03-12, T3: 2026-05-20, T4: 2026-08-18, T5: 2026-11-15 */
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-01-15', carePhase: '首诊基线', value: 5, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 4, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-05-20', carePhase: '巩固化疗结束', value: 2, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-08-18', carePhase: '放疗后3月', value: 2, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-11-15', carePhase: '结疗后6月随访', value: 1, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },

        { metricKey: 'PET_SUVMAX', date: '2026-01-15', carePhase: '首诊基线', value: 14.8, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 4.2, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-05-20', carePhase: '巩固化疗结束', value: 1.9, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-08-18', carePhase: '放疗后3月', value: 1.6, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-11-15', carePhase: '结疗后6月随访', value: 1.4, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },

        { metricKey: 'MT_RATIO', date: '2026-01-15', carePhase: '首诊基线', value: 0.39, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 0.27, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-05-20', carePhase: '巩固化疗结束', value: 0.21, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-08-18', carePhase: '放疗后3月', value: 0.18, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-11-15', carePhase: '结疗后6月随访', value: 0.17, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },

        { metricKey: 'MAX_NODAL_DIAM', date: '2026-01-15', carePhase: '首诊基线', value: 7.4, unit: 'cm', refHigh: 1.5, method: '增强CT', org: '影像科' },
        { metricKey: 'MAX_NODAL_DIAM', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 3.8, unit: 'cm', refHigh: 1.5, method: '增强CT', org: '影像科' },
        { metricKey: 'MAX_NODAL_DIAM', date: '2026-05-20', carePhase: '巩固化疗结束', value: 2.2, unit: 'cm', refHigh: 1.5, method: '增强CT', org: '影像科' },
        { metricKey: 'MAX_NODAL_DIAM', date: '2026-08-18', carePhase: '放疗后3月', value: 1.6, unit: 'cm', refHigh: 1.5, method: '颈胸超声/CT', org: '影像科' },
        { metricKey: 'MAX_NODAL_DIAM', date: '2026-11-15', carePhase: '结疗后6月随访', value: 1.4, unit: 'cm', refHigh: 1.5, method: '颈胸超声', org: '影像科' },

        { metricKey: 'ESR', date: '2026-01-15', carePhase: '首诊基线', value: 68, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 24, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-05-20', carePhase: '巩固化疗结束', value: 14, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-08-18', carePhase: '放疗后3月', value: 11, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-11-15', carePhase: '结疗后6月随访', value: 9, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },

        { metricKey: 'LDH', date: '2026-01-15', carePhase: '首诊基线', value: 386, unit: 'U/L', refLow: 120, refHigh: 250, method: '速率法', org: '检验科' },
        { metricKey: 'LDH', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 232, unit: 'U/L', refLow: 120, refHigh: 250, method: '速率法', org: '检验科' },
        { metricKey: 'LDH', date: '2026-05-20', carePhase: '巩固化疗结束', value: 198, unit: 'U/L', refLow: 120, refHigh: 250, method: '速率法', org: '检验科' },
        { metricKey: 'LDH', date: '2026-08-18', carePhase: '放疗后3月', value: 185, unit: 'U/L', refLow: 120, refHigh: 250, method: '速率法', org: '检验科' },
        { metricKey: 'LDH', date: '2026-11-15', carePhase: '结疗后6月随访', value: 176, unit: 'U/L', refLow: 120, refHigh: 250, method: '速率法', org: '检验科' },

        { metricKey: 'FERRITIN', date: '2026-01-15', carePhase: '首诊基线', value: 420, unit: 'ng/mL', refLow: 15, refHigh: 150, method: '化学发光', org: '检验科' },
        { metricKey: 'FERRITIN', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 185, unit: 'ng/mL', refLow: 15, refHigh: 150, method: '化学发光', org: '检验科' },
        { metricKey: 'FERRITIN', date: '2026-05-20', carePhase: '巩固化疗结束', value: 112, unit: 'ng/mL', refLow: 15, refHigh: 150, method: '化学发光', org: '检验科' },
        { metricKey: 'FERRITIN', date: '2026-08-18', carePhase: '放疗后3月', value: 86, unit: 'ng/mL', refLow: 15, refHigh: 150, method: '化学发光', org: '检验科' },
        { metricKey: 'FERRITIN', date: '2026-11-15', carePhase: '结疗后6月随访', value: 68, unit: 'ng/mL', refLow: 15, refHigh: 150, method: '化学发光', org: '检验科' },

        { metricKey: 'ALBUMIN', date: '2026-01-15', carePhase: '首诊基线', value: 34.2, unit: 'g/L', refLow: 38, refHigh: 54, method: '溴甲酚绿法', org: '检验科' },
        { metricKey: 'ALBUMIN', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 38.6, unit: 'g/L', refLow: 38, refHigh: 54, method: '溴甲酚绿法', org: '检验科' },
        { metricKey: 'ALBUMIN', date: '2026-05-20', carePhase: '巩固化疗结束', value: 41.5, unit: 'g/L', refLow: 38, refHigh: 54, method: '溴甲酚绿法', org: '检验科' },
        { metricKey: 'ALBUMIN', date: '2026-08-18', carePhase: '放疗后3月', value: 43.8, unit: 'g/L', refLow: 38, refHigh: 54, method: '溴甲酚绿法', org: '检验科' },
        { metricKey: 'ALBUMIN', date: '2026-11-15', carePhase: '结疗后6月随访', value: 45.2, unit: 'g/L', refLow: 38, refHigh: 54, method: '溴甲酚绿法', org: '检验科' },

        { metricKey: 'ANC', date: '2026-01-15', carePhase: '首诊基线', value: 5.40, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 0.85, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-05-20', carePhase: '巩固化疗结束', value: 1.35, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-08-18', carePhase: '放疗后3月', value: 2.68, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-11-15', carePhase: '结疗后6月随访', value: 3.45, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },

        { metricKey: 'PLT', date: '2026-01-15', carePhase: '首诊基线', value: 365, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'PLT', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 118, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'PLT', date: '2026-05-20', carePhase: '巩固化疗结束', value: 146, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'PLT', date: '2026-08-18', carePhase: '放疗后3月', value: 215, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'PLT', date: '2026-11-15', carePhase: '结疗后6月随访', value: 248, unit: '×10⁹/L', refLow: 150, refHigh: 400, method: '血细胞分析仪', org: '检验科' },

        { metricKey: 'HGB', date: '2026-01-15', carePhase: '首诊基线', value: 104, unit: 'g/L', refLow: 115, refHigh: 160, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'HGB', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 96, unit: 'g/L', refLow: 115, refHigh: 160, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'HGB', date: '2026-05-20', carePhase: '巩固化疗结束', value: 108, unit: 'g/L', refLow: 115, refHigh: 160, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'HGB', date: '2026-08-18', carePhase: '放疗后3月', value: 124, unit: 'g/L', refLow: 115, refHigh: 160, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'HGB', date: '2026-11-15', carePhase: '结疗后6月随访', value: 134, unit: 'g/L', refLow: 115, refHigh: 160, method: '血细胞分析仪', org: '检验科' },

        { metricKey: 'ALC', date: '2026-01-15', carePhase: '首诊基线', value: 0.92, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 0.58, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-05-20', carePhase: '巩固化疗结束', value: 0.76, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-08-18', carePhase: '放疗后3月', value: 1.34, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-11-15', carePhase: '结疗后6月随访', value: 1.88, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },

        { metricKey: 'CIPN_GRADE', date: '2026-01-15', carePhase: '首诊基线', value: 0, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 1, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-05-20', carePhase: '巩固化疗结束', value: 1, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-08-18', carePhase: '放疗后3月', value: 0, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-11-15', carePhase: '结疗后6月随访', value: 0, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },

        { metricKey: 'LVEF', date: '2026-01-15', carePhase: '首诊基线', value: 66, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 64, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-05-20', carePhase: '巩固化疗结束', value: 62, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-08-18', carePhase: '放疗后3月', value: 63, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-11-15', carePhase: '结疗后6月随访', value: 64, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },

        { metricKey: 'NT_PROBNP', date: '2026-01-15', carePhase: '首诊基线', value: 48, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光', org: '检验科' },
        { metricKey: 'NT_PROBNP', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 76, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光', org: '检验科' },
        { metricKey: 'NT_PROBNP', date: '2026-05-20', carePhase: '巩固化疗结束', value: 92, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光', org: '检验科' },
        { metricKey: 'NT_PROBNP', date: '2026-08-18', carePhase: '放疗后3月', value: 64, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光', org: '检验科' },
        { metricKey: 'NT_PROBNP', date: '2026-11-15', carePhase: '结疗后6月随访', value: 52, unit: 'pg/mL', refLow: 0, refHigh: 125, method: '电化学发光', org: '检验科' },

        { metricKey: 'DLCO_PCT', date: '2026-01-15', carePhase: '首诊基线', value: 96, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'DLCO_PCT', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 88, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'DLCO_PCT', date: '2026-05-20', carePhase: '巩固化疗结束', value: 82, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'DLCO_PCT', date: '2026-08-18', carePhase: '放疗后3月', value: 84, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'DLCO_PCT', date: '2026-11-15', carePhase: '结疗后6月随访', value: 89, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },

        { metricKey: 'FVC_PCT', date: '2026-01-15', carePhase: '首诊基线', value: 78, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'FVC_PCT', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 86, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'FVC_PCT', date: '2026-05-20', carePhase: '巩固化疗结束', value: 90, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'FVC_PCT', date: '2026-08-18', carePhase: '放疗后3月', value: 91, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },
        { metricKey: 'FVC_PCT', date: '2026-11-15', carePhase: '结疗后6月随访', value: 94, unit: '%', refLow: 80, refHigh: 120, method: '肺功能仪', org: '肺功能室' },

        { metricKey: 'TSH', date: '2026-01-15', carePhase: '首诊基线', value: 2.10, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '化学发光', org: '检验科' },
        { metricKey: 'TSH', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 2.35, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '化学发光', org: '检验科' },
        { metricKey: 'TSH', date: '2026-05-20', carePhase: '巩固化疗结束', value: 2.80, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '化学发光', org: '检验科' },
        { metricKey: 'TSH', date: '2026-08-18', carePhase: '放疗后3月', value: 4.85, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '化学发光', org: '检验科' },
        { metricKey: 'TSH', date: '2026-11-15', carePhase: '结疗后6月随访', value: 3.60, unit: 'mIU/L', refLow: 0.5, refHigh: 4.5, method: '化学发光', org: '检验科' },

        { metricKey: 'FT4', date: '2026-01-15', carePhase: '首诊基线', value: 16.8, unit: 'pmol/L', refLow: 12, refHigh: 22, method: '化学发光', org: '检验科' },
        { metricKey: 'FT4', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 16.2, unit: 'pmol/L', refLow: 12, refHigh: 22, method: '化学发光', org: '检验科' },
        { metricKey: 'FT4', date: '2026-05-20', carePhase: '巩固化疗结束', value: 15.6, unit: 'pmol/L', refLow: 12, refHigh: 22, method: '化学发光', org: '检验科' },
        { metricKey: 'FT4', date: '2026-08-18', carePhase: '放疗后3月', value: 13.4, unit: 'pmol/L', refLow: 12, refHigh: 22, method: '化学发光', org: '检验科' },
        { metricKey: 'FT4', date: '2026-11-15', carePhase: '结疗后6月随访', value: 15.1, unit: 'pmol/L', refLow: 12, refHigh: 22, method: '化学发光', org: '检验科' },

        { metricKey: 'AMH', date: '2026-01-15', carePhase: '首诊基线', value: 3.85, unit: 'ng/mL', refLow: 1.5, refHigh: 6.5, method: '化学发光', org: '内分泌科' },
        { metricKey: 'AMH', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 1.42, unit: 'ng/mL', refLow: 1.5, refHigh: 6.5, method: '化学发光', org: '内分泌科' },
        { metricKey: 'AMH', date: '2026-05-20', carePhase: '巩固化疗结束', value: 1.15, unit: 'ng/mL', refLow: 1.5, refHigh: 6.5, method: '化学发光', org: '内分泌科' },
        { metricKey: 'AMH', date: '2026-08-18', carePhase: '放疗后3月', value: 1.96, unit: 'ng/mL', refLow: 1.5, refHigh: 6.5, method: '化学发光', org: '内分泌科' },
        { metricKey: 'AMH', date: '2026-11-15', carePhase: '结疗后6月随访', value: 2.74, unit: 'ng/mL', refLow: 1.5, refHigh: 6.5, method: '化学发光', org: '内分泌科' },

        { metricKey: 'FSH', date: '2026-01-15', carePhase: '首诊基线', value: 4.2, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 6.8, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-05-20', carePhase: '巩固化疗结束', value: 9.4, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-08-18', carePhase: '放疗后3月', value: 6.5, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-11-15', carePhase: '结疗后6月随访', value: 5.1, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },

        { metricKey: 'HEIGHT_SDS', date: '2026-01-15', carePhase: '首诊基线', value: 0.25, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-03-12', carePhase: '诱导2周期iPET2', value: 0.18, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-05-20', carePhase: '巩固化疗结束', value: 0.08, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-08-18', carePhase: '放疗后3月', value: 0.14, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-15', carePhase: '结疗后6月随访', value: 0.22, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' }
      ],
      chemoNeuroLogs: [
        { loggedOn: '2026-03-12', ancVal: 0.85, pltVal: 118, alcVal: 0.58, cipnScale: 1, pjpProphylaxisNote: '复方新诺明周三日口服预防 PJP', feverAlertFlag: 0, note: '指尖偶有轻麻，停用长春新碱间隙好转' },
        { loggedOn: '2026-11-15', ancVal: 3.45, pltVal: 248, alcVal: 1.88, cipnScale: 0, pjpProphylaxisNote: '已按医嘱停用 PJP 预防，讨论灭活疫苗补种窗口', feverAlertFlag: 0, note: '神经症状完全消失' }
      ],
      lateToxicityLogs: [
        { loggedOn: '2026-08-18', lvefPct: 63, ntProbnp: 64, dlcoPct: 84, fvcPct: 91, tshVal: 4.85, ft4Val: 13.4, org: '儿童肿瘤幸存者随访门诊', note: '颈部 ISRT 后 TSH 轻度升高至 4.85，主诊建议 3 个月复查暂不替代' },
        { loggedOn: '2026-11-15', lvefPct: 64, ntProbnp: 52, dlcoPct: 89, fvcPct: 94, tshVal: 3.60, ft4Val: 15.1, org: '儿童肿瘤幸存者随访门诊', note: 'TSH 回落正常范围，心肺指标平稳' }
      ],
      gonadalGrowthLogs: [
        { loggedOn: '2026-01-12', fertilityPresNote: '化疗前完成生殖医学科生育力保存咨询（OEPA/COPDAC 无甲基苄肼低性腺毒性方案）', amhVal: 3.85, fshVal: 4.2, lhVal: 3.9, heightCm: 159.5, heightSds: 0.25, tannerNote: 'Tanner IV', note: '基线评估' },
        { loggedOn: '2026-11-15', fertilityPresNote: '月经已恢复规律周期', amhVal: 2.74, fshVal: 5.1, lhVal: 4.6, heightCm: 161.2, heightSds: 0.22, tannerNote: 'Tanner IV-V', note: '卵巢储备稳步回升' }
      ],
      meds: [
        { name: '复方新诺明（SMZ-TMP）', schedule: '每周 2–3 天口服（结疗后 ALC 恢复已停用）', since: '2026-01-20', note: 'PJP 预防用药记录' },
        { name: '重组人粒细胞集落刺激因子（G-CSF）', schedule: 'OEPA 诱导期按医嘱皮下注射', since: '2026-01-22', note: '骨髓抑制支持' }
      ],
      visitPrep: [
        { itemKind: 'question', content: '本次复查 TSH 从 4.85 回落到 3.60 mIU/L，接下来是否仍需每半年查一次甲状腺超声？', sourceRef: '甲状腺随访日志', selectedForExport: true, addedOn: '2026-11-18', answered: false },
        { itemKind: 'question', content: '前纵隔立位胸片 MT Ratio 目前 0.17，残留小纤维影后续只需超声/胸片随访还是需要 CT？', sourceRef: '影像随访', selectedForExport: true, addedOn: '2026-11-18', answered: false },
        { itemKind: 'document_bring', content: '带齐 2026-11-15 心超报告单、TSH/FT4 化验单与学校体育课恢复评估表', sourceRef: '复诊清单', selectedForExport: true, addedOn: '2026-11-20', answered: false }
      ],
      feelings: [
        { kind: 'school_return', notedOn: '2026-11-10', topic: '重返初二校园与体能适应', body: '这周开始回学校上半天课，戴口罩进教室同学都很照顾，就是上楼梯还有点容易喘，希望下个月复查心肺都好好的。', author: '知夏妈妈（私密）', private: true }
      ],
      reports: [
        { id: 'rep-a1', title: '右锁骨上淋巴结病理及免疫组化报告', kind: '病理报告', reportedOn: '2026-01-08', sourceState: '已归档原件', keyFinding: 'NS-cHL，CD30 强(+)，CD15(+)，PAX5 弱(+)，EBER(-)', fullText: '【病理原话】右锁骨上淋巴结：胶原纤维束分隔成结节状，见典型陷窝细胞及双核 RS 细胞；IHC：CD30(+)、CD15(+)、PAX5 弱(+)、CD20(-)、EBER(-)。符合经典型霍奇金淋巴瘤（结节硬化型）。' },
        { id: 'rep-a2', title: 'OEPA×2 后中期 PET-CT（iPET2）报告', kind: '核医学影像', reportedOn: '2026-03-12', sourceState: '已归档原件', keyFinding: 'Deauville 4 分（前纵隔 SUVmax 4.2），MT Ratio 0.27', fullText: '【核医学原话】前纵隔残余肿块较基线明显缩小，局部见轻中度 FDG 摄取（SUVmax 4.2 > 肝血池 3.1），Deauville 评分 4 分。' }
      ],
      docs: [
        { name: '2026-01-08_右锁骨上病理报告.pdf', docType: '病理报告', docDate: '2026-01-08', state: '已核对入库' },
        { name: '2026-03-12_iPET2核医学报告.pdf', docType: 'PET-CT', docDate: '2026-03-12', state: '已核对入库' },
        { name: '2026-11-15_结疗6月心超与甲功.pdf', docType: '随访化验', docDate: '2026-11-15', state: '已核对入库' }
      ],
      hospitals: [
        { name: '儿童医学中心血液肿瘤科', dept: '儿童淋巴瘤专病组', contact: '门诊随访档案号 PEDHL-2026-014', ver: 1 }
      ],
      savedTrials: ['NCT05675410', 'NCT02684708']
    },
    {
      id: 'profile-b',
      name: '周翊然（16岁男孩）',
      ageYears: 16,
      tag: 'NS-cHL IVB 期（高危 HR）· Bv-AVEPC×5 · iPET2 Deauville 2 分 RER 免放疗',
      headline: '左颈部/纵隔/脾门及双肺结节受累 NS-cHL（Ann Arbor IVB · COG 高危）；Bv-AVEPC×5（无博来霉素）第 2 周期 iPET2 达 Deauville 2 分（RER）豁免放疗，结疗后追踪 CIPN 恢复与 ALC 重建',
      anchorDate: '2026-01-20',
      anchorLabel: '确诊启治（Bv-AVEPC 首周期）起点',
      actionPlan: '【主诊医嘱原话照录】① 已完成 5 周期 Bv-AVEPC 且结疗 PET Deauville 1 分，豁免巩固放疗；② 每 3 个月监测指趾麻木恢复（CIPN）与血常规/ALC/LDH；③ 结疗满 6 个月后由儿科免疫门诊评估灭活疫苗补种。',
      isDemo: true,
      pathology: {
        biopsyDate: '2026-01-14',
        biopsySite: '左颈部淋巴结切除活检',
        whoSubtypeVerbatim: '经典型霍奇金淋巴瘤，结节硬化型（NS-cHL）',
        ihcMarkersText: 'CD30 弥漫强(+), CD15(+), PAX5 弱(+), 9p24.1 增益, CD20(-), EBER(-)',
        annArborCode: 'IVB 期（伴双肺多发结节、发热 >38.5°C 及盗汗）',
        cohortTierVerbatim: '高危组（COG HR · AHOD1331 路径）',
        subtypeLabel: 'NS-cHL · IVB · COG 高危（HR）',
        mtRatioBaseline: 0.30,
        maxNodalCm: 5.6,
        pathologyOrg: '儿童肿瘤中心病理科',
        reportRef: 'PATH-2026-0114'
      },
      ipetAssessments: [
        {
          assessedOn: '2026-01-18', timepointLabel: 'baseline', deauvilleScale: 5, suvMax: 16.4, mtRatio: 0.30, maxNodalDiamCm: 5.6,
          nuclearNoteVerbatim: '左颈部、纵隔、脾门及双肺多发高代谢结节（SUVmax 16.4），伴脾大及发热盗汗 B 症状。',
          scanOrg: '核医学科 PET-CT 中心', note: '基线分期'
        },
        {
          assessedOn: '2026-03-10', timepointLabel: 'ipet2', deauvilleScale: 2, suvMax: 1.8, mtRatio: 0.19, maxNodalDiamCm: 2.0,
          nuclearNoteVerbatim: 'Bv-AVEPC×2 周期后双肺结节及颈纵隔病灶代谢完全消退（SUVmax 1.8 ≤ 纵隔血池），Deauville 2 分（RER）。',
          scanOrg: '核医学科 PET-CT 中心', note: 'iPET2 快速早期反应 RER'
        },
        {
          assessedOn: '2026-05-26', timepointLabel: 'post_chemo', deauvilleScale: 1, suvMax: 1.3, mtRatio: 0.15, maxNodalDiamCm: 1.2,
          nuclearNoteVerbatim: 'Bv-AVEPC×5 周期结束全身未见异常 FDG 摄取，Deauville 1 分，按主诊医嘱完全豁免巩固放疗。',
          scanOrg: '核医学科 PET-CT 中心', note: '结疗评估'
        }
      ],
      treatments: [
        {
          courseKind: 'bv_avepc', title: 'Bv-AVEPC 靶向联合化疗 × 5 周期',
          regimenText: '维布妥昔单抗（1.8 mg/kg）+ 阿霉素（联用右雷佐生）+ 长春新碱 + 依托泊苷 + 泼尼松 + 环磷酰胺，q21d（无博来霉素）',
          startDate: '2026-01-20', endDate: '2026-05-22', cycleCount: 5, doxoCumMgM2: 250, cedCumMgM2: 4000, rtDoseGy: null,
          statusText: '已完成（豁免放疗）', org: '儿童血液肿瘤病房', note: '第 4–5 周期出现 2 级指尖麻木与握笔略慢（CIPN 2 级），结疗后逐步逆转'
        }
      ],
      labs: [
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-01-20', carePhase: '首诊基线', value: 5, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 2, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-05-26', carePhase: '结疗评估', value: 1, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-08-22', carePhase: '结疗后3月', value: 1, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },
        { metricKey: 'DEAUVILLE_SCORE', date: '2026-11-18', carePhase: '结疗后6月随访', value: 1, unit: '分', method: 'FDG PET-CT 5-PS', org: '核医学科' },

        { metricKey: 'PET_SUVMAX', date: '2026-01-20', carePhase: '首诊基线', value: 16.4, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 1.8, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-05-26', carePhase: '结疗评估', value: 1.3, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-08-22', carePhase: '结疗后3月', value: 1.2, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },
        { metricKey: 'PET_SUVMAX', date: '2026-11-18', carePhase: '结疗后6月随访', value: 1.2, unit: 'SUV', method: 'FDG PET-CT', org: '核医学科' },

        { metricKey: 'MT_RATIO', date: '2026-01-20', carePhase: '首诊基线', value: 0.30, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 0.19, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-05-26', carePhase: '结疗评估', value: 0.15, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-08-22', carePhase: '结疗后3月', value: 0.15, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },
        { metricKey: 'MT_RATIO', date: '2026-11-18', carePhase: '结疗后6月随访', value: 0.14, unit: '比值', refHigh: 0.33, method: '立位 PA 胸片', org: '影像科' },

        { metricKey: 'ESR', date: '2026-01-20', carePhase: '首诊基线', value: 82, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 19, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-05-26', carePhase: '结疗评估', value: 10, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-08-22', carePhase: '结疗后3月', value: 8, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },
        { metricKey: 'ESR', date: '2026-11-18', carePhase: '结疗后6月随访', value: 7, unit: 'mm/h', refLow: 0, refHigh: 15, method: '魏氏法', org: '检验科' },

        { metricKey: 'ANC', date: '2026-01-20', carePhase: '首诊基线', value: 6.10, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 1.25, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-05-26', carePhase: '结疗评估', value: 1.65, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-08-22', carePhase: '结疗后3月', value: 2.90, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ANC', date: '2026-11-18', carePhase: '结疗后6月随访', value: 3.80, unit: '×10⁹/L', refLow: 1.5, refHigh: 8.0, method: '血细胞分析仪', org: '检验科' },

        { metricKey: 'ALC', date: '2026-01-20', carePhase: '首诊基线', value: 0.54, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 0.62, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-05-26', carePhase: '结疗评估', value: 0.88, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-08-22', carePhase: '结疗后3月', value: 1.45, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },
        { metricKey: 'ALC', date: '2026-11-18', carePhase: '结疗后6月随访', value: 2.12, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血细胞分析仪', org: '检验科' },

        { metricKey: 'CIPN_GRADE', date: '2026-01-20', carePhase: '首诊基线', value: 0, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 1, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-05-26', carePhase: '结疗评估', value: 2, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-08-22', carePhase: '结疗后3月', value: 1, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },
        { metricKey: 'CIPN_GRADE', date: '2026-11-18', carePhase: '结疗后6月随访', value: 0, unit: '级', method: 'CTCAE门诊评估', org: '儿童肿瘤科' },

        { metricKey: 'LVEF', date: '2026-01-20', carePhase: '首诊基线', value: 67, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 65, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-05-26', carePhase: '结疗评估', value: 63, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-08-22', carePhase: '结疗后3月', value: 64, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },
        { metricKey: 'LVEF', date: '2026-11-18', carePhase: '结疗后6月随访', value: 65, unit: '%', refLow: 55, refHigh: 70, method: '超声心动图', org: '心超室' },

        { metricKey: 'FSH', date: '2026-01-20', carePhase: '首诊基线', value: 3.8, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 5.9, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-05-26', carePhase: '结疗评估', value: 8.6, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-08-22', carePhase: '结疗后3月', value: 6.2, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },
        { metricKey: 'FSH', date: '2026-11-18', carePhase: '结疗后6月随访', value: 5.1, unit: 'IU/L', refLow: 1.5, refHigh: 12.4, method: '化学发光', org: '内分泌科' },

        { metricKey: 'HEIGHT_SDS', date: '2026-01-20', carePhase: '首诊基线', value: 0.30, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-03-10', carePhase: '诱导2周期iPET2', value: 0.24, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-05-26', carePhase: '结疗评估', value: 0.19, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-08-22', carePhase: '结疗后3月', value: 0.26, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-18', carePhase: '结疗后6月随访', value: 0.32, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童保健科' }
      ],
      chemoNeuroLogs: [
        { loggedOn: '2026-05-26', ancVal: 1.65, pltVal: 192, alcVal: 0.88, cipnScale: 2, pjpProphylaxisNote: '复方新诺明口服预防 PJP', feverAlertFlag: 0, note: 'Bv-AVEPC 第 5 周期后写字略慢、指尖麻木（CIPN 2 级），停药后随访改善' },
        { loggedOn: '2026-11-18', ancVal: 3.80, pltVal: 265, alcVal: 2.12, cipnScale: 0, pjpProphylaxisNote: '已停用 PJP 预防', feverAlertFlag: 0, note: '指尖麻木完全消失，握笔正常' }
      ],
      lateToxicityLogs: [
        { loggedOn: '2026-11-18', lvefPct: 65, ntProbnp: 42, dlcoPct: 95, fvcPct: 98, tshVal: 2.15, ft4Val: 16.4, org: '儿童肿瘤幸存者随访门诊', note: '全程无博来霉素且豁免放疗，心肺与甲状腺功能均正常' }
      ],
      gonadalGrowthLogs: [
        { loggedOn: '2026-01-19', fertilityPresNote: '化疗前已完成青春期精子冷冻保存', amhVal: null, fshVal: 3.8, lhVal: 3.4, heightCm: 172.0, heightSds: 0.30, tannerNote: 'Tanner V', note: '高危方案化疗前完成生育力保存' },
        { loggedOn: '2026-11-18', fertilityPresNote: '精子库续存正常', amhVal: null, fshVal: 5.1, lhVal: 4.2, heightCm: 174.1, heightSds: 0.32, tannerNote: 'Tanner V', note: '身高稳步生长，FSH 回落正常' }
      ],
      meds: [
        { name: '右雷佐生（Dexrazoxane）', schedule: '每次阿霉素给药前静脉输注（已完成 5 周期）', since: '2026-01-20', note: '心肌保护' },
        { name: '复方新诺明（SMZ-TMP）', schedule: '每周 2–3 天口服（结疗满 6 月已停）', since: '2026-01-22', note: 'PJP 预防' }
      ],
      visitPrep: [
        { itemKind: 'question', content: '结疗满 6 个月 ALC 已升至 2.12 ×10⁹/L，下个月可以开始按计划补种灭活疫苗了吗？', sourceRef: '免疫重建记录', selectedForExport: true, addedOn: '2026-11-20', answered: false }
      ],
      feelings: [
        { kind: 'diary', notedOn: '2026-11-12', topic: '高中篮球社恢复训练', body: '手指终于不麻了，今天投篮手感恢复了八成，下周复查完想问医生能不能参加校内趣味赛。', author: '翊然本人（私密）', private: true }
      ],
      reports: [
        { id: 'rep-b1', title: '左颈部淋巴结病理及免疫组化报告', kind: '病理报告', reportedOn: '2026-01-14', sourceState: '已归档原件', keyFinding: 'NS-cHL，CD30 强(+)，9p24.1 增益，EBER(-)', fullText: '【病理原话】左颈部淋巴结：经典型霍奇金淋巴瘤，结节硬化型（NS-cHL）；IHC：CD30 弥漫强(+)、CD15(+)、PAX5 弱(+)、CD20(-)、EBER(-)。' },
        { id: 'rep-b2', title: 'Bv-AVEPC×2 后中期 PET-CT（iPET2）报告', kind: '核医学影像', reportedOn: '2026-03-10', sourceState: '已归档原件', keyFinding: 'Deauville 2 分（RER），双肺及纵隔高代谢消退', fullText: '【核医学原话】Bv-AVEPC 2 周期后双肺多发结节及颈纵隔病灶 FDG 摄取降至纵隔血池以下，Deauville 2 分（RER）。' }
      ],
      docs: [
        { name: '2026-01-14_左颈部病理报告.pdf', docType: '病理报告', docDate: '2026-01-14', state: '已核对入库' },
        { name: '2026-03-10_iPET2核医学报告.pdf', docType: 'PET-CT', docDate: '2026-03-10', state: '已核对入库' }
      ],
      hospitals: [
        { name: '儿童肿瘤中心血液肿瘤科', dept: '淋巴瘤专科', contact: '门诊随访档案号 PEDHL-2026-028', ver: 1 }
      ],
      savedTrials: ['NCT02166463', 'NCT03907488', 'NCT05253495']
    }
  ]

  global.DEMO_DATA = {
    TODAY: '2026-11-26',
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof globalThis !== 'undefined' ? globalThis : window)
