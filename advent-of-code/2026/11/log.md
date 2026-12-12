# Day 11: Sprawling Warehouse - Solution Log

## Problem Summary
- **Part 1**: Execute a single-register (`acc`) assembly program of conditional translations (`acc = acc + X`) and reflections (`acc = X - acc`) starting from `acc = 2026`, and report the final `acc`.
- **Part 2**: Invert the program over all integers (including negative integers) and count how many starting values produce a final `acc` of `2026`.

## Attempts
- **Part 1** Attempt 1: `6410713` — ✅ Correct
- **Part 2** Attempt 1: `135989496682838` — ✅ Correct

## Approach
- Use `BigInt` throughout since instruction constants reach `~7.8 × 10^13`.
- **Part 1**: Run the 177 instructions sequentially from `acc = 2026n`.
- **Part 2**: Propagate the preimage set **backwards** from `[2026n, 2026n]` through the program in reverse order, representing the preimage as a sorted list of disjoint merged inclusive intervals `[lo, hi]`:
  - Unconditional `acc + X` → `[lo - X, hi - X]`; `X - acc` → `[X - hi, X - lo]`.
  - Conditional `if acc < Y`: union of the unchanged branch `[max(lo, Y), hi]` and the transformed branch intersected with `(-∞, Y - 1]`.
  - Conditional `if acc > Y`: union of the unchanged branch `[lo, min(hi, Y)]` and the transformed branch intersected with `[Y + 1, +∞)`.
  - Sort and merge overlapping/adjacent (`cur.lo <= prev.hi + 1`) intervals after every step, then sum `hi - lo + 1` across the final intervals.

## Verification
- Example Part 1: `3545` ✓
- Example Part 2: `40` matching all 40 exact listed IDs (`412..507`) ✓
- Real input: 127,268 final merged intervals; sampled 200 intervals verifying `runProgram(lo) === 2026`, `runProgram(mid) === 2026`, `runProgram(hi) === 2026`, `runProgram(lo - 1) !== 2026`, and `runProgram(hi + 1) !== 2026` ✓

## Key Insights
- The instruction constants shrink from `~10^14` to `~10^3` down the program, folding huge intervals in half repeatedly; reversing with interval merging keeps the representation at 127,268 intervals and computes the exact count of `135,989,496,682,838` preimages in ~1 second.
