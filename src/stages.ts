import { join } from "node:path";
import type {
  Anomaly,
  LedgerTrade,
  PnlRow,
  Reports,
  ReportSummary,
} from "./types";

// Stub stages use empty data until the ledger rules are implemented.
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
