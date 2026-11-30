# Notes

## Assumptions

- CSV records occupy one physical line. Broken CSV structure is reported as `unparseable_number`.
- Broker A has a UTF-8 BOM. Broker B groups thousands with spaces. Broker C's `raw` is compact JSON of the fill.
- Keep the first duplicate in source order. Report the first failed validation check per row.
- Fetch FX with a seven-day lookback. A missing rate stops the run.
- Round monetary P&L columns to cents. Keep quantities at full precision.

## Next steps

- Review and simplify the code, starting with the FX loader.
- Preserve exact numeric literals from broker C JSON.
- Cache historical FX rates locally.

## Time spent

Approximately 3.5 hours.
