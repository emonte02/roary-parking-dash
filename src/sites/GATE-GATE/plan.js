// Aligned with the SW 112th splitter. Keep both sides of each pier
// outside the rounded half-metre drive grid.
export const northGate = { x: 941.4, z: 113.12, yaw: 0.021, piers: [-13.23, 0, 14.55] }

// Lower the elevated boom smoothly before either the car or the camera
// reaches the stonework. Keep the complete arch in view while passing under.
export function gateDriveHeight(x, z, angle, distance, height) {
  if (height <= 4.5 || Math.abs(x - northGate.x) > 55 || Math.abs(z - northGate.z) > 51) return height
  const u = x - northGate.x,
    v = z - northGate.z
  const dx = u - distance * Math.sin(angle),
    dz = v - distance * Math.cos(angle)
  const clearX = Math.max(Math.min(u, dx), -Math.max(u, dx)) - 14
  const clearZ = Math.max(Math.min(v, dz), -Math.max(v, dz)) - 4
  const t = Math.min(1, Math.max(0, clearX / 10, clearZ / 23))
  return 4.5 + (height - 4.5) * t * t * (3 - 2 * t)
}
