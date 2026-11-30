import { deepStrictEqual } from "node:assert";
import { test } from "node:test";
import { Decimal } from "decimal.js";
import { Side } from "../types";
import type { Trade } from "../types";
import { deduplicate } from "./deduplicate";

function trade(sourceRow: number, fields: Partial<Trade> = {}): Trade {
  const broker = fields.broker ?? "C";

  return {
    tradeId: `${broker}-${sourceRow}`,
    broker,
    sourceFile: `broker_${broker.toLowerCase()}.json`,
    sourceRow,
    raw: `original row ${sourceRow}`,
    executedAtUtc: "2026-04-13T12:00:01.250Z",
    ticker: "AAPL",
    side: Side.BUY,
    quantity: new Decimal("10"),
    price: new Decimal("1.20"),
    currency: "USD",
    fee: new Decimal("0"),
    ...fields,
  };
}

test("deduplication keeps the first source row and compares only against kept trades", () => {
  const first = trade(1);
  const exactCopy = trade(2, { raw: first.raw });
  const oneSecondEarlier = trade(3, {
    executedAtUtc: "2026-04-13T12:00:00.250Z",
    quantity: new Decimal("10.00"),
    price: new Decimal("1.2"),
    currency: "EUR",
    fee: new Decimal("0.50"),
  });
  const justOutsideWindow = trade(4, { executedAtUtc: "2026-04-13T12:00:00.249Z" });

  const { trades, anomalies } = deduplicate([first, exactCopy, oneSecondEarlier, justOutsideWindow]);

  deepStrictEqual(trades, [first, justOutsideWindow]);
  deepStrictEqual(anomalies, [exactCopy, oneSecondEarlier].map(({ sourceFile, sourceRow, raw }) => ({
    sourceFile,
    sourceRow,
    raw,
    reason: "duplicate",
  })));
});

test("deduplication keeps trades where any key field differs", () => {
  const input = [
    trade(1),
    trade(2, { broker: "B", sourceFile: "broker_b.csv" }),
    trade(3, { ticker: "MSFT" }),
    trade(4, { side: Side.SELL }),
    trade(5, { quantity: new Decimal("10.0000000000001") }),
    trade(6, { price: new Decimal("1.2001") }),
  ];

  deepStrictEqual(deduplicate(input), { trades: input, anomalies: [] });
});
