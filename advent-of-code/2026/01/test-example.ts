import { solvePart1, solvePart2 } from "./solution.ts"

const example = `
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`

const expectedPart1 = 186276n
const actualPart1 = solvePart1(example)
console.log(`Part 1 Example -> Result: ${actualPart1}, Expected: ${expectedPart1}`)
console.log(`Match: ${actualPart1 === expectedPart1 ? "✓" : "✗"}`)

const expectedPart2 = 193050n
const actualPart2 = solvePart2(example)
console.log(`Part 2 Example -> Result: ${actualPart2}, Expected: ${expectedPart2}`)
console.log(`Match: ${actualPart2 === expectedPart2 ? "✓" : "✗"}`)

if (actualPart1 !== expectedPart1 || actualPart2 !== expectedPart2) {
  Deno.exit(1)
}
