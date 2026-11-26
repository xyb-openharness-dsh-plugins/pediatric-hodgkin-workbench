/**
 * MinerU 六部件（18 号 v2 · 儿童霍奇金淋巴瘤小童霍宝 PedHlPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 人工核对入库 → 重复冲突分流。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.pediatric-hodgkin-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤]?\s*[+-]?\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'DEAUVILLE_SCORE', names: ['Deauville评分', 'Deauville', 'DEAUVILLE_SCORE'] },
  { code: 'PET_SUVMAX', names: ['SUVmax', '最大标准摄取值', 'PET_SUVMAX'] },
  { code: 'MT_RATIO', names: ['纵隔胸廓比', 'MT Ratio', 'MT_RATIO'] },
  { code: 'MAX_NODAL_DIAM', names: ['最大淋巴结长径', '靶病灶长径', 'MAX_NODAL_DIAM'] },
  { code: 'ESR', names: ['红细胞沉降率', '血沉', 'ESR'] },
  { code: 'LDH', names: ['乳酸脱氢酶', 'LDH'] },
  { code: 'FERRITIN', names: ['血清铁蛋白', '铁蛋白', 'FERRITIN'] },
  { code: 'ALBUMIN', names: ['血清白蛋白', '白蛋白', 'ALBUMIN'] },
  { code: 'ANC', names: ['中性粒细胞绝对值', '中性粒细胞计数', 'ANC'] },
  { code: 'PLT', names: ['血小板计数', '血小板', 'PLT'] },
  { code: 'HGB', names: ['血红蛋白', 'HGB', 'Hb'] },
  { code: 'ALC', names: ['淋巴细胞绝对值', '淋巴细胞计数', 'ALC'] },
  { code: 'CIPN_GRADE', names: ['周围神经病变', 'CIPN', 'CIPN_GRADE'] },
  { code: 'LVEF', names: ['左室射血分数', 'LVEF'] },
  { code: 'NT_PROBNP', names: ['NT-proBNP', '氨基末端脑钠肽前体', 'NT_PROBNP'] },
  { code: 'DLCO_PCT', names: ['肺一氧化碳弥散量', 'DLCO%', 'DLCO', 'DLCO_PCT'] },
  { code: 'FVC_PCT', names: ['用力肺活量', 'FVC%', 'FVC_PCT'] },
  { code: 'TSH', names: ['促甲状腺激素', 'TSH'] },
  { code: 'FT4', names: ['游离甲状腺素', 'FT4'] },
  { code: 'AMH', names: ['抗缪勒管激素', 'AMH'] },
  { code: 'FSH', names: ['促卵泡生成素', 'FSH'] },
  { code: 'HEIGHT_SDS', names: ['身高标准差积分', 'Height SDS', 'HEIGHT_SDS'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤]?\\s*[+-]?\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.response?.status
  const msg = String(error?.message || error || '')
  if (status === 401 || status === 403 || /token|unauthoriz/i.test(msg)) {
    return { kind: 'TOKEN_INVALID', title: 'MinerU Token 无效或已过期', action: '去设置页更新 Token' }
  }
  if (/timeout|ETIMEDOUT|ECONNREFUSED|fetch failed/i.test(msg)) {
    return { kind: 'NETWORK', title: '无法连接 MinerU 云服务', action: '检查网络后重试，或改用本机文本/Markdown 解析' }
  }
  return { kind: 'PARSE_ERROR', title: 'MinerU 解析失败', action: '可先改用本机文本导入或手工登记指标' }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) throw new Error('缺少 MinerU Token')
  if (!fetchImpl) throw new Error('fetch 不可用')
  if (ext === '.zip' || (Buffer.isBuffer(bytes) && bytes[0] === 0x50 && bytes[1] === 0x4b)) {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('full.md')) || zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const res = await fetchImpl('https://mineru.net/api/v4/extract/task', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_ext: ext, data_b64: Buffer.from(bytes).toString('base64') }),
  })
  if (!res.ok) {
    const err = new Error(`MinerU HTTP ${res.status}`)
    err.status = res.status
    throw err
  }
  const body = await res.json()
  return { markdown: body?.data?.markdown || body?.markdown || '' }
}
