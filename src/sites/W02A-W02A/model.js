import { box, group } from '../../art.js'
import { center, halfDepth as z, halfLength as x, yaw } from './plan.js'

const wall = 0xb9beb9,
  roof = 0xd3dbdc,
  foldedEdge = 0xd1d6cf,
  seam = 0x858f8c,
  shadow = 0x515b5c

// The apron lies north, the hedge south. The two clear stretches of
// frontage suggest these breaks. The paired leaves and trim are estimates.
function frontage(g) {
  function panel(start, end) {
    box(g, wall, (start + end) / 2, 1.34, -z + 0.075, end - start, 2.38, 0.15)
  }
  let start = -x
  for (const [u, half] of [
    [-2.6, 0.9],
    [1.24, 0.76],
  ]) {
    panel(start, u - half)
    start = u + half
    box(g, wall, u, 2.38, -z + 0.075, half * 2, 0.3, 0.15)
    box(g, shadow, u, 1.19, -z + 0.14, half * 2, 2.08, 0.035)
    box(g, foldedEdge, u, 2.23, -z - 0.012, half * 2 + 0.22, 0.08, 0.19)
    box(g, 0xaaa9a0, u, 0.065, -z - 0.15, half * 2 + 0.17, 0.12, 0.49)
    for (const side of [-1, 1]) {
      const leaf = u + side * half * 0.5
      box(g, foldedEdge, u + side * (half + 0.027), 1.17, -z + 0.042, 0.076, 2.1, 0.154)
      box(g, 0x82989b, leaf, 1.18, -z + 0.1, half - 0.035, 2.005, 0.052)
      box(g, 0x687c7e, leaf, 0.34, -z + 0.068, half - 0.046, 0.28, 0.02)
      box(g, shadow, u + side * 0.094, 1.12, -z + 0.039, 0.044, 0.265, 0.08)
    }
  }
  panel(start, x)
}

export function westTwoA(root) {
  const g = group(root, center[0], 0, center[1])
  g.rotation.y = yaw
  box(g, 0x656e6a, 0, 0.05, 0, 2 * x, 0.2, 2 * z)
  box(g, wall, 0, 1.34, 0.075, 2 * x, 2.38, 2 * z - 0.15)
  frontage(g)
  box(g, shadow, 0, 2.59, 0, 2 * x, 0.12, 2 * z)
  for (const u of [-2.6, -0.32, 2.08, 3.68]) box(g, seam, u, 1.34, z, 0.047, 2.36, 0.034)

  // Narrow seams and handles occupy less than a pixel on distant passes.
  for (const part of g.children)
    if (Math.min(part.scale.x, part.scale.z) < 0.09) part.userData.detailDistance = 42

  // A slight crown, dropping roughly 5 cm from the middle to either lip.
  for (const side of [-1, 1]) {
    box(g, roof, 0, 2.66, side * 0.68, 10.64, 0.09, 1.364).rotation.x = side * Math.atan(0.05 / 1.36)
    box(g, seam, 0, 2.605, side * 1.361, 10.66, 0.135, 0.047)
    box(g, seam, side * x, 1.34, 0, 0.036, 2.36, 0.048)
    for (const end of [-1, 1])
      box(
        g,
        foldedEdge,
        end * (x - 0.034),
        1.34,
        side * (z - 0.034),
        0.113,
        2.36,
        0.113,
      ).userData.detailDistance = 42
  }
}
