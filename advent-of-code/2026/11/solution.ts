// https://adventofcode.com/2026/day/11
// https://adventofcode.com/2026/day/11#part2
// Day 11: Sprawling Warehouse

export type Op =
  | { kind: "add"; x: bigint }
  | { kind: "subFrom"; x: bigint }

export type Cond =
  | { kind: "none" }
  | { kind: "lt"; y: bigint }
  | { kind: "gt"; y: bigint }

export interface Instr {
  op: Op
  cond: Cond
}

export type Interval = [bigint, bigint]

export function parseProgram(input: string): Instr[] {
  const prog: Instr[] = []
  for (const raw of input.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const [opPart, condPart] = line.split(/\s+if\s+/)
    let op: Op
    let m: RegExpMatchArray | null
    if ((m = opPart.match(/^acc\s*=\s*acc\s*\+\s*([+-]?\d+)$/))) {
      op = { kind: "add", x: BigInt(m[1]) }
    } else if ((m = opPart.match(/^acc\s*=\s*([+-]?\d+)\s*-\s*acc$/))) {
      op = { kind: "subFrom", x: BigInt(m[1]) }
    } else {
      throw new Error(`Unknown op: ${line}`)
    }

    let cond: Cond = { kind: "none" }
    if (condPart) {
      if ((m = condPart.match(/^acc\s*<\s*([+-]?\d+)$/))) {
        cond = { kind: "lt", y: BigInt(m[1]) }
      } else if ((m = condPart.match(/^acc\s*>\s*([+-]?\d+)$/))) {
        cond = { kind: "gt", y: BigInt(m[1]) }
      } else {
        throw new Error(`Unknown cond: ${line}`)
      }
    }

    prog.push({ op, cond })
  }
  return prog
}

export function runProgram(prog: Instr[], initAcc: bigint): bigint {
  let acc = initAcc
  for (const { op, cond } of prog) {
    let run = true
    if (cond.kind === "lt") run = acc < cond.y
    else if (cond.kind === "gt") run = acc > cond.y
    if (!run) continue
    if (op.kind === "add") acc = acc + op.x
    else acc = op.x - acc
  }
  return acc
}

function mergeIntervals(ivs: Interval[]): Interval[] {
  if (ivs.length <= 1) return ivs
  ivs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
  const out: Interval[] = [ivs[0]]
  for (let i = 1; i < ivs.length; i++) {
    const last = out[out.length - 1]
    const cur = ivs[i]
    if (cur[0] <= last[1] + 1n) {
      if (cur[1] > last[1]) last[1] = cur[1]
    } else {
      out.push(cur)
    }
  }
  return out
}

export function preimageIntervals(prog: Instr[], target: bigint): Interval[] {
  let ivs: Interval[] = [[target, target]]

  for (let idx = prog.length - 1; idx >= 0; idx--) {
    const { op, cond } = prog[idx]
    const next: Interval[] = []

    for (const [lo, hi] of ivs) {
      if (cond.kind === "none") {
        if (op.kind === "add") next.push([lo - op.x, hi - op.x])
        else next.push([op.x - hi, op.x - lo])
      } else if (cond.kind === "lt") {
        // Condition false: u >= y, unchanged
        const a = lo > cond.y ? lo : cond.y
        if (a <= hi) next.push([a, hi])
        // Condition true: u < y, transformed
        const [tlo, thi] =
          op.kind === "add" ? [lo - op.x, hi - op.x] : [op.x - hi, op.x - lo]
        const b = thi < cond.y - 1n ? thi : cond.y - 1n
        if (tlo <= b) next.push([tlo, b])
      } else {
        // Condition false: u <= y, unchanged
        const b = hi < cond.y ? hi : cond.y
        if (lo <= b) next.push([lo, b])
        // Condition true: u > y, transformed
        const [tlo, thi] =
          op.kind === "add" ? [lo - op.x, hi - op.x] : [op.x - hi, op.x - lo]
        const a = tlo > cond.y + 1n ? tlo : cond.y + 1n
        if (a <= thi) next.push([a, thi])
      }
    }

    ivs = mergeIntervals(next)
  }

  return ivs
}

export function solvePart1(input: string): bigint {
  const prog = parseProgram(input)
  return runProgram(prog, 2026n)
}

export function solvePart2(input: string): bigint {
  const prog = parseProgram(input)
  const ivs = preimageIntervals(prog, 2026n)
  let total = 0n
  for (const [lo, hi] of ivs) {
    total += hi - lo + 1n
  }
  return total
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
