import { writeFileSync } from "node:fs";
import { stringify } from "csv-stringify/sync";
import { Decimal } from "decimal.js";
import type { ReportSummary } from "../types";

type CsvRow = (string | number)[];

export function writeCsv(path: string, columns: string[], rows: CsvRow[]): ReportSummary {
  const csv = stringify(rows, { columns, header: true, record_delimiter: "\n", quoted_match: /[\r\n]/ });
  writeFileSync(path, csv, "utf8");
  return { path, rowCount: rows.length };
}

export function roundForCsv(amount: Decimal, decimalPlaces: number): string {
  return amount.toFixed(decimalPlaces, Decimal.ROUND_HALF_UP);
}
