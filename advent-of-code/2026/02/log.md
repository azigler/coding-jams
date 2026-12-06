# Day 2: Fulminating Farmland - Solution Log

## Problem Summary
- **Part 1**: A robot moves forward along a repeating 6-color waypoint cycle (`roygbv`), starting at `r`. Each instruction moves to the next waypoint of that color (distance 1–6). Compute total distance traveled.
- **Part 2**: Rearrange the program instructions greedily so each step picks the remaining color that moves the robot the furthest distance from its current waypoint. Compute total distance traveled.

## Attempts
- **Part 1** Attempt 1: `3577` — ✅ Correct
- **Part 2** Attempt 1: `5947` — ✅ Correct

## Approach
- Map colors `r, o, y, g, b, v` to indices `0..5`.
- **Part 1**: For each target color index, step distance is `diff === 0 ? 6 : diff` where `diff = (target - cur + 6) % 6`. Sum across the program.
- **Part 2**: Count occurrences of each color. At each step, scan `dist` from `6` down to `1` and choose the first `(cur + dist) % 6` with remaining count > 0. Because all 6 distances from any waypoint are distinct, the greedy choice is unique at every step.

## Verification
- Part 1 examples: `obbvb` → `16`, `roygbv` → `11`, `vbgyor` → `30`, `vvvvvv` → `35` ✓
- Part 2 examples: `rybryb` → `32`, `vrvbvg` → `33`, `groovyyoyo` → `55`, `roygbvroygbvroygbv` → `103` ✓

## Key Insights
- Moving to the same color always travels distance `6`, so once the greedy strategy switches to a color, it immediately consumes all remaining occurrences of that color at distance `6` each before stepping backward around the cycle (`r → v → b → g → y → o`).
- The real input has 992 instructions across 5 colors (no `y`), giving `6 * 992 - 5 = 5947`.
