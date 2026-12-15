import { fence } from './plan.js'
import { at, distance, frame } from './panels.js'

const aluminum = 0xe0e0d9,
  sling = 0x185074,
  shade = 0x026989

// Two lengths of blue sling fabric on a pale, folded aluminium frame.
function chair(s, f, lounge) {
  const back = lounge ? 0.53 : 0.21,
    seat = lounge ? 1.13 : 0.43,
    width = lounge ? 0.35 : 0.25
  const low = lounge ? 0.37 : 0.49,
    high = low + 0.47
  function panel(color, x, u, y, h, a, b) {
    s.face(color, at(f(x, a), y), at(f(u, a), y), at(f(u, b), h), at(f(x, b), h))
  }
  panel(sling, -width, width, high, low, -back, 0)
  panel(lounge ? 0x225b7c : 0x486072, -width, width, low, low, 0, seat)
  for (const side of [-1, 1]) {
    const x = width * side
    panel(aluminum, x, x + side * 0.036, high + 0.01, low + 0.01, -back, 0)
    s.wall(aluminum, f(x, 0), f(x, seat), low - 0.045, low + 0.02)
    for (const z of [0, seat - 0.09]) s.wall(aluminum, f(x, z), f(x, z + 0.04), 0.07, low)
    s.barrier(f(x * 0.84, -back), f(x * 0.84, seat), 0.07, high)
  }
  panel(aluminum, -width, width, high - 0.025, high, -back + 0.015, -back)
}

function umbrella(s, p, open) {
  const f = frame(p, [p[0] + 1, p[1]])
  for (const sign of [-1, 1]) s.wall(aluminum, f(-0.022, sign * 0.022), f(0.022, -sign * 0.022), 0.07, 2.66)
  s.barrier(f(-0.03), f(0.03), 0.07, 2.68)
  const r = open ? 1.51 : 0.17,
    y = open ? 2.13 : 1.15
  function rim(i) {
    const a = (i * Math.PI) / 4
    return at(f(r * Math.cos(a), r * Math.sin(a)), y)
  }
  for (let i = 0; i < 8; i++) {
    s.face(i % 2 ? shade : 0x0788a8, rim(i), rim(i + 1), at(p, 2.65))
    if (open)
      s.face(
        0x0f91af,
        at(p, 2.76),
        at(f((rim(i)[0] - p[0]) * 0.19, (rim(i)[2] - p[1]) * 0.19), 2.58),
        at(f((rim(i + 1)[0] - p[0]) * 0.19, (rim(i + 1)[2] - p[1]) * 0.19), 2.58),
      )
  }
}

// Five small groups on the broad southwest apron. The closed parasols at
// the perimeter leave the long views from the gate toward the halls open.
const tables = [
  [927.6, 789.7],
  [931.7, 786.9],
  [932.4, 791.2],
  [927.4, 793.5],
  [928.8, 797.6],
]
function table(s, p, open) {
  const f = frame(p, [p[0] + 1, p[1] - 0.3])
  const circle = Array.from({ length: 8 }, (_, i) =>
    f(0.72 * Math.cos((i * Math.PI) / 4), 0.72 * Math.sin((i * Math.PI) / 4)),
  )
  s.flat(0x526770, circle, 0.81)
  for (let i = 0; i < 8; i++) s.wall(aluminum, circle[i], circle[(i + 1) % 8], 0.75, 0.81)
  s.barrier(f(-0.6), f(0.6), 0, 0.81)
  s.barrier(f(0, -0.6), f(0, 0.6), 0, 0.81)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    chair(
      s,
      frame(
        f(1.09 * Math.cos(a), 1.09 * Math.sin(a)),
        f(1.09 * Math.cos(a) - Math.sin(a), 1.09 * Math.sin(a) + Math.cos(a)),
      ),
      false,
    )
  }
  umbrella(s, p, open)
}

function lifeguard(s) {
  umbrella(s, [941.85, 777.77], true)
  const f = frame([941, 778.22], [942, 777.64])
  for (const side of [-1, 1]) {
    const x = side * 0.43
    s.wall(0xc24d3b, f(x, -0.42), f(x, 0.61), 0.07, 0.14)
    for (const z of [-0.3, 0.45]) s.wall(aluminum, f(x, z), f(x, z + 0.095), 0.1, 1.04)
    s.wall(aluminum, f(x, -0.31), f(x, 0.55), 0.99, 1.1)
    s.barrier(f(x, -0.4), f(x, 0.52), 0, 1.4)
  }
  s.flat(aluminum, [f(-0.48, -0.34), f(0.48, -0.34), f(0.48, 0.56), f(-0.48, 0.56)], 1.08)
  s.wall(aluminum, f(-0.46, 0.52), f(0.46, 0.52), 1.06, 1.55)
  for (const h of [0.39, 0.72]) s.wall(aluminum, f(-0.43, -0.28), f(0.43, -0.28), h, h + 0.08)
}

export function terrace(s, d, plant) {
  // Keep all chair feet inside the fence. The narrow east side has just
  // one row, with a clear aisle between the footrests and the ladders.
  for (const [i, n] of [
    [0, 5],
    [1, 5],
    [3, 2],
    [4, 2],
    [6, 4],
    [7, 3],
    [8, 3],
    [9, 4],
    [10, 4],
    [11, 4],
    [12, 4],
    [13, 6],
    [14, 5],
    [15, 4],
  ]) {
    const a = fence[i],
      b = fence[i + 1],
      l = distance(a, b),
      edge = frame(a, b)
    for (let j = 0; j < n; j++) {
      const x = ((l - 1.5) * (j + 0.5)) / n + 0.75
      const p = edge(x, i >= 13 ? 0.92 : 1.12)
      chair(d, frame(p, edge(x + 1, i >= 13 ? 0.92 : 1.12)), true)
    }
    if (i !== 3 && i !== 7 && i !== 8) umbrella(d, edge(l / 2, 0.38), false)
  }
  tables.forEach((p, i) => table(d, p, i === 1 || i === 3))
  lifeguard(d)

  // Narrow planted margin tight to the screen. The common quad and the
  // trees along the exterior of the entry walk belong to the shared site.
  for (const [i, height] of [
    [2, 7.1],
    [4, 7.6],
    [6, 7],
    [8, 8.1],
    [9, 7.5],
    [10, 8],
    [11, 7.4],
    [12, 8.4],
    [13, 7.9],
    [14, 7.5],
    [15, 7.9],
    [16, 7.2],
  ]) {
    const edge = frame(fence[i], fence[i + 1])
    const p = edge(i === 13 ? 0.72 : 0.46, 0.39)
    plant(0, ...p, height)
    s.flat(0x6a674e, [edge(0.12, 0.02), edge(0.91, 0.02), edge(0.91, 0.75), edge(0.12, 0.75)], 0.072)
  }
}
