import type { Trade } from "../types";

export function sortTrades(trades: readonly Trade[]): Trade[] {
  // The ledger displays whole UTC seconds, so subsecond trades can tie here.
  return trades
    .map((trade) => ({ trade, utcSecond: Math.floor(Date.parse(trade.executedAtUtc) / 1_000) }))
    .sort((left, right) => (
      left.utcSecond - right.utcSecond || compareTradeIds(left.trade.tradeId, right.trade.tradeId)
    ))
    .map(({ trade }) => trade);
}

function compareTradeIds(left: string, right: string): number {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}
