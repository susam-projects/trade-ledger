import { deepStrictEqual } from "node:assert";
import { test } from "node:test";
import { Decimal } from "decimal.js";
import { Side } from "../types";
import type { Trade } from "../types";
import { sortTrades } from "./sort-trades";

function trade(broker: "A" | "C", sourceRow: number, executedAtUtc: string): Trade {
  return {
    tradeId: `${broker}-${sourceRow}`,
    broker,
    sourceFile: broker === "A" ? "broker_a.csv" : "broker_c.json",
    sourceRow,
    raw: `row ${sourceRow}`,
    executedAtUtc,
    ticker: "AAPL",
    side: Side.BUY,
    quantity: new Decimal(1),
    price: new Decimal(10),
    currency: "USD",
    fee: new Decimal(0),
  };
}

test("sorts by ledger second, then by string trade ID without mutating the input", () => {
  const later = trade("C", 1, "2026-04-13T00:00:01Z");
  const c2 = trade("C", 2, "2026-04-13T00:00:00.100Z");
  const c10 = trade("C", 10, "2026-04-13T00:00:00.900Z");
  const a3 = trade("A", 3, "2026-04-13T00:00:00Z");
  const earlier = trade("C", 20, "2026-04-12T23:59:59.999Z");
  const input = [later, c2, a3, earlier, c10];

  deepStrictEqual(sortTrades(input), [earlier, a3, c10, c2, later]);
  deepStrictEqual(input, [later, c2, a3, earlier, c10]);
});
