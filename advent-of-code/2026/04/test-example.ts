import { minPeriod, solvePart1, solvePart2 } from "./solution.ts"

const part1Example = `
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
`

const perLine: [string, number][] = [
  ["rgbrgbrgbr", 3],
  ["?rv", 2],
  ["o??v???y", 5],
  ["??bg?v??", 4],
  ["??b?????", 1],
  ["???", 1],
]

let ok = true
for (const [barcode, expected] of perLine) {
  const actual = minPeriod(barcode)
  const match = actual === expected
  console.log(`Part 1 "${barcode}" -> Result: ${actual}, Expected: ${expected} ${match ? "✓" : "✗"}`)
  if (!match) ok = false
}

const totalActual = solvePart1(part1Example)
const totalExpected = 16
console.log(`Part 1 Total -> Result: ${totalActual}, Expected: ${totalExpected} ${totalActual === totalExpected ? "✓" : "✗"}`)
if (totalActual !== totalExpected) ok = false

const part2Example = `
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r
`

const part2Actual = solvePart2(part2Example)
const part2Expected = 16
console.log(`Part 2 Example -> Result: ${part2Actual}, Expected: ${part2Expected} ${part2Actual === part2Expected ? "✓" : "✗"}`)
if (part2Actual !== part2Expected) ok = false

if (!ok) {
  Deno.exit(1)
}
