# Day 10: Icy Expanse - Solution Log

## Problem Summary
- **Part 1**: Each region contains multiple robots (`@`) and shelters (`S`) separated into isolated mazes by crystal walls (`#`). Find the minimum total individual move instructions per region to get all robots onto shelters, and multiply across all regions.
- **Part 2**: In broadcast mode, every instruction moves all robots in a region simultaneously (staying put if blocked by `#`, and moving out of `S` if possible). Find the minimum broadcast instructions per region so all robots are simultaneously on shelters, and multiply across all regions.

## Attempts
- **Part 1** Attempt 1: `40356020224` — ✅ Correct
- **Part 2** Attempt 1: `775617024` (`31 * 26 * 28 * 64 * 537`) — ✅ Correct

## Approach
- Extract each robot's isolated connected component as a compact `RobotMaze` with precomputed forward transitions `next[u][dir]`, reverse transitions `rev[v][dir]`, and single-robot shortest distances `distToGoal`.
- **Part 1**: Sum `distToGoal[start]` for all robots in each region, then multiply across regions.
- **Part 2**: Pack the tuple of `k` robot positions into a single safe integer key (all 5 regions fit under `2^53`, even Region 2's `17^12 ≈ 5.8e14`). Run bucketed A\* (Dial's algorithm) with an exact admissible, consistent **pairwise broadcast-distance heuristic**:
  - For regions with `k >= 3` and small mazes, precompute exact pairwise broadcast distances `pairDist[i][j][u][v]` via reverse BFS from `(goal_i, goal_j)`.
  - `h(p) = max_{i < j} pairDist[i][j][p_i][p_j]` (or `max_i distToGoal[i][p_i]` for the 2-robot 49×49 region).

## Verification
- Example regions:
  - Part 1: `28, 36, 48` → product `48384` ✓
  - Part 2: `21, 16, 34` → product `11424` ✓
- Real input Part 2 timings: Region 1 `31` (2.1ms), Region 2 (12 robots!) `26` (4.5ms), Region 3 `28` (1.0ms), Region 4 `64` (3.0ms), Region 5 `537` (42.0ms).

## Key Insights
- The exact pairwise reverse-BFS heuristic makes the 12-robot (`5.8 × 10^14` state space) Region 2 solve in just 4.5ms, and all 5 regions combined finish in ~52ms.
