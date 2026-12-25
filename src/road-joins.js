// Traffic connectors can terminate inside a through route. Their offset
// stripes can overlap even if the route endpoints are metres apart.
// Work on the visible runs after trimming for driveways and crossings.
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

function direction(a, b) {
  const d = distance(a, b)
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
}

function blend(left, right, clear) {
  // Both arrays point away from the possible join. Locate the overlap
  // first, then trim back along both legs to obtain clean tangents.
  let gap = Infinity,
    i,
    j
  for (let a = 0; a < Math.min(6, left.length - 1); a++) {
    for (let b = 0; b < Math.min(6, right.length - 1); b++) {
      const d = distance(left[a], right[b])
      if (d < gap) {
        gap = d
        i = a
        j = b
      }
    }
  }
  if (gap > 1.15) return
  const incoming = direction(left[i + 1], left[i])
  const outgoing = direction(right[j], right[j + 1])
  const dot = incoming[0] * outgoing[0] + incoming[1] * outgoing[1]
  // Leave genuine openings, opposite edges and straight continuations alone.
  if (dot < 0.4 || dot > 0.998) return
  // Try a generous radius first. Tight curb returns need a shorter
  // transition to keep both edges of the stripe on the pavement.
  const trim = Math.max(2, Math.ceil(8 * Math.sqrt(1 - dot)))
  for (let n = trim; n >= 2; n--) {
    const joined = connect(
      left,
      right,
      Math.min(i + n, left.length - 2),
      Math.min(j + n, right.length - 2),
      clear,
    )
    if (joined) return joined
  }
}

function connect(left, right, i, j, clear) {
  const a = left[i],
    b = right[j]
  const u = direction(left[i + 1], a),
    v = direction(b, right[j + 1])
  const length = distance(a, b)
  if (length < 1) return
  const steps = Math.ceil(length / 0.35)
  const curve = []
  for (let k = 1; k < steps; k++) {
    const t = k / steps
    const p = [0, 1].map(
      (axis) =>
        a[axis] +
        (b[axis] - a[axis]) * t * t * (3 - 2 * t) +
        length * t * (1 - t) * ((1 - t) * u[axis] - t * v[axis]),
    )
    const prev = curve.at(-1) ?? a
    if (!clear(p) || !clear([(p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2])) return
    curve.push(p)
  }
  const last = curve.at(-1)
  if (!clear([(last[0] + b[0]) / 2, (last[1] + b[1]) / 2])) return
  return [...left.slice(i).reverse(), ...curve, ...right.slice(j)]
}

export function joinPaint(runs, clear) {
  const result = []
  for (let run of runs) {
    for (const start of [true, false]) {
      const end = run.at(start ? 0 : -1)
      for (let i = 0; i < result.length; i++) {
        const other = result[i]
        const first = distance(end, other[0]) < distance(end, other.at(-1))
        if (distance(end, other.at(first ? 0 : -1)) > 6.5) continue
        const merged = blend(
          first ? other : other.slice().reverse(),
          start ? run : run.slice().reverse(),
          clear,
        )
        if (!merged) continue
        result.splice(i, 1)
        run = start ? merged : merged.reverse()
        break
      }
    }
    result.push(run)
  }
  return result
}
