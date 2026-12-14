// The survey connects three pairs of buildings by a narrow corridor.
// Split at the two opposing corners, keeping every original perimeter point.
// Courtyards are all in the lower (first) building.
const connections = {
  SIPA: ['LC', [864, 565], [865, 568], false],
  OE: ['CP', [1303, 356], [1302, 362], true],
  AHC1: ['AHC2', [1449, 406], [1453, 404], true],
}
export function wings(code, rings) {
  const seam = connections[code]
  if (!seam) return [[code, rings]]
  const [other, start, end, wraps] = seam
  const [outline, ...holes] = rings
  const nearest = ([x, z]) => {
    const distance = ([a, b]) => Math.hypot(x - a, z - b)
    return outline.reduce((best, p, i) => (distance(p) < distance(outline[best]) ? i : best), 0)
  }
  const a = nearest(start),
    b = nearest(end)
  const inner = outline.slice(a, b + 1)
  const outer = outline.slice(b).concat(outline.slice(0, a + 1))
  return [
    [code, [wraps ? inner : outer, ...holes]],
    [other, [wraps ? outer : inner]],
  ]
}
