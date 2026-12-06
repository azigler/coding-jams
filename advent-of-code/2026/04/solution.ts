// https://adventofcode.com/2026/day/4
// https://adventofcode.com/2026/day/4#part2
// Day 4: Perilous Pier

const COLOR_MAP: Record<string, number> = {
  r: 1,
  o: 2,
  y: 3,
  g: 4,
  b: 5,
  v: 6,
}

export function minPeriod(barcode: string): number {
  const n = barcode.length
  const knownPos: number[] = []
  const knownCol: number[] = []

  for (let i = 0; i < n; i++) {
    const ch = barcode[i]
    if (ch === "?") continue
    const col = COLOR_MAP[ch]
    if (!col) {
      throw new Error(`Unexpected barcode character: ${JSON.stringify(ch)}`)
    }
    knownPos.push(i)
    knownCol.push(col)
  }

  const m = knownPos.length
  if (m <= 1) return 1

  const seenColor = new Uint8Array(n)
  const seenStamp = new Int32Array(n)

  for (let k = 1; k <= n; k++) {
    let ok = true
    for (let idx = 0; idx < m; idx++) {
      const rem = knownPos[idx] % k
      const col = knownCol[idx]
      if (seenStamp[rem] !== k) {
        seenStamp[rem] = k
        seenColor[rem] = col
      } else if (seenColor[rem] !== col) {
        ok = false
        break
      }
    }
    if (ok) return k
  }

  return n
}

export function solvePart1(input: string): number {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  let total = 0
  for (const line of lines) {
    total += minPeriod(line)
  }
  return total
}

export function solvePart2(input: string): number {
  const giantBarcode = input.replace(/\s+/g, "")
  return minPeriod(giantBarcode)
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
