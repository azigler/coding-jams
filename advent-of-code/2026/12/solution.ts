// https://adventofcode.com/2026/day/12
// Day 12: Unfathomable Workshop

export interface RoomDef {
  name: string
  rec: string[]
  mun: string[]
}

const INF = -1n // sentinel for unreachable BigInt distance

export function parseSchematic(input: string): Map<string, RoomDef> {
  const rooms = new Map<string, RoomDef>()
  const chunks = input.trim().split(/Room "/).slice(1)
  for (const chunk of chunks) {
    const name = chunk[0]
    const rest = chunk.slice(3).trim()
    const parts = rest.split(/\r?\n\r?\n+/)
    if (parts.length < 2) {
      throw new Error(`Invalid room block for "${name}"`)
    }
    const rec = parts[0]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0)
    const mun = parts[1]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0)
    rooms.set(name, { name, rec, mun })
  }
  return rooms
}

// Sides: 0 = N, 1 = E, 2 = S, 3 = W
type DistMat = bigint[][] // 4x4, INF (-1n) means unreachable

function computeMundaneMatrix(mun: string[]): DistMat {
  const H = mun.length
  const W = mun[0].length
  const midR = (H - 1) >> 1
  const midC = (W - 1) >> 1

  // Verify single opening on each wall at the midpoint
  const openN: number[] = []
  const openS: number[] = []
  const openW: number[] = []
  const openE: number[] = []
  for (let c = 0; c < W; c++) {
    if (mun[0][c] === ".") openN.push(c)
    if (mun[H - 1][c] === ".") openS.push(c)
  }
  for (let r = 0; r < H; r++) {
    if (mun[r][0] === ".") openW.push(r)
    if (mun[r][W - 1] === ".") openE.push(r)
  }
  if (
    openN.length !== 1 ||
    openN[0] !== midC ||
    openS.length !== 1 ||
    openS[0] !== midC ||
    openW.length !== 1 ||
    openW[0] !== midR ||
    openE.length !== 1 ||
    openE[0] !== midR
  ) {
    throw new Error("Mundane room openings are not uniquely at midpoints")
  }

  const ports: [number, number][] = [
    [0, midC], // N
    [midR, W - 1], // E
    [H - 1, midC], // S
    [midR, 0], // W
  ]
  const dirs = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ]

  const mat: DistMat = Array.from({ length: 4 }, () => [INF, INF, INF, INF])
  for (let pi = 0; pi < 4; pi++) {
    const dist = new Int32Array(H * W).fill(-1)
    const qR = [ports[pi][0]]
    const qC = [ports[pi][1]]
    dist[ports[pi][0] * W + ports[pi][1]] = 0
    for (let head = 0; head < qR.length; head++) {
      const r = qR[head]
      const c = qC[head]
      const d = dist[r * W + c]
      for (const [dr, dc] of dirs) {
        const nr = r + dr
        const nc = c + dc
        if (nr < 0 || nr >= H || nc < 0 || nc >= W) continue
        if (mun[nr][nc] !== ".") continue
        const idx = nr * W + nc
        if (dist[idx] !== -1) continue
        dist[idx] = d + 1
        qR.push(nr)
        qC.push(nc)
      }
    }
    for (let pj = 0; pj < 4; pj++) {
      const d = dist[ports[pj][0] * W + ports[pj][1]]
      if (d !== -1) mat[pi][pj] = BigInt(d)
    }
  }
  return mat
}

// Min-heap for Dijkstra over BigInt distances
class MinHeap {
  private dists: bigint[] = []
  private nodes: number[] = []

  get size(): number {
    return this.nodes.length
  }

  push(dist: bigint, node: number) {
    let i = this.nodes.length
    this.dists.push(dist)
    this.nodes.push(node)
    while (i > 0) {
      const p = (i - 1) >> 1
      if (this.dists[p] <= this.dists[i]) break
      const td = this.dists[p]
      this.dists[p] = this.dists[i]
      this.dists[i] = td
      const tn = this.nodes[p]
      this.nodes[p] = this.nodes[i]
      this.nodes[i] = tn
      i = p
    }
  }

  pop(): [bigint, number] {
    const d0 = this.dists[0]
    const n0 = this.nodes[0]
    const lastD = this.dists.pop()!
    const lastN = this.nodes.pop()!
    if (this.nodes.length > 0) {
      this.dists[0] = lastD
      this.nodes[0] = lastN
      let i = 0
      const len = this.nodes.length
      while (true) {
        const l = 2 * i + 1
        const r = 2 * i + 2
        let sm = i
        if (l < len && this.dists[l] < this.dists[sm]) sm = l
        if (r < len && this.dists[r] < this.dists[sm]) sm = r
        if (sm === i) break
        const td = this.dists[i]
        this.dists[i] = this.dists[sm]
        this.dists[sm] = td
        const tn = this.nodes[i]
        this.nodes[i] = this.nodes[sm]
        this.nodes[sm] = tn
        i = sm
      }
    }
    return [d0, n0]
  }
}

