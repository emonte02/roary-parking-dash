// Bundled only for the offline survey. Use the same campus, collision index,
// sun, textures and shadow settings that the player sees.
import * as T from 'three'
import { daylight } from '../../src/render-bounds.js'
import { campus } from '../../src/campus.js'
import { lighting } from '../../src/game.js'
import { extent } from '../../src/streets.js'
import { nearby } from '../../src/route.js'
import { floorAt, fitsGarage } from '../../src/garages.js'
import { trace } from './checks.mjs'

const scene = new T.Scene()
const renderer = new T.WebGLRenderer({ antialias: true })
const sun = lighting(scene, renderer)
const textureReady = new Promise((resolve, reject) => {
  T.DefaultLoadingManager.onLoad = resolve
  T.DefaultLoadingManager.onError = () => reject(Error('Missing campus texture'))
})
const { createWalkingMap, cutaway } = campus(scene)
const aerial = new Image()
aerial.src = '/photos/MMC.webp'

function drive(x, z, y, angle) {
  const h = floorAt(x, z, y)
  return h !== null && fitsGarage(x, z, angle, h) && !nearby(x, z, false, 2.25) ? h : null
}

window.checkSite = async ({ routes, rays }) => {
  await Promise.all([textureReady, aerial.decode()])
  const walk = createWalkingMap()
  const blocked = Object.fromEntries(routes.map((r) => [r.id, trace(r, walk.floor, drive)]))
  const results = {}
  for (const {
    id,
    ray: [start, end],
    ignoreFoliage,
  } of rays) {
    const from = new T.Vector3(...start),
      dir = new T.Vector3(...end).sub(from)
    const far = dir.length()
    // Camera-facing crowns and ground shadows are billboard quads. Their
    // transparent corners can hide a whole facade from a CPU raycast.
    const hits = new T.Raycaster(from, dir.normalize(), 0, far).intersectObject(scene, true)
    const hit = ignoreFoliage ? hits.find(({ object }) => !object.parent?.userData.garden) : hits[0]
    results[id] = hit?.distance ?? null
  }
  return { blocked, rays: results }
}

window.renderSite = ({ center: [x, z], span, view, kind }) => {
  if (kind === 'aerial') {
    const c = document.createElement('canvas')
    c.width = c.height = 1024
    const dx = aerial.width / extent[0],
      dz = aerial.height / extent[1]
    c.getContext('2d').drawImage(
      aerial,
      (x - span / 2) * dx,
      (z - span / 2) * dz,
      span * dx,
      span * dz,
      0,
      0,
      c.width,
      c.height,
    )
    return { image: c.toDataURL() }
  }
  const overhead = kind === 'site'
  const [w, h] = overhead ? [1024, 1024] : view.portrait ? [390, 844] : [1280, 720]
  const camera = overhead
    ? new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.1, 600)
    : new T.PerspectiveCamera(view.fov, w / h, 0.18, 420)
  if (overhead) {
    camera.up.set(0, 0, -1)
    camera.position.set(x, 240, z)
    camera.lookAt(x, 0, z)
  } else {
    camera.position.set(...view.from)
    camera.lookAt(...view.to)
  }
  sun.target.position.set(x, 0, z)
  sun.position.copy(sun.target.position).add(daylight)
  cutaway(camera.position, camera.position)
  const fog = scene.fog
  if (overhead) scene.fog = null
  renderer.setSize(w, h)
  renderer.render(scene, camera)
  scene.fog = fog
  const { calls, triangles } = renderer.info.render
  return { image: renderer.domElement.toDataURL(), calls, triangles }
}
