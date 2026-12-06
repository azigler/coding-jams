# Day 3: Foggy Forest - Solution Log

## Problem Summary
- **Part 1**: Given a grid of trees (`#`) and ground (`.`), count all grid-aligned squares whose four corners are trees.
- **Part 2**: Count all squares of any orientation (axis-aligned or rotated) whose four corners are trees.

## Attempts
- **Part 1** Attempt 1: `285` — ✅ Correct
- **Part 2** Attempt 1: `912` — ✅ Correct

## Approach
- **Part 1**: For each tree `(r, c)` and each side length `d >= 1` within bounds, check if `(r, c + d)`, `(r + d, c)`, and `(r + d, c + d)` are also `#`.
- **Part 2**: Collect all tree coordinates in row-major order and store occupancy in a flat `Uint8Array`. Every lattice square has a unique clockwise edge `A -> B` with `dr = r2 - r1 >= 0` and `dc = c2 - c1 > 0`. Iterating over pairs `i < j` with `dc > 0` visits every such canonical edge once; we then check in O(1) whether the other two rotated corners `C = (r2 + dc, c2 - dr)` and `D = (r1 + dc, c1 - dr)` are within bounds and contain `#`.

## Verification
- Part 1: All 10 example grids passed (1, 1, 1, 1, 2, 2, 2, 2, 5, 30) ✓
- Part 2: All 8 example grids passed (1, 1, 1, 1, 6, 6, 5, 196) ✓

## Key Insights
- Restricting the canonical clockwise edge vector `(dr, dc)` to Quadrant I (`dr >= 0, dc > 0`) forms an exact bijection with all lattice squares regardless of rotation, eliminating any need for deduplication or dividing by 4.
- Row-major tree ordering guarantees that every valid `(A, B)` with `dr >= 0, dc > 0` has `j > i`.
