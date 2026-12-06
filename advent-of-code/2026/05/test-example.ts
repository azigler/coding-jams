import { parseButtons, reachableWithin, solvePart1, solvePart2 } from "./solution.ts"

const example = `[9] [*9] [/2] [1->9] [oct] [bksp]`

const buttons = parseButtons(example)
const reached = [...reachableWithin(buttons, 3)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
console.log(`Reached (${reached.length}):`, reached.map(String).join(", "))

const expectedPart1 = 4268n
const actualPart1 = solvePart1(example)
console.log(`Part 1 Example -> Result: ${actualPart1}, Expected: ${expectedPart1} ${actualPart1 === expectedPart1 ? "✓" : "✗"}`)

const expectedPart2 = 35332647n
const actualPart2 = solvePart2(example)
console.log(`Part 2 Example -> Result: ${actualPart2}, Expected: ${expectedPart2} ${actualPart2 === expectedPart2 ? "✓" : "✗"}`)

if (actualPart1 !== expectedPart1 || actualPart2 !== expectedPart2) {
  Deno.exit(1)
}
