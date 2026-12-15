import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  readdirSync,
  rmSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { brief, inventory, numberKey, planRoot } from './catalog.mjs'
import { register } from './registration.mjs'
import { assess, checkSeams, validKey, validate } from './checks.mjs'
import { capture, digest } from './capture.mjs'

process.umask(0o077)
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const json = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' })
const [command, number, pass, best] = process.argv.slice(2)
const help =
  'npm run site -- list | start NUMBER | fit NUMBER | capture NUMBER PASS | review NUMBER PASS [BEST] | scope NUMBER BASE [TIP] | seams'

function load(dir) {
  const spec = read(join(dir, 'brief.json'))
  const run = read(join(dir, 'run.json'))
  const notes = read(join(dir, 'observations.json'))
  if (digest(JSON.stringify(spec)) !== run.specHash) throw Error('Changed archived brief at ' + dir)
  for (const [key, hash] of Object.entries(run.images)) {
    if (!validKey(key) || digest(readFileSync(join(dir, key + '.png'))) !== hash)
      throw Error('Changed capture ' + key)
  }
  return { spec, run, notes }
}
function report(path, prior) {
  const { spec, run, notes } = load(path)
  let reference
  if (prior) {
    const saved = load(join(path, '..', prior))
    const score = assess(saved.spec, saved.run, saved.notes)
    reference = { ...saved.run, errors: score.errors }
  }
  const { errors, ...result } = assess(spec, run, notes, reference)
  const { center, span } = spec
  const data = {
    name: spec.id + ' / ' + pass,
    best: prior,
    center,
    span,
    cost: run.cost,
    report: JSON.stringify(result, null, 2),
  }
  const template = readFileSync('scripts/sites/compare.html', 'utf8')
  const page = template.replace('/*DATA*/', () => JSON.stringify(data).replaceAll('<', '\\u003c'))
  writeFileSync(join(path, 'compare.html'), page)
  console.log(join(path, 'compare.html'), result.result)
  return result
}
async function main() {
  if (command === 'seams') {
    const sites = {}
    for (const d of readdirSync('src/sites')) {
      const path = join('src/sites', d, 'edges.json')
      if (existsSync(path)) sites[d] = read(path)
    }
    console.log(checkSeams(sites), 'paired boundaries checked')
    for (const [site, edges] of Object.entries(sites)) {
      for (const edge of edges) if (edge.owner === site) console.log(edge.id, 'owned by', site)
    }
    return
  }
  if (!['list', 'start', 'fit', 'capture', 'review', 'scope'].includes(command)) throw Error(help)
  const root = planRoot()
  const sites = inventory(root)
  if (command === 'list') {
    for (const item of sites) {
      const s = brief(item)
      console.log(
        item.id,
        item.levels.length - item.missing.length + '/' + item.levels.length,
        s.model || 'identify',
        s.center ? '' : 'locate',
        item.title || '',
      )
    }
    return
  }
  const site = sites.find((s) => s.key === numberKey(number) || s.id === number)
  if (!site) throw Error('Unknown building number. Run npm run site -- list')
  if (command === 'scope') {
    if (!pass) throw Error(help)
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
    const commit = git('rev-parse', '--verify', '--end-of-options', pass + '^{commit}')
    // An integrator can audit a committed handoff from the main checkout.
    // The worker's usual invocation still includes pending and new files.
    const tip = best && git('rev-parse', '--verify', '--end-of-options', best + '^{commit}')
    const base = git('merge-base', tip || 'HEAD', commit)
    const lists = [git('diff', '--no-renames', '--name-only', '-z', base, ...(tip ? [tip] : []), '--')]
    if (!tip) lists.push(git('ls-files', '--others', '--exclude-standard', '-z'))
    const changes = lists.flatMap((list) => list.split('\0').filter(Boolean))
    if (!changes.length) throw Error('No changes to check for ' + site.id)
    const outside = changes.filter(
      (p) =>
        !['src/sites/', 'public/sites/', 'docs/sites/'].some((prefix) =>
          p.startsWith(prefix + site.id + '/'),
        ) && p !== 'test/site-' + site.id + '.test.js',
    )
    if (outside.length)
      throw Error(
        'Outside ' + site.id + ' ownership. Hand shared edits to the integrator.\n' + outside.join('\n'),
      )
    console.log(site.id, changes.length, 'scoped files')
    return
  }
  const dir = join('plans/reviews', site.id)
  const path = join(dir, 'brief.json')
  execFileSync('git', ['check-ignore', '-q', path])
  if (command === 'start') {
    mkdirSync(dir, { recursive: true })
    if (!existsSync(path)) json(path, brief(site))
    const journal = join(dir, 'evidence.md')
    if (!existsSync(journal)) {
      const template = readFileSync('scripts/sites/evidence.md', 'utf8')
      writeFileSync(journal, template.replaceAll('{{SITE}}', site.id), { flag: 'wx' })
    }
    const spec = read(path)
    console.log(
      'Review:',
      path,
      '\nPlan folder:',
      site.levels.length ? join(root, site.id) : 'no local catalog entry',
    )
    console.log('Model code:', spec.model, '· Confirm number, orientation and all wings before capture.')
    if (site.missing.length) console.log('Missing levels:', site.missing.join(', '))
    if (!spec.center) console.log('Locate on the campus plan and add center and views before capture.')
    return
  }
  const controls = join(dir, 'controls.json')
  if (command === 'fit') {
    if (!existsSync(controls)) throw Error('Create ' + controls + ' using docs/reconstruction.md')
    const sheets = Object.entries(read(controls))
    if (!sheets.length) throw Error('No control pairs provided')
    const result = Object.fromEntries(sheets.map(([key, input]) => [key, register(input)]))
    writeFileSync(join(dir, 'registration.json'), JSON.stringify(result, null, 2) + '\n')
    for (const [key, r] of Object.entries(result)) {
      console.log(key, r.passed ? 'OK' : 'CHECK', 'max residual', r.worst.toFixed(3), 'm')
      if (!r.passed) process.exitCode = 1
    }
    return
  }
  if (!validKey(pass) || (best && (!validKey(best) || best === pass))) throw Error(help)
  if (!existsSync(path)) throw Error('Run npm run site -- start ' + site.key)
  const dest = join(dir, pass)
  if (command === 'review') {
    const result = report(dest, best)
    console.log(JSON.stringify(result, null, 2))
    if (result.result !== 'READY FOR REVIEW') process.exitCode = 1
    return
  }
  if (existsSync(dest)) throw Error('Preserve the prior capture. Pick a new pass name.')
  const spec = read(path)
  if (spec.id !== site.id) throw Error('Mismatched building ID')
  validate(spec)
  if (existsSync(controls)) {
    const sheets = read(controls)
    if (!Object.keys(sheets).length || Object.values(sheets).some((sheet) => !register(sheet).passed))
      throw Error('Check control points with the fit command before capture')
    spec.controlHash = digest(JSON.stringify(sheets))
  }
  const temp = mkdtempSync(join(dir, '.capture-'))
  try {
    const run = await capture(spec, temp)
    json(join(temp, 'brief.json'), spec)
    json(join(temp, 'run.json'), run)
    json(join(temp, 'observations.json'), {
      change: '',
      issues: [],
      views: Object.fromEntries(Object.keys(run.cost).map((k) => [k, ''])),
      measured: Object.fromEntries(spec.targets.filter((t) => !t.ray).map((t) => [t.id, null])),
    })
    renameSync(temp, dest)
  } finally {
    rmSync(temp, { force: true, recursive: true })
  }
  report(dest)
  console.log('Inspect the images and complete observations.json in', dest)
}
main().catch((err) => {
  console.error(err.message)
  process.exitCode = 1
})
