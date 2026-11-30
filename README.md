# Multi-broker trade ledger

Use Node.js 24 (see `.nvmrc`) and extract the task's `data/` into the repository root.

```sh
npm ci
npm run ledger
```

The CLI reads `data/` and writes `ledger.csv`, `pnl.csv`, and `anomalies.csv` to `output/`.
