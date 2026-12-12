import { solveAfterExpansions, solvePart1 } from "./solution.ts"

const example = `
Room "T":

92tt9
2929t
TTt2T
ttt29
99t9t

##.##
##..#
..#..
#...#
##.##

Room "t":

t9tt9
9t2tt
t9t9t
tt22t
9tt29

##.##
##..#
..#..
#..##
##.##

Room "9":

92229
ttt9t
t2ttt
t9t29
9tt9t

##.##
###.#
..#..
#.###
##.##

Room "2":

92299
222t2
222t2
9t222
29229

##.##
#..##
..#..
##..#
##.##
`

const exp0 = 40n
const act0 = solveAfterExpansions(example, 0)
console.log(`0 recursive expansions -> Result: ${act0}, Expected: ${exp0} ${act0 === exp0 ? "✓" : "✗"}`)

const exp8 = 19472200n
const act8 = solvePart1(example)
console.log(`8 recursive expansions -> Result: ${act8}, Expected: ${exp8} ${act8 === exp8 ? "✓" : "✗"}`)

if (act0 !== exp0 || act8 !== exp8) Deno.exit(1)
