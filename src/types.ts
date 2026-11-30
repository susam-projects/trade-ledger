import type { Decimal } from "decimal.js";

type Broker = "A" | "B" | "C";
export const SUPPORTED_CURRENCIES = ["USD", "EUR", "PLN", "CHF", "GBP"] as const;
export type Currency = (typeof SUPPORTED_CURRENCIES)[number];

export enum Side {
  BUY = "BUY",
  SELL = "SELL",
}

export type SourceRow = {
  sourceFile: string;
  sourceRow: number;
  raw: string;
};

export type BrokerFile = { path: string; contents: string };

export type ParsedTrade = SourceRow & {
  broker: Broker;
  // UTC when the source date is valid, otherwise undefined for validation.
  executedAt?: string;
  ticker?: string;
  side?: string;
  quantity?: string;
  price?: string;
  currency?: string;
  fee?: string;
};

export type Trade = SourceRow & {
  tradeId: string;
  broker: Broker;
  executedAtUtc: string;
  ticker: string;
  side: Side;
  quantity: Decimal;
  price: Decimal;
  currency: Currency;
  fee: Decimal;
};

export type FxRates = ReadonlyMap<string, ReadonlyMap<Currency, Decimal>>;

export type LedgerTrade = Trade & {
  priceUsd: Decimal;
  feeUsd: Decimal;
  fxRate: Decimal;
  fxDate: string;
};

export type PnlRow = {
  ticker: string;
  buys: number;
  sells: number;
  quantityBought: Decimal;
  quantitySold: Decimal;
  realizedPnlUsd: Decimal;
  feesUsd: Decimal;
  openQuantity: Decimal;
};

export type Anomaly = SourceRow & {
  reason:
    | "duplicate"
    | "bad_date"
    | "missing_ticker"
    | "non_positive_quantity"
    | "non_positive_price"
    | "unknown_currency"
    | "bad_side"
    | "unparseable_number"
    | "sell_exceeds_holdings";
};

export type ParseResult = { trades: ParsedTrade[]; anomalies: Anomaly[] };
export type TradeResult = { trades: readonly Trade[]; anomalies: Anomaly[] };
export type Reports = { ledger: LedgerTrade[]; pnl: PnlRow[]; anomalies: Anomaly[] };
export type ReportSummary = { path: string; rowCount: number };
