export function normalizeSide(value: string | undefined): string | undefined {
  const side = value?.toUpperCase();
  if (side === "B") return "BUY";
  if (side === "S") return "SELL";
  return side;
}
