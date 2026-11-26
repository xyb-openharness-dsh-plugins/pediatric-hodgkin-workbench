# 小童霍宝 PedHlPal · Schema 冻结契约（v0.1.0）

- 适用包：`@xyb-community/pediatric-hodgkin-workbench`（NCCN #64 · 儿童青少年霍奇金淋巴瘤）
- `schema/0001_initial.sql` SHA-256：`b3aee358d769a2deb0ece2166e086e145b5f80b98e166470402a0bb16fc96cfc`
- 迁移只增不改：`schema/0001_initial.sql` 已冻结，后续变更必须新增 `0002_*.sql` 并登记 `schema_migrations`。
- 0 判读列约束：全库不设任何 `diagnosis`、`risk_level`、`activity_score`、`grade`、`staging`、`line_of_treatment`、`efficacy`、`response_status`、`mrd`、`prognosis` 列名。
- 私密三出口隔离：所有含隐私敏感风险的表均设 `is_private`，看板摘要 / 复诊导出 / AI 上下文三出口均经 `lib/privacy.mjs` 的 `filterPublicRecords()` 强制过滤。
