import { locateLight, parseGraph, reconstructGrid, solvePart1 } from "./solution.ts"

const example = `
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`

const grid = reconstructGrid(parseGraph(example))
console.log("Reconstructed grid:")
for (const row of grid) {
  console.log(" ", row.join(" "))
}

const expectedPart1 = 6
const actualPart1 = solvePart1(example)
console.log(`Part 1 Example -> Result: ${actualPart1}, Expected: ${expectedPart1} ${actualPart1 === expectedPart1 ? "✓" : "✗"}`)

const expectedPart2 = "12,22"
const actualPart2 = locateLight(
  example,
  [
    [1, [11, 20]],
    [2, [10, 22]],
    [3, [12, 20]],
  ],
  7,
)
console.log(`Part 2 Example -> Result: ${actualPart2}, Expected: ${expectedPart2} ${actualPart2 === expectedPart2 ? "✓" : "✗"}`)

if (actualPart1 !== expectedPart1 || actualPart2 !== expectedPart2) {
  Deno.exit(1)
}
