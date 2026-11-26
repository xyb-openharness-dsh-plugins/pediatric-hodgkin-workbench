import test from 'node:test'
import assert from 'node:assert/strict'
import '../public/trial-match.js'

const TM = globalThis.TRIAL_MATCH

test('TRIAL_MATCH 导出完整纯函数契约', () => {
  assert.ok(TM, 'globalThis.TRIAL_MATCH 必须存在')
  assert.equal(typeof TM.items, 'function')
  assert.equal(typeof TM.score, 'function')
  assert.equal(typeof TM.summarize, 'function')
})

test('儿童霍奇金淋巴瘤试验命中硬性疾病相关性与偏好', () => {
  const trial = {
    nctId: 'NCT05675410',
    title: 'Brentuximab Vedotin and Nivolumab for Early-Stage Classic Hodgkin Lymphoma (AHOD2131)',
    conditions: ['Classic Hodgkin Lymphoma'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: false,
    healthyVolunteers: false,
  }
  const res = TM.summarize(trial, { type: 'interventional', scenario: 'newly_diagnosed_lr_ir' })
  assert.equal(res.score.tier, '字段都对得上')
  assert.equal(res.score.pct, 100)
  assert.ok(res.score.checked >= 2)
})

test('健康志愿者与预防性疫苗试验必须硬性排除（pct: 0, tier: 硬性条件不满足）', () => {
  const healthyTrial = {
    nctId: 'NCT00000001',
    title: 'Phase 1 Study in Healthy Volunteers for Hodgkin Lymphoma Biomarker',
    conditions: ['Hodgkin Lymphoma'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    healthyVolunteers: true,
  }
  const res1 = TM.summarize(healthyTrial, { type: 'interventional' })
  assert.equal(res1.score.pct, 0)
  assert.equal(res1.score.tier, '硬性条件不满足')

  const vaccineTrial = {
    nctId: 'NCT00000002',
    title: 'Prophylactic Vaccine Immunogenicity Study in Healthy Children',
    conditions: ['Healthy'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    healthyVolunteers: false,
  }
  const res2 = TM.summarize(vaccineTrial, { type: 'interventional' })
  assert.equal(res2.score.pct, 0)
  assert.equal(res2.score.tier, '硬性条件不满足')
})

test('可对照项不足 2 条时 pct 为 null 且归入需补充信息', () => {
  const minimal = {
    nctId: 'NCT00000003',
    title: 'Pediatric Hodgkin Lymphoma Observational Registry',
    conditions: ['Hodgkin Lymphoma'],
    healthyVolunteers: false,
  }
  const res = TM.summarize(minimal, { type: 'all', region: 'all', scenario: 'all' })
  assert.equal(res.score.pct, null)
  assert.equal(res.score.tier, '需补充信息')
})
