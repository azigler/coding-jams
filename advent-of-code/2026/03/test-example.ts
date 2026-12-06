import { solvePart1, solvePart2 } from "./solution.ts"

const part1Cases: [string, string, number][] = [
  [
    "single large",
    `#...#
.....
.....
.....
#...#`,
    1,
  ],
  [
    "single offset",
    `.#..#
.....
.....
.#..#
.....`,
    1,
  ],
  [
    "single 2x2",
    `.....
.....
.##..
.##..
.....`,
    1,
  ],
  [
    "single noisy",
    `#.###
.##.#
##.##
.#.#.
.##.#`,
    1,
  ],
  [
    "two concentric",
    `#..#
.##.
.##.
#..#`,
    2,
  ],
  [
    "two sharing corner",
    `#...#
.....
..#.#
.....
#.#.#`,
    2,
  ],
  [
    "two overlapping",
    `#...#..
.......
..#...#
.......
#...#..
.......
..#...#`,
    2,
  ],
  [
    "two small",
    `.##..
.##.#
.....
#.##.
..##.`,
    2,
  ],
  [
    "five squares",
    `#.#.#
.....
#.#.#
.....
#.#.#`,
    5,
  ],
  [
    "full 5x5",
    `#####
#####
#####
#####
#####`,
    30,
  ],
]

const part2Cases: [string, string, number][] = [
  [
    "axis-aligned 1",
    `#...#
.....
.....
.....
#...#`,
    1,
  ],
  [
    "rotated 1a",
    `.#...
....#
.....
#....
...#.`,
    1,
  ],
  [
    "diamond 1b",
    `..#..
.....
#...#
.....
..#..`,
    1,
  ],
  [
    "rotated 1c",
    `....#..
.......
#......
.......
......#
.......
..#....`,
    1,
  ],
  [
    "3x3 lattice -> 6",
    `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
    6,
  ],
  [
    "tilted 3x3 lattice -> 6",
    `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
    6,
  ],
  [
    "noisy 5x5 -> 5",
    `#.###
.##.#
##.##
.#.#.
.##.#`,
    5,
  ],
  [
    "full 7x7 -> 196",
    `#######
#######
#######
#######
#######
#######
#######`,
    196,
  ],
]

let ok = true
for (const [name, map, expected] of part1Cases) {
  const actual = solvePart1(map)
  const match = actual === expected
  console.log(`Part 1 (${name}) -> Result: ${actual}, Expected: ${expected} ${match ? "✓" : "✗"}`)
  if (!match) ok = false
}

for (const [name, map, expected] of part2Cases) {
  const actual = solvePart2(map)
  const match = actual === expected
  console.log(`Part 2 (${name}) -> Result: ${actual}, Expected: ${expected} ${match ? "✓" : "✗"}`)
  if (!match) ok = false
}

if (!ok) {
  Deno.exit(1)
}
