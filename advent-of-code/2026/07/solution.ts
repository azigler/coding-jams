// https://adventofcode.com/2026/day/7
// https://adventofcode.com/2026/day/7#part2
// Day 7: Lava Flows

export type Rule =
  | { kind: "at"; name: string; x: number; y: number }
  | { kind: "offset"; target: string; dx: number; dy: number; base: string }
  | { kind: "between"; target: string; a: string; b: string }

export function parseRules(input: string): Rule[] {
  const rules: Rule[] = []
  for (const raw of input.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    let m: RegExpMatchArray | null
    if ((m = line.match(/^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/))) {
      rules.push({ kind: "at", name: m[1], x: Number(m[2]), y: Number(m[3]) })
    } else if (
      (m = line.match(/^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/))
    ) {
      rules.push({
        kind: "offset",
        target: m[1],
        dx: Number(m[2]),
        dy: Number(m[3]),
        base: m[4],
      })
    } else if ((m = line.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/))) {
      rules.push({ kind: "between", target: m[1], a: m[2], b: m[3] })
    } else {
      throw new Error(`Unrecognized rule: ${line}`)
    }
  }
  return rules
}

function ruleVars(r: Rule): string[] {
  if (r.kind === "at") return [r.name]
  if (r.kind === "offset") return [r.target, r.base]
  return [r.target, r.a, r.b]
}

export function solveTarget(rules: Rule[], targetName: string): [number, number] {
  // Find connected component of variables reachable from targetName
  const adj = new Map<string, Set<string>>()
  const addEdge = (u: string, v: string) => {
    if (!adj.has(u)) adj.set(u, new Set())
    if (!adj.has(v)) adj.set(v, new Set())
    adj.get(u)!.add(v)
    adj.get(v)!.add(u)
  }

  for (const r of rules) {
    const vs = ruleVars(r)
    for (const v of vs) {
      if (!adj.has(v)) adj.set(v, new Set())
    }
    for (let i = 1; i < vs.length; i++) {
      addEdge(vs[0], vs[i])
    }
  }

  if (!adj.has(targetName)) {
    throw new Error(`Target ${targetName} not present in rules`)
  }

  const comp = new Set<string>([targetName])
  const queue = [targetName]
  for (let i = 0; i < queue.length; i++) {
    for (const nxt of adj.get(queue[i])!) {
      if (!comp.has(nxt)) {
        comp.add(nxt)
        queue.push(nxt)
      }
    }
  }

  const vars = [...comp]
  const varIdx = new Map<string, number>()
  vars.forEach((v, idx) => varIdx.set(v, idx))
  const n = vars.length

  const compRules = rules.filter((r) => comp.has(ruleVars(r)[0]))

  // Build augmented matrix [A | bx | by] with m rows and (n + 2) columns
  const m = compRules.length
  const mat: Float64Array[] = []
  for (const r of compRules) {
    const row = new Float64Array(n + 2)
    if (r.kind === "at") {
      row[varIdx.get(r.name)!] = 1
      row[n] = r.x
      row[n + 1] = r.y
    } else if (r.kind === "offset") {
      row[varIdx.get(r.target)!] += 1
      row[varIdx.get(r.base)!] -= 1
      row[n] = r.dx
      row[n + 1] = r.dy
    } else {
      row[varIdx.get(r.target)!] += 2
      row[varIdx.get(r.a)!] -= 1
      row[varIdx.get(r.b)!] -= 1
    }
    mat.push(row)
  }

  // Gauss-Jordan elimination to RREF with partial pivoting
  const EPS = 1e-9
  const pivotColForRow: number[] = []
  const pivotRowForCol = new Int32Array(n).fill(-1)
  let r = 0

  for (let c = 0; c < n && r < m; c++) {
    let best = r
    let bestAbs = Math.abs(mat[r][c])
    for (let i = r + 1; i < m; i++) {
      const v = Math.abs(mat[i][c])
      if (v > bestAbs) {
        bestAbs = v
        best = i
      }
    }
    if (bestAbs < EPS) continue

    if (best !== r) {
      const tmp = mat[r]
      mat[r] = mat[best]
      mat[best] = tmp
    }

    const pivot = mat[r][c]
    const rowR = mat[r]
    for (let j = c; j < n + 2; j++) {
      rowR[j] /= pivot
    }

    for (let i = 0; i < m; i++) {
      if (i === r) continue
      const factor = mat[i][c]
      if (Math.abs(factor) < EPS) continue
      const rowI = mat[i]
      for (let j = c; j < n + 2; j++) {
        rowI[j] -= factor * rowR[j]
      }
    }

    pivotColForRow.push(c)
    pivotRowForCol[c] = r
    r++
  }

  const tCol = varIdx.get(targetName)!
  const tRow = pivotRowForCol[tCol]
  if (tRow === -1) {
    throw new Error(`Target ${targetName} is underdetermined (free variable)`)
  }

  // Ensure target row has no nonzero coefficients on any other column
  for (let c = 0; c < n; c++) {
    if (c !== tCol && Math.abs(mat[tRow][c]) > 1e-6) {
      throw new Error(
        `Target ${targetName} depends on free variable ${vars[c]}`,
      )
    }
  }

  const rawX = mat[tRow][n]
  const rawY = mat[tRow][n + 1]
  const rx = Math.round(rawX)
  const ry = Math.round(rawY)
  if (Math.abs(rawX - rx) > 1e-4 || Math.abs(rawY - ry) > 1e-4) {
    throw new Error(`Non-integer coordinates for ${targetName}: (${rawX}, ${rawY})`)
  }

  // If the entire component is determined, verify every rule exactly in integers
  const allDetermined = pivotColForRow.length === n
  if (allDetermined) {
    const solX = new Int32Array(n)
    const solY = new Int32Array(n)
    for (let c = 0; c < n; c++) {
      const pr = pivotRowForCol[c]
      solX[c] = Math.round(mat[pr][n])
      solY[c] = Math.round(mat[pr][n + 1])
    }
    for (const rule of compRules) {
      if (rule.kind === "at") {
        const i = varIdx.get(rule.name)!
        if (solX[i] !== rule.x || solY[i] !== rule.y) {
          throw new Error(`Verification failed on at-rule for ${rule.name}`)
        }
      } else if (rule.kind === "offset") {
        const t = varIdx.get(rule.target)!
        const b = varIdx.get(rule.base)!
        if (solX[t] - solX[b] !== rule.dx || solY[t] - solY[b] !== rule.dy) {
          throw new Error(`Verification failed on offset-rule for ${rule.target}`)
        }
      } else {
        const t = varIdx.get(rule.target)!
        const a = varIdx.get(rule.a)!
        const b = varIdx.get(rule.b)!
        if (
          2 * solX[t] !== solX[a] + solX[b] ||
          2 * solY[t] !== solY[a] + solY[b]
        ) {
          throw new Error(`Verification failed on between-rule for ${rule.target}`)
        }
      }
    }
  }

  return [rx, ry]
}

export function solvePart1(input: string): string {
  const rules = parseRules(input)
  const [x, y] = solveTarget(rules, "SHOVEL")
  return `${x},${y}`
}

export function solvePart2(input: string): string {
  const rules = parseRules(input)
  const [x, y] = solveTarget(rules, "X")
  return `${x},${y}`
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2(input)
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
