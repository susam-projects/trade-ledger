import type { BrokerFile, ParseResult } from "../types";
import { parseCsv } from "./csv";
import { normalizeUsNumber } from "./numbers";
import { normalizeSide } from "./side";
import { parseUsDate } from "./time";

export function parseBrokerA(file: BrokerFile): ParseResult {
  return parseCsv(file, "A", ",", ["Date", "Symbol", "Side", "Quantity", "Price"], (field) => ({
    executedAt: parseUsDate(field("Date")),
    ticker: field("Symbol")?.toUpperCase(),
    side: normalizeSide(field("Side")),
    quantity: normalizeUsNumber(field("Quantity")),
    price: normalizeUsNumber(field("Price")),
    currency: "USD",
    fee: normalizeUsNumber(field("Commission")) || "0",
  }));
}
