import type { BrokerFile, ParseResult } from "../types";
import { parseCsv } from "./csv";
import { normalizeEuNumber } from "./numbers";
import { normalizeSide } from "./side";
import { parseEuDate } from "./time";

export function parseBrokerB(file: BrokerFile): ParseResult {
  return parseCsv(
    file,
    "B",
    ";",
    ["Trade Date", "Instrument", "Direction", "Quantity", "Price", "Currency"],
    (field) => ({
      executedAt: parseEuDate(field("Trade Date")),
      ticker: field("Instrument")?.toUpperCase().replace(/\.[A-Z0-9]+$/, ""),
      side: normalizeSide(field("Direction")),
      quantity: normalizeEuNumber(field("Quantity")),
      price: normalizeEuNumber(field("Price")),
      currency: field("Currency")?.toUpperCase(),
      fee: normalizeEuNumber(field("Fee")) || "0",
    }),
  );
}
