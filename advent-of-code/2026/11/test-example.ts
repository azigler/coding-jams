import { parseProgram, preimageIntervals, runProgram, solvePart1, solvePart2 } from "./solution.ts"

const example = `
acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359
`

const expectedPart1 = 3545n
const actualPart1 = solvePart1(example)
console.log(`Part 1 Example -> Result: ${actualPart1}, Expected: ${expectedPart1} ${actualPart1 === expectedPart1 ? "✓" : "✗"}`)

const expectedIds = [
  412, 415, 416, 421, 422, 423, 424, 429, 430, 433, 438, 441, 442, 447,
  448, 449, 450, 455, 456, 459, 460, 463, 464, 469, 470, 471, 472, 477,
  478, 481, 486, 489, 490, 495, 496, 497, 498, 503, 504, 507,
].map(BigInt)

const exProg = parseProgram(example)
const exIvs = preimageIntervals(exProg, 2026n)
const actualIds: bigint[] = []
for (const [lo, hi] of exIvs) {
  for (let v = lo; v <= hi; v++) actualIds.push(v)
}
const idsMatch =
  actualIds.length === expectedIds.length &&
  actualIds.every((v, i) => v === expectedIds[i])
const actualPart2 = solvePart2(example)
console.log(`Part 2 Example -> Count: ${actualPart2} (exp 40), Exact 40 IDs match: ${idsMatch ? "✓" : "✗"}`)

// Verify real input boundary points forward!
const realInput = await Deno.readTextFile(new URL("input.txt", import.meta.url))
const realProg = parseProgram(realInput)
const realIvs = preimageIntervals(realProg, 2026n)
let boundaryOk = true
const step = Math.max(1, Math.floor(realIvs.length / 200))
for (let i = 0; i < realIvs.length; i += step) {
  const [lo, hi] = realIvs[i]
  const mid = (lo + hi) / 2n
  if (
    runProgram(realProg, lo) !== 2026n ||
    runProgram(realProg, mid) !== 2026n ||
    runProgram(realProg, hi) !== 2026n ||
    runProgram(realProg, lo - 1n) === 2026n ||
    runProgram(realProg, hi + 1n) === 2026n
  ) {
    boundaryOk = false
    console.error("Boundary check failed at interval", i, [lo, hi])
    break
  }
}
console.log(`Real input boundary verification (${realIvs.length} intervals): ${boundaryOk ? "✓" : "✗"}`)

if (actualPart1 !== expectedPart1 || actualPart2 !== 40n || !idsMatch || !boundaryOk) {
  Deno.exit(1)
}
