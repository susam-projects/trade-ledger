import { Decimal } from "decimal.js";
import type { FxRates, LedgerTrade, Trade } from "../types";

export function enrichWithFx(trades: readonly Trade[], rates: FxRates): LedgerTrade[] {
  const rateDates = [...rates.keys()].sort().reverse();
  const usdRate = new Decimal(1);

  return trades.map((trade) => {
    const tradeDate = trade.executedAtUtc.split("T", 1)[0];
    if (trade.currency === "USD") {
      return { ...trade, fxDate: tradeDate, fxRate: usdRate, priceUsd: trade.price, feeUsd: trade.fee };
    }

    for (const fxDate of rateDates) {
      if (fxDate > tradeDate) continue;
      const fxRate = rates.get(fxDate)?.get(trade.currency);
      if (fxRate) {
        return { ...trade, fxDate, fxRate, priceUsd: fxRate.times(trade.price), feeUsd: fxRate.times(trade.fee) };
      }
    }

    throw new Error(`No ${trade.currency}/USD rate on or before ${tradeDate} for trade ${trade.tradeId}`);
  });
}
