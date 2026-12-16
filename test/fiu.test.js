import test from 'node:test'
import assert from 'node:assert/strict'
import { drawFiu, fiuShapes } from '../src/fiu.js'

for (const dark of [false, true]) {
  test('FIU canvas and mounted letters match on ' + (dark ? 'dark' : 'light') + ' surfaces', () => {
    const layers = []
    const ctx = {
      fillStyle: 'previous',
      beginPath() {
        this.paths = []
      },
      moveTo(x, y) {
        this.paths.push([[x, y]])
      },
      lineTo(x, y) {
        this.paths.at(-1).push([x, y])
      },
      fill() {
        layers.push({ paths: this.paths, color: this.fillStyle })
      },
    }
    drawFiu(ctx, 200, 100, 360, 131, dark)
    assert.equal(ctx.fillStyle, 'previous')
    assert.deepEqual(
      layers.map((l) => l.color),
      ['#C8A15A', dark ? '#ffffff' : '#091D3E'],
    )
    const shapes = fiuShapes(131, dark)
    for (const [i, { paths, color }] of layers.entries()) {
      assert.equal(paths.length, 3)
      const { geometry, color: ink } = shapes[i]
      assert.equal(parseInt(color.slice(1), 16), ink)
      geometry.computeBoundingBox()
      const { min, max } = geometry.boundingBox
      const inset = i * 4
      assert.deepEqual(
        [min.x, max.x, min.y, max.y],
        [-141.5 + inset, 141.5 - inset, -65.5 + inset, 65.5 - inset],
      )
      const points = paths.flat()
      assert.equal(Math.min(...points.map((p) => p[0])), 200 + min.x)
      assert.equal(Math.max(...points.map((p) => p[1])), 100 + max.y)
    }
  })
}
