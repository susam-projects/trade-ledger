# Implementation notes

## Current state

The CLI reads and parses all three broker exports. Validation, deduplication, sorting, FX, FIFO, and CSV writing are still placeholders. The CLI uses `data/` and `output/` directly and prints report paths and row counts. Run `npm test` for parser tests and `npm run typecheck` for TypeScript checks.

## Input observations and assumptions

- `broker_a.csv` starts with a UTF-8 BOM and contains blank lines. Strip the BOM before matching headers. Skip blank lines while preserving physical line numbers. Map `Commission` to the ledger fee.
- `broker_b.csv` uses semicolon delimiters, decimal commas, and spaces as thousands separators. It provides separate `Currency` and `Fee` columns.
- `broker_c.json` has an `orders` array with a `fills` array on each order. Fills inherit the order's symbol, side, and currency. Fill numbers follow document order, including fills with invalid fields. The parser serializes each original fill as compact JSON for `raw`.
- Inputs are decoded as UTF-8. Each CSV record is expected on one physical line. Malformed quoting or extra columns are reported as `unparseable_number` because the task provides no structural CSV error code. Unreadable headers or JSON envelopes are file-level errors.
- Keep the first valid record in source order when duplicates are found. Deduplicate before sorting the ledger for FIFO.

## Next steps

1. Implement `--input` and `--out`.
2. Implement validation, deduplication, and sorting. Use decimal arithmetic for amounts and round only when serializing the reports.
3. Fetch historical FX rates in batches and resolve missing dates to the latest prior rate. Test against fixture rates.
4. Implement FIFO and test partial lot matches, oversells, and fees. Write the three CSVs and commit the outputs generated from the supplied data.

## Time spent

Time spent has not been recorded yet.
