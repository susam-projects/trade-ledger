import { deepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";
import type { Anomaly, ParsedTrade } from "../types";
import { normalizeAndValidate } from "./validation";

const parsed: ParsedTrade = {
  broker: "B",
  sourceFile: "broker_b.csv",
  sourceRow: 7,
  raw: "original CSV line",
  executedAt: "2026-04-13T00:00:00Z",
  ticker: "AAPL",
  side: "BUY",
  currency: "EUR",
  quantity: "9007199254740993.0001",
  price: "1e-8",
};

test("validation assigns trade IDs, preserves exact amounts and defaults missing fees", () => {
  const { trades, anomalies } = normalizeAndValidate([
    parsed,
    { ...parsed, sourceRow: 8, fee: "-0.02" },
  ]);

  deepStrictEqual(anomalies, []);
  const [trade, rebate] = trades;
  strictEqual(trade.tradeId, "B-7");
  strictEqual(trade.executedAtUtc, parsed.executedAt);
  strictEqual(trade.raw, parsed.raw);
  strictEqual(trade.quantity.toFixed(), "9007199254740993.0001");
  strictEqual(trade.price.toFixed(), "0.00000001");
  strictEqual(trade.fee.toFixed(), "0");
  strictEqual(rebate.fee.toFixed(), "-0.02");
});

test("validation keeps one reason and the source context for every invalid row", () => {
  const cases: [Partial<ParsedTrade>, Anomaly["reason"]][] = [
    [{ executedAt: undefined, ticker: "" }, "bad_date"],
    [{ ticker: "", quantity: "1O" }, "missing_ticker"],
    [{ quantity: "1O" }, "unparseable_number"],
    [{ price: undefined }, "unparseable_number"],
    [{ price: "1e" }, "unparseable_number"],
    [{ price: "0x10" }, "unparseable_number"],
    [{ fee: "Infinity" }, "unparseable_number"],
    [{ quantity: "-0" }, "non_positive_quantity"],
    [{ price: "-5" }, "non_positive_price"],
    [{ currency: "XYZ" }, "unknown_currency"],
    [{ side: "HOLD" }, "bad_side"],
  ];

  const rows = cases.map(([fields], i) => ({ ...parsed, ...fields, sourceRow: i + 2, raw: `row ${i + 2}` }));
  const { trades, anomalies } = normalizeAndValidate([...rows, parsed]);

  deepStrictEqual(trades.map(({ tradeId }) => tradeId), ["B-7"]);
  deepStrictEqual(anomalies, cases.map(([, reason], i) => ({
    sourceFile: parsed.sourceFile,
    sourceRow: rows[i].sourceRow,
    raw: rows[i].raw,
    reason,
  })));
});
