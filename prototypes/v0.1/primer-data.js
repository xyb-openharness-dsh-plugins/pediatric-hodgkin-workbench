/* 36 号 · 儿童青少年霍奇金淋巴瘤疾病概要（NCCN #64 · 小童霍宝 PedHlPal）
 * 红线：不推荐用药、不做诊断、不写“如何选方案”，治疗全景段固定使用肿瘤标准出口句。
 */
;(function (global) {
  'use strict'

  global.DISEASE_PRIMER = {
    title: '儿童青少年霍奇金淋巴瘤（HL）概要',
    subtitle: 'NCCN Pediatric Hodgkin Lymphoma #64 · WHO-HAEM5 · COG / EuroNet-PHL 文献整理',
    sections: [
      {
        id: 'overview',
        title: '一、什么是儿童青少年霍奇金淋巴瘤？',
        body: [
          '霍奇金淋巴瘤（Hodgkin Lymphoma, HL）是儿童和青少年期（尤其是 10–21 岁青少年）最常见的淋巴瘤之一，特征是在大量反应性炎症细胞背景中散在出现体积较大的恶性淋巴瘤细胞。',
          '现代儿科协作组（COG、EuroNet-PHL 及 NCCN Pediatric HL 指南）数据显示，儿童青少年 HL 总体 5 年总生存率已超过 95%。因此当前治疗的核心目标不仅在于高治愈率，更在于通过“中期 PET-CT 自适应”精准减量或豁免放疗，保护发育中的心脏、肺部、甲状腺、身高与生育力。'
        ]
      },
      {
        id: 'subtypes',
        title: '二、病理分型与免疫表型（WHO-HAEM5）',
        body: [
          '1. 经典型霍奇金淋巴瘤（cHL，占儿科约 85%–90%）：特征细胞为双核或多核 Reed-Sternberg（RS）细胞，典型免疫组化表现为 CD30 强阳性、CD15 阳性、PAX5 弱阳性，CD20 常阴性。分为结节硬化型（NS-cHL，青少年最常见且好发前纵隔）、混合细胞型（MC-cHL，低龄儿童与 EBV/EBER 关联度高）、富于淋巴细胞型（LR-cHL）及淋巴细胞消减型（LD-cHL）。',
          '2. 结节性淋巴细胞为主型（NLPHL，占儿科约 10%–15%）：特征细胞为分叶核“爆米花细胞（LP cells）”，免疫表型呈 CD20 弥漫强阳性、OCT2/BOB.1 强阳性，而 CD30 与 CD15 阴性。多表现为孤立外周淋巴结肿大（IA/IIA 期），部分单发完全切除且 PET 阴性的 IA 期患儿可严密观察随访。'
        ]
      },
      {
        id: 'staging',
        title: '三、Ann Arbor 分期与儿科危险度分层',
        body: [
          '临床常采用 Ann Arbor 分期（I–IV 期）配合 A/B 全身症状（B 症状包括：连续发热 >38.0°C、浸透衣被的夜间盗汗、6 个月内不明原因体重下降 >10%）、E（结外局灶直接蔓延）与 S（脾受累）修饰符。',
          '儿科特别关注“巨大肿块（Bulky disease）”：立位胸片纵隔肿块最大横径与胸廓内径比值 MT Ratio ≥ 0.33（或 EuroNet 三维体积 ≥ 200 mL），以及外周单个/融合淋巴结长径 > 6.0 cm。主诊团队综合分期、B 症状、大包块及血沉（ESR）将患儿归入低危（LR / TL-1）、中危（IR / TL-2）或高危（HR / TL-3）。'
        ]
      },
      {
        id: 'ipet',
        title: '四、中期 PET-CT（Deauville 5 分法）反应自适应',
        body: [
          '通常在 2 周期诱导化疗后行中期 FDG PET-CT（iPET2），采用 Deauville 5 分法对照纵隔血池与正常肝脏本底进行核医学评分（1–3 分多归为快速早期反应 RER，4–5 分归为慢速早期反应 SER）。',
          '需要特别提醒家长的是：儿童青少年化疗结束后前纵隔常出现反应性胸腺增生（Thymic rebound），颈肩部也可能出现棕色脂肪生理性摄取，必须由核医学科与儿童肿瘤医师共同鉴别，切勿单凭数值自行解读。'
        ]
      },
      {
        id: 'treatments',
        title: '五、文献与指南中的主要治疗手段概览',
        body: [
          '• 诱导与巩固化疗：欧洲标准方案 OEPA / COPDAC-28（不含博来霉素，且以达卡巴嗪替代甲基苄肼以保护生育力）；北美经典剂量密集方案 ABVE-PC（常联用右雷佐生保护心肌）。',
          '• 靶向与免疫联合：维布妥昔单抗（抗 CD30 ADC）联合 AVEPC（COG AHOD1331）或 AVD，以及 PD-1 抑制剂纳武利尤单抗联合 AVD（SWOG S1826，≥12 岁 III–IV 期）。',
          '• 受累部位放疗（ISRT）与质子放疗：对 iPET2 慢反应（SER）或残余活性病灶采用儿科低剂量 19.8–25.5 Gy 精准照射，替代历史上的斗篷野大面积放疗。',
          '以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。'
        ]
      },
      {
        id: 'survivorship',
        title: '六、结疗后远期随访重点（COG LTFU v6.0）',
        body: [
          '• 心脏毒性：既往接受阿霉素（蒽环类）或前纵隔放疗的患儿，需定期复查超声心动图（LVEF）与 NT-proBNP。',
          '• 肺弥散功能：既往暴露博来霉素或纵隔放疗者应随访 DLCO%，围手术期麻醉避免不必要的高浓度吸氧（FiO₂），并终身远离烟草与电子烟。',
          '• 甲状腺与内分泌：颈部/锁骨上放疗或接受过 PD-1 免疫治疗者，每年复查 TSH 与 FT4；放疗女童按指南时间窗启动乳腺影像筛查。',
          '• 生育力与生长发育：高危多周期烷化剂或盆腔受照前建议咨询生育力保存；定期监测身高 SDS、Tanner 发育分期及 FSH/LH/AMH。'
        ]
      }
    ],
    links: [
      { label: 'NCCN Pediatric Hodgkin Lymphoma Guidelines', url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1509' },
      { label: 'NCI PDQ® Childhood Hodgkin Lymphoma Treatment', url: 'https://www.cancer.gov/types/lymphoma/hp/child-hodgkin-treatment-pdq' },
      { label: 'COG Long-Term Follow-Up Guidelines', url: 'https://www.survivorshipguidelines.org/' },
      { label: 'ClinicalTrials.gov (Pediatric Hodgkin Lymphoma)', url: 'https://clinicaltrials.gov/search?cond=Hodgkin%20Lymphoma&aggFilters=ages:child' }
    ]
  }
})(typeof window !== 'undefined' ? window : globalThis)
