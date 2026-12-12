// https://adventofcode.com/2026/day/10
// https://adventofcode.com/2026/day/10#part2
// Day 10: Icy Expanse

export function parseRegions(input: string): string[][] {
  return input
    .trim()
    .split(/\r?\n\r?\n+/)
    .map((block) =>
      block
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    )
    .filter((region) => region.length > 0)
}

interface RobotMaze {
  numCells: number
  start: number
  goal: number
  next: Int32Array // [cell * 4 + dir] -> next cell
  rev: number[][][] // rev[cell][dir] -> list of prev cells
  distToGoal: Int32Array
}

const DIRS = [
  [-1, 0], // U
  [1, 0], // D
  [0, -1], // L
  [0, 1], // R
]

function extractRobotMazes(grid: string[]): RobotMaze[] {
  const rows = grid.length
  const cols = grid[0].length
  const visited = new Uint8Array(rows * cols)
  const mazes: RobotMaze[] = []

  for (let sr = 0; sr < rows; sr++) {
    for (let sc = 0; sc < cols; sc++) {
      if (grid[sr][sc] !== "@") continue
      const startIdx = sr * cols + sc
      if (visited[startIdx]) {
        throw new Error("Multiple robots in same connected component")
      }

      const cells: [number, number][] = [[sr, sc]]
      const cellId = new Map<number, number>([[startIdx, 0]])
      visited[startIdx] = 1
      let goal = -1

      for (let i = 0; i < cells.length; i++) {
        const [r, c] = cells[i]
        if (grid[r][c] === "S") {
          if (goal !== -1) throw new Error("Multiple shelters in component")
          goal = i
        }
        for (const [dr, dc] of DIRS) {
          const nr = r + dr
          const nc = c + dc
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
          if (grid[nr][nc] === "#") continue
          const nIdx = nr * cols + nc
          if (!visited[nIdx]) {
            visited[nIdx] = 1
            cellId.set(nIdx, cells.length)
            cells.push([nr, nc])
          }
        }
      }

      if (goal === -1) throw new Error("No shelter in robot component")
      const numCells = cells.length
      const next = new Int32Array(numCells * 4)
      const rev: number[][][] = Array.from({ length: numCells }, () => [
        [],
        [],
        [],
        [],
      ])

      for (let u = 0; u < numCells; u++) {
        const [r, c] = cells[u]
        for (let d = 0; d < 4; d++) {
          const nr = r + DIRS[d][0]
          const nc = c + DIRS[d][1]
          let v = u
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== "#") {
            v = cellId.get(nr * cols + nc)!
          }
          next[u * 4 + d] = v
          rev[v][d].push(u)
        }
      }

      // Single-robot shortest distances to goal
      const distToGoal = new Int32Array(numCells).fill(-1)
      distToGoal[goal] = 0
      const q = new Int32Array(numCells)
      let head = 0
      let tail = 0
      q[tail++] = goal
      while (head < tail) {
        const u = q[head++]
        const du = distToGoal[u]
        for (let d = 0; d < 4; d++) {
          for (const prev of rev[u][d]) {
            if (distToGoal[prev] === -1) {
              distToGoal[prev] = du + 1
              q[tail++] = prev
            }
          }
        }
      }

      mazes.push({ numCells, start: 0, goal, next, rev, distToGoal })
    }
  }

  return mazes
}

export function solveRegionPart1(grid: string[]): number {
  const mazes = extractRobotMazes(grid)
  let sum = 0
  for (const m of mazes) {
    sum += m.distToGoal[m.start]
  }
  return sum
}

function computePairDist(a: RobotMaze, b: RobotMaze): Int32Array {
  const nA = a.numCells
  const nB = b.numCells
  const total = nA * nB
  const dist = new Int32Array(total).fill(-1)
  const q = new Int32Array(total)
  const goalState = a.goal * nB + b.goal
  dist[goalState] = 0
  let head = 0
  let tail = 0
  q[tail++] = goalState

  while (head < tail) {
    const s = q[head++]
    const d = dist[s]
    const u = (s / nB) | 0
    const v = s - u * nB
    for (let dir = 0; dir < 4; dir++) {
      const prevA = a.rev[u][dir]
      if (prevA.length === 0) continue
      const prevB = b.rev[v][dir]
      if (prevB.length === 0) continue
      for (let i = 0; i < prevA.length; i++) {
        const puBase = prevA[i] * nB
        for (let j = 0; j < prevB.length; j++) {
          const ps = puBase + prevB[j]
          if (dist[ps] === -1) {
            dist[ps] = d + 1
            q[tail++] = ps
          }
        }
      }
    }
  }

  return dist
}

