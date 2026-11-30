import { join } from "node:path";
import type { LedgerTrade, ReportSummary } from "../types";
import { roundForCsv, writeCsv } from "./csv";

export const LEDGER_FILENAME = "ledger.csv";

const LEDGER_COLUMNS = [
  "trade_id", "broker", "executed_at_utc", "ticker", "side", "quantity", "price", "currency", "fee",
  "price_usd", "fee_usd", "fx_rate", "fx_date", "source_file", "source_row",
];

export function writeLedgerReport(directory: string, ledger: readonly LedgerTrade[]): ReportSummary {
  const rows = ledger.map((trade) => [
    trade.tradeId,
    trade.broker,
    formatUtcSeconds(trade.executedAtUtc),
    trade.ticker,
    trade.side,
    trade.quantity.toFixed(),
    trade.price.toFixed(),
    trade.currency,
    trade.fee.toFixed(),
    roundForCsv(trade.priceUsd, 4),
    roundForCsv(trade.feeUsd, 4),
    roundForCsv(trade.fxRate, 6),
    trade.fxDate,
    trade.sourceFile,
    trade.sourceRow,
  ]);

  return writeCsv(join(directory, LEDGER_FILENAME), LEDGER_COLUMNS, rows);
}

function formatUtcSeconds(timestamp: string): string {
  const fractionStart = timestamp.indexOf(".");
  return fractionStart === -1 ? timestamp : `${timestamp.slice(0, fractionStart)}Z`;
}
