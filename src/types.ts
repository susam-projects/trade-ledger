type Broker = "A" | "B" | "C";
type Currency = "USD" | "EUR" | "PLN" | "CHF" | "GBP";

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
  side: "BUY" | "SELL";
  quantity: string;
  price: string;
  currency: Currency;
  fee: string;
};

export type FxRates = ReadonlyMap<string, ReadonlyMap<Currency, string>>;

export type LedgerTrade = Trade & {
  priceUsd: string;
  feeUsd: string;
  fxRate: string;
  fxDate: string;
};

export type PnlRow = {
  ticker: string;
  buys: number;
  sells: number;
  quantityBought: string;
  quantitySold: string;
  realizedPnlUsd: string;
  feesUsd: string;
  openQuantity: string;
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
export type Reports = { ledger: LedgerTrade[]; pnl: PnlRow[]; anomalies: Anomaly[] };
export type ReportSummary = { path: string; rowCount: number };
