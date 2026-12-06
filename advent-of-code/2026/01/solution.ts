// https://adventofcode.com/2026/day/1
// https://adventofcode.com/2026/day/1#part2
// Day 1: Dusty Shed

export function parseIds(input: string): bigint[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => BigInt(line))
}

function getFrequencyEntries(input: string): [bigint, number][] {
  const ids = parseIds(input)
  const counts = new Map<bigint, number>()

  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }

  const entries = [...counts.entries()]
  if (entries.length < 3) {
    throw new Error(`Expected at least 3 distinct IDs, got ${entries.length}`)
  }
  return entries
}

export function solvePart1(input: string): bigint {
  const sorted = getFrequencyEntries(input).sort((a, b) => b[1] - a[1])
  return sorted[0][0] * sorted[1][0] * sorted[2][0]
}

export function solvePart2(input: string): bigint {
  const sorted = getFrequencyEntries(input).sort((a, b) => a[1] - b[1])
  return sorted[0][0] * sorted[1][0] * sorted[2][0]
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
