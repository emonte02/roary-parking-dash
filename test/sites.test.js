import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { inventory, numberKey, brief, streetCamera } from '../scripts/sites/catalog.mjs'
import { validate, assess, trace, checkSeams, categories } from '../scripts/sites/checks.mjs'
import { register } from '../scripts/sites/registration.mjs'

test('Building number joins the catalog to model names without committing the archive', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'mmc-site-'))
  t.after(() => rmSync(root, { force: true, recursive: true }))
  const publicSites = inventory(root)
  assert.deepEqual(
    publicSites.slice(0, 3).map((s) => s.id),
    ['001-PC', '002-DM', '003-GC'],
  )
  assert.equal(numberKey('06a'), '006A')
  assert.equal(numberKey('W01A'), 'W01A')
  mkdirSync(join(root, 'tools'))
  writeFileSync(
    join(root, 'tools/catalog.json'),
    JSON.stringify([{ number: '12', code: 'SHC', level: 'Roof', path: '012-SHC/test.pdf' }]),
  )
  const row = inventory(root).find((s) => s.key === '012')
  assert.equal(brief(row).model, 'SHSC')
  assert.deepEqual(row.missing, ['Roof'])
  for (const item of publicSites) {
    const spec = brief(item)
    if (spec.center) validate(spec)
  }
})

test('Street camera headings and horizontal FOV match the campus projection', () => {
  const { from, to, fov } = streetCamera(
    'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.7560590%2C-80.3739200&heading=170.0&pitch=8&fov=88',
  )
  assert.ok(Math.hypot(from[0] - 1170, from[2] - 612) < 0.01)
  assert.ok(to[1] > from[1] && to[2] > from[2] && to[0] > from[0])
  assert.ok(Math.abs(fov - 57.02) < 0.01)
})

test('Sheet registration fits rotation and scale and measures untouched points independently', () => {
  const controls = {
    fit: [
      [0, 0, 9, 10],
      [0, 2, 5, 10],
      [1, 1, 7, 12],
    ],
    test: [[1, 2, 5, 12]],
    tolerance: 0.2,
  }
  const result = register(controls)
  assert.ok(result.passed)
  assert.ok(Math.abs(result.scale - 2) < 1e-8)
  assert.ok(Math.abs(result.clockwise - 90) < 1e-8)
  const miss = register({ ...controls, test: [[1, 2, 5, 13]] })
  assert.ok(!miss.passed)
  assert.deepEqual(miss.transform, result.transform)
  assert.throws(
    () =>
      register({
        ...controls,
        fit: [
          [0, 0, 0, 0],
          [1, 0, 1, 0],
          [0, 1, 0, -1],
        ],
      }),
    /reflected/,
  )
  assert.throws(
    () =>
      register({
        ...controls,
        fit: [
          [0, 0, 0, 0],
          [1, 1, 1, 1],
          [2, 2, 2, 2],
        ],
      }),
    /Collinear/,
  )
  assert.throws(() => register({ ...controls, test: [controls.fit[1]] }), /Repeated/)
})

test('Traces retain floor height, include endpoints and identify a mid-path obstruction', () => {
  const points = [
    [0, 0],
    [1, 0],
    [1, 1],
  ]
  const y = []
  assert.equal(
    trace({ mode: 'walk', points }, (x, z, h) => {
      y.push(h)
      return x + z
    }),
    null,
  )
  assert.ok(y.includes(1))
  assert.deepEqual(
    trace({ mode: 'drive', points }, null, (x, z) => (z >= 0.4 ? null : 0)),
    [1, 0.4],
  )
  assert.deepEqual(
    trace({ mode: 'walk', points }, (x, z) => (z === 1 ? null : 0)),
    [1, 1],
  )
})

