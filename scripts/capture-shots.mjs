#!/usr/bin/env node
/**
 * capture-shots.mjs — 生成小童霍宝 PedHlPal 高清真实渲染截图墙
 * 输出目录：docs/shots/v0.1/*.png
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = Number(process.env.PORT || 0)
const OUT_DIR = join(ROOT, 'docs', 'shots', 'v0.1')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
}

const server = createServer(async (req, rsp) => {
  const path = decodeURIComponent((req.url || '/').split('?')[0])
  if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
  const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
  try {
    const b = await readFile(file)
    rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(b)
  } catch { rsp.writeHead(404).end() }
})

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean).find(existsSync)

let puppeteer
try {
  puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
} catch {
  puppeteer = createRequire(import.meta.url)('puppeteer-core')
}

await new Promise((r) => server.listen(PORT, '127.0.0.1', r))
const actualPort = server.address().port
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 })
const base = `http://127.0.0.1:${actualPort}/prototypes/v0.1/index.html`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT_DIR, { recursive: true })
const shot = async (name) => {
  await page.screenshot({ path: join(OUT_DIR, name) })
  console.log('saved docs/shots/v0.1/' + name)
}

try {
  await page.goto(base, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.brand-name')
  await sleep(300)

  await shot('01-dashboard-overview.png')

  await page.evaluate(() => {
    window.PEDHL_APP.state.profileId = 'profile-b'
    window.PEDHL_APP.state.page = 'metrics'
    window.PEDHL_APP.state.sub.metrics = 'cards'
    window.PEDHL_APP.render()
    document.querySelector('.flip-card')?.click()
  })
  await sleep(700)
  await shot('02-metrics-cards-flip.png')

  await page.evaluate(() => {
    window.PEDHL_APP.state.sel = ['DEAUVILLE_SCORE', 'MT_RATIO', 'ESR', 'LVEF']
    window.PEDHL_APP.state.page = 'timeline'
    window.PEDHL_APP.state.sub.timeline = 'chart'
    window.PEDHL_APP.render()
  })
  await sleep(300)
  await shot('03-timeline-chart.png')

  await page.evaluate(() => {
    window.PEDHL_APP.state.page = 'treatment'
    window.PEDHL_APP.state.sub.treatment = 'regimen_plan'
    window.PEDHL_APP.render()
    document.querySelector('[data-action="add-treatment"]')?.click()
  })
  await sleep(250)
  await shot('04-treatment-dialog.png')
  await page.evaluate(() => document.getElementById('dialog-cancel')?.click())

  await page.evaluate(() => {
    window.PEDHL_APP.state.page = 'trials'
    window.PEDHL_APP.state.sub.trials = 'match'
    window.PEDHL_APP.render()
  })
  await sleep(250)
  await shot('05-trials-match.png')
} finally {
  await browser.close()
  server.close()
}
