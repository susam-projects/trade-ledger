import type { Anomaly, Trade, TradeResult } from "../types";

const DUPLICATE_WINDOW_MS = 1_000;

export function deduplicate(trades: readonly Trade[]): TradeResult {
  const kept: Trade[] = [];
  const anomalies: Anomaly[] = [];
  const timestampsByKey = new Map<string, Map<number, number>>();

  for (const trade of trades) {
    const { broker, ticker, side, quantity, price, executedAtUtc, sourceFile, sourceRow, raw } = trade;
    const key = JSON.stringify([broker, ticker, side, quantity.toString(), price.toString()]);
    const timestamp = Date.parse(executedAtUtc);
    const bucket = Math.floor(timestamp / DUPLICATE_WINDOW_MS);

    let timestamps = timestampsByKey.get(key);
    if (!timestamps) {
      timestamps = new Map();
      timestampsByKey.set(key, timestamps);
    }

    // Each bucket can have only one kept trade for the same key.
    const isDuplicate = [bucket - 1, bucket, bucket + 1].some((neighbor) => {
      const previous = timestamps.get(neighbor);
      return previous !== undefined && Math.abs(timestamp - previous) <= DUPLICATE_WINDOW_MS;
    });

    if (isDuplicate) {
      anomalies.push({ sourceFile, sourceRow, raw, reason: "duplicate" });
    } else {
      timestamps.set(bucket, timestamp);
      kept.push(trade);
    }
  }

  return { trades: kept, anomalies };
}