function liftLevel(
  rooms: Map<string, RoomDef>,
  prevMats: Map<string, DistMat>,
): Map<string, DistMat> {
  const nextMats = new Map<string, DistMat>()

  for (const [name, room] of rooms) {
    const K = room.rec.length
    const mid = (K - 1) >> 1
    const numNodes = K * K * 4
    const nodeId = (r: number, c: number, s: number) => (r * K + c) * 4 + s

    // Build adjacency list: [neighbor, weight]
    const adjTo: number[][] = Array.from({ length: numNodes }, () => [])
    const adjW: bigint[][] = Array.from({ length: numNodes }, () => [])

    for (let r = 0; r < K; r++) {
      for (let c = 0; c < K; c++) {
        const subName = room.rec[r][c]
        const mat = prevMats.get(subName)
        if (!mat) throw new Error(`Unknown subroom "${subName}" in "${name}"`)
        const base = (r * K + c) * 4
        for (let s1 = 0; s1 < 4; s1++) {
          for (let s2 = 0; s2 < 4; s2++) {
            if (s1 !== s2 && mat[s1][s2] !== INF) {
              adjTo[base + s1].push(base + s2)
              adjW[base + s1].push(mat[s1][s2])
            }
          }
        }
        if (r > 0) {
          const u = nodeId(r, c, 0)
          const v = nodeId(r - 1, c, 2)
          adjTo[u].push(v)
          adjW[u].push(1n)
          adjTo[v].push(u)
          adjW[v].push(1n)
        }
        if (c > 0) {
          const u = nodeId(r, c, 3)
          const v = nodeId(r, c - 1, 1)
          adjTo[u].push(v)
          adjW[u].push(1n)
          adjTo[v].push(u)
          adjW[v].push(1n)
        }
      }
    }

    // Verify invariant: NO non-mid outer boundary port connects to ANY other outer boundary port
    const outerNodes = new Set<number>()
    const midOuterNodes = new Set<number>([
      nodeId(0, mid, 0),
      nodeId(mid, K - 1, 1),
      nodeId(K - 1, mid, 2),
      nodeId(mid, 0, 3),
    ])
    for (let i = 0; i < K; i++) {
      outerNodes.add(nodeId(0, i, 0))
      outerNodes.add(nodeId(i, K - 1, 1))
      outerNodes.add(nodeId(K - 1, i, 2))
      outerNodes.add(nodeId(i, 0, 3))
    }

    const vis = new Uint8Array(numNodes)
    for (const o of outerNodes) {
      if (vis[o]) continue
      const q = [o]
      vis[o] = 1
      const reachedOuter: number[] = []
      for (let h = 0; h < q.length; h++) {
        const u = q[h]
        if (outerNodes.has(u)) reachedOuter.push(u)
        for (const v of adjTo[u]) {
          if (!vis[v]) {
            vis[v] = 1
            q.push(v)
          }
        }
      }
      if (reachedOuter.length > 1) {
        for (const ro of reachedOuter) {
          if (!midOuterNodes.has(ro)) {
            throw new Error(
              `Invariant violated in room "${name}": non-mid outer port ${ro} connects to another outer port`,
            )
          }
        }
      }
    }

    // Run Dijkstra from each of the 4 midpoint outer ports
    const midPorts = [
      nodeId(0, mid, 0), // N
      nodeId(mid, K - 1, 1), // E
      nodeId(K - 1, mid, 2), // S
      nodeId(mid, 0, 3), // W
    ]
    const outMat: DistMat = Array.from({ length: 4 }, () => [INF, INF, INF, INF])

    for (let pi = 0; pi < 4; pi++) {
      const dist = new Array<bigint>(numNodes).fill(INF)
      const heap = new MinHeap()
      const start = midPorts[pi]
      dist[start] = 0n
      heap.push(0n, start)

      while (heap.size > 0) {
        const [d, u] = heap.pop()
        if (d !== dist[u]) continue
        const toList = adjTo[u]
        const wList = adjW[u]
        for (let i = 0; i < toList.length; i++) {
          const v = toList[i]
          const nd = d + wList[i]
          if (dist[v] === INF || nd < dist[v]) {
            dist[v] = nd
            heap.push(nd, v)
          }
        }
      }

      for (let pj = 0; pj < 4; pj++) {
        outMat[pi][pj] = dist[midPorts[pj]]
      }
    }

    nextMats.set(name, outMat)
  }

  return nextMats
}

export function solveAfterExpansions(input: string, recursiveExpansions: number): bigint {
  const rooms = parseSchematic(input)
  let mats = new Map<string, DistMat>()
  for (const [name, room] of rooms) {
    mats.set(name, computeMundaneMatrix(room.mun))
  }

  // 0 recursive expansions => 1 lift (T's recursive grid of mundane rooms)
  // N recursive expansions => N + 1 lifts
  const totalLifts = recursiveExpansions + 1
  for (let step = 0; step < totalLifts; step++) {
    mats = liftLevel(rooms, mats)
  }

  const matT = mats.get("T")
  if (!matT) throw new Error('Room "T" not found')
  const ans = matT[3][1] // W -> E
  if (ans === INF) throw new Error("No path from left to right in Room T")
  return ans
}

export function solvePart1(input: string): bigint {
  return solveAfterExpansions(input, 8)
}

// Part 2 is the finale star ("Deliver The Supplies"), unlocked with all 23 prior stars (answer=0).
export function solvePart2(): number {
  return 0
}

if (import.meta.main) {
  const input = await Deno.readTextFile(new URL("input.txt", import.meta.url))
  const part1 = solvePart1(input)
  const part2 = solvePart2()
  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
