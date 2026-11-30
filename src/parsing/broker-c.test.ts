import { deepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";
import { parseBrokerC } from "./broker-c";

test("broker C numbers fills globally and converts offsets across UTC dates", () => {
  const bad = { executed_at: "2026-02-30T12:00:00Z", quantity: "1O", price: 8 };
  const next = { executed_at: "2026-05-05T00:40:00+02:00", quantity: " 3 ", price: 9.75, fee: 1.5 };
  const { trades } = parseBrokerC({
    path: "broker_c.json",
    contents: JSON.stringify({ orders: [
      { symbol: "MSFT", side: "hold", currency: "USD", fills: [bad] },
      { symbol: " azn ", side: " b ", currency: "GBP", fills: [next] },
    ] }),
  });

  strictEqual(trades[0].sourceRow, 1);
  strictEqual(trades[0].executedAt, undefined);
  strictEqual(trades[0].quantity, "1O");
  strictEqual(trades[0].side, "HOLD");
  strictEqual(trades[0].fee, "0");
  deepStrictEqual(trades[1], {
    broker: "C",
    sourceFile: "broker_c.json",
    sourceRow: 2,
    raw: JSON.stringify(next),
    executedAt: "2026-05-04T22:40:00Z",
    ticker: "AZN",
    side: "BUY",
    quantity: "3",
    price: "9.75",
    currency: "GBP",
    fee: "1.5",
  });
});

test("broker C accepts ISO timestamps without seconds and requires a date and valid offset", () => {
  const timestamps = ["2026-05-05T00:40+02:00", "2026-05-05T00:40:00", "2026-05-05T00:40:00+02:99", "00:40Z"];
  const fills = timestamps.map((executed_at) => ({
    executed_at,
    quantity: "1",
    price: 10,
  }));
  const { trades } = parseBrokerC({
    path: "broker_c.json",
    contents: JSON.stringify({ orders: [{ symbol: "AZN", side: "B", currency: "GBP", fills }] }),
  });

  deepStrictEqual(trades.map(({ executedAt }) => executedAt), ["2026-05-04T22:40:00Z", undefined, undefined, undefined]);
});
