# Day 5: Rhythmic Factory - Solution Log

## Problem Summary
- **Part 1**: Starting from `0` on a "fancy microwave" with buttons `[A]`, `[*A]`, `[/A]`, `[A->B]`, `[oct]`, and `[bksp]`, find the sum of all distinct numbers reachable in at most 3 button presses.
- **Part 2**: With a 4-digit display cap (any button press whose result exceeds `9999` does nothing), find the sum of all distinct numbers reachable in any number of button presses.

## Attempts
- **Part 1** Attempt 1: `17925` — ✅ Correct
- **Part 2** Attempt 1: `41404222` — ✅ Correct

## Approach
- Parse each `[...]` button token into a typed `Button` operation applied over `BigInt` values:
  - `[A]`: `x === 0n ? BigInt(a) : BigInt(x.toString() + a)`
  - `[*A]`: `x * a`
  - `[/A]`: `x / a` (floor division for non-negative `BigInt`)
  - `[A->B]`: `BigInt(x.toString().replaceAll(a, b))`
  - `[oct]`: `BigInt(x.toString(8))`
  - `[bksp]`: `x / 10n`
- **Part 1**: 3-level BFS starting from `0n`, summing all distinct visited states.
- **Part 2**: Full BFS starting from `0n` discarding transitions with `next > 9999n` (since those buttons do nothing), summing all distinct visited states.

## Verification
- Example `[9] [*9] [/2] [1->9] [oct] [bksp]`:
  - Part 1: 22 distinct values summing to `4268` ✓
  - Part 2: all reachable 4-digit values summing to `35332647` ✓

## Key Insights
- The 4-digit screen limit bounds the entire Part 2 state space to at most `10,000` values (`0..9999`), so a simple BFS explores all reachable values in milliseconds.
