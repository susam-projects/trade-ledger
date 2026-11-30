import { deduplicate } from "./deduplication/deduplicate";
import { enrichWithFx } from "./fx/enrich-with-fx";
import { loadFxRates } from "./fx/load-fx-rates";
import { parseBrokerA, parseBrokerB, parseBrokerC, readBrokerFile } from "./parsing";
import { calculatePnl } from "./pnl/calculate-pnl";
import { writeReports } from "./reporting/write-reports";
import { sortTrades } from "./sorting/sort-trades";
import type { ReportSummary } from "./types";
import { normalizeAndValidate } from "./validation/validation";

type LedgerPaths = { inputDir: string; outDir: string };

export async function runLedger({ inputDir, outDir }: LedgerPaths): Promise<ReportSummary[]> {
  const parsed = [
    parseBrokerA(readBrokerFile(inputDir, "broker_a.csv")),
    parseBrokerB(readBrokerFile(inputDir, "broker_b.csv")),
    parseBrokerC(readBrokerFile(inputDir, "broker_c.json")),
  ];

  const validated = normalizeAndValidate(parsed.flatMap(({ trades }) => trades));
  const deduplicated = deduplicate(validated.trades);
  const sortedTrades = sortTrades(deduplicated.trades);
  const rates = await loadFxRates(sortedTrades);
  const ledger = enrichWithFx(sortedTrades, rates);
  const { pnl, anomalies: pnlAnomalies } = calculatePnl(ledger);

  return writeReports(outDir, {
    ledger,
    pnl,
    anomalies: [
      ...parsed.flatMap(({ anomalies }) => anomalies),
      ...validated.anomalies,
      ...deduplicated.anomalies,
      ...pnlAnomalies,
    ],
  });
}