export function solveRegionPart2(grid: string[]): number {
  const mazes = extractRobotMazes(grid)
  const k = mazes.length
  if (k === 1) return mazes[0].distToGoal[mazes[0].start]

  // Check if all state tuples fit in safe integer (< 2^53)
  const strides = new Array<number>(k)
  let mult = 1
  for (let i = k - 1; i >= 0; i--) {
    strides[i] = mult
    mult *= mazes[i].numCells
  }
  if (mult > Number.MAX_SAFE_INTEGER) {
    throw new Error(`State space ${mult} exceeds MAX_SAFE_INTEGER`)
  }

  // Use pairwise heuristic when pair table size is small (<= 50,000 per pair)
  const usePair = k >= 3 && mazes[0].numCells * mazes[1].numCells <= 50000
  const pairDists: Int32Array[][] = []
  if (usePair) {
    for (let i = 0; i < k; i++) {
      pairDists[i] = []
      for (let j = i + 1; j < k; j++) {
        pairDists[i][j] = computePairDist(mazes[i], mazes[j])
      }
    }
  }

  const encode = (pos: Int32Array): number => {
    let key = 0
    for (let i = 0; i < k; i++) {
      key += pos[i] * strides[i]
    }
    return key
  }

  const decode = (key: number, out: Int32Array): void => {
    let rem = key
    for (let i = k - 1; i >= 0; i--) {
      const base = mazes[i].numCells
      const digit = rem % base
      out[i] = digit
      rem = (rem - digit) / base
    }
  }

  const heuristic = (pos: Int32Array): number => {
    let h = 0
    if (usePair) {
      for (let i = 0; i < k; i++) {
        const pi = pos[i]
        const row = pairDists[i]
        for (let j = i + 1; j < k; j++) {
          const d = row[j][pi * mazes[j].numCells + pos[j]]
          if (d === -1) return 1e9
          if (d > h) h = d
        }
      }
    } else {
      for (let i = 0; i < k; i++) {
        const d = mazes[i].distToGoal[pos[i]]
        if (d > h) h = d
      }
    }
    return h
  }

  const startPos = new Int32Array(k)
  const goalPos = new Int32Array(k)
  for (let i = 0; i < k; i++) {
    startPos[i] = mazes[i].start
    goalPos[i] = mazes[i].goal
  }
  const startKey = encode(startPos)
  const goalKey = encode(goalPos)
  if (startKey === goalKey) return 0

  const startH = heuristic(startPos)
  const gScore = new Map<number, number>([[startKey, 0]])
  const buckets: number[][] = []
  const pushBucket = (f: number, key: number) => {
    let b = buckets[f]
    if (!b) {
      b = []
      buckets[f] = b
    }
    b.push(key)
  }

  pushBucket(startH, startKey)
  let curF = startH
  const curPos = new Int32Array(k)
  const nextPos = new Int32Array(k)

  while (curF < buckets.length) {
    const bucket = buckets[curF]
    if (!bucket || bucket.length === 0) {
      curF++
      continue
    }
    const key = bucket.pop()!
    const g = gScore.get(key)!
    if (key === goalKey) return g

    decode(key, curPos)
    const curH = heuristic(curPos)
    if (g + curH > curF) continue

    const ng = g + 1
    for (let d = 0; d < 4; d++) {
      let moved = false
      for (let i = 0; i < k; i++) {
        const np = mazes[i].next[curPos[i] * 4 + d]
        nextPos[i] = np
        if (np !== curPos[i]) moved = true
      }
      if (!moved) continue
      const nKey = encode(nextPos)
      const prevG = gScore.get(nKey)
      if (prevG !== undefined && prevG <= ng) continue
      const nh = heuristic(nextPos)
      if (nh >= 1e9) continue
      gScore.set(nKey, ng)
      pushBucket(ng + nh, nKey)
    }
  }

  throw new Error("No broadcast solution found")
}

export function solvePart1(input: string): bigint {
  const regions = parseRegions(input)
  let product = 1n
  for (const region of regions) {
    product *= BigInt(solveRegionPart1(region))
  }
  return product
}

export function solvePart2(input: string): bigint {
  const regions = parseRegions(input)
  let product = 1n
  for (const region of regions) {
    product *= BigInt(solveRegionPart2(region))
  }
  return product
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
