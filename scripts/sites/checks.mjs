// Shared by the local survey tool and the offline renderer. Never import a
// review file here. Only the camera and probe coordinates enter the renderer.
export const categories = ['form', 'facade', 'entrances', 'paths', 'roads', 'landscape']
export const vector = (p, n) => Array.isArray(p) && p.length === n && p.every(Number.isFinite)
const text = (s) => typeof s === 'string' && s.trim().length > 0
export const validKey = (s) =>
  typeof s === 'string' && /^[a-z0-9][a-z0-9_-]*$/i.test(s) && !Object.hasOwn(Object.prototype, s)
const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))

export function validate(spec) {
  const { center, span, views, targets, routes, unknowns } = spec
  if (!vector(center, 2) || !(span > 0 && Number.isFinite(span)))
    throw Error('Set a surveyed center [east,south] and span in metres')
  if (!views || !Object.keys(views).length) throw Error('Add at least one approach camera')
  for (const [key, { from, to, fov }] of Object.entries(views)) {
    if (
      !validKey(key) ||
      ['site', 'aerial'].includes(key) ||
      !vector(from, 3) ||
      !vector(to, 3) ||
      !distance(from, to) ||
      !Number.isFinite(fov) ||
      fov <= 0 ||
      fov >= 170
    )
      throw Error('Invalid view ' + key)
  }
  if (!Array.isArray(unknowns) || !unknowns.every(text))
    throw Error('List unresolved evidence gaps as strings')
  const used = new Set()
  for (const { id } of [...targets, ...routes]) {
    if (!validKey(id) || used.has(id)) throw Error('Invalid or repeated check ' + id)
    used.add(id)
  }
  for (const t of targets) {
    if (
      !categories.includes(t.category) ||
      !text(t.source) ||
      !text(t.unit) ||
      !Number.isFinite(t.target) ||
      !Number.isFinite(t.tolerance) ||
      t.tolerance <= 0 ||
      !(Object.hasOwn(views, t.view) || t.view === 'site')
    )
      throw Error('Invalid target ' + t.id)
    if (t.ignoreFoliage !== undefined && (typeof t.ignoreFoliage !== 'boolean' || !t.ray))
      throw Error('Foliage exclusion requires a ray and a boolean flag for ' + t.id)
    if (t.ray && !(Array.isArray(t.ray) && t.ray.length === 2 && t.ray.every((p) => vector(p, 3))))
      throw Error('Expected two 3D points for ' + t.id)
    if (t.ray && (!distance(...t.ray) || t.unit !== 'm')) throw Error('Invalid ray ' + t.id)
  }
  for (const r of routes) {
    if (
      !['walk', 'drive'].includes(r.mode) ||
      !Array.isArray(r.points) ||
      r.points.length < 2 ||
      !r.points.every((p, i) => vector(p, 2) && (!i || distance(p, r.points[i - 1]) > 0)) ||
      !Number.isFinite(r.y ?? 0)
    )
      throw Error('Invalid route ' + r.id)
  }
}

export function trace(route, floor, drive) {
  let y = route.y ?? 0
  for (let i = 1; i < route.points.length; i++) {
    const a = route.points[i - 1],
      b = route.points[i]
    const steps = Math.ceil(distance(a, b) / 0.2)
    const heading = Math.atan2(b[0] - a[0], b[1] - a[1])
    for (let j = 0; j <= steps; j++) {
      const x = a[0] + ((b[0] - a[0]) * j) / steps,
        z = a[1] + ((b[1] - a[1]) * j) / steps
      y = route.mode === 'walk' ? floor(x, z, y) : drive(x, z, y, heading)
      if (!Number.isFinite(y)) return [x, z].map((v) => +v.toFixed(2))
    }
  }
  return null
}

