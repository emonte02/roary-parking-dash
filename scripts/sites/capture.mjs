import { build } from 'vite'
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'

export function digest(data) {
  return createHash('sha256').update(data).digest('hex')
}

// In-memory page and whitelisted public game images only. No dev server,
// browser profile, plans directory, source URLs or internet requests.
export async function capture(spec, dir) {
  const built = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    build: {
      write: false,
      minify: false,
      lib: { entry: 'scripts/sites/render.js', formats: ['iife'], name: 'Survey' },
    },
  })
  const bundle = [built]
    .flat()
    .flatMap((b) => b.output)
    .find((o) => o.type === 'chunk').code
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.route('**/*', (r) => {
      const url = new URL(r.request().url())
      if (url.origin === 'http://survey.localhost') {
        if (url.pathname === '/')
          return r.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><title>Offline site review</title>',
          })
        const path = decodeURIComponent(url.pathname)
        if (/^\/(photos\/|sites\/[a-zA-Z0-9-]+\/)?[a-zA-Z0-9 _-]+\.(webp|svg|jpg|png)$/.test(path))
          return r.fulfill({ path: 'public' + path })
      }
      return r.abort()
    })
    await page.goto('http://survey.localhost/')
    await page.evaluate(() => {
      let seed = 2317
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    })
    await page.addScriptTag({ content: bundle })
    const { center, span, routes, views, targets } = spec
    const probes = {
      routes,
      rays: targets.filter((t) => t.ray).map(({ id, ray, ignoreFoliage }) => ({ id, ray, ignoreFoliage })),
    }
    const run = await page.evaluate((data) => window.checkSite(data), probes)
    run.cost = {}
    run.images = {}
    for (const kind of ['site', 'aerial', ...Object.keys(views)]) {
      const camera = views[kind]
      const { image, ...cost } = await page.evaluate((args) => window.renderSite(args), {
        kind,
        center,
        span,
        view: camera && { from: camera.from, to: camera.to, fov: camera.fov, portrait: camera.portrait },
      })
      const png = Buffer.from(image.split(',')[1], 'base64')
      writeFileSync(dir + '/' + kind + '.png', png, { flag: 'wx' })
      run.images[kind] = digest(png)
      if (kind !== 'aerial') run.cost[kind] = cost
    }
    if (errors.length) throw Error(errors.join('\n'))
    run.environment = browser.version() + ' / ' + process.platform + ' / ' + process.arch
    run.bundle = digest(bundle)
    run.revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
    run.specHash = digest(JSON.stringify(spec))
    return run
  } finally {
    await browser.close()
  }
}
