// https://adventofcode.com/2026/day/2
// https://adventofcode.com/2026/day/2#part2
// Day 2: Fulminating Farmland

const COLORS = "roygbv"

function parseProgram(input: string): number[] {
  const program = input.trim()
  const indices: number[] = []
  for (const ch of program) {
    const idx = COLORS.indexOf(ch)
    if (idx === -1) {
      throw new Error(`Unexpected waypoint color: ${JSON.stringify(ch)}`)
    }
    indices.push(idx)
  }
  return indices
}

export function solvePart1(input: string): number {
  const steps = parseProgram(input)
  let cur = 0 // starts at 'r'
  let total = 0

  for (const target of steps) {
    const diff = (target - cur + 6) % 6
    const dist = diff === 0 ? 6 : diff
    total += dist
    cur = target
  }

  return total
}

export function solvePart2(input: string): number {
  const steps = parseProgram(input)
  const counts = new Array<number>(6).fill(0)
  for (const idx of steps) {
    counts[idx]++
  }

  let cur = 0 // starts at 'r'
  let total = 0
  let remaining = steps.length

  while (remaining > 0) {
    for (let dist = 6; dist >= 1; dist--) {
      const target = (cur + dist) % 6
      if (counts[target] > 0) {
        counts[target]--
        remaining--
        total += dist
        cur = target
        break
      }
    }
  }

  return total
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
