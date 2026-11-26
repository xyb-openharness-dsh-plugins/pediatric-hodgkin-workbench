import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Workbench } from '../dsh/workbench.js'
import { createHandler, serveStandalone } from '../dsh/server.js'
import { version, displayVersion, build as buildDate } from '../lib/version.js'

const PUBLIC_DIR = resolve('public')

test('HTTP 服务与 /api/bootstrap /api/trials /api/health 契约', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedhl-http-'))
  const wb = new Workbench({ root: dir })
  wb.open()
  const handler = createHandler({
    apiBase: '',
    publicDir: PUBLIC_DIR,
    services: {
      version, displayVersion, buildDate,
      capabilities: ['bootstrap', 'health', 'trials'],
      bootstrap: () => wb.bootstrap(),
      trialMatch: (kw) => wb.trialMatch(kw),
    },
  })
  const server = await serveStandalone({ port: 0, handler })
  const port = server.address().port
  const base = `http://127.0.0.1:${port}`
  try {
    const hRes = await fetch(`${base}/api/health`)
    assert.equal(hRes.status, 200)
    const hJson = await hRes.json()
    assert.equal(hJson.ok, true)

    const bRes = await fetch(`${base}/api/bootstrap`)
    assert.equal(bRes.status, 200)
    const bJson = await bRes.json()
    assert.equal(bJson.profiles.length, 2)
    assert.equal(bJson.METRIC_GROUPS.length, 9)

    const tRes = await fetch(`${base}/api/trials?keyword=AHOD`)
    assert.equal(tRes.status, 200)
    const tJson = await tRes.json()
    assert.equal(tJson.available, true)
    assert.ok(tJson.records.length >= 1)

    const htmlRes = await fetch(`${base}/`)
    assert.equal(htmlRes.status, 200)
    const html = await htmlRes.text()
    assert.ok(html.includes('小童霍宝 PedHlPal'))
  } finally {
    server.close()
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
