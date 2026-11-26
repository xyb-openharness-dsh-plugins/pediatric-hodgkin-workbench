import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Workbench } from '../dsh/workbench.js'

test('Workbench SQLite 播种、档案 CRUD 与私密三出口隔离', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedhl-db-'))
  const wb = new Workbench({ root: dir })
  try {
    wb.open()
    const boot = wb.bootstrap()
    assert.equal(boot.profiles.length, 2)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 20)
    assert.equal(boot.profiles[0].name, '林知夏（14岁女童）')

    const aiBoot = wb.bootstrapForExit('ai')
    assert.equal(aiBoot.profiles[0].feelings.length, 0)
    assert.ok(aiBoot.profiles[0].privateCount >= 1)

    const created = wb.createSubject({ name: '测试患儿', ageYears: 11, meta: 'NLPHL IA 期' })
    assert.ok(created.profileKey.startsWith('local-'))
    wb.addRecord({
      kind: 'lab',
      profileKey: created.profileKey,
      payload: { metricKey: 'DEAUVILLE_SCORE', date: '2026-11-26', value: 2, carePhase: '随访' },
    })
    wb.addRecord({
      kind: 'treatment',
      profileKey: created.profileKey,
      payload: { courseKind: 'oepa_copdac', title: 'OEPA × 2', regimenText: 'OEPA', startDate: '2026-11-01' },
    })
    const derived = wb.derivedStatus(created.profileKey, '2026-11-26')
    assert.equal(derived.latestDeauville, 2)

    const del = wb.deleteSubject(created.profileKey)
    assert.equal(del.deleted, created.profileKey)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
