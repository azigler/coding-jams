# Day 9: Peaceful Parlor - Solution Log

## Problem Summary
- **Part 1**: Given a grid of obstructions (`#`), known PCB traces (`| - F 7 L J`), and damaged traces (`.`), locally deduce all damaged traces forced by the degree-2 rule (each trace connects in exactly 2 directions) and compute the weighted print time (`baseTime * (1 + row + 1000 * col)`).
- **Part 2**: Deduce all remaining damaged traces so every non-obstruction cell forms a single connected closed loop (Hamiltonian cycle) and compute the total print time.

## Attempts
- **Part 1** Attempt 1: `7959231091` — ✅ Correct
- **Part 2** Attempt 1: `8720442845` — ✅ Correct

## Approach
- Represent horizontal (`rows × (cols + 1)`) and vertical (`(rows + 1) × cols`) grid edges as `{UNKNOWN (0), ON (1), OFF (-1)}`. Outer borders and edges touching `#` are `OFF`; known tiles fix all 4 incident edges.
- **Part 1**: Queue-based local degree-2 propagation: whenever a trace cell has 2 `ON` edges, mark its remaining unknown edges `OFF`; whenever it has 2 `OFF` edges, mark its remaining unknown edges `ON`.
- **Part 2**: Combine local degree-2 propagation with:
  1. **Subtour elimination** via Union-Find over `ON` edges: any unknown edge joining two cells already in the same component of size `< totalTraceCells` would close a premature loop and is forced `OFF`.
  2. **Connectivity pruning**: BFS over non-`OFF` edges ensures all non-`#` cells remain in one reachable component.
  3. **MRV backtracking**: branch on an unknown edge incident to the most-constrained cells, propagating to fixpoint at each node.

## Verification
- Example 1 (6×6): Part 1 grid exact match + `290521` ✓; Part 2 grid exact match + `662985` ✓
- Example 2 (3×3): `50104` ✓
- Example 3 (10×10): Part 1 grid exact match + `1853455` ✓; Part 2 grid exact match + `2663193` ✓

## Key Insights
- Pure local degree-2 propagation resolves 11,247 of the 13,241 damaged tiles on the 140×140 real board (and matches Example 3's exact partial grid and score).
- Adding Union-Find subtour elimination + connectivity pruning + MRV backtracking solves the remaining 1,994 cells into the unique single closed loop in under a second.
