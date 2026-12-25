// A traffic route forks at a single node. The outside paint follows two
// separate curbs, each continuing from the undivided road to one branch.
export function joinShoulders(streets) {
  const nodes = new Map()
  for (const street of streets) {
    const { edge } = street
    street.sides = new Map()
    for (const side of [-1, 1]) {
      street.sides.set(
        side,
        edge.map(([x, z, nx, nz, w]) => [x + side * nx * w, z + side * nz * w]),
      )
    }
    for (const start of [true, false]) {
      const [x, z] = edge.at(start ? 0 : -1)
      const key = [x.toFixed(3), z.toFixed(3)].join()
      if (!nodes.has(key)) nodes.set(key, [])
      nodes.get(key).push({ street, start })
    }
  }
  for (const ends of nodes.values()) {
    if (ends.length !== 3) continue
    const trunk = ends.filter((e) => !e.street.oneway)
    if (trunk.length !== 1) continue
    const outgoing = ends.find((e) => e.street.oneway && e.start)
    const incoming = ends.find((e) => e.street.oneway && !e.start)
    if (!outgoing || !incoming) continue
    for (const branch of [outgoing, incoming]) {
      const side = branch.start === trunk[0].start ? -1 : 1
      const main = fromNode(trunk[0], side)
      const outer = fromNode(branch, 1)
      const inner = fromNode(branch, -1)
      const a = Math.min(2, Math.floor((main.length - 1) / 2))
      const b = Math.min(10, Math.floor((outer.length - 1) / 2))
      if (a < 1 || b < 1) continue
      // Trim the inward-facing hooks. The inner edge belongs to the
      // splitter island farther up the branch, never the open throat.
      for (let i = 0; i < b; i++) inner[i].skip = true
      // Hermite interpolation matches the direction of each adjoining
      // edge. Share the same position on both sides of the route seam.
      for (let i = -a + 1; i < b; i++) {
        const t = (i + a) / (a + b)
        for (const k of [0, 1]) {
          const u = main[a][k],
            v = outer[b][k]
          const du = (u - main[a + 1][k]) * (a + b)
          const dv = (outer[b + 1][k] - v) * (a + b)
          const p = u + (v - u) * t * t * (3 - 2 * t) + t * (1 - t) * ((1 - t) * du - t * dv)
          if (i <= 0) main[-i][k] = p
          if (i >= 0) outer[i][k] = p
        }
      }
    }
  }
}

function fromNode({ street, start }, side) {
  const points = street.sides.get(side)
  return start ? points : points.slice().reverse()
}
