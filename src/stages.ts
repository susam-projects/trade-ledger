import { join } from "node:path";
import type { Reports, ReportSummary } from "./types";

export function prepareReports(outDir: string, { ledger, pnl, anomalies }: Reports): ReportSummary[] {
  return [
    { path: join(outDir, "ledger.csv"), rowCount: ledger.length },
    { path: join(outDir, "pnl.csv"), rowCount: pnl.length },
    { path: join(outDir, "anomalies.csv"), rowCount: anomalies.length },
  ];
}
