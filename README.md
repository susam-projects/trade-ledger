# Multi-broker trade ledger

Use Node.js 24 (see `.nvmrc`) and extract the task's `data/` into the repository root.

```sh
npm ci
npm run ledger -- --input data/ --out output/
```

The default paths are `data/` and `output/`. Use `npm run ledger -- --help` for options.
