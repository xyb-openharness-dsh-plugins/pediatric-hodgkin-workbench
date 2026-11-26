/* 儿童青少年霍奇金淋巴瘤（Pediatric Hodgkin Lymphoma · 小童霍宝 PedHlPal · NCCN #64）规范化数据模型
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/家长视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 儿童霍奇金淋巴瘤数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分级推算类或入选资格类列名；
 *   B. WHO-HAEM5 病理亚型（NS-cHL/MC-cHL/LR-cHL/LD-cHL/NLPHL）、Ann Arbor 原话与 COG/EuroNet 组别仅在原话照录字段保存，工作台绝不推算；
 *   C. Deauville 5 分法与 CIPN 周围神经病变分度仅存客观分值与核医学/临床原话，不作自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 NS-cHL IIA 期伴巨大纵隔肿块 · OEPA×2 → COPDAC×2 + ISRT）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 启治或结疗随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- pet_metabolic / mediastinal_bulk / inflam_burden / heme_marrow / lymph_neuro / cardiac_late / pulmonary_late / thyroid_endo / gonadal_growth
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve / dots（离散散点只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 首诊基线 / 诱导化疗期 / 巩固化疗期 / 放疗期 / 结疗随访期
  value         REAL,
  value_text    TEXT,
  unit          TEXT,
  ref_low       REAL,
  ref_high      REAL,
  method        TEXT,
  org           TEXT,
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、儿童霍奇金淋巴瘤专属临床实体（6） ---------- */

/* 1. 病理亚型、免疫组化与 Ann Arbor 原话照录 */
CREATE TABLE IF NOT EXISTS pathology_records (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  biopsy_date           TEXT,
  biopsy_site           TEXT NOT NULL,
  who_subtype_verbatim  TEXT NOT NULL,   -- WHO-HAEM5 亚型原话（如 NS-cHL / MC-cHL / NLPHL）
  ihc_markers_text      TEXT,            -- CD30 / CD15 / PAX5 / CD20 / OCT2 / BOB.1 / EBER
  ann_arbor_code        TEXT,            -- 医生确认的 Ann Arbor 分期与修饰符原话（如 IIA-Bulk / IVB）
  cohort_tier_verbatim  TEXT,            -- 医生确认的 COG/EuroNet 组别原话（如 EuroNet TL-2 / COG HR）
  mt_ratio_baseline     REAL,
  max_nodal_cm          REAL,
  pathology_org         TEXT,
  report_ref            TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 2. PET-CT 代谢活性与纵隔肿块评估记录 */
CREATE TABLE IF NOT EXISTS ipet_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  timepoint_label       TEXT NOT NULL,   -- baseline / ipet2 / post_chemo / post_rt / followup
  deauville_scale       INTEGER,         -- 1..5
  suv_max               REAL,
  mt_ratio              REAL,
  max_nodal_diam_cm     REAL,
  nuclear_note_verbatim TEXT,            -- 核医学报告原话（含胸腺反跳/棕色脂肪提示）
  scan_org              TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. 化疗、靶向免疫与受累部位放疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind       TEXT NOT NULL,   -- oepa_copdac / abve_pc / bv_avepc / nivo_avd / abvd / isrt_proton / supportive
  title             TEXT NOT NULL,
  regimen_text      TEXT NOT NULL,
  start_date        TEXT NOT NULL,
  end_date          TEXT,
  cycle_count       INTEGER,
  doxo_cum_mg_m2    REAL,            -- 阿霉素累积剂量 mg/m²
  ced_cum_mg_m2     REAL,            -- 环磷酰胺等效剂量 CED mg/m²
  rt_dose_gy        REAL,            -- 放疗总剂量 Gy
  status_text       TEXT,
  org               TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER,
  created_on        TEXT
);

