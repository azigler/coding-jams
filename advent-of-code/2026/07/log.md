# Day 7: Lava Flows - Solution Log

## Problem Summary
- **Part 1**: Given 2D location constraints (`A is at x,y`, `Y is dx,dy from X`, `Z is between X and Y`), find the coordinates of `SHOVEL`.
- **Part 2**: Using the same constraints (including cyclic/coupled equations), find the coordinates of `X`.

## Attempts
- **Part 1** Attempt 1: `13048,18671` — ✅ Correct
- **Part 2** Attempt 1: `13565,13915` — ✅ Correct

## Approach
- Each rule defines a linear equation in both the `x` and `y` coordinates:
  - `A is at x,y` → `A = (x, y)`
  - `Y is dx,dy from X` → `Y - X = (dx, dy)`
  - `Z is between X and Y` → `2Z - X - Y = (0, 0)`
- Extract the connected component of variables reachable from the target (`SHOVEL` or `X`), assemble the augmented linear system `[A | bx | by]`, and solve to RREF via Gauss-Jordan elimination with partial pivoting.
- Verify that the target has exact integer coordinates and (when the component is fully determined) verify every equation in the component holds in exact integers.

## Verification
- Part 1 example: `SHOVEL` → `10185,13797` ✓
- Part 2 coupled linear system test (`A` between `P` and `X`, `X` between `A` and `Q`) → `8,12` ✓
- Real input: both `SHOVEL` and `X` components verified with zero integer residual across all rules ✓

## Key Insights
- While `SHOVEL` can be resolved via direct propagation, `X` sits inside a coupled linear system with cycles that cannot be solved by local substitution alone; Gauss-Jordan elimination handles both parts uniformly and cleanly.
