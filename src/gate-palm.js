// A Bismarck palm has a dense silver crown of pleated fans above a short
// dark trunk. Build one deterministic sprite for the rows at both gates.
export function addFanPalm(atlas) {
  const canvas = document.createElement('canvas')
  canvas.width = 1920
  canvas.height = 1024
  const g = canvas.getContext('2d')
  // Append a 384 by 576 cell without resampling the original four crops.
  g.drawImage(atlas.image, 0, 0)
  g.translate(1536, 0)
  g.beginPath()
  g.rect(0, 0, 384, 576)
  g.clip()
  let seed = 107
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const trunk = g.createLinearGradient(172, 0, 212, 0)
  trunk.addColorStop(0, '#291f1a')
  trunk.addColorStop(0.36, '#66574a')
  trunk.addColorStop(1, '#241e1b')
  for (let y = 575; y >= 124; y -= 4) {
    const r = 14 + rand() * 1.7 + 7 * Math.max(0, (y - 534) / 41)
    g.fillStyle = trunk
    g.fillRect(192 - r, y, 2 * r, 5)
    g.fillStyle = '#1d130d88'
    g.fillRect(192 - r, y, 2 * r, 1.35)
    for (let j = 0; j < 6; j++) {
      g.fillStyle = j % 2 ? '#1d110f60' : '#92836d44'
      g.fillRect(192 - r + rand() * (2 * r - 4), y + rand() * 2, 2 + rand() * 2, 2)
    }
  }
  function fan(x, y, angle, length, light) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.fillStyle = '#495138'
    g.fillRect(-2, -6, 4, 44)
    for (let j = -10; j <= 10; j++) {
      const a = j * 0.105,
        radius = length * (0.69 + 0.31 * rand())
      const tip = [Math.sin(a) * radius, -Math.cos(a) * radius]
      const value = Math.round(light + rand() * 33)
      for (const sign of [-1, 1]) {
        const v = value + (sign === 1 ? 29 : 0)
        const edge = a + sign * 0.078
        const fill = g.createLinearGradient(0, 0, ...tip)
        fill.addColorStop(0, '#132918')
        fill.addColorStop(0.74, 'rgb(' + (v - 13) + ',' + (v + 9) + ',' + v + ')')
        fill.addColorStop(1, 'rgb(' + v + ',' + (v + 20) + ',' + (v + 13) + ')')
        g.fillStyle = fill
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(Math.sin(edge) * radius * 0.58, -Math.cos(edge) * radius * 0.58)
        g.lineTo(...tip)
        g.fill()
      }
    }
    g.restore()
  }
  // Overlap several whorls. Turn the inner leaves across the axis
  // of the trunk, with lighter young leaves on top of the dark skirt.
  g.fillStyle = '#20332a'
  g.beginPath()
  g.ellipse(192, 155, 91, 89, 0, 0, 2 * Math.PI)
  g.fill()
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4,
      r = Math.sqrt(1 - i / 36)
    const x = 192 + Math.sin(a) * r * 104,
      y = 156 - Math.cos(a) * r * 76
    const tilt = i > 25 ? Math.sin(a) * 1.4 : a + (rand() - 0.5) * 1.65
    fan(x, y, tilt, 54 + rand() * 27, Math.round(64 + rand() * 42 + (155 - y) * 0.53 + 0.09 * (x - 192)))
  }
  fan(198, 184, 3.9, 68, 68)
  fan(177, 163, 1.55, 70, 95)
  fan(205, 183, -0.66, 63, 122)
  atlas.image = canvas
}
