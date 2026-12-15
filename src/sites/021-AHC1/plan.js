// Only the two enclosed ground footprints belong on the map. Both the
// west arcade and the cut between the lobby and the road wing are open.
const bar = [
  [1386.9, 424.24],
  [1386.9, 448.22],
  [1437.92, 448.22],
  [1437.92, 443.28],
  [1446.92, 443.28],
  [1446.92, 424.42],
  [1437.92, 424.42],
  [1437.92, 424.24],
]

// The street elevation changes direction about a third of the way down.
// Keep the projecting stair at its south end separate from the lobby.
export const wing = [
  [1451.8, 420.56],
  [1461.84, 421.16],
  [1461.1, 433.42],
  [1457.4, 454.7],
  [1451.45, 453.66],
  [1452.58, 447.14],
  [1448.69, 446.46],
  [1451.04, 433.04],
]

export const AHC1 = [bar, wing]
export const view = [1382, 3.1, 468, 1415, 8, 447]
