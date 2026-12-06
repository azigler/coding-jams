# Day 4: Perilous Pier - Solution Log

## Problem Summary
- **Part 1**: Each line is a damaged barcode (`r, o, y, g, b, v` plus `?` wildcards). Find the shortest repeating instruction sequence length `k` that can produce each barcode, and sum across all lines.
- **Part 2**: Concatenate all lines (removing all newlines/whitespace) into one single giant barcode and find its shortest repeating instruction sequence length `k`.

## Attempts
- **Part 1** Attempt 1: `7964` — ✅ Correct
- **Part 2** Attempt 1: `1579` — ✅ Correct

## Approach
- A period `k` (`1 <= k <= n`) is valid for a barcode iff within every residue class `i % k`, all non-`?` characters agree.
- Pre-extract only the known (non-`?`) positions and color codes (`1..6`).
- Test candidate periods `k = 1..n` using a version-stamped `seenColor` / `seenStamp` pair of typed arrays (`Uint8Array` + `Int32Array`), avoiding any array clearing between candidates and exiting early on the first residue conflict.
- **Part 1**: Sum `minPeriod(line)` over all lines.
- **Part 2**: Strip all whitespace (`input.replace(/\s+/g, "")`) and compute `minPeriod(giantBarcode)`.

## Verification
- Part 1 example lines: `rgbrgbrgbr` → `3`, `?rv` → `2`, `o??v???y` → `5`, `??bg?v??` → `4`, `??b?????` → `1`, `???` → `1`; total `16` ✓
- Part 2 example concatenated barcode → `16` ✓

## Key Insights
- Checking only adjacent `s[i]` vs `s[i - k]` fails when `?` sits between two conflicting known colors in the same residue class; checking per residue class `pos % k` catches all conflicts.
- Storing only non-`?` entries with a `seenStamp[rem] === k` trick makes even the ~20,000-character Part 2 barcode solve in a few milliseconds.
