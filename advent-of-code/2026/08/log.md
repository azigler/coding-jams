# Day 8: Word Pass - Solution Log

## Problem Summary
- **Part 1**: Starting from a seed string, step `N` (`N = 1, 2, ...`) copies the `N` letters starting at 1-based position `N` in reverse order to the end of the string. Extract the password at `Password start` of length `Password length`.
- **Part 2**: Add `100000000000000` (`10^14`) to `Password start` and extract the new password.

## Attempts
- **Part 1** Attempt 1: `nhkbmvwmdwkbmdnh` — ✅ Correct
- **Part 2** Attempt 1: `bdmvwnhkkwdnhkbm` — ✅ Correct

## Approach
- Before step `N`, the string length is `L(N-1) = L0 + N*(N-1)/2`.
- Step `N` writes reversed characters from 1-based indices `[N .. 2N-1]` to `[L(N-1)+1 .. L(N-1)+N]`.
- To find the character at any 1-based index `p` without building the string, trace `p` backwards while `p > L0`:
  - Solve for the unique step `N` with `L(N-1) < p <= L(N)` using exact `BigInt` integer square root (`isqrt`).
  - Map `p -> 2N - (p - L(N-1))`.
- Because `p` drops from `~N^2/2` to `~2N` at each iteration, tracing `p ~ 10^14` back to `<= L0` takes only O(log log p) (~5) iterations per password character.

## Verification
- Example (`Seed: abcde, start: 60, len: 8`):
  - Part 1: `dceacbed` (both direct simulation and backward tracer) ✓
  - Part 2 (`start: 100000000000060`): `edebcaac` ✓
- Real input Part 1 cross-checked between direct simulation and backward tracer (`nhkbmvwmdwkbmdnh`) ✓

## Key Insights
- Exact `BigInt` `isqrt` avoids floating-point precision loss around `8 * 10^14`, and O(log log p) backward tracing solves `10^14` in under a millisecond.
