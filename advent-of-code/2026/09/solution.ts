// https://adventofcode.com/2026/day/9
// https://adventofcode.com/2026/day/9#part2
// Day 9: Peaceful Parlor

// Bitmask of directions: N=1, E=2, S=4, W=8
const N = 1
const E = 2
const S = 4
const W = 8

const CHAR_TO_MASK: Record<string, number> = {
  "|": N | S,
  "-": E | W,
  F: S | E,
  "7": S | W,
  L: N | E,
  J: N | W,
}

const MASK_TO_CHAR: Record<number, string> = {
  [N | S]: "|",
  [E | W]: "-",
  [S | E]: "F",
  [S | W]: "7",
  [N | E]: "L",
  [N | W]: "J",
}

const BASE_TIME: Record<string, number> = {
  "|": 2,
  "-": 3,
  F: 5,
  "7": 7,
  L: 11,
  J: 13,
}

export function parseGrid(input: string): string[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

interface BoardState {
  rows: number
  cols: number
  isWall: Uint8Array
  totalTraceCells: number
  hEdge: Int8Array // rows * (cols + 1): 0=unk, 1=ON, -1=OFF
  vEdge: Int8Array // (rows + 1) * cols: 0=unk, 1=ON, -1=OFF
}

function createInitialState(grid: string[]): BoardState {
  const rows = grid.length
  const cols = grid[0].length
  const isWall = new Uint8Array(rows * cols)
  const hEdge = new Int8Array(rows * (cols + 1))
  const vEdge = new Int8Array((rows + 1) * cols)
  let totalTraceCells = 0

  const setH = (r: number, c: number, val: 1 | -1) => {
    const i = r * (cols + 1) + c
    if (hEdge[i] !== 0 && hEdge[i] !== val) {
      throw new Error(`Horizontal edge conflict at (${r}, ${c})`)
    }
    hEdge[i] = val
  }
  const setV = (r: number, c: number, val: 1 | -1) => {
    const i = r * cols + c
    if (vEdge[i] !== 0 && vEdge[i] !== val) {
      throw new Error(`Vertical edge conflict at (${r}, ${c})`)
    }
    vEdge[i] = val
  }

  for (let r = 0; r < rows; r++) {
    setH(r, 0, -1)
    setH(r, cols, -1)
  }
  for (let c = 0; c < cols; c++) {
    setV(0, c, -1)
    setV(rows, c, -1)
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c]
      if (ch === "#") {
        isWall[r * cols + c] = 1
        setV(r, c, -1)
        setV(r + 1, c, -1)
        setH(r, c, -1)
        setH(r, c + 1, -1)
      } else {
        totalTraceCells++
        if (ch in CHAR_TO_MASK) {
          const mask = CHAR_TO_MASK[ch]
          setV(r, c, mask & N ? 1 : -1)
          setV(r + 1, c, mask & S ? 1 : -1)
          setH(r, c, mask & W ? 1 : -1)
          setH(r, c + 1, mask & E ? 1 : -1)
        }
      }
    }
  }

  return { rows, cols, isWall, totalTraceCells, hEdge, vEdge }
}

function cloneState(st: BoardState): BoardState {
  return {
    rows: st.rows,
    cols: st.cols,
    isWall: st.isWall,
    totalTraceCells: st.totalTraceCells,
    hEdge: new Int8Array(st.hEdge),
    vEdge: new Int8Array(st.vEdge),
  }
}

// Local degree-2 propagation only (returns false on contradiction)
function propagateLocal(st: BoardState): boolean {
  const { rows, cols, isWall, hEdge, vEdge } = st
  const hStride = cols + 1
  const queue: number[] = []
  const inQueue = new Uint8Array(rows * cols)

  const enqueue = (r: number, c: number) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return
    const idx = r * cols + c
    if (isWall[idx] || inQueue[idx]) return
    inQueue[idx] = 1
    queue.push(idx)
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      enqueue(r, c)
    }
  }

  const setH = (r: number, c: number, val: 1 | -1): boolean => {
    const i = r * hStride + c
    if (hEdge[i] === val) return true
    if (hEdge[i] !== 0) return false
    hEdge[i] = val
    enqueue(r, c - 1)
    enqueue(r, c)
    return true
  }

  const setV = (r: number, c: number, val: 1 | -1): boolean => {
    const i = r * cols + c
    if (vEdge[i] === val) return true
    if (vEdge[i] !== 0) return false
    vEdge[i] = val
    enqueue(r - 1, c)
    enqueue(r, c)
    return true
  }

  for (let head = 0; head < queue.length; head++) {
    const idx = queue[head]
    inQueue[idx] = 0
    const r = (idx / cols) | 0
    const c = idx - r * cols

    const nVal = vEdge[r * cols + c]
    const sVal = vEdge[(r + 1) * cols + c]
    const wVal = hEdge[r * hStride + c]
    const eVal = hEdge[r * hStride + c + 1]

    const onCount =
      (nVal === 1 ? 1 : 0) +
      (sVal === 1 ? 1 : 0) +
      (wVal === 1 ? 1 : 0) +
      (eVal === 1 ? 1 : 0)
    const offCount =
      (nVal === -1 ? 1 : 0) +
      (sVal === -1 ? 1 : 0) +
      (wVal === -1 ? 1 : 0) +
      (eVal === -1 ? 1 : 0)

    if (onCount > 2 || offCount > 2) return false
    if (onCount + offCount === 4) continue

    if (onCount === 2) {
      if (nVal === 0 && !setV(r, c, -1)) return false
      if (sVal === 0 && !setV(r + 1, c, -1)) return false
      if (wVal === 0 && !setH(r, c, -1)) return false
      if (eVal === 0 && !setH(r, c + 1, -1)) return false
    } else if (offCount === 2) {
      if (nVal === 0 && !setV(r, c, 1)) return false
      if (sVal === 0 && !setV(r + 1, c, 1)) return false
      if (wVal === 0 && !setH(r, c, 1)) return false
      if (eVal === 0 && !setH(r, c + 1, 1)) return false
    }
  }

  return true
}

