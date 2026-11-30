export function normalizeUsNumber(value: string | undefined): string | undefined {
  return normalizeDecimalText(value, ".", ",");
}

export function normalizeEuNumber(value: string | undefined): string | undefined {
  const spaced = value?.replaceAll("\u00a0", " ").replaceAll("\u202f", " ");
  return normalizeDecimalText(spaced, ",", " ");
}

export function jsonNumberText(value: unknown): string | undefined {
  if (value == null) return undefined;
  return typeof value === "string" ? value.trim() : JSON.stringify(value);
}

function normalizeDecimalText(
  value: string | undefined,
  decimalSeparator: string,
  groupSeparator: string,
): string | undefined {
  if (value === undefined) return undefined;

  const parts = value.split(decimalSeparator);
  if (parts.length > 2) return value;

  const [integer, fraction] = parts;
  if (fraction?.includes(groupSeparator)) return value;
  const [first, ...groups] = integer.split(groupSeparator);
  if (groups.length === 0) return parts.join(".");

  const head = first.startsWith("-") || first.startsWith("+") ? first.slice(1) : first;
  if (head.length > 3 || !hasOnlyDigits(head)) return value;
  if (groups.some((group) => group.length !== 3 || !hasOnlyDigits(group))) return value;
  if (fraction !== undefined && !hasOnlyDigits(fraction)) return value;

  const whole = first + groups.join("");
  return fraction === undefined ? whole : `${whole}.${fraction}`;
}

function hasOnlyDigits(value: string): boolean {
  return value.length > 0 && [...value].every((digit) => digit >= "0" && digit <= "9");
}
