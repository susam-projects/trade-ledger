import { mkdirSync, mkdtempSync, renameSync, rmSync, rmdirSync } from "node:fs";
import { basename, join } from "node:path";
import type { Reports, ReportSummary } from "../types";
import { ANOMALIES_FILENAME, writeAnomaliesReport } from "./anomalies-report";
import { LEDGER_FILENAME, writeLedgerReport } from "./ledger-report";
import { PNL_FILENAME, writePnlReport } from "./pnl-report";

const REPORT_FILENAMES = [LEDGER_FILENAME, PNL_FILENAME, ANOMALIES_FILENAME];

export function writeReports(outDir: string, { ledger, pnl, anomalies }: Reports): ReportSummary[] {
  mkdirSync(outDir, { recursive: true });
  const stagingDir = mkdtempSync(join(outDir, ".ledger-"));
  try {
    // Finish writing all files before replacing any existing report.
    const ledgerReport = writeLedgerReport(stagingDir, ledger);
    const pnlReport = writePnlReport(stagingDir, pnl);
    const anomaliesReport = writeAnomaliesReport(stagingDir, anomalies);

    return [ledgerReport, pnlReport, anomaliesReport].map(({ path: stagedPath, rowCount }) => {
      const path = join(outDir, basename(stagedPath));
      renameSync(stagedPath, path);
      return { path, rowCount };
    });
  } finally {
    for (const name of REPORT_FILENAMES) rmSync(join(stagingDir, name), { force: true });
    rmdirSync(stagingDir);
  }
}
