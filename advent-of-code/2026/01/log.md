# Day 1: Dusty Shed - Solution Log

## Problem Summary
- **Part 1**: Given a list of container ID numbers (one per line), find the three most common IDs and multiply them together.
- **Part 2**: Find the three least common IDs in the list and multiply them together.

## Attempts
- **Part 1** Attempt 1: `128108430` (`657 * 629 * 310`, counts: 7, 6, 6) — ✅ Correct
- **Part 2** Attempt 1: `511511116` (`769 * 929 * 716`, counts: 1, 1, 2) — ✅ Correct

## Approach
- Parse all non-empty lines as `BigInt` IDs.
- Build a frequency map (`Map<bigint, number>`).
- **Part 1**: Sort frequency entries descending and multiply the top 3 IDs.
- **Part 2**: Sort frequency entries ascending and multiply the bottom 3 IDs.

## Verification
- Example Part 1: top 3 IDs `57` (6), `43` (5), `76` (4) → `186276` ✓
- Example Part 2: bottom 3 IDs `55` (1), `45` (2), `78` (3) → `193050` ✓
- Real input checked via `sort input.txt | uniq -c` to confirm no frequency ties at the 3rd-most or 3rd-least common boundaries.

## Key Insights
- Using `BigInt` avoids any integer overflow risk when multiplying three IDs.
- Both parts share the same frequency-counting pass, differing only in sort order.