function fixture() {
  const camera = { from: [0, 2, 5], to: [0, 4, 0], fov: 52 }
  const spec = {
    center: [1, 2],
    span: 90,
    views: { entry: camera, reverse: { ...camera, holdout: true } },
    targets: categories.map((category, i) => ({
      id: category,
      category,
      source: 'test ' + i,
      target: 3,
      tolerance: 0.5,
      unit: 'm',
      view: i ? 'entry' : 'reverse',
    })),
    routes: ['walk', 'drive'].map((mode) => ({
      id: mode,
      mode,
      points: [
        [0, 0],
        [1, 0],
      ],
    })),
    unknowns: [],
  }
  const cost = {
    site: { calls: 100, triangles: 1000 },
    entry: { calls: 200, triangles: 1000 },
    reverse: { calls: 300, triangles: 1000 },
  }
  const run = {
    cost,
    specHash: 'frozen',
    environment: 'local',
    blocked: { walk: null, drive: null },
    rays: {},
  }
  const notes = {
    views: { site: 'aligned', entry: 'observed', reverse: 'checked' },
    change: 'test',
    issues: [],
    measured: Object.fromEntries(categories.map((c) => [c, 3])),
  }
  const best = structuredClone({ ...run, errors: assess(spec, run, notes).errors })
  return { spec, run, notes, best }
}
test('Readiness requires a second pass, complete review and a held-out view', () => {
  const { spec, run, notes, best } = fixture()
  assert.equal(assess(spec, run, notes).result, 'BASELINE')
  assert.equal(assess(spec, run, notes, best).result, 'READY FOR REVIEW')
  spec.unknowns.push('rear trim obscured')
  assert.equal(assess(spec, run, notes, best).result, 'REVIEW WITH GAPS')
  delete notes.measured.paths
  assert.equal(assess(spec, run, notes, best).result, 'HOLD')
  delete spec.views.reverse.holdout
  assert.equal(assess(spec, run, notes).result, 'INCOMPLETE')
  assert.throws(() => assess(spec, run, notes, { ...best, specHash: 'changed' }), /Recapture/)
})

test('A better facade cannot cancel a blocked route, a worse approach or a cost spike', () => {
  const { spec, run, notes, best } = fixture()
  best.errors.facade = 6
  notes.measured.facade = 4
  assert.equal(assess(spec, run, notes, best).result, 'ITERATE')
  notes.measured.entrances = 1
  run.blocked.walk = [14, 12]
  run.cost.reverse.calls = 350
  const result = assess(spec, run, notes, best)
  assert.equal(result.result, 'HOLD')
  assert.equal(result.misses[0].id, 'entrances')
  assert.match(result.next, /walk blocked/)
  assert.equal(result.regressions.length, 2)
  assert.deepEqual(result.improvements, ['facade'])
})

test('Manual observations cannot override a failed ray or bypass invalid tolerances', () => {
  const { spec, run, notes } = fixture()
  const target = spec.targets[0]
  target.ray = [
    [0, 8, 1],
    [0, 0, 1],
  ]
  run.rays.form = null
  assert.equal(assess(spec, run, notes).result, 'INCOMPLETE')
  target.ignoreFoliage = 'false'
  assert.throws(() => validate(spec), /Foliage exclusion/)
  target.ignoreFoliage = true
  validate(spec)
  target.tolerance = 0
  assert.throws(() => validate(spec), /Invalid target/)
})

test('Boundary contracts reject gaps, changes in width, kinks and ownership conflicts', () => {
  const a = { id: 'plaza', kind: 'walk', point: [1, 0, 3], width: 4, heading: 15, owner: 'A' }
  const b = { ...a, heading: 195 }
  assert.equal(checkSeams({ A: [a], B: [b] }), 1)
  assert.throws(() => checkSeams({ A: [a] }), /requires two/)
  for (const change of [{ heading: 15 }, { owner: 'B' }, { width: 3.9 }, { point: [1, 0.12, 3] }]) {
    assert.throws(() => checkSeams({ A: [a], B: [{ ...b, ...change }] }))
  }
})
