import { Texture, TextureLoader } from 'three'

export function mockTextures(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        save() {},
        restore() {},
        rotate() {},
        translate() {},
        arc() {},
        strokeRect() {},
        ...canvasPaths,
        fillText() {},
        fillRect() {},
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
      }),
    }),
  }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
}

export const canvasPaths = { stroke() {}, beginPath() {}, moveTo() {}, lineTo() {}, fill() {} }
