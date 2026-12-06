// https://adventofcode.com/2026/day/6
// https://adventofcode.com/2026/day/6#part2
// Day 6: Obscured Airfield

export function parseGraph(input: string): Map<number, Set<number>> {
  const adj = new Map<number, Set<number>>()
  const ensure = (u: number) => {
    let s = adj.get(u)
    if (!s) {
      s = new Set<number>()
      adj.set(u, s)
    }
    return s
  }

  for (const rawLine of input.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const [left, right] = line.split("-")
    const u = Number(left.trim())
    const neighbors = right.split(",").map((x) => Number(x.trim()))
    const su = ensure(u)
    for (const v of neighbors) {
      su.add(v)
      ensure(v).add(u)
    }
  }

  return adj
}

export function reconstructGrid(adj: Map<number, Set<number>>): number[][] {
  const total = adj.size
  const n = Math.round(Math.sqrt(total))
  if (n * n !== total) {
    throw new Error(`Expected square number of vertices, got ${total}`)
  }

  const corners: number[] = []
  for (const [u, nbrs] of adj) {
    if (nbrs.size === 2) corners.push(u)
  }
  if (corners.length !== 4) {
    throw new Error(`Expected 4 corners (degree 2), got ${corners.length}`)
  }

  const grid: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(-1))
  const placed = new Set<number>()

  const start = corners[0]
  grid[0][0] = start
  placed.add(start)

  const [right0, down0] = [...adj.get(start)!]
  grid[0][1] = right0
  placed.add(right0)

  for (let c = 1; c < n - 1; c++) {
    const cur = grid[0][c]
    const candidates = [...adj.get(cur)!].filter(
      (v) => !placed.has(v) && adj.get(v)!.size <= 3,
    )
    if (candidates.length !== 1) {
      throw new Error(`Ambiguous row 0 step at col ${c}: ${candidates.join(",")}`)
    }
    grid[0][c + 1] = candidates[0]
    placed.add(candidates[0])
  }

  grid[1][0] = down0
  placed.add(down0)

  for (let r = 1; r < n; r++) {
    if (r > 1) {
      const above = grid[r - 1][0]
      const candidates = [...adj.get(above)!].filter((v) => !placed.has(v))
      if (candidates.length !== 1) {
        throw new Error(`Ambiguous col 0 step at row ${r}: ${candidates.join(",")}`)
      }
      grid[r][0] = candidates[0]
      placed.add(candidates[0])
    }

    for (let c = 1; c < n; c++) {
      const above = grid[r - 1][c]
      const left = grid[r][c - 1]
      const leftNbrs = adj.get(left)!
      const candidates = [...adj.get(above)!].filter(
        (v) => !placed.has(v) && leftNbrs.has(v),
      )
      if (candidates.length !== 1) {
        throw new Error(`Ambiguous cell (${r}, ${c}): ${candidates.join(",")}`)
      }
      grid[r][c] = candidates[0]
      placed.add(candidates[0])
    }
  }

  if (placed.size !== total) {
    throw new Error(`Placed ${placed.size} of ${total} nodes`)
  }

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const u = grid[r][c]
      const nbrs = adj.get(u)!
      const expected: number[] = []
      if (r > 0) expected.push(grid[r - 1][c])
      if (r + 1 < n) expected.push(grid[r + 1][c])
      if (c > 0) expected.push(grid[r][c - 1])
      if (c + 1 < n) expected.push(grid[r][c + 1])
      if (nbrs.size !== expected.length || expected.some((v) => !nbrs.has(v))) {
        throw new Error(`Adjacency mismatch at (${r}, ${c}) node ${u}`)
      }
    }
  }

  return grid
}

export function solvePart1(input: string): number {
  const adj = parseGraph(input)
  const grid = reconstructGrid(adj)
  const mid = (grid.length - 1) / 2
  return grid[mid][mid]
}

type Pt = [number, number]

const D4_TRANSFORMS: ((r: number, c: number) => Pt)[] = [
  (r, c) => [r, c],
  (r, c) => [r, -c],
  (r, c) => [-r, c],
  (r, c) => [-r, -c],
  (r, c) => [c, r],
  (r, c) => [c, -r],
  (r, c) => [-c, r],
  (r, c) => [-c, -r],
]

export function locateLight(
  input: string,
  anchors: [number, Pt][],
  targetId: number,
): string {
  const adj = parseGraph(input)
  const grid = reconstructGrid(adj)
  const pos = new Map<number, Pt>()

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      pos.set(grid[r][c], [r, c])
    }
  }

  const targetPos = pos.get(targetId)
  if (!targetPos) {
    throw new Error(`Target light ID ${targetId} not found in grid (size ${grid.length}x${grid.length})`)
  }

  const anchorGridPts = anchors.map(([id, target]) => {
    const p = pos.get(id)
    if (!p) throw new Error(`Anchor light ID ${id} not found`)
    return { id, p, target }
  })

  const matches: Pt[] = []
  for (const tf of D4_TRANSFORMS) {
    const [tx0, ty0] = tf(anchorGridPts[0].p[0], anchorGridPts[0].p[1])
    const dx = anchorGridPts[0].target[0] - tx0
    const dy = anchorGridPts[0].target[1] - ty0

    const allMatch = anchorGridPts.every(({ p, target }) => {
      const [tx, ty] = tf(p[0], p[1])
      return tx + dx === target[0] && ty + dy === target[1]
    })

    if (allMatch) {
      const [tr, tc] = tf(targetPos[0], targetPos[1])
      matches.push([tr + dx, tc + dy])
    }
  }

  if (matches.length !== 1) {
    throw new Error(`Expected 1 unique D4 match, found ${matches.length}`)
  }

  return `${matches[0][0]},${matches[0][1]}`
}

export function solvePart2(input: string): string {
  return locateLight(
    input,
    [
      [1, [47, 30]],
      [2, [29, 59]],
      [3, [56, 35]],
    ],
    2026,
  )
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
