// Follow the south face of MANGO before turning northeast into Ryder.
// Parameterize offsets on the same circle so the inside and outside fascias
// stay concentric and the deck has no mitre seams.
export const mouth = [896.21, 476.87]
export const end = [909.35, 472.2]
const sweep = (55 * Math.PI) / 180
const radius = (mouth[1] - end[1]) / (1 - Math.cos(sweep))
const center = [end[0] - radius * Math.sin(sweep), mouth[1] - radius]
export const postWidth = 0.31,
  postOffset = 1.55

export function arcEdge(offset = 0) {
  const points = [[mouth[0], mouth[1] + offset]]
  for (let j = 0; j <= 12; j++) {
    const angle = (j * sweep) / 12
    points.push([
      center[0] + (radius + offset) * Math.sin(angle),
      center[1] + (radius + offset) * Math.cos(angle),
    ])
  }
  return points
}
export function band(a, b) {
  return [...arcEdge(a), ...arcEdge(b).reverse()]
}
export const ryderWalk = arcEdge()
export const deck = band(-2.06, 2.06)