// Compare against a frozen reference, not the previous render as ground truth.
// No combined beauty score can compensate for a blocked route or an omitted side.
export function assess(spec, run, notes, best) {
  validate(spec)
  if (best && (best.specHash !== run.specHash || best.environment !== run.environment))
    throw Error('Different brief or renderer. Recapture both revisions before comparing.')
  const blockers = [],
    gaps = [],
    misses = [],
    regressions = [],
    improvements = []
  const views = ['site', ...Object.keys(spec.views)]
  const groups = new Set()
  let holdout = false,
    fitted = false
  for (const id of views) {
    if (!text(notes.views?.[id])) gaps.push('Inspect ' + id)
    const current = run.cost[id],
      prior = best?.cost[id]
    if (!current) throw Error('Missing render ' + id)
    for (const key of ['calls', 'triangles']) {
      if (!Number.isFinite(current[key])) throw Error('Missing render statistic ' + id)
      // A warning threshold for inspection, not an FPS estimate.
      if (prior && current[key] > 1.1 * prior[key]) regressions.push(id + ' ' + key + ' up >10%')
    }
  }
  for (const route of spec.routes) {
    const at = run.blocked[route.id]
    if (at !== null) blockers.push(route.id + ' blocked or untested at ' + JSON.stringify(at))
  }
  if (!spec.routes.some((r) => r.mode === 'walk')) gaps.push('Trace an entrance walk')
  if (!spec.routes.some((r) => r.mode === 'drive')) gaps.push('Trace the approach road')
  const errors = {}
  for (const t of spec.targets) {
    const value = t.ray ? run.rays[t.id] : notes.measured[t.id]
    if (!Number.isFinite(value)) {
      gaps.push('Missing measurement ' + t.id)
      if (best?.errors[t.id] !== undefined) regressions.push(t.id + ' lost measurement')
      continue
    }
    groups.add(t.category)
    if (spec.views[t.view]?.holdout === true) holdout = true
    else if (t.view !== 'site') fitted = true
    const delta = value - t.target
    const error = Math.abs(delta) / t.tolerance
    errors[t.id] = error
    if (error > 1) misses.push({ id: t.id, delta: +delta.toFixed(4), unit: t.unit, error })
    const old = best?.errors[t.id]
    if (best && old === undefined) gaps.push('Baseline missing ' + t.id)
    if (old !== undefined && error > 1 && error > old) regressions.push(t.id)
    if (old > 1 && error < old) improvements.push(t.id)
  }
  for (const group of categories) if (!groups.has(group)) gaps.push('No measured ' + group + ' target')
  if (!fitted) gaps.push('Measure a reference approach')
  if (!holdout) gaps.push('Measure an independent holdout view')
  if (!text(notes.change)) gaps.push('Describe this pass')
  if (!Array.isArray(notes.issues) || !notes.issues.every(text)) throw Error('List open issues as strings')
  blockers.push(...notes.issues)
  misses.sort((a, b) => b.error - a.error)
  let result = 'READY FOR REVIEW'
  if (blockers.length || regressions.length) result = 'HOLD'
  else if (gaps.length) result = 'INCOMPLETE'
  else if (misses.length) result = 'ITERATE'
  else if (!best) result = 'BASELINE'
  else if (spec.unknowns.length) result = 'REVIEW WITH GAPS'
  const next =
    blockers[0] ??
    regressions[0] ??
    gaps[0] ??
    misses[0]?.id ??
    spec.unknowns[0] ??
    (best ? 'Independent review and integration' : 'Repeat on a second pass')
  return { result, next, blockers, regressions, gaps, misses, improvements, unknowns: spec.unknowns, errors }
}

// The two teams describe the same cross-section at the join, both looking
// outwards. Reject dangling edges and duplicate ownership in the combined tree.
export function checkSeams(sites) {
  const joins = new Map()
  for (const [site, edges] of Object.entries(sites)) {
    for (const edge of edges) {
      const { id, point, width, heading, owner, kind } = edge
      if (
        !validKey(id) ||
        !vector(point, 3) ||
        !Number.isFinite(width) ||
        width <= 0 ||
        !Number.isFinite(heading) ||
        !text(owner) ||
        !text(kind)
      )
        throw Error('Bad edge at ' + site)
      if (!joins.has(id)) joins.set(id, [])
      joins.get(id).push({ ...edge, site })
    }
  }
  for (const [id, edges] of joins) {
    const [a, b] = edges
    if (
      edges.length !== 2 ||
      a.site === b.site ||
      a.kind !== b.kind ||
      a.owner !== b.owner ||
      ![a.site, b.site].includes(a.owner)
    )
      throw Error(id + ' requires two sites, one kind and one agreed owner')
    if (
      distance(a.point, b.point) > 0.05 ||
      Math.abs(a.width - b.width) > 0.05 ||
      Math.cos(((a.heading - b.heading) * Math.PI) / 180) > -Math.cos(Math.PI / 180)
    )
      throw Error(id + ' position, width or heading mismatch')
  }
  return joins.size
}