/* 4. 血液骨髓抑制、周围神经病变与免疫重建记录 */
CREATE TABLE IF NOT EXISTS chemo_neuro_logs (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on             TEXT NOT NULL,
  anc_val               REAL,
  plt_val               REAL,
  alc_val               REAL,
  cipn_scale            INTEGER,         -- 0..4 级（离散）
  pjp_prophylaxis_note  TEXT,
  fever_alert_flag      INTEGER NOT NULL DEFAULT 0,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1
);

/* 5. 心肺远期毒性与甲状腺内分泌随访记录 */
CREATE TABLE IF NOT EXISTS late_toxicity_logs (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on             TEXT NOT NULL,
  lvef_pct              REAL,
  nt_probnp             REAL,
  dlco_pct              REAL,
  fvc_pct               REAL,
  tsh_val               REAL,
  ft4_val               REAL,
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1
);

/* 6. 生殖储备、生育力保存与生长发育记录 */
CREATE TABLE IF NOT EXISTS gonadal_growth_logs (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on             TEXT NOT NULL,
  fertility_pres_note   TEXT,            -- 生育力保存登记（精子冻存/卵母细胞或卵巢组织冻存）
  amh_val               REAL,
  fsh_val               REAL,
  lh_val                REAL,
  height_cm             REAL,
  height_sds            REAL,
  tanner_note           TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1
);

/* ---------- 四、通用临床随访、就医、临床试验、文件与私密区（12） ---------- */

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL,   -- question / action_confirm / document_bring
  content             TEXT NOT NULL,
  source_ref          TEXT,
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS feelings_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  kind        TEXT NOT NULL,   -- diary / anxiety / school_return / family_note
  noted_on    TEXT NOT NULL,
  topic       TEXT,
  body        TEXT NOT NULL,
  author      TEXT,
  is_private  INTEGER NOT NULL DEFAULT 1,
  ver         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id           TEXT NOT NULL,
  record_id        TEXT,
  snapshot_date    TEXT,
  tier_label       TEXT,
  matched_count    INTEGER NOT NULL DEFAULT 0,
  checked_count    INTEGER NOT NULL DEFAULT 0,
  unknown_count    INTEGER NOT NULL DEFAULT 0,
  evidence_json    TEXT,
  status_note      TEXT,
  is_saved         INTEGER NOT NULL DEFAULT 0,
  user_track_state TEXT,
  saved_on         TEXT,
  note             TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  topic       TEXT NOT NULL,
  body        TEXT NOT NULL,
  noted_on    TEXT,
  source      TEXT,
  ver         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT NOT NULL,
  title         TEXT NOT NULL,
  kind          TEXT NOT NULL,
  reported_on   TEXT,
  source_state  TEXT,
  key_finding   TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  created_on    TEXT,
  UNIQUE (profile_key, report_key)
);

CREATE TABLE IF NOT EXISTS hospitals (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  name        TEXT NOT NULL,
  dept        TEXT,
  contact     TEXT,
  ver         INTEGER NOT NULL DEFAULT 1,
  created_on  TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  name        TEXT NOT NULL,
  doc_type    TEXT NOT NULL,
  doc_date    TEXT,
  state       TEXT NOT NULL,
  file_path   TEXT,
  is_private  INTEGER NOT NULL DEFAULT 0,
  created_on  TEXT
);

CREATE TABLE IF NOT EXISTS profile_facts (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key    TEXT NOT NULL,
  fact_value  TEXT NOT NULL,
  fact_date   TEXT,
  is_private  INTEGER NOT NULL DEFAULT 0,
  ver         INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (profile_key, fact_key)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on TEXT NOT NULL,
  source_desc TEXT,
  status      TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id     INTEGER NOT NULL REFERENCES import_batches(id),
  target_table TEXT NOT NULL,
  payload      TEXT NOT NULL,
  in_use       INTEGER NOT NULL DEFAULT 0,
  review_note  TEXT,
  is_private   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER NOT NULL REFERENCES import_candidates(id),
  conflict_kind TEXT NOT NULL,
  detail        TEXT NOT NULL,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
