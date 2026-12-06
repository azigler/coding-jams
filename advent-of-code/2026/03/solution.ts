// https://adventofcode.com/2026/day/3
// https://adventofcode.com/2026/day/3#part2
// Day 3: Foggy Forest

export function parseGrid(input: string): string[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

export function solvePart1(input: string): number {
  const grid = parseGrid(input)
  const rows = grid.length
  const cols = grid[0]?.length ?? 0

  let count = 0
  for (let r = 0; r < rows; r++) {
    const rowR = grid[r]
    for (let c = 0; c < cols; c++) {
      if (rowR[c] !== "#") continue
      const maxD = Math.min(rows - 1 - r, cols - 1 - c)
      for (let d = 1; d <= maxD; d++) {
        if (
          rowR[c + d] === "#" &&
          grid[r + d][c] === "#" &&
          grid[r + d][c + d] === "#"
        ) {
          count++
        }
      }
    }
  }

  return count
}

export function solvePart2(input: string): number {
  const grid = parseGrid(input)
  const rows = grid.length
  const cols = grid[0]?.length ?? 0

  const hasTree = new Uint8Array(rows * cols)
  const treeR: number[] = []
  const treeC: number[] = []

  for (let r = 0; r < rows; r++) {
    const row = grid[r]
    for (let c = 0; c < cols; c++) {
      if (row[c] === "#") {
        hasTree[r * cols + c] = 1
        treeR.push(r)
        treeC.push(c)
      }
    }
  }

  // Every lattice square has a unique clockwise edge A -> B with dr >= 0 and dc > 0.
  // Its four vertices are:
  //   A = (r1, c1)
  //   B = (r1 + dr, c1 + dc)
  //   C = (r1 + dr + dc, c1 + dc - dr)
  //   D = (r1 + dc, c1 - dr)
  const n = treeR.length
  let count = 0

  for (let i = 0; i < n; i++) {
    const r1 = treeR[i]
    const c1 = treeC[i]
    for (let j = i + 1; j < n; j++) {
      const r2 = treeR[j]
      const c2 = treeC[j]
      const dr = r2 - r1 // >= 0 since trees are collected in row-major order
      const dc = c2 - c1
      if (dc <= 0) continue

      const r3 = r2 + dc
      const c3 = c2 - dr
      const r4 = r1 + dc
      const c4 = c1 - dr

      if (
        r3 < rows &&
        c3 >= 0 &&
        c3 < cols &&
        r4 < rows &&
        c4 >= 0 &&
        c4 < cols &&
        hasTree[r3 * cols + c3] === 1 &&
        hasTree[r4 * cols + c4] === 1
      ) {
        count++
      }
    }
  }

  return count
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
