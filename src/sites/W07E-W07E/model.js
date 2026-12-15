import { box, group } from '../../art.js'

// Keep the sheet, posts and outer profile at distance. Close bracing,
// caps and slab joints share the same batch as the structural boxes.
function trimBox(p, ...args) {
  const part = box(p, ...args)
  part.userData.detailDistance = 21
  return part
}

const halfSpan = 7.02
const length = 18.7
const rise = 0.74
const width = Math.hypot(halfSpan, rise)
const pitch = Math.atan2(rise, halfSpan)
const edge = 0x2c506f
const steel = 0xb4bfc2
const frames = [-9, -3, 3, 9]

export function westCanopyE(root, plant, rings, mainFaces) {
  // The surveyed ridge lies southeast of the legacy campus map symbol.
  // Keep the north end behind the little shed and the east eave clear of 7A.
  const p = group(root, 256.06, 0, 628.4)
  p.rotation.y = 0.026
  box(p, 0xc9c8bb, 0, 0.01, 0, 13.98, 0.11, 18.52)
  for (const z of [-6, 0, 6]) trimBox(p, 0x989b95, 0, 0.066, z, 13.98, 0.006, 0.032)
  for (const x of [-2.33, 2.33]) trimBox(p, 0x989b95, x, 0.067, 0, 0.032, 0.007, 18.52)

  box(p, 0x537e9c, 0, 5.223, 0, 0.2, 0.043, length)
  trimBox(p, 0x617783, 0, 5.105, 0, 0.14, 0.13, length)
  for (const side of [-1, 1]) {
    const x = side * halfSpan * 0.5
    const post = side * 6.63
    const slope = -side * pitch
    // The eastern sheet reads lighter in the orthophoto. Bake the contrast
    // into the two slopes since the game's sun comes from the northwest.
    const blue = side < 0 ? 0x3a6697 : 0x4981ab
    box(p, blue, x, 4.818, 0, width, 0.068, length).rotation.z = slope
    trimBox(p, 0xc1cbcb, x, 4.775, 0, width, 0.027, length).rotation.z = slope
    box(p, edge, side * 7, 4.38, 0, 0.082, 0.215, length)
    trimBox(p, 0x6089a3, side * 7, 4.485, 0, 0.1, 0.031, length)
    for (const z of [-9.33, 9.33]) box(p, edge, x, 4.735, z, width, 0.224, 0.078).rotation.z = slope

    // Long purlins sit between the folded edge and the exposed rafters.
    for (const t of [1 / 3, 2 / 3])
      trimBox(p, 0x83959d, side * halfSpan * t, 5.08 - rise * t, 0, 0.105, 0.13, 18.56)
    trimBox(p, 0x657782, post, 4.27, 0, 0.19, 0.23, 18.18)
    for (const z of frames) {
      trimBox(p, 0xadaea4, post, 0.239, z, 0.44, 0.35, 0.44)
      trimBox(p, 0x5a6c77, post, 0.43, z, 0.335, 0.045, 0.335)
      box(p, steel, post, 2.35, z, 0.21, 3.94, 0.21)
      trimBox(p, steel, x, 4.58, z, width, 0.22, 0.16).rotation.z = slope
      trimBox(p, 0x899ba3, post - side * 0.49, 3.81, z, 1.39, 0.105, 0.1).rotation.z = -side * 0.776
    }
  }
}
