import { deepStrictEqual, rejects, strictEqual, throws } from "node:assert";
import { test } from "node:test";
import { Decimal } from "decimal.js";
import { Side } from "../types";
import type { Currency, Trade } from "../types";
import { enrichWithFx } from "./enrich-with-fx";
import { loadFxRates } from "./load-fx-rates";

function trade(currency: Currency, executedAtUtc: string, sourceRow = 1): Trade {
  return {
    broker: "C",
    tradeId: `C-${sourceRow}`,
    sourceFile: "broker_c.json",
    sourceRow,
    raw: "{}",
    executedAtUtc,
    ticker: "AAPL",
    side: Side.BUY,
    quantity: new Decimal(1),
    price: new Decimal("1179.46"),
    currency,
    fee: new Decimal("0.12345"),
  };
}

test("loads one EUR-based range and uses the latest rate available for each UTC day", async () => {
  const trades = [
    trade("PLN", "2026-04-04T23:59:59Z", 1),
    trade("CHF", "2026-04-05T03:00:00Z", 2),
    trade("EUR", "2026-04-07T00:00:00Z", 3),
    trade("GBP", "2026-04-07T23:00:00Z", 4),
  ];
  const requests: URL[] = [];
  const rates = await loadFxRates(trades, async (input) => {
    requests.push(new URL(String(input)));
    return Response.json({ base: "EUR", rates: {
      "2026-04-07": { USD: 1.23456789, PLN: 4.1, CHF: 0.85 },
      "2026-04-01": { USD: 1.3, PLN: 5, CHF: 0.90, GBP: 0.7 },
      "2026-04-02": { USD: 1.28, PLN: 4, CHF: 0.8, GBP: 0.64 },
    } });
  });

  strictEqual(requests.length, 1);
  strictEqual(requests[0].origin, "https://api.frankfurter.dev");
  strictEqual(requests[0].pathname, "/v1/2026-03-28..2026-04-07");
  strictEqual(requests[0].searchParams.get("base"), "EUR");
  strictEqual(requests[0].searchParams.get("symbols"), "CHF,GBP,PLN,USD");

  const ledger = enrichWithFx(trades, rates);
  deepStrictEqual(ledger.map(({ tradeId }) => tradeId), ["C-1", "C-2", "C-3", "C-4"]);
  deepStrictEqual(ledger.map(({ fxDate, fxRate }) => [fxDate, fxRate.toFixed()]), [
    ["2026-04-02", "0.32"],
    ["2026-04-02", "1.6"],
    ["2026-04-07", "1.23456789"],
    ["2026-04-02", "2"],
  ]);
  strictEqual(ledger[0].priceUsd.toFixed(), "377.4272");
  strictEqual(ledger[0].feeUsd.toFixed(), "0.039504");
});

test("USD-only input bypasses HTTP and keeps its exact price and date", async () => {
  const usd = {
    ...trade("USD", "2026-04-04T01:00:00Z"),
    price: new Decimal("9007199254740993.00000001"),
  };
  const rates = await loadFxRates([usd], async () => { throw new Error("Unexpected network call"); });
  const [converted] = enrichWithFx([usd], rates);

  strictEqual(converted.fxDate, "2026-04-04");
  strictEqual(converted.fxRate.toFixed(), "1");
  strictEqual(converted.priceUsd.toFixed(), "9007199254740993.00000001");
  strictEqual(converted.feeUsd.toFixed(), "0.12345");
});

test("a later quote cannot substitute for a missing historical rate", async () => {
  const trades = [trade("CHF", "2026-04-04T12:00:00Z")];
  const rates = await loadFxRates(trades, async () => Response.json({
    base: "EUR",
    rates: { "2026-04-07": { USD: 1.28, CHF: 0.8 } },
  }));

  throws(() => enrichWithFx(trades, rates), /No CHF\/USD rate on or before 2026-04-04 for trade C-1/);
});

test("reports a Frankfurter HTTP failure", async () => {
  await rejects(
    loadFxRates([trade("EUR", "2026-04-07T00:00:00Z")], async () => new Response(null, { status: 503 })),
    /Frankfurter v1 returned HTTP 503/,
  );
});
