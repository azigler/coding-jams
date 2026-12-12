// https://adventofcode.com/2026/day/8
// Day 8: Word Pass

export interface InputData {
  seed: string
  start: bigint
  length: number
}

export function parseInput(input: string): InputData {
  const seedMatch = input.match(/Seed:\s*(\S+)/)
  const startMatch = input.match(/Password start:\s*(\d+)/)
  const lenMatch = input.match(/Password length:\s*(\d+)/)
  if (!seedMatch || !startMatch || !lenMatch) {
    throw new Error("Could not parse Day 8 input")
  }
  return {
    seed: seedMatch[1],
    start: BigInt(startMatch[1]),
    length: Number(lenMatch[1]),
  }
}

function isqrt(n: bigint): bigint {
  if (n < 2n) return n
  let x = BigInt(Math.floor(Math.sqrt(Number(n))))
  if (x < 1n) x = 1n
  // Refine with Newton's method for arbitrary precision
  let y = (x + n / x) >> 1n
  while (y < x) {
    x = y
    y = (x + n / x) >> 1n
  }
  while ((x + 1n) * (x + 1n) <= n) x++
  while (x * x > n) x--
  return x
}

export function charAt(seed: string, pos1Based: bigint): string {
  const L0 = BigInt(seed.length)
  let p = pos1Based
  while (p > L0) {
    const k = p - L0 // 1-based offset past seed; find smallest N with N*(N+1)/2 >= k
    // N*(N+1) >= 2k => (2N+1)^2 >= 8k + 1 => N >= (ceil(sqrt(8k+1)) - 1) / 2
    const disc = 8n * k + 1n
    let s = isqrt(disc)
    if (s * s < disc) s++
    let n = (s - 1n + 1n) / 2n // ceil((s - 1) / 2)
    while ((n * (n + 1n)) / 2n < k) n++
    while (n > 1n && ((n - 1n) * n) / 2n >= k) n--

    const prevLen = L0 + ((n - 1n) * n) / 2n
    const offset = p - prevLen // 1..n
    p = 2n * n - offset
  }
  return seed[Number(p - 1n)]
}

export function simulatePassword(seed: string, start: number, length: number): string {
  let s = seed
  let n = 1
  const needed = start + length - 1
  while (s.length < needed) {
    const slice = s.slice(n - 1, 2 * n - 1)
    let rev = ""
    for (let i = slice.length - 1; i >= 0; i--) rev += slice[i]
    s += rev
    n++
  }
  return s.slice(start - 1, start - 1 + length)
}

export function passwordAt(seed: string, start: bigint, length: number): string {
  let out = ""
  for (let i = 0; i < length; i++) {
    out += charAt(seed, start + BigInt(i))
  }
  return out
}

export function solvePart1(input: string): string {
  const { seed, start, length } = parseInput(input)
  return passwordAt(seed, start, length)
}

export function solvePart2(input: string): string {
  const { seed, start, length } = parseInput(input)
  return passwordAt(seed, start + 100000000000000n, length)
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
