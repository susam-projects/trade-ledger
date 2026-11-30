import { Decimal } from "decimal.js";
import { DateTime } from "luxon";
import { jsonObject } from "../parsing/json";
import type { Currency, FxRates, Trade } from "../types";

const FRANKFURTER_URL = "https://api.frankfurter.dev/v1";
const LOOKBACK_DAYS = 7;
const REQUEST_TIMEOUT_MS = 10_000;
// Cross-rates can repeat in decimal. Keep guard digits until CSV formatting.
const FxDecimal = Decimal.clone({ precision: 40 });

export async function loadFxRates(trades: readonly Trade[], fetchRates = fetch): Promise<FxRates> {
  const foreignTrades = trades.filter(({ currency }) => currency !== "USD");
  if (foreignTrades.length === 0) return new Map();

  const dates = foreignTrades.map(({ executedAtUtc }) => executedAtUtc.split("T", 1)[0]).sort();
  const startDate = DateTime.fromISO(dates[0], { zone: "utc" }).minus({ days: LOOKBACK_DAYS }).toISODate();
  if (startDate === null) throw new Error(`Invalid FX start date ${dates[0]}`);

  const endDate = dates[dates.length - 1];
  const currencies = new Set(foreignTrades.map(({ currency }) => currency));
  const symbols = ["USD", ...[...currencies].filter((currency) => currency !== "EUR")].sort();
  const url = new URL(`${FRANKFURTER_URL}/${startDate}..${endDate}`);
  url.search = new URLSearchParams({ base: "EUR", symbols: symbols.join(",") }).toString();

  let response: Response;
  try {
    response = await fetchRates(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), redirect: "error" });
  } catch (cause) {
    throw new Error(`Could not reach Frankfurter v1 for ${startDate}..${endDate}`, { cause });
  }
  if (!response.ok) {
    throw new Error(`Frankfurter v1 returned HTTP ${response.status} for ${startDate}..${endDate}`);
  }

  const payload = jsonObject(await response.json());
  const dailyQuotes = jsonObject(payload?.rates);
  if (payload?.base !== "EUR" || !dailyQuotes) {
    throw new Error("Invalid EUR-based FX response from Frankfurter v1");
  }

  const rates = new Map<string, Map<Currency, Decimal>>();
  for (const [date, value] of Object.entries(dailyQuotes)) {
    const quotes = jsonObject(value);
    const usdPerEuro = readQuote(quotes?.USD);
    if (!usdPerEuro) continue;

    const dailyRates = new Map<Currency, Decimal>();
    for (const currency of currencies) {
      if (currency === "EUR") {
        dailyRates.set(currency, usdPerEuro);
      } else {
        const currencyPerEuro = readQuote(quotes?.[currency]);
        if (currencyPerEuro) dailyRates.set(currency, usdPerEuro.div(currencyPerEuro));
      }
    }
    rates.set(date, dailyRates);
  }
  return rates;
}

function readQuote(value: unknown): Decimal | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return new FxDecimal(value);
  }
}
