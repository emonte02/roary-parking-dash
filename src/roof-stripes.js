import * as T from 'three'

// Parking stripes are flat, upward-facing paint. Share the same two
// triangles across every stripe and keep a single draw per visible roof.
const stripePanel = new T.PlaneGeometry(0.105, 5.35).rotateX(-Math.PI / 2)
const stripePaint = new T.MeshLambertMaterial({ color: 0xf8eed5 })
export function roofStripes(g, height, spaces, profile) {
  const bays = spaces.filter(([, , , id]) => id === g.number)
  const paint = new T.InstancedMesh(stripePanel, stripePaint, bays.length * 2)
  paint.position.y = height
  paint.userData.ground = true
  paint.receiveShadow = true
  const matrix = new T.Matrix4()
  const edge = g.number <= 4 ? 0.65 : 0
  const side = 1.335 + stripePanel.parameters.width / 2
  const end = stripePanel.parameters.height / 2
  let i = 0
  for (const [x, z, a] of bays) {
    // The survey rows are slightly skewed relative to the four aligned
    // decks. Move both stripes together, retaining the stall angle and
    // pitch. Ground parking and the calibrated ramp garages are separate.
    const sin = Math.sin(a),
      cos = Math.cos(a)
    const dx = g.w / 2 - edge - side * Math.abs(cos) - end * Math.abs(sin)
    const dz = g.h / 2 - edge - end * Math.abs(cos) - side * Math.abs(sin)
    const u = T.MathUtils.clamp(x - g.cx, -dx, dx),
      v = T.MathUtils.clamp(z - g.cz, -dz, dz)
    matrix.makeRotationY(a)
    for (const s of [-1.335, 1.335]) {
      const px = u + s * cos,
        pz = v - s * sin
      // Project both axes of the painted rectangle onto the local ramp.
      // The horizontal coordinates and the original bay angle stay fixed.
      const ramp = profile?.(px + g.cx, pz + g.cz)
      const [dy, sx, sz] = ramp ?? [0, 0, 0]
      matrix.elements[1] = sx * cos - sz * sin
      matrix.elements[9] = sx * sin + sz * cos
      matrix.setPosition(px, dy, pz)
      paint.setMatrixAt(i++, matrix)
    }
  }
  return paint
}
