import { Decimal } from "decimal.js";
import { Side } from "../types";
import type { Anomaly, LedgerTrade, PnlRow } from "../types";

// Retain guard digits when multiplying quantities by converted prices.
const PnlDecimal = Decimal.clone({ precision: 80 });
const ZERO = new PnlDecimal(0);

type BuyLot = { remaining: Decimal; priceUsd: Decimal };

type TickerState = {
  lots: BuyLot[];
  firstOpenLot: number;
  buys: number;
  sells: number;
  quantityBought: Decimal;
  quantitySold: Decimal;
  quantityMatched: Decimal;
  grossPnlUsd: Decimal;
  feesUsd: Decimal;
};

export function calculatePnl(ledger: readonly LedgerTrade[]): { pnl: PnlRow[]; anomalies: Anomaly[] } {
  const tickers = new Map<string, TickerState>();
  const anomalies: Anomaly[] = [];

  for (const trade of ledger) {
    let state = tickers.get(trade.ticker);
    if (!state) {
      state = emptyTickerState();
      tickers.set(trade.ticker, state);
    }

    state.feesUsd = state.feesUsd.plus(trade.feeUsd);
    if (trade.side === Side.BUY) {
      state.buys++;
      state.quantityBought = state.quantityBought.plus(trade.quantity);
      state.lots.push({ remaining: new PnlDecimal(trade.quantity), priceUsd: trade.priceUsd });
      continue;
    }

    state.sells++;
    state.quantitySold = state.quantitySold.plus(trade.quantity);
    const unmatched = matchSale(state, trade);
    if (unmatched.gt(0)) {
      const { sourceFile, sourceRow, raw } = trade;
      anomalies.push({ sourceFile, sourceRow, raw, reason: "sell_exceeds_holdings" });
    }
  }

  const pnl = [...tickers.entries()]
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([ticker, state]) => ({
      ticker,
      buys: state.buys,
      sells: state.sells,
      quantityBought: state.quantityBought,
      quantitySold: state.quantitySold,
      realizedPnlUsd: state.grossPnlUsd.minus(state.feesUsd),
      feesUsd: state.feesUsd,
      openQuantity: state.quantityBought.minus(state.quantityMatched),
    }));

  return { pnl, anomalies };
}

function emptyTickerState(): TickerState {
  return {
    lots: [],
    firstOpenLot: 0,
    buys: 0,
    sells: 0,
    quantityBought: ZERO,
    quantitySold: ZERO,
    quantityMatched: ZERO,
    grossPnlUsd: ZERO,
    feesUsd: ZERO,
  };
}

function matchSale(state: TickerState, trade: LedgerTrade): Decimal {
  let remainingToSell = new PnlDecimal(trade.quantity);
  const sellPriceUsd = new PnlDecimal(trade.priceUsd);

  while (remainingToSell.gt(0) && state.firstOpenLot < state.lots.length) {
    const lot = state.lots[state.firstOpenLot];
    const matched = PnlDecimal.min(remainingToSell, lot.remaining);
    const profit = sellPriceUsd.minus(lot.priceUsd).times(matched);
    state.grossPnlUsd = state.grossPnlUsd.plus(profit);
    state.quantityMatched = state.quantityMatched.plus(matched);

    remainingToSell = remainingToSell.minus(matched);
    lot.remaining = lot.remaining.minus(matched);
    if (lot.remaining.isZero()) state.firstOpenLot++;
  }

  return remainingToSell;
}
