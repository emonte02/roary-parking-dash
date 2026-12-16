import { group } from './art.js'
import { arcadeBatch } from './csc-fabric.js'
import { site } from './csc-site.js'
import { complexGrounds } from './csc-grounds.js'
import { administration } from './sites/023-CSC/model.js'
import { shops } from './sites/022-CSCS/model.js'
import { supportStorage } from './sites/022B-22B/model.js'

// All three builders work in the same frame. +Z points toward Lot 26.
export function complex(p, plant) {
  const local = group(p, site.origin[0], 0, site.origin[1])
  local.rotation.y = site.angle
  const arcade = arcadeBatch(local)
  administration(local, arcade)
  shops(local, arcade)
  arcade.finish()
  supportStorage(local, plant)
  return complexGrounds(local, plant)
}
