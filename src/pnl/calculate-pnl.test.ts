import { deepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";
import { Decimal } from "decimal.js";
import { Side } from "../types";
import type { LedgerTrade, PnlRow } from "../types";
import { calculatePnl } from "./calculate-pnl";

function trade(
  sourceRow: number,
  side: Side,
  quantity: string,
  price: string,
  fee: string,
  fields: Partial<LedgerTrade> = {},
): LedgerTrade {
  const broker = fields.broker ?? "A";
  return {
    tradeId: `${broker}-${sourceRow}`,
    broker,
    sourceFile: `broker_${broker.toLowerCase()}.csv`,
    sourceRow,
    raw: `original row ${sourceRow}`,
    executedAtUtc: `2026-04-13T12:00:0${sourceRow}Z`,
    ticker: "AAPL",
    side,
    quantity: new Decimal(quantity),
    price: new Decimal(price),
    currency: "USD",
    fee: new Decimal(fee),
    priceUsd: new Decimal(price),
    feeUsd: new Decimal(fee),
    fxRate: new Decimal(1),
    fxDate: "2026-04-13",
    ...fields,
  };
}

function values(row: PnlRow) {
  return {
    ticker: row.ticker,
    buys: row.buys,
    sells: row.sells,
    quantityBought: row.quantityBought.toFixed(),
    quantitySold: row.quantitySold.toFixed(),
    realizedPnlUsd: row.realizedPnlUsd.toFixed(),
    feesUsd: row.feesUsd.toFixed(),
    openQuantity: row.openQuantity.toFixed(),
  };
}

test("matches oldest lots across brokers, carries partial lots and deducts all USD fees", () => {
  const { pnl, anomalies } = calculatePnl([
    trade(1, Side.BUY, "1", "5", "0.75", { ticker: "ZZZ" }),
    trade(2, Side.BUY, "2", "10", "0.10"),
    trade(3, Side.BUY, "3", "6", "0.10", {
      broker: "B",
      currency: "EUR",
      priceUsd: new Decimal(12),
      feeUsd: new Decimal("0.20"),
      fxRate: new Decimal(2),
    }),
    trade(4, Side.SELL, "4", "15", "0.30"),
    trade(5, Side.SELL, "0.5", "20", "0.40"),
  ]);

  deepStrictEqual(anomalies, []);
  deepStrictEqual(pnl.map(values), [
    { ticker: "AAPL", buys: 2, sells: 2, quantityBought: "5", quantitySold: "4.5", realizedPnlUsd: "19", feesUsd: "1", openQuantity: "0.5" },
    { ticker: "ZZZ", buys: 1, sells: 0, quantityBought: "1", quantitySold: "0", realizedPnlUsd: "-0.75", feesUsd: "0.75", openQuantity: "1" },
  ]);
});

test("oversells count in full but match only available lots and never use later buys", () => {
  const firstSell = trade(1, Side.SELL, "2", "30", "0.25");
  const secondSell = trade(3, Side.SELL, "5", "15", "0.50");
  const { pnl, anomalies } = calculatePnl([
    firstSell,
    trade(2, Side.BUY, "3", "10", "0.10"),
    secondSell,
    trade(4, Side.BUY, "1.25", "8", "0.15"),
  ]);

  deepStrictEqual(anomalies, [firstSell, secondSell].map(({ sourceFile, sourceRow, raw }) => ({
    sourceFile, sourceRow, raw, reason: "sell_exceeds_holdings",
  })));
  deepStrictEqual(pnl.map(values), [
    { ticker: "AAPL", buys: 2, sells: 2, quantityBought: "4.25", quantitySold: "7", realizedPnlUsd: "14", feesUsd: "1", openQuantity: "1.25" },
  ]);
});

test("PnL keeps fractional quantities and sub-cent USD values before writing", () => {
  const { pnl: [row] } = calculatePnl([
    trade(1, Side.BUY, "0.2", "0.0000123456789", "0.00000000123"),
    trade(2, Side.SELL, "0.1", "0.0000234567891", "0.00000000234"),
  ]);

  strictEqual(row.realizedPnlUsd.toFixed(), "0.00000110754102");
  strictEqual(row.openQuantity.toFixed(), "0.1");
});
