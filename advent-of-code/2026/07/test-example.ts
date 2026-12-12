import { solvePart1, solvePart2 } from "./solution.ts"

const examplePart1 = `
A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B
`

const coupledExamplePart2 = `
P is at 0,0
Q is at 12,18
A is between P and X
X is between A and Q
`

const expectedPart1 = "10185,13797"
const actualPart1 = solvePart1(examplePart1)
console.log(`Part 1 Example -> Result: ${actualPart1}, Expected: ${expectedPart1} ${actualPart1 === expectedPart1 ? "✓" : "✗"}`)

// A = (0 + X)/2, X = (A + 12)/2 => 4X = X + 24 => X = 8; similarly y = 12
const expectedPart2 = "8,12"
const actualPart2 = solvePart2(coupledExamplePart2)
console.log(`Part 2 Coupled Example -> Result: ${actualPart2}, Expected: ${expectedPart2} ${actualPart2 === expectedPart2 ? "✓" : "✗"}`)

if (actualPart1 !== expectedPart1 || actualPart2 !== expectedPart2) {
  Deno.exit(1)
}
