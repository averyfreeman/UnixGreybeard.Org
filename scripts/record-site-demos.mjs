// Records dark-mode site demos with Playwright, encodes WebM VP9, and extracts WebP posters.
// Run pnpm exec playwright install chromium once, then run node scripts/record-site-demos.mjs.
// Pass --only=plotly|progress|chicken|owly to record one site.

import { execFileSync } from 'node:child_process'
import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('..', import.meta.url))
const outputDir = join(root, 'public', 'demos')
const rawDir = join(root, '.demo-recordings')

const WIDTH = 1280
const HEIGHT = 720
const FPS = 25
const CRF = 32

const CHICKEN_DARK_CSS = `
:root { color-scheme: dark !important; --ink: #e6edf3 !important; --syrup: #f0b35a !important; --bg: #0f1117 !important; }
html[data-theme="dark"] body { background: #0f1117 !important; color: #e6edf3 !important; }
html[data-theme="dark"] .site-header, html[data-theme="dark"] .site-footer,
html[data-theme="dark"] th, html[data-theme="dark"] td { border-color: #2a3140 !important; }
html[data-theme="dark"] .brand, html[data-theme="dark"] a { color: #f0b35a !important; }
html[data-theme="dark"] .badge { background: #33260f !important; border-color: #b8842a !important; color: #f7d9a8 !important; }
html[data-theme="dark"] .note { background: #171c26 !important; border-left-color: #f0b35a !important; }
html[data-theme="dark"] .score-card { background: #151a24 !important; border-color: #2a3140 !important; }
html[data-theme="dark"] .gap, html[data-theme="dark"] .scope-note { color: #aab3c2 !important; }
html[data-theme="dark"] .hero.card { background: linear-gradient(135deg, #1a1410 0%, #22180f 100%) !important; border-color: #46341b !important; }
html[data-theme="dark"] .text-amber-950 { color: #f5e6d3 !important; }
html[data-theme="dark"] .text-amber-800 { color: #f0b35a !important; }
`

function owlyMocks() {
  const now = Date.now()
  const timeline = Array.from({ length: 24 }, (_, index) => ({
    ts_ms: now - (23 - index) * 3600_000,
    tokens: 12000 + Math.round(Math.sin(index / 3) * 4000) + index * 700,
  }))
  return { now, timeline }
}

const sites = {
  plotly: {
    name: 'plotly-econ-models',
    title: 'Plotly Economic Models',
    origin: 'https://plotly-econ-models.unixgreybeard.org',
    pages: ['/', '/policies/housing-supply'],
    async prepareContext(context) {
      await context.addInitScript(() => {
        try {
          localStorage.setItem('theme', 'dark')
        } catch {}
      })
    },
    async preparePage(page) {
      await page.evaluate(() => {
        document.documentElement.classList.add('dark')
      })
    },
  },
  progress: {
    name: 'progress-rocket',
    title: 'Progress Rocket',
    origin: 'https://progress-rocket.unixgreybeard.org',
    pages: ['/', '/campaign-finance-and-electoral-democracy/'],
    encode: { width: 960, height: 540, crf: 37 },
    async prepareContext(context) {
      await context.addInitScript(() => {
        try {
          localStorage.setItem('starlight-theme', 'dark')
        } catch {}
      })
    },
    async preparePage(page) {
      await page.evaluate(() => {
        document.documentElement.dataset.theme = 'dark'
      })
    },
  },
  chicken: {
    name: 'chicken-and-waffles',
    title: 'Chicken and Waffles',
    origin: 'https://chicken-and-waffles.unixgreybeard.org',
    pages: ['/', '/states/'],
    async prepareContext(context) {
      await context.route('**/*', async (route) => {
        const request = route.request()
        if (request.resourceType() !== 'document') {
          await route.continue()
          return
        }
        const response = await route.fetch()
        let body = await response.text()
        body = body.replace(
          '<html lang="en" data-theme="caramellatte">',
          '<html lang="en" data-theme="dark">',
        )
        body = body.replace('</head>', `<style>${CHICKEN_DARK_CSS}</style></head>`)
        await route.fulfill({ response, body })
      })
    },
    async preparePage(page) {
      await page.evaluate(() => {
        document.documentElement.dataset.theme = 'dark'
      })
    },
  },
  owly: {
    name: 'owly-web',
    title: 'Owly Web',
    origin: 'http://127.0.0.1:1420',
    pages: ['/#/', '/#/planner'],
    async prepareContext(context) {
      const { now, timeline } = owlyMocks()
      await context.addInitScript(() => {
        localStorage.setItem('owly:auth.json', JSON.stringify({ token: 'demo-token' }))
        localStorage.setItem('owly:settings.json', JSON.stringify({ theme: 'dark' }))
      })
      await context.route('**/api/openapi.json', (route) =>
        route.fulfill({ json: { openapi: '3.1.0', paths: {}, info: { version: '0.6.0' } } }),
      )
      await context.route('**/health', (route) => route.fulfill({ json: { paired: true } }))
      await context.route('**/api/**', async (route) => {
        const pathname = new URL(route.request().url()).pathname
        if (pathname === '/api/openapi.json') {
          await route.fulfill({ json: { openapi: '3.1.0', paths: {}, info: { version: '0.6.0' } } })
          return
        }
        let body = {}
        if (pathname.endsWith('/status')) {
          body = {
            provider: 'openai',
            model: 'gpt-4.1-mini',
            temperature: 0.2,
            uptime_seconds: 86_400,
            gateway_port: 42617,
            locale: 'en',
            memory_backend: 'sqlite',
            paired: true,
            channels: { Telegram: true, Discord: true, IRC: false },
            health: {
              pid: 1,
              updated_at: new Date(now).toISOString(),
              uptime_seconds: 86_400,
              components: {
                runtime: { status: 'ok', updated_at: new Date(now).toISOString(), last_ok: new Date(now).toISOString(), last_error: null, restart_count: 0 },
                gateway: { status: 'ok', updated_at: new Date(now).toISOString(), last_ok: new Date(now).toISOString(), last_error: null, restart_count: 0 },
                memory: { status: 'ok', updated_at: new Date(now).toISOString(), last_ok: new Date(now).toISOString(), last_error: null, restart_count: 0 },
                tools: { status: 'ok', updated_at: new Date(now).toISOString(), last_ok: new Date(now).toISOString(), last_error: null, restart_count: 0 },
              },
            },
          }
        } else if (pathname.endsWith('/cost/timeline')) {
          body = { timeline }
        } else if (pathname.endsWith('/cost')) {
          body = {
            session_cost_usd: 0.1842,
            daily_cost_usd: 1.4376,
            monthly_cost_usd: 28.915,
            total_tokens: 1_284_390,
            request_count: 412,
            by_model: {
              'gpt-4.1-mini': { model: 'gpt-4.1-mini', cost_usd: 1.4376, total_tokens: 1_284_390, request_count: 412 },
            },
          }
        } else if (pathname.endsWith('/history')) {
          body = { history: [] }
        }
        await route.fulfill({ json: body })
      })
    },
    async preparePage(page) {
      await page.evaluate(() => {
        document.documentElement.classList.add('dark')
      })
    },
  },
}