// Local propagation + subtour elimination (forbid closing loops smaller than totalTraceCells)
function propagateWithSingleLoop(st: BoardState): boolean {
  const { rows, cols, isWall, totalTraceCells, hEdge, vEdge } = st
  const hStride = cols + 1
  const numCells = rows * cols

  const parent = new Int32Array(numCells)
  const compSize = new Int32Array(numCells)

  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }

  while (true) {
    if (!propagateLocal(st)) return false

    // Build Union-Find of ON edges and detect premature closed loops
    for (let i = 0; i < numCells; i++) {
      parent[i] = i
      compSize[i] = 1
    }

    let closedLoops = 0
    let closedLoopSize = 0

    const unite = (u: number, v: number): boolean => {
      const ru = find(u)
      const rv = find(v)
      if (ru === rv) {
        closedLoops++
        closedLoopSize = compSize[ru]
        if (compSize[ru] < totalTraceCells) return false
        return true
      }
      if (compSize[ru] < compSize[rv]) {
        parent[ru] = rv
        compSize[rv] += compSize[ru]
      } else {
        parent[rv] = ru
        compSize[ru] += compSize[rv]
      }
      return true
    }

    // Horizontal internal edges
    for (let r = 0; r < rows; r++) {
      const baseH = r * hStride
      const baseC = r * cols
      for (let c = 1; c < cols; c++) {
        if (hEdge[baseH + c] === 1) {
          if (!unite(baseC + c - 1, baseC + c)) return false
        }
      }
    }
    // Vertical internal edges
    for (let r = 1; r < rows; r++) {
      const baseV = r * cols
      for (let c = 0; c < cols; c++) {
        if (vEdge[baseV + c] === 1) {
          if (!unite((r - 1) * cols + c, r * cols + c)) return false
        }
      }
    }

    if (closedLoops > 0) {
      // Single giant loop achieved (closedLoopSize === totalTraceCells)
      // Verify no unknown edges remain
      return closedLoopSize === totalTraceCells
    }

    // Any unknown edge connecting two nodes in the same component of size < totalTraceCells
    // would close a premature loop -> must be OFF!
    let changed = false
    for (let r = 0; r < rows; r++) {
      const baseH = r * hStride
      const baseC = r * cols
      for (let c = 1; c < cols; c++) {
        if (hEdge[baseH + c] === 0) {
          const u = baseC + c - 1
          const v = baseC + c
          const ru = find(u)
          if (ru === find(v) && compSize[ru] < totalTraceCells) {
            hEdge[baseH + c] = -1
            changed = true
          }
        }
      }
    }
    for (let r = 1; r < rows; r++) {
      const baseV = r * cols
      for (let c = 0; c < cols; c++) {
        if (vEdge[baseV + c] === 0) {
          const u = (r - 1) * cols + c
          const v = r * cols + c
          const ru = find(u)
          if (ru === find(v) && compSize[ru] < totalTraceCells) {
            vEdge[baseV + c] = -1
            changed = true
          }
        }
      }
    }

    // Also check global connectivity via non-OFF edges
    let startCell = -1
    for (let i = 0; i < numCells; i++) {
      if (!isWall[i]) {
        startCell = i
        break
      }
    }
    if (startCell !== -1) {
      const vis = new Uint8Array(numCells)
      const q = new Int32Array(numCells)
      let head = 0
      let tail = 0
      vis[startCell] = 1
      q[tail++] = startCell
      while (head < tail) {
        const u = q[head++]
        const r = (u / cols) | 0
        const c = u - r * cols
        if (vEdge[r * cols + c] !== -1) {
          const v = u - cols
          if (!vis[v]) {
            vis[v] = 1
            q[tail++] = v
          }
        }
        if (vEdge[(r + 1) * cols + c] !== -1) {
          const v = u + cols
          if (!vis[v]) {
            vis[v] = 1
            q[tail++] = v
          }
        }
        if (hEdge[r * hStride + c] !== -1) {
          const v = u - 1
          if (!vis[v]) {
            vis[v] = 1
            q[tail++] = v
          }
        }
        if (hEdge[r * hStride + c + 1] !== -1) {
          const v = u + 1
          if (!vis[v]) {
            vis[v] = 1
            q[tail++] = v
          }
        }
      }
      if (tail !== totalTraceCells) return false
    }

    if (!changed) return true
  }
}

