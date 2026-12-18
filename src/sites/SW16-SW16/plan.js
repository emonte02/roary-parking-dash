// The SW 16th Street roundabout, in ground metres. The centre and both
// radii follow the island curb and planting ring of the shared road survey.
export const center = [1552.7, 802.6]
export const curb = 8.25
export const bed = 5.5
// The flush brick ring for long vehicles reaches out over the asphalt.
export const apron = { outer: 10.4 }

// A point on each splitter, the hedge margin from the curb and its height.
export const islands = [
  [[1555, 783], 0.55, 0.36],
  [[1548.5, 826], 0.6, 0.38],
  [[1534, 802.5], 0.5, 0.34],
  [[1516, 802.3], 0.6, 0.38],
]

// Yield signs face the entering traffic. The second of each pair stands
// on the splitter and carries the white caution plate.
export const entries = [
  [1577.6, 790.8, Math.PI / 2, false],
  [1545.3, 778.4, Math.PI, false],
  [1555, 781.6, Math.PI, true],
  [1525.5, 814.5, -Math.PI / 2, false],
  [1533.4, 802.5, -Math.PI / 2, true],
  [1560.3, 824.8, 0, false],
  [1549.3, 823.2, 0, true],
]

// Message board on the northwest lawn, turned to the east approach.
export const marquee = [1535.4, 782.3, 1.22]
