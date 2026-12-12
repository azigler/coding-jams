import { parseInput, passwordAt, simulatePassword, solvePart1, solvePart2 } from "./solution.ts"

const example = `
Seed: abcde
Password start: 60
Password length: 8
`

const expectedPart1 = "dceacbed"
const actualPart1 = solvePart1(example)
const simPart1 = simulatePassword("abcde", 60, 8)
console.log(`Part 1 Example (backtrace) -> ${actualPart1}, Expected: ${expectedPart1} ${actualPart1 === expectedPart1 ? "✓" : "✗"}`)
console.log(`Part 1 Example (simulate)  -> ${simPart1}, Expected: ${expectedPart1} ${simPart1 === expectedPart1 ? "✓" : "✗"}`)

const expectedPart2 = "edebcaac"
const actualPart2 = solvePart2(example)
console.log(`Part 2 Example (backtrace) -> ${actualPart2}, Expected: ${expectedPart2} ${actualPart2 === expectedPart2 ? "✓" : "✗"}`)

const realInput = await Deno.readTextFile(new URL("input.txt", import.meta.url))
const parsed = parseInput(realInput)
const realBack = passwordAt(parsed.seed, parsed.start, parsed.length)
const realSim = simulatePassword(parsed.seed, Number(parsed.start), parsed.length)
console.log(`Real input Part 1 cross-check -> backtrace=${realBack}, sim=${realSim} ${realBack === realSim ? "✓" : "✗"}`)

if (
  actualPart1 !== expectedPart1 ||
  simPart1 !== expectedPart1 ||
  actualPart2 !== expectedPart2 ||
  realBack !== realSim
) {
  Deno.exit(1)
}
