import { deepStrictEqual, strictEqual } from "node:assert";
import { join } from "node:path";
import { test } from "node:test";
import { parseBrokerA } from "./broker-a";

test("broker A preserves source lines through BOM, blanks, and bad records", () => {
  const raw = '02/29/2024, aapl ,Buy,2, "1,234.50",';
  const broken = '02/29/2024,AAPL,BUY,2,"10';
  const { trades, anomalies } = parseBrokerA({
    path: join("data", "broker_a.csv"),
    contents: [
      "\uFEFFDate,Symbol,Side,Quantity,Price,Commission",
      "   ",
      raw,
      broken,
      "02/30/2024,NVDA,SELL,2,10,1",
    ].join("\r\n"),
  });

  deepStrictEqual(trades[0], {
    broker: "A",
    sourceFile: "broker_a.csv",
    sourceRow: 3,
    raw,
    executedAt: "2024-02-29T00:00:00Z",
    ticker: "AAPL",
    side: "BUY",
    quantity: "2",
    price: "1234.50",
    currency: "USD",
    fee: "0",
  });
  strictEqual(trades[1].sourceRow, 5);
  strictEqual(trades[1].executedAt, undefined);
  deepStrictEqual(anomalies, [{
    sourceFile: "broker_a.csv",
    sourceRow: 4,
    raw: broken,
    reason: "unparseable_number",
  }]);
});

