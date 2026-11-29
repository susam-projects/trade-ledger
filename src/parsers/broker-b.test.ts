import { deepStrictEqual } from "node:assert";
import { test } from "node:test";
import { parseBrokerB } from "./broker-b";

test("broker B parses localized fields and strips the exchange suffix", () => {
  const raw = '13.04.2026; brk.b.us ; Sell ;2,5;"1\u00a0179,46"; eur ;4,47';
  const { trades, anomalies } = parseBrokerB({
    path: "broker_b.csv",
    contents: "Trade Date;Instrument;Direction;Quantity;Price;Currency;Fee\n" + raw,
  });

  deepStrictEqual(trades, [{
    broker: "B",
    sourceFile: "broker_b.csv",
    sourceRow: 2,
    raw,
    executedAt: "2026-04-13T00:00:00Z",
    ticker: "BRK.B",
    side: "SELL",
    quantity: "2.5",
    price: "1179.46",
    currency: "EUR",
    fee: "4.47",
  }]);
  deepStrictEqual(anomalies, []);
});

test("broker B leaves incorrectly grouped prices for validation", () => {
  const prices = ["12 34,56", "12,34 567"];
  const rows = prices.map((price) => `13.04.2026;AAPL.US;Buy;1;${price};EUR;0`);
  const { trades } = parseBrokerB({
    path: "broker_b.csv",
    contents: ["Trade Date;Instrument;Direction;Quantity;Price;Currency;Fee", ...rows].join("\n"),
  });

  deepStrictEqual(trades.map(({ price }) => price), prices);
});
