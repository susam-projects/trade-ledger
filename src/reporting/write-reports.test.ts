import { deepStrictEqual } from "node:assert";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parse } from "csv-parse/sync";
import { Decimal } from "decimal.js";
import { Side } from "../types";
import { writeReports } from "./write-reports";

test("writes all CSV headers, serializes precision and preserves anomaly raw text", (t) => {
  const tempDir = mkdtempSync(join(tmpdir(), "trade-ledger-reports-"));
  const outDir = join(tempDir, "output");
  const names = ["ledger.csv", "pnl.csv", "anomalies.csv"];
  t.after(() => {
    if (existsSync(outDir)) {
      for (const name of names) rmSync(join(outDir, name), { force: true });
      rmdirSync(outDir);
    }
    rmdirSync(tempDir);
  });

  const raw = '  Référence, "quoted"\nnext\rline  ';
  const summaries = writeReports(outDir, {
    ledger: [{
      tradeId: "C-1",
      broker: "C",
      executedAtUtc: "2026-04-13T12:00:00.987Z",
      ticker: "AAPL",
      side: Side.BUY,
      quantity: new Decimal("1.2345"),
      price: new Decimal("10.123456789"),
      currency: "EUR",
      fee: new Decimal("0.00000123"),
      priceUsd: new Decimal("10.76545"),
      feeUsd: new Decimal("0.00005"),
      fxRate: new Decimal("1.2345675"),
      fxDate: "2026-04-13",
      sourceFile: "broker_c.json",
      sourceRow: 1,
      raw: "{}",
    }],
    pnl: [{
      ticker: "AAPL",
      buys: 1,
      sells: 1,
      quantityBought: new Decimal("1.2345"),
      quantitySold: new Decimal("0.2"),
      realizedPnlUsd: new Decimal("-1.235"),
      feesUsd: new Decimal("0.045"),
      openQuantity: new Decimal("1.0345"),
    }],
    anomalies: [{ sourceFile: "broker_c.json", sourceRow: 2, reason: "bad_side", raw }],
  });

  const ledgerHeader = "trade_id,broker,executed_at_utc,ticker,side,quantity,price,currency,fee,price_usd,fee_usd,fx_rate,fx_date,source_file,source_row";
  const pnlHeader = "ticker,buys,sells,quantity_bought,quantity_sold,realized_pnl_usd,fees_usd,open_quantity";
  const anomaliesHeader = "source_file,source_row,reason,raw";
  const readCsv = (name: string) => parse(readFileSync(join(outDir, name), "utf8"));

  deepStrictEqual(summaries, names.map((name) => ({ path: join(outDir, name), rowCount: 1 })));
  deepStrictEqual(readCsv("ledger.csv"), [
    ledgerHeader.split(","),
    ["C-1", "C", "2026-04-13T12:00:00Z", "AAPL", "BUY", "1.2345", "10.123456789", "EUR", "0.00000123",
      "10.7655", "0.0001", "1.234568", "2026-04-13", "broker_c.json", "1"],
  ]);
  deepStrictEqual(readCsv("pnl.csv"), [
    pnlHeader.split(","), ["AAPL", "1", "1", "1.2345", "0.2", "-1.24", "0.05", "1.0345"],
  ]);
  deepStrictEqual(readCsv("anomalies.csv"), [
    anomaliesHeader.split(","), ["broker_c.json", "2", "bad_side", raw],
  ]);

  writeReports(outDir, { ledger: [], pnl: [], anomalies: [] });
  deepStrictEqual(names.map((name) => readFileSync(join(outDir, name), "utf8")),
    [ledgerHeader, pnlHeader, anomaliesHeader].map((header) => `${header}\n`));
  deepStrictEqual(readdirSync(outDir).sort(), [...names].sort());
});
