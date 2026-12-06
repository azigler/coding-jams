// https://adventofcode.com/2026/day/5
// https://adventofcode.com/2026/day/5#part2
// Day 5: Rhythmic Factory

export type Button =
  | { kind: "append"; a: string }
  | { kind: "mul"; a: bigint }
  | { kind: "div"; a: bigint }
  | { kind: "replace"; a: string; b: string }
  | { kind: "oct" }
  | { kind: "bksp" }

export function parseButtons(input: string): Button[] {
  const tokens = input.match(/\[[^\]]+\]/g) ?? []
  return tokens.map((token) => {
    const inner = token.slice(1, -1).trim()
    if (inner === "oct") return { kind: "oct" }
    if (inner === "bksp") return { kind: "bksp" }
    if (inner.startsWith("*")) return { kind: "mul", a: BigInt(inner.slice(1)) }
    if (inner.startsWith("/")) return { kind: "div", a: BigInt(inner.slice(1)) }
    if (inner.includes("->")) {
      const [a, b] = inner.split("->")
      return { kind: "replace", a, b }
    }
    if (/^\d+$/.test(inner)) {
      return { kind: "append", a: inner }
    }
    throw new Error(`Unknown button: ${token}`)
  })
}

export function applyButton(x: bigint, btn: Button): bigint {
  switch (btn.kind) {
    case "append":
      return x === 0n ? BigInt(btn.a) : BigInt(x.toString() + btn.a)
    case "mul":
      return x * btn.a
    case "div":
      return x / btn.a
    case "replace":
      return BigInt(x.toString().replaceAll(btn.a, btn.b))
    case "oct":
      return BigInt(x.toString(8))
    case "bksp":
      return x / 10n
  }
}

export function reachableWithin(buttons: Button[], maxPresses: number): Set<bigint> {
  const visited = new Set<bigint>([0n])
  let frontier: bigint[] = [0n]

  for (let step = 0; step < maxPresses; step++) {
    const nextFrontier: bigint[] = []
    for (const val of frontier) {
      for (const btn of buttons) {
        const next = applyButton(val, btn)
        if (!visited.has(next)) {
          visited.add(next)
          nextFrontier.push(next)
        }
      }
    }
    frontier = nextFrontier
  }

  return visited
}

export function reachableBounded(buttons: Button[], maxValue: bigint): Set<bigint> {
  const visited = new Set<bigint>([0n])
  const queue: bigint[] = [0n]

  for (let head = 0; head < queue.length; head++) {
    const val = queue[head]
    for (const btn of buttons) {
      const next = applyButton(val, btn)
      if (next <= maxValue && !visited.has(next)) {
        visited.add(next)
        queue.push(next)
      }
    }
  }

  return visited
}

export function solvePart1(input: string): bigint {
  const buttons = parseButtons(input)
  const reachable = reachableWithin(buttons, 3)
  let sum = 0n
  for (const v of reachable) {
    sum += v
  }
  return sum
}

export function solvePart2(input: string): bigint {
  const buttons = parseButtons(input)
  const reachable = reachableBounded(buttons, 9999n)
  let sum = 0n
  for (const v of reachable) {
    sum += v
  }
  return sum
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
