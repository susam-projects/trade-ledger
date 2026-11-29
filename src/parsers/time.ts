import { DateTime } from "luxon";

// Luxon can normalize malformed offsets such as +02:99 instead of rejecting them.
const utcOffset = /(?:Z|[+-](?:[01]\d|2[0-3])(?::?[0-5]\d)?)$/;

export function parseUsDate(value: string | undefined): string | undefined {
  return parseDateOnly(value, "MM/dd/yyyy");
}

export function parseEuDate(value: string | undefined): string | undefined {
  return parseDateOnly(value, "dd.MM.yyyy");
}

export function parseIsoTimestamp(value: string | undefined): string | undefined {
  if (!value?.includes("T") || !utcOffset.test(value)) return undefined;
  return DateTime.fromISO(value, { zone: "utc" }).toISO({ suppressMilliseconds: true }) ?? undefined;
}

function parseDateOnly(value: string | undefined, format: string): string | undefined {
  if (!value) return undefined;
  const date = DateTime.fromFormat(value, format, { zone: "utc", locale: "en-US" });
  return date.toISO({ suppressMilliseconds: true }) ?? undefined;
}
