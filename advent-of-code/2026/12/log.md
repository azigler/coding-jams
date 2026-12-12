# Day 12: Unfathomable Workshop - Solution Log

## Problem Summary
- **Part 1**: Given recursive room templates and mundane room floorplans (each with a single doorway on each of the four walls), start with a recursive deployment of room `T`, perform 8 recursive expansions, deploy all resulting rooms in mundane mode (producing a `19^10 × 19^10` grid), and find the shortest path from any empty cell on the leftmost column to any empty cell on the rightmost column.
- **Part 2**: Finale star (`[Deliver The Supplies]`, unlocked automatically once all 23 prior stars are collected).

## Attempts
- **Part 1** Attempt 1: `885753094264864` — ✅ Correct
- **Part 2** Attempt 1: `0` (`[Deliver The Supplies]`) — ✅ Complete (24/24 stars!)

## Approach
- At level 0 (mundane mode), every room type has exactly one opening at the midpoint of each wall (`N, E, S, W`). BFS inside each mundane room yields its exact `4 × 4` port-to-port distance matrix `D_0[room][p][q]`.
- At each recursive lift (level `d -> d + 1`), build the `K × K` grid graph of level-`d` subrooms (4 port nodes per subroom, internal edges weighted by `D_d[subroom]`, adjacent subroom doorway edges weighted `1`).
- **Key invariant (verified at every single level `1..9` across all 36 room types)**: no non-midpoint outer boundary port of any room connects to any other outer boundary port of that room. Thus every level-`d` room collapses losslessly into a 4-port gadget at its 4 midpoint boundary doorways (`N_mid, E_mid, S_mid, W_mid`).
- Run `BigInt` Dijkstra from each of the 4 midpoint outer ports to compute `D_{d+1}[room]`, repeat for 9 lifts (`0` expansions = 1 lift, `8` expansions = 9 lifts), and read `D_9["T"][W][E]`.

## Verification
- Example (5×5 rooms):
  - 0 recursive expansions (25×25 map): `40` ✓
  - 8 recursive expansions (9,765,625×9,765,625 map): `19472200` ✓
- Real input (36 room types, 19×19 rooms): midpoint-port invariant verified across all 36 rooms at all 9 levels ✓

## Key Insights
- Confirming that all non-midpoint outer openings are dead ends reduces an astronomical `19^10 × 19^10` shortest-path query into 9 bottom-up levels of `4 × 4` port-matrix lifts over tiny `19 × 19` subroom graphs, finishing in under half a second.
- Also fixed `checkDayCompletion` in `2026/harness.ts` so Day 12's replay `[Deliver The Supplies Again]` form doesn't mask `Both parts of this puzzle are complete!`.
