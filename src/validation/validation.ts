import { Decimal } from "decimal.js";
import { Side, SUPPORTED_CURRENCIES } from "../types";
import type { Anomaly, Currency, ParsedTrade, Trade, TradeResult } from "../types";

type ValidationResult = Trade | Anomaly["reason"];

export function normalizeAndValidate(parsedTrades: readonly ParsedTrade[]): TradeResult {
  const trades: Trade[] = [];
  const anomalies: Anomaly[] = [];

  for (const parsed of parsedTrades) {
    const result = normalizeTrade(parsed);
    if (isAnomalyReason(result)) {
      const { sourceFile, sourceRow, raw } = parsed;
      anomalies.push({ sourceFile, sourceRow, raw, reason: result });
    } else {
      trades.push(result);
    }
  }

  return { trades, anomalies };
}

function isAnomalyReason(result: ValidationResult): result is Anomaly["reason"] {
  return typeof result === "string";
}

function normalizeTrade(parsed: ParsedTrade): ValidationResult {
  const { broker, sourceFile, sourceRow, raw, executedAt, ticker, currency, side } = parsed;
  if (!executedAt) return "bad_date";
  if (!ticker) return "missing_ticker";

  const quantity = parseDecimal(parsed.quantity);
  const price = parseDecimal(parsed.price);
  const fee = parseDecimal(parsed.fee?.trim() || "0");
  if (!quantity || !price || !fee) return "unparseable_number";
  if (quantity.lte(0)) return "non_positive_quantity";
  if (price.lte(0)) return "non_positive_price";
  if (!isSupportedCurrency(currency)) return "unknown_currency";
  if (side !== Side.BUY && side !== Side.SELL) return "bad_side";

  return {
    tradeId: `${broker}-${sourceRow}`,
    broker,
    sourceFile,
    sourceRow,
    raw,
    executedAtUtc: executedAt,
    ticker,
    side,
    quantity,
    price,
    currency,
    fee,
  };
}

function isSupportedCurrency(value: string | undefined): value is Currency {
  return SUPPORTED_CURRENCIES.some((currency) => currency === value);
}

function parseDecimal(value: string | undefined): Decimal | undefined {
  if (!value) return undefined;

  // Decimal also accepts non-decimal literals and digit separators.
  for (const char of value) {
    if (!"0123456789.+-eE".includes(char)) return undefined;
  }

  try {
    const decimal = new Decimal(value);
    return decimal.isFinite() ? decimal : undefined;
  } catch {
    return undefined;
  }
}
