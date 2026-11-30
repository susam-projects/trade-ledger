# Implementation notes

## Current state

The CLI reads, parses, validates, deduplicates, sorts, and converts trades from all three broker exports to USD. It calculates FIFO realized P&L across brokers and writes the three CSV reports. `--input` and `--out` default to `data/` and `output/`. The CLI prints report paths and row counts. Run `npm test` for tests and `npm run typecheck` for TypeScript checks.

## Input observations and assumptions

- `broker_a.csv` starts with a UTF-8 BOM and contains blank lines. Strip the BOM before matching headers. Skip blank lines while preserving physical line numbers. Map `Commission` to the ledger fee.
- `broker_b.csv` uses semicolon delimiters, decimal commas, and spaces as thousands separators. It provides separate `Currency` and `Fee` columns.
- `broker_c.json` has an `orders` array with a `fills` array on each order. Fills inherit the order's symbol, side, and currency. Fill numbers follow document order, including fills with invalid fields. The parser serializes each original fill as compact JSON for `raw`.
- Inputs are decoded as UTF-8. Each CSV record is expected on one physical line. Malformed quoting or extra columns are reported as `unparseable_number` because the task provides no structural CSV error code. Unreadable headers or JSON envelopes are file-level errors.
- Validation reports one reason per invalid record. The priority is date, ticker, numerical syntax, nonpositive quantity, nonpositive price, currency, then side. Missing fees default to zero. Negative fees are allowed because the rules restrict only quantity and price.
- Keep the first valid record in source order when duplicates are found. The one-second window is inclusive and compares against kept records only. Deduplicate before sorting the ledger for FIFO.
- Sort by the whole UTC second shown in the ledger and use plain string order for `trade_id` within each second. Keep milliseconds internally for deduplication.
- Fetch one EUR-based range from Frankfurter v1 for non-USD trades with a seven-day lookback. Compute USD cross-rates from the EUR quotes and use the latest rate available on or before each trade's UTC date. Unavailable rates stop the run because the task defines no FX anomaly reason.
- Keep oversells in the ledger and count the full sold quantity and fee. Match only the available lots and carry no short position. Realized P&L deducts fees from every trade of the ticker, including open buy lots and oversells.
- Write UTF-8 CSVs with LF line endings. Use half-up rounding for the displayed FX rate, USD price and fee, and the two monetary P&L columns. Keep quantities and original prices and fees at their available precision.

## Next steps

- Review the code for readability and simplify dense sections, starting with the FX loader.
- Cache historical FX rates on disk for repeat runs.

## Time spent

Approximately 3.5 hours.
