import { solvePart1, solvePart2 } from "./solution.ts"

const part1Cases: [string, number][] = [
  ["obbvb", 16],
  ["roygbv", 11],
  ["vbgyor", 30],
  ["vvvvvv", 35],
]

const part2Cases: [string, number][] = [
  ["rybryb", 32],
  ["vrvbvg", 33],
  ["groovyyoyo", 55],
  ["roygbvroygbvroygbv", 103],
]

let ok = true
for (const [program, expected] of part1Cases) {
  const actual = solvePart1(program)
  const match = actual === expected
  console.log(`Part 1 "${program}" -> Result: ${actual}, Expected: ${expected} ${match ? "✓" : "✗"}`)
  if (!match) ok = false
}

for (const [program, expected] of part2Cases) {
  const actual = solvePart2(program)
  const match = actual === expected
  console.log(`Part 2 "${program}" -> Result: ${actual}, Expected: ${expected} ${match ? "✓" : "✗"}`)
  if (!match) ok = false
}

if (!ok) {
  Deno.exit(1)
}
