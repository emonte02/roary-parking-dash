// Detached from the arena, between the curved walk and the loading apron.
// The two closed doors sit behind the faces of their respective walls.
export const shell = { west: 581.4, east: 589.35, north: 460.6, south: 469.2 }
export const loading = { north: 463.7, south: 466.1, x: 589.19 }
export const service = { west: 587.75, east: 588.81, z: 469.08 }

const { west, east, north, south } = shell
export const storage = [
  [
    [west, north],
    [west, south],
    [service.west, south],
    [service.west, service.z],
    [service.east, service.z],
    [service.east, south],
    [east, south],
    [east, loading.south],
    [loading.x, loading.south],
    [loading.x, loading.north],
    [east, loading.north],
    [east, north],
  ],
]

// The integration walk and asphalt meet the apron at this east edge.
export const apron = { north: 463.55, south: 466.25, east: 592.1 }

function smooth(t) {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}

// Leaving the dock, the chase camera can swing behind the roof. Use the
// smoothed camera yaw to find where its arm reaches the east or north
// wall. Preserve enough distance to frame both rear corners in portrait.
export function storageDriveZoom(x, z, zoom, v, angle) {
  if (v <= 0.5 || x < west - 18 || x > east + 18 || z < north - 18 || z > south + 18) return zoom
  const dx = Math.sin(angle),
    dz = Math.cos(angle)
  const span = 13 - 3.4 * v
  const reach = span * zoom
  const hit = Math.max((x - east - 0.24) / Math.max(dx, 0.001), (north - z - 0.24) / Math.max(-dz, 0.001))
  if (hit <= 0 || hit >= reach) return zoom

  // Fade out around the corner and as the camera rises above the roof.
  const u = x - dx * hit,
    w = z - dz * hit
  const miss = Math.max(west - u, u - east, north - w, w - south)
  const weight = (1 - smooth((miss - 0.35) / 5)) * smooth((v - 0.5) / 0.35)
  return zoom - (Math.max(0, reach - Math.max(8.05, hit)) * weight) / span
}
