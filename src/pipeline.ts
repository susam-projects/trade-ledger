import {
  calculatePnl,
  deduplicate,
  enrichWithFx,
  loadFxRates,
  normalizeAndValidate,
  parseBrokerA,
  parseBrokerB,
  parseBrokerC,
  prepareReports,
  readBrokerFile,
  sortTrades,
} from "./stages";
import type { ReportSummary } from "./types";

type LedgerPaths = { inputDir: string; outDir: string };

export async function runLedger({ inputDir, outDir }: LedgerPaths): Promise<ReportSummary[]> {
  const parsedTrades = [
    ...parseBrokerA(readBrokerFile(inputDir, "broker_a.csv")),
    ...parseBrokerB(readBrokerFile(inputDir, "broker_b.csv")),
    ...parseBrokerC(readBrokerFile(inputDir, "broker_c.json")),
  ];

  const validated = normalizeAndValidate(parsedTrades);
  const deduplicated = deduplicate(validated.trades);
  const sortedTrades = sortTrades(deduplicated.trades);
  const rates = await loadFxRates(sortedTrades);
  const ledger = enrichWithFx(sortedTrades, rates);
  const { pnl, anomalies: pnlAnomalies } = calculatePnl(ledger);

  return prepareReports(outDir, {
    ledger,
    pnl,
    anomalies: [...validated.anomalies, ...deduplicated.anomalies, ...pnlAnomalies],
  });
}
