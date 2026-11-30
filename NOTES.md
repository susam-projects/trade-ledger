# Notes

## Current state

The CLI implements all requested stages and produces all three reports. I used AI extensively to generate both the implementation and the tests.

My manual checks consisted of inspecting intermediate results at selected stages using the supplied data. A systematic review of the implementation and tests against the specification is still pending.

## Input assumptions

- Input files are UTF-8. Each CSV record occupies one physical line.
- A missing fee means zero. Negative fees are allowed.

## Decisions

- Keep physical CSV line numbers when skipping blank lines. Report malformed CSV rows as `unparseable_number` because the task defines no separate reason for them.
- Keep the first valid trade in source order and check the inclusive one-second window against kept trades only. Deduplication uses milliseconds. Ledger order and FIFO use whole UTC seconds, then `trade_id`.
- Fetch EUR-based quotes for USD and the required currencies (CHF, GBP, PLN) in one Frankfurter request with a seven-day lookback. Convert to USD using the latest rate on or before the trade's UTC date. Stop if no rate is available.
- Keep oversells in the ledger and flag them as `sell_exceeds_holdings`. Count the full sale and fee, but match only available lots. Realized P&L deducts all fees, including fees on open buys.
- Round converted amounts and monetary P&L half-up when writing the reports. Keep quantities and original amounts at their available precision.

## Next steps

- Review the implementation and AI-generated tests against the specification, add missing edge cases, and independently verify the generated reports.
- Simplify dense code, starting with the FX loader.
- Preserve exact numeric literals from broker C JSON.
- Cache historical FX rates locally.

## Time spent

Approximately 3.5 hours.
