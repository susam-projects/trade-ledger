import { join } from "node:path";
import type {
  Anomaly,
  BrokerFile,
  FxRates,
  LedgerTrade,
  ParsedTrade,
  PnlRow,
  Reports,
  ReportSummary,
  Trade,
} from "./types";

type TradeResult = { trades: readonly Trade[]; anomalies: Anomaly[] };

// Stub stages use empty data until file I/O and the ledger rules are implemented.
export function readBrokerFile(inputDir: string, sourceFile: string): BrokerFile {
  return { path: join(inputDir, sourceFile), contents: "" };
}

export function parseBrokerA(_file: BrokerFile): ParsedTrade[] {
  return [];
}

export function parseBrokerB(_file: BrokerFile): ParsedTrade[] {
  return [];
}

export function parseBrokerC(_file: BrokerFile): ParsedTrade[] {
  return [];
}

export function normalizeAndValidate(_parsedTrades: readonly ParsedTrade[]): TradeResult {
  return { trades: [], anomalies: [] };
}

export function deduplicate(trades: readonly Trade[]): TradeResult {
  return { trades, anomalies: [] };
}

export function sortTrades(trades: readonly Trade[]): readonly Trade[] {
  return trades;
}

export async function loadFxRates(_trades: readonly Trade[]): Promise<FxRates> {
  return new Map();
}

export function enrichWithFx(_trades: readonly Trade[], _rates: FxRates): LedgerTrade[] {
  return [];
}

export function calculatePnl(_ledger: readonly LedgerTrade[]): { pnl: PnlRow[]; anomalies: Anomaly[] } {
  return { pnl: [], anomalies: [] };
}

export function prepareReports(outDir: string, { ledger, pnl, anomalies }: Reports): ReportSummary[] {
  return [
    { path: join(outDir, "ledger.csv"), rowCount: ledger.length },
    { path: join(outDir, "pnl.csv"), rowCount: pnl.length },
    { path: join(outDir, "anomalies.csv"), rowCount: anomalies.length },
  ];
}
