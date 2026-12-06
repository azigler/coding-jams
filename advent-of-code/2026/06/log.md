# Day 6: Obscured Airfield - Solution Log

## Problem Summary
- **Part 1**: Given an undirected adjacency list of an `N × N` orthogonal grid of lights (with odd `N`), untangle the grid and find the ID of the center light.
- **Part 2**: Flip, rotate, and translate the reconstructed grid so that anchor lights `1`, `2`, and `3` land at `(47,30)`, `(29,59)`, and `(56,35)` respectively, then find the coordinates of light `2026`.

## Attempts
- **Part 1** Attempt 1: `1591` — ✅ Correct
- **Part 2** Attempt 1: `43,53` — ✅ Correct

## Approach
- Build an undirected adjacency map (`Map<number, Set<number>>`).
- Reconstruct the entire `N × N` grid:
  1. Identify the 4 corners (vertices of degree 2) and place one at `(0, 0)`.
  2. Trace row 0 by repeatedly stepping to the unique unplaced neighbor of degree `<= 3`.
  3. Fill subsequent rows: `(r, 0)` is the unique unplaced neighbor of `(r - 1, 0)`, and each `(r, c)` is the unique unplaced common neighbor of `(r - 1, c)` and `(r, c - 1)`.
  4. Verify exact grid adjacency for every cell.
- **Part 1**: Return `grid[(N - 1) / 2][(N - 1) / 2]`.
- **Part 2**: Test all 8 dihedral (`D4`) flip/rotation symmetries, derive the translation `(dx, dy)` from anchor `1`, verify anchors `2` and `3` match exactly, and apply the unique matching transform + translation to light `2026`.

## Verification
- Example 3×3 grid:
  - Part 1: center light `6` ✓
  - Part 2: anchors `1→(11,20), 2→(10,22), 3→(12,20)` map light `7` to `12,22` ✓

## Key Insights
- Reconstructing the full grid upfront for Part 1 made Part 2 a trivial check over the 8 `D4` symmetries.
- Fixed `AnswerParser` in `2026/harness.ts` to match `\S+` before `\d+` so comma-separated answers like `43,53` aren't truncated to just the leading number.
