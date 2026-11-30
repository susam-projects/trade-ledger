import { basename } from "node:path";
import { CsvError, parse } from "csv-parse/sync";
import type { BrokerFile, ParsedTrade, ParseResult, SourceRow } from "../types";

type TradeFields = Omit<ParsedTrade, keyof SourceRow | "broker">;
type CsvField = (header: string) => string | undefined;

export function parseCsv(
  { path, contents }: BrokerFile,
  broker: "A" | "B",
  delimiter: "," | ";",
  requiredHeaders: string[],
  parseFields: (field: CsvField) => TradeFields,
): ParseResult {
  const sourceFile = basename(path);
  const lines = contents.split(/\r\n|\n|\r/);
  const header = parseCsvLine(lines[0].trim(), delimiter);
  if (!header || requiredHeaders.some((name) => !header.includes(name))) {
    throw new Error(`${sourceFile}: missing or malformed CSV headers`);
  }
  const columns = new Map(header.map((name, index) => [name, index]));
  const result: ParseResult = { trades: [], anomalies: [] };

  for (let index = 1; index < lines.length; index++) {
    const raw = lines[index];
    if (!raw.trim()) continue;

    const source = { sourceFile, sourceRow: index + 1, raw };
    const cells = parseCsvLine(raw, delimiter);
    if (!cells || cells.length > header.length) {
      // The required numeric columns cannot be mapped reliably in a broken record.
      result.anomalies.push({ ...source, reason: "unparseable_number" });
      continue;
    }

    const field: CsvField = (name) => {
      const column = columns.get(name);
      return column === undefined ? undefined : cells[column];
    };
    result.trades.push({ ...source, broker, ...parseFields(field) });
  }
  return result;
}

function parseCsvLine(line: string, delimiter: "," | ";"): string[] | undefined {
  try {
    const [cells] = parse(line, { delimiter, trim: true });
    return cells?.map((cell) => cell.trim());
  } catch (error) {
    if (error instanceof CsvError) return undefined;
    throw error;
  }
}
