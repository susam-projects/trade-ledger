import { basename } from "node:path";
import type { BrokerFile, ParsedTrade, ParseResult } from "../types";
import { jsonObject, jsonText, parseJson } from "./json";
import { jsonNumberText } from "./numbers";
import { normalizeSide } from "./side";
import { parseIsoTimestamp } from "./time";

export function parseBrokerC({ path, contents }: BrokerFile): ParseResult {
  const sourceFile = basename(path);
  const document = parseJson(contents, sourceFile);
  const orders = jsonObject(document)?.orders;
  if (!Array.isArray(orders)) throw new Error(`${sourceFile}: expected an orders array`);

  const trades: ParsedTrade[] = [];
  for (const [index, value] of orders.entries()) {
    const order = jsonObject(value);
    if (!order || !Array.isArray(order.fills)) {
      throw new Error(`${sourceFile}: expected a fills array on order ${index + 1}`);
    }

    for (const value of order.fills) {
      const fill = jsonObject(value);
      trades.push({
        broker: "C",
        sourceFile,
        sourceRow: trades.length + 1,
        raw: JSON.stringify(value),
        executedAt: parseIsoTimestamp(jsonText(fill?.executed_at)),
        ticker: jsonText(order.symbol)?.toUpperCase(),
        side: normalizeSide(jsonText(order.side)),
        quantity: jsonNumberText(fill?.quantity),
        price: jsonNumberText(fill?.price),
        currency: jsonText(order.currency)?.toUpperCase(),
        fee: jsonNumberText(fill?.fee) || "0",
      });
    }
  }
  return { trades, anomalies: [] };
}
