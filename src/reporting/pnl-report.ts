import { join } from "node:path";
import type { PnlRow, ReportSummary } from "../types";
import { roundForCsv, writeCsv } from "./csv";

export const PNL_FILENAME = "pnl.csv";

const PNL_COLUMNS = [
  "ticker", "buys", "sells", "quantity_bought", "quantity_sold", "realized_pnl_usd", "fees_usd", "open_quantity",
];

export function writePnlReport(directory: string, pnl: readonly PnlRow[]): ReportSummary {
  const rows = pnl.map((row) => [
    row.ticker,
    row.buys,
    row.sells,
    row.quantityBought.toFixed(),
    row.quantitySold.toFixed(),
    roundForCsv(row.realizedPnlUsd, 2),
    roundForCsv(row.feesUsd, 2),
    row.openQuantity.toFixed(),
  ]);

  return writeCsv(join(directory, PNL_FILENAME), PNL_COLUMNS, rows);
}
