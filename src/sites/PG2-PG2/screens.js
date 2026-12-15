import {
  CanvasTexture,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three'

// The precast squares alternate with small open vents. A relief tile keeps the
// diagonal breeze blocks legible at walking distance without a mesh per petal.
function panel(open) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 192
  const c = canvas.getContext('2d')
  function fill(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  fill('#f7e6cd', 0, 0, 192, 192)
  fill('#ac947c', 0, 0, 190, 189)
  fill('#302e31', 6, 6, 180, 180)
  if (open) {
    fill('#16171d', 6, 6, 180, 50)
    fill('#1d2027', 6, 6, 20, 180)
    for (const y of [124, 161]) {
      fill('#8c8984', 6, y, 180, 5)
      fill('#4a4845', 6, y + 5, 180, 4)
    }
  } else {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.save()
        c.translate(28.5 + i * 45, 28.5 + j * 45)
        for (const [offset, color] of [
          [3, '#7b6d5d'],
          [0, '#cebaa5'],
        ]) {
          c.save()
          c.translate(0, offset)
          c.lineWidth = 3.1
          c.strokeStyle = color
          c.strokeRect(-22, -22, 44, 44)
          for (let k = 0; k < 4; k++) {
            c.beginPath()
            c.moveTo(0, 0)
            c.quadraticCurveTo(-19, -8, 0, -22)
            c.quadraticCurveTo(19, -8, 0, 0)
            c.lineTo(22, 22)
            c.stroke()
            c.rotate(Math.PI / 2)
          }
          c.restore()
        }
        c.restore()
      }
    fill('rgba(29,25,20,.39)', 5, 6, 181, 11)
    fill('rgba(29,25,20,.24)', 5, 6, 9, 180)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return new MeshLambertMaterial({ map })
}

export function screens(root) {
  const groups = [[], []]
  function field(parent, x, y, z, size, open = false) {
    groups[Number(open)].push({ parent, x, y, z, size })
  }
  field.install = () => {
    root.updateWorldMatrix(true, true)
    const inverse = root.matrixWorld.clone().invert()
    for (const [kind, items] of groups.entries()) {
      const plates = new InstancedMesh(new PlaneGeometry(), panel(kind === 1), items.length)
      const local = new Matrix4(),
        transform = new Matrix4()
      items.forEach(({ parent, x, y, z, size }, i) => {
        local.makeScale(size, size, 1).setPosition(x, y, z)
        plates.setMatrixAt(i, transform.multiplyMatrices(inverse, parent.matrixWorld).multiply(local))
      })
      root.add(plates)
    }
  }
  return field
}
