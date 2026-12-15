import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import sections from '../mmc-exteriors.json' with { type: 'json' }
import footprints from '../../data/buildings.json' with { type: 'json' }
import garage from '../../data/garage-access.json' with { type: 'json' }
import photos from '../../data/photos.json' with { type: 'json' }
import { coreViews } from '../../src/core-plans.js'
import { namedPlaces, point } from '../../src/streets.js'

export const numberKey = (n) =>
  String(n)
    .trim()
    .toUpperCase()
    .replace(/^\d+/, (m) => String(Number(m)).padStart(3, '0'))

// Each worktree keeps its own reviews. Read only the existing local catalog in
// the primary checkout. Never copy or bundle the private source directory.
export function planRoot() {
  if (process.env.FIU_PLAN_ROOT) return resolve(process.env.FIU_PLAN_ROOT)
  const local = resolve('plans/MMC')
  if (existsSync(join(local, 'tools/catalog.json'))) return local
  const git = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    encoding: 'utf8',
  }).trim()
  return resolve(dirname(git), 'plans/MMC')
}

export function inventory(root) {
  const catalog = join(root, 'tools/catalog.json')
  const buildings = new Map()
  function record(number, code) {
    const key = numberKey(number)
    if (!/^[A-Z0-9]+$/.test(key) || !/^[A-Z0-9]+$/i.test(code)) throw Error('Invalid building identifier')
    if (!buildings.has(key)) buildings.set(key, { key, code, id: key + '-' + code, levels: [], missing: [] })
    return buildings.get(key)
  }
  if (existsSync(catalog)) {
    for (const row of JSON.parse(readFileSync(catalog, 'utf8'))) {
      const site = record(row.number, row.code)
      if (
        site.code !== row.code ||
        !row.path.startsWith(site.id + '/') ||
        !/^[\w.-]+$/.test(row.path.split('/').slice(1).join('/'))
      )
        throw Error('Check local catalog for ' + site.key)
      site.title = row.building
      site.levels.push(row.level)
      if (!existsSync(join(root, row.path))) site.missing.push(row.level)
    }
  }
  for (const [n, code] of sections) record(n, code)
  for (const code of [...Object.keys(garage), 'CSCS', 'CSC'])
    record({ CSCS: 22, CSC: 23 }[code] || code, code)
  return [...buildings.values()].sort((a, b) => a.key.localeCompare(b.key, 'en'))
}

// Same Web Mercator origin and local ground scale as scripts/aerial.py.
// Google headings increase clockwise from north. Three uses vertical FOV.
export function streetCamera(link) {
  const q = new URL(link).searchParams
  const [lat, lon] = q.get('viewpoint').split(',').map(Number)
  const rad = Math.PI / 180
  const a = Number(q.get('heading')) * rad,
    pitch = Number(q.get('pitch')) * rad
  const m = 40075016.68558 * Math.cos(25.756 * rad)
  const x = m * ((lon + 180) / 360 - 72537 / 2 ** 18)
  const z = m * (150497 / 2 ** 18 - (1 + Math.asinh(Math.tan(lat * rad)) / Math.PI) / 2)
  return {
    from: [x, 2.5, z],
    to: [x + Math.sin(a) * 20, 2.5 + Math.tan(pitch) * 20, z - Math.cos(a) * 20],
    fov: (2 * Math.atan((Math.tan((Number(q.get('fov')) * rad) / 2) * 9) / 16)) / rad,
    link,
  }
}

export function brief(site) {
  const { key, id, code } = site
  const matches = sections.filter(([n]) => numberKey(n) === key)
  const model = matches.find(([, c]) => c !== 'Annex')?.[1] || (matches.length ? null : code)
  const label = namedPlaces.find(([c]) => c === model)
  let pts = matches.flatMap(([, , rings]) => rings[0])
  if (!pts.length && garage[code]) {
    const [x, z, u, v] = garage[code].bounds
    pts = [
      [x, z],
      [u, v],
    ]
  }
  if (!pts.length && ['CSC', 'CSCS'].includes(code))
    pts = footprints.filter(([c]) => c === code).flatMap(([, rings]) => rings[0])
  if (!pts.length && label) pts = [point(label.slice(2))]
  const xs = pts.map((p) => p[0]),
    zs = pts.map((p) => p[1])
  const span = (a) => Math.max(...a) - Math.min(...a)
  const mid = (a) => Math.min(...a) + span(a) / 2
  const center = pts.length ? [mid(xs), mid(zs)] : null
  const views = {}
  if (center) {
    const [x, z] = center
    for (const [name, dx, dz] of [
      ['north', 0, -1],
      ['east', 1, 0],
      ['south', 0, 1],
      ['west', -1, 0],
    ]) {
      const d = Math.max(42, (dx ? span(xs) : span(zs)) / 2 + 32)
      views[name] = { from: [x + dx * d, 1.7, z + dz * d], to: [x, 7, z], fov: 52 }
    }
  }
  const arrival = coreViews[model]
  if (arrival) views.arrival = { from: arrival.slice(0, 3), to: arrival.slice(3), fov: 52, portrait: true }
  // The seven apartment stops share one public photo and street index.
  const reference = /^UA[A-EKL]$/.test(model) ? 'UA' : model
  const line = readFileSync('docs/street-view.md', 'utf8')
    .split('\n')
    .find((l) => l.startsWith('| **' + reference + '**'))
  for (const [i, [link]] of [
    ...(line || '').matchAll(/https:\/\/www\.google\.com\/maps\/[^)\s]+/g),
  ].entries()) {
    views['street-' + (i + 1)] = streetCamera(link)
  }
  const photo = photos[reference]
  const spec = {
    id,
    model,
    center,
    span: Math.ceil(Math.max(90, span(xs), span(zs)) + 80),
    navigate: photo?.[0] ? 'https://navigate.fiu.edu/?id=2317#!m/' + photo[0] : null,
    views,
    targets: [],
    routes: [],
    unknowns: [],
  }
  return JSON.parse(JSON.stringify(spec, (_, v) => (typeof v === 'number' ? +v.toFixed(4) : v)))
}
