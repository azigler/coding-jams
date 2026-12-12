import { parseRegions, solvePart1, solvePart2, solveRegionPart1, solveRegionPart2 } from "./solution.ts"

const example = `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`

const regions = parseRegions(example)
const expP1 = [28, 36, 48]
const expP2 = [21, 16, 34]
let ok = true

regions.forEach((reg, i) => {
  const a1 = solveRegionPart1(reg)
  console.log(`Part 1 Region ${i + 1}: ${a1} (exp ${expP1[i]}) ${a1 === expP1[i] ? "✓" : "✗"}`)
  if (a1 !== expP1[i]) ok = false

  const a2 = solveRegionPart2(reg)
  console.log(`Part 2 Region ${i + 1}: ${a2} (exp ${expP2[i]}) ${a2 === expP2[i] ? "✓" : "✗"}`)
  if (a2 !== expP2[i]) ok = false
})

const p1 = solvePart1(example)
console.log(`Part 1 Product: ${p1} (exp 48384) ${p1 === 48384n ? "✓" : "✗"}`)
if (p1 !== 48384n) ok = false

const p2 = solvePart2(example)
const expP2Prod = 21n * 16n * 34n
console.log(`Part 2 Product: ${p2} (exp ${expP2Prod}) ${p2 === expP2Prod ? "✓" : "✗"}`)
if (p2 !== expP2Prod) ok = false

if (!ok) Deno.exit(1)
