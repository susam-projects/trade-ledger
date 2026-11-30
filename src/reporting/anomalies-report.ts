import { join } from "node:path";
import type { Anomaly, ReportSummary } from "../types";
import { writeCsv } from "./csv";

export const ANOMALIES_FILENAME = "anomalies.csv";

const ANOMALY_COLUMNS = ["source_file", "source_row", "reason", "raw"];

export function writeAnomaliesReport(directory: string, anomalies: readonly Anomaly[]): ReportSummary {
  const rows = anomalies.map(({ sourceFile, sourceRow, reason, raw }) => [sourceFile, sourceRow, reason, raw]);
  return writeCsv(join(directory, ANOMALIES_FILENAME), ANOMALY_COLUMNS, rows);
}