function parseArgs() {
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='))
  const only = onlyArg ? onlyArg.slice('--only='.length) : null
  return { only }
}

async function prepareDarkMode(page, site) {
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto'
  })
  await site.preparePage?.(page)
  await page.waitForTimeout(500)
}

async function scrollTopToBottom(page, durationMs = 6000) {
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(350)
  const maxScroll = await page.evaluate(() =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
  )
  if (maxScroll < 80) {
    await page.waitForTimeout(2200)
    return
  }
  const steps = Math.round((durationMs / 1000) * 30)
  for (let step = 1; step <= steps; step += 1) {
    const progress = step / steps
    const eased = progress < 0.5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * eased))
    await page.waitForTimeout(Math.max(16, Math.floor(durationMs / steps)))
  }
  await page.waitForTimeout(650)
}

function encodeDemo(rawPath, name, trimSeconds, encode = {}) {
  const width = encode.width ?? WIDTH
  const height = encode.height ?? HEIGHT
  const crf = encode.crf ?? CRF
  const outputPath = join(outputDir, `${name}.webm`)
  const posterPng = join(rawDir, `${name}-poster.png`)
  const posterPath = join(outputDir, `${name}-poster.webp`)

  const inputArgs = trimSeconds > 0.05 ? ['-ss', trimSeconds.toFixed(2), '-i', rawPath] : ['-i', rawPath]

  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    ...inputArgs,
    '-an',
    '-vf', `scale=${width}:${height}:flags=lanczos,format=yuv420p`,
    '-r', String(FPS),
    '-c:v', 'libvpx-vp9',
    '-b:v', '0',
    '-crf', String(crf),
    '-row-mt', '1',
    '-tile-columns', '2',
    '-cpu-used', '2',
    '-deadline', 'good',
    outputPath,
  ])

  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-ss', '1.5',
    '-i', outputPath,
    '-frames:v', '1',
    posterPng,
  ])

  execFileSync('cwebp', ['-quiet', '-q', '80', posterPng, '-o', posterPath])

  return { outputPath, posterPath }
}

async function recordSite(browser, key, site) {
  console.log(`\nRecording ${key}: ${site.pages.join(', ')}`)
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    colorScheme: 'dark',
    recordVideo: {
      dir: rawDir,
      size: { width: WIDTH, height: HEIGHT },
    },
  })
  await site.prepareContext?.(context)
  const page = await context.newPage()
  const startedAt = Date.now()

  for (let index = 0; index < site.pages.length; index += 1) {
    const path = site.pages[index]
    const url = path.startsWith('http') ? path : `${site.origin}${path}`
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 })
    await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {})
    if (index === 0) {
      await prepareDarkMode(page, site)
    } else {
      await page.evaluate(() => {
        document.documentElement.style.scrollBehavior = 'auto'
      })
      await site.preparePage?.(page)
      await page.waitForTimeout(500)
    }
    await scrollTopToBottom(page, index === 0 ? 6500 : 5500)
  }

  await page.waitForTimeout(500)
  const video = page.video()
  await context.close()
  const rawPath = await video.path()
  const trimSeconds = Math.max(0, (Date.now() - startedAt) / 1000 > 0 ? 0.9 : 0)

  const { outputPath } = encodeDemo(rawPath, site.name, trimSeconds, site.encode)
  const bytes = execFileSync('stat', ['-f', '%z', outputPath]).toString().trim()
  console.log(`Created ${site.name}.webm (${(Number(bytes) / 1024 / 1024).toFixed(2)} MB) and poster for ${site.title}`)
}

async function main() {
  const { only } = parseArgs()
  await mkdir(outputDir, { recursive: true })
  await mkdir(rawDir, { recursive: true })
  const browser = await chromium.launch()
  try {
    for (const [key, site] of Object.entries(sites)) {
      if (only && only !== key) continue
      await recordSite(browser, key, site)
    }
  } finally {
    await browser.close()
  }
  if (!only) {
    await rm(rawDir, { recursive: true, force: true })
  }
}

await main()