function searchSingleLoop(st: BoardState): BoardState | null {
  if (!propagateWithSingleLoop(st)) return null

  const { rows, cols, isWall, hEdge, vEdge } = st
  const hStride = cols + 1

  // Find best unknown edge to branch on (prefer one incident to a cell with 2 known edges)
  let bestType: "h" | "v" | null = null
  let bestR = -1
  let bestC = -1
  let bestScore = -1

  const cellKnown = (r: number, c: number): number => {
    if (isWall[r * cols + c]) return 4
    let k = 0
    if (vEdge[r * cols + c] !== 0) k++
    if (vEdge[(r + 1) * cols + c] !== 0) k++
    if (hEdge[r * hStride + c] !== 0) k++
    if (hEdge[r * hStride + c + 1] !== 0) k++
    return k
  }

  for (let r = 0; r < rows; r++) {
    const baseH = r * hStride
    for (let c = 1; c < cols; c++) {
      if (hEdge[baseH + c] === 0) {
        const score = cellKnown(r, c - 1) + cellKnown(r, c)
        if (score > bestScore) {
          bestScore = score
          bestType = "h"
          bestR = r
          bestC = c
          if (score === 4) break
        }
      }
    }
    if (bestScore === 4) break
  }

  if (bestScore < 4) {
    for (let r = 1; r < rows; r++) {
      const baseV = r * cols
      for (let c = 0; c < cols; c++) {
        if (vEdge[baseV + c] === 0) {
          const score = cellKnown(r - 1, c) + cellKnown(r, c)
          if (score > bestScore) {
            bestScore = score
            bestType = "v"
            bestR = r
            bestC = c
            if (score === 4) break
          }
        }
      }
      if (bestScore === 4) break
    }
  }

  if (bestType === null) {
    // All edges determined and single-loop verified!
    return st
  }

  for (const val of [1, -1] as const) {
    const next = cloneState(st)
    if (bestType === "h") {
      next.hEdge[bestR * hStride + bestC] = val
    } else {
      next.vEdge[bestR * cols + bestC] = val
    }
    const sol = searchSingleLoop(next)
    if (sol) return sol
  }

  return null
}

function stateToGrid(st: BoardState): string[] {
  const { rows, cols, isWall, hEdge, vEdge } = st
  const hStride = cols + 1
  const out: string[] = []
  for (let r = 0; r < rows; r++) {
    let row = ""
    for (let c = 0; c < cols; c++) {
      if (isWall[r * cols + c]) {
        row += "#"
        continue
      }
      const nVal = vEdge[r * cols + c]
      const sVal = vEdge[(r + 1) * cols + c]
      const wVal = hEdge[r * hStride + c]
      const eVal = hEdge[r * hStride + c + 1]
      if (nVal !== 0 && sVal !== 0 && wVal !== 0 && eVal !== 0) {
        const mask =
          (nVal === 1 ? N : 0) |
          (eVal === 1 ? E : 0) |
          (sVal === 1 ? S : 0) |
          (wVal === 1 ? W : 0)
        row += MASK_TO_CHAR[mask]
      } else {
        row += "."
      }
    }
    out.push(row)
  }
  return out
}

export function deduceLocal(grid: string[]): string[] {
  const st = createInitialState(grid)
  if (!propagateLocal(st)) {
    throw new Error("Contradiction during local propagation")
  }
  return stateToGrid(st)
}

export function solveFullLoop(grid: string[]): string[] {
  const st = createInitialState(grid)
  const sol = searchSingleLoop(st)
  if (!sol) {
    throw new Error("No valid single-loop solution found")
  }
  return stateToGrid(sol)
}

export function computePrintTime(grid: string[]): bigint {
  let total = 0n
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r]
    for (let c = 0; c < row.length; c++) {
      const base = BASE_TIME[row[c]]
      if (base !== undefined) {
        const factor = BigInt(1 + r + 1000 * c)
        total += BigInt(base) * factor
      }
    }
  }
  return total
}

export function solvePart1(input: string): bigint {
  const grid = parseGrid(input)
  const deduced = deduceLocal(grid)
  return computePrintTime(deduced)
}

export function solvePart2(input: string): bigint {
  const grid = parseGrid(input)
  const solved = solveFullLoop(grid)
  return computePrintTime(solved)
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
