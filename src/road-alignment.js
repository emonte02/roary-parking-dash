// Fit the paint independently of small shifts in the traffic survey. Use
// tangents in metres and round their intersections with circular fillets.
// Keep the station of every width change independent of these bends.
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])

function tangents(points) {
  const result = [points[0]]
  function span(first, last) {
    const a = points[first],
      b = points[last],
      length = distance(a, b)
    // Long straights can have sub-metre registration drift. On short
    // approaches retain the tighter controls around islands and turn pockets.
    let error = Math.min(0.7, 0.14 + length * 0.009),
      split
    for (let i = first + 1; i < last; i++) {
      const p = points[i]
      const t = length
        ? Math.min(
            1,
            Math.max(0, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (length * length)),
          )
        : 0
      const d = Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1]))
      if (d > error) {
        error = d
        split = i
      }
    }
    if (split) {
      span(first, split)
      span(split, last)
    } else result.push(b)
  }
  span(0, points.length - 1)
  return result
}

function fillet(path, i) {
  const a = path[i - 1],
    b = path[i],
    c = path[i + 1]
  const incoming = Math.atan2(b[1] - a[1], b[0] - a[0])
  const outgoing = Math.atan2(c[1] - b[1], c[0] - b[0])
  const turn = Math.atan2(Math.sin(outgoing - incoming), Math.cos(outgoing - incoming))
  // Each bend owns at most half of the adjoining straights. Bound the
  // cut across the corner so the paint cannot shortcut a tight return.
  if (Math.abs(turn) < 0.001 || Math.abs(turn) > 2.8) return [b]
  const trim = Math.min(0.49 * distance(a, b), 0.49 * distance(b, c), 0.32 / Math.tan(Math.abs(turn) / 4))
  const radius = trim / Math.tan(turn / 2)
  const x = b[0] - trim * Math.cos(incoming) - radius * Math.sin(incoming)
  const z = b[1] - trim * Math.sin(incoming) + radius * Math.cos(incoming)
  const n = Math.max(2, Math.ceil(Math.abs(turn) * Math.max(12, Math.abs(radius) / 1.2)))
  return Array.from({ length: n + 1 }, (_, k) => {
    const theta = incoming + (turn * k) / n
    return [x + radius * Math.sin(theta), z - radius * Math.cos(theta)]
  })
}

function stations(line) {
  const result = [0]
  for (let i = 1; i < line.length; i++) result.push(result.at(-1) + distance(line[i - 1], line[i]))
  return result
}

function sampler(line) {
  const d = stations(line)
  const length = d.at(-1)
  let i = 1
  return {
    length,
    at(f) {
      const s = f * length
      while (i < d.length - 1 && d[i] < s) i++
      const t = (s - d[i - 1]) / (d[i] - d[i - 1] || 1)
      return line[i - 1].map((a, k) => a + (line[i][k] - a) * t)
    },
  }
}

// Remove short excursions that leave and return to the same nominal
// two-lane section. A widening into a turn pocket must retain its taper.
function laneProfile(line) {
  const profile = line.slice()
  let start
  for (const [i, [, , w, m]] of line.entries()) {
    if (m !== 0.15 || Math.abs(w - 3.18) > 0.38) start = undefined
    else if (w === 3.18) {
      if (start !== undefined)
        for (let j = start + 1; j < i; j++) profile[j] = [line[j][0], line[j][1], 3.18, m]
      start = i
    }
  }
  return profile
}

export function roadAlignment(name, line) {
  // On west SW 11th the shift between the Lot 29 and field entrances
  // comes from the parking mouths. Aim at the SW 116th junction instead.
  if (name === 'Southwest 11th Street' && line.at(-1)[0] < 130) {
    line = line.filter(([x]) => x >= 406 || x <= 234)
  }
  // SW 115th has one straight past Lot 26, a shallow deflection to the
  // SW 17th stop bar and an unstriped parking aisle beyond the junction.
  const stadium = name === 'Southwest 115th Avenue'
  if (stadium)
    line = [
      [386, 572, 3.18, 0.15],
      [391.65, 823, 3.18, 0.15],
      [392.75, 852.5, 3.18, 0.15],
    ]
  const path = (stadium ? line : tangents(line)).map(([x, z]) => [x, z])
  const axis = [path[0]]
  for (let i = 1; i < path.length - 1; i++) axis.push(...fillet(path, i))
  axis.push(path.at(-1))
  const center = sampler(axis),
    profile = sampler(laneProfile(line))
  const n = Math.max(1, Math.ceil(center.length / 1.2))
  return Array.from({ length: n + 1 }, (_, j) => {
    const [x, z] = center.at(j / n)
    const [, , w, m] = profile.at(j / n)
    return [x, z, w, m]
  })
}
