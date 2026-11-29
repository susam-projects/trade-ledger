# Implementation notes

## Current state

The CLI connects the parsing, validation, deduplication, sorting, FX, FIFO, and reporting stages. The stages use empty placeholders. The CLI uses `data/` and `output/` directly, prints report paths and row counts, and performs no file or network I/O for trade data. `npm run typecheck` checks the TypeScript scaffold. Parsing and FIFO tests are pending.

## Input observations and assumptions

- `broker_a.csv` starts with a UTF-8 BOM and contains blank lines. Strip the BOM before matching headers. Skip blank lines while preserving physical line numbers. Map `Commission` to the ledger fee.
- `broker_b.csv` uses semicolon delimiters and provides separate `Currency` and `Fee` columns. Normalize decimal commas in numeric fields before validation.
- `broker_c.json` has an `orders` array with a `fills` array on each order. Inherit the order's symbol, side, and currency for each fill. Number fills across orders in document order, including fills that fail validation.
- Keep the first valid record in source order when duplicates are found. Deduplicate before sorting the ledger for FIFO.

## Next steps

1. Implement `--input` and `--out`, then replace the file and parser stubs. Test physical line numbers, global fill numbering, and timestamp offsets.
2. Implement validation, deduplication, and sorting. Use decimal arithmetic for amounts and round only when serializing the reports.
3. Fetch historical FX rates in batches and resolve missing dates to the latest prior rate. Test against fixture rates.
4. Implement FIFO and test partial lot matches, oversells, and fees. Write the three CSVs and commit the outputs generated from the supplied data.

## Time spent

Time spent has not been recorded yet.
