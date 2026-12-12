import { deduceLocal, parseGrid, solveFullLoop, solvePart1, solvePart2 } from "./solution.ts"

const ex1 = `
...#..
......
F...F.
L..7..
......
...#..
`
const ex1ExpectedPart1 = `
F-7#F7
L.....
F..JF.
L..7..
F.....
L-J#LJ
`.trim()
const ex1ExpectedPart2 = `
F-7#F7
L7|FJ|
FJLJFJ
L7F7L7
FJ|L7|
L-J#LJ
`.trim()

const ex2 = `
F-7
|#|
L-J
`

const ex3 = `
..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........
`
const ex3ExpectedPart1 = `
F7F-.....7
|||F..|L..
..||FJL-..
...LJF-..J
L..7#L..-7
F..JF-.F7|
|F7#L..|||
|||F...JLJ
||||..---7
LJLJL----J
`.trim()
const ex3ExpectedPart2 = `
F7F-7F7F-7
|||FJ||L7|
||||FJL-J|
|LJLJF---J
L--7#L---7
F--JF-7F7|
|F7#L7||||
|||F7|LJLJ
|||||L---7
LJLJL----J
`.trim()

let ok = true

const g1p1 = deduceLocal(parseGrid(ex1)).join("\n")
const t1p1 = solvePart1(ex1)
console.log(`Ex1 Part 1: grid=${g1p1 === ex1ExpectedPart1 ? "✓" : "✗"}, time=${t1p1} (exp 290521) ${t1p1 === 290521n ? "✓" : "✗"}`)
if (g1p1 !== ex1ExpectedPart1 || t1p1 !== 290521n) ok = false

const g1p2 = solveFullLoop(parseGrid(ex1)).join("\n")
const t1p2 = solvePart2(ex1)
console.log(`Ex1 Part 2: grid=${g1p2 === ex1ExpectedPart2 ? "✓" : "✗"}, time=${t1p2} (exp 662985) ${t1p2 === 662985n ? "✓" : "✗"}`)
if (g1p2 !== ex1ExpectedPart2 || t1p2 !== 662985n) ok = false

const t2 = solvePart1(ex2)
console.log(`Ex2 Part 1: time=${t2} (exp 50104) ${t2 === 50104n ? "✓" : "✗"}`)
if (t2 !== 50104n) ok = false

const g3p1 = deduceLocal(parseGrid(ex3)).join("\n")
const t3p1 = solvePart1(ex3)
console.log(`Ex3 Part 1: grid=${g3p1 === ex3ExpectedPart1 ? "✓" : "✗"}, time=${t3p1} (exp 1853455) ${t3p1 === 1853455n ? "✓" : "✗"}`)
if (g3p1 !== ex3ExpectedPart1 || t3p1 !== 1853455n) ok = false

const g3p2 = solveFullLoop(parseGrid(ex3)).join("\n")
const t3p2 = solvePart2(ex3)
console.log(`Ex3 Part 2: grid=${g3p2 === ex3ExpectedPart2 ? "✓" : "✗"}, time=${t3p2} (exp 2663193) ${t3p2 === 2663193n ? "✓" : "✗"}`)
if (g3p2 !== ex3ExpectedPart2 || t3p2 !== 2663193n) ok = false

if (!ok) Deno.exit(1)
