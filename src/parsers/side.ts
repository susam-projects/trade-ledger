import { Side } from "../types";

export function normalizeSide(value: string | undefined): string | undefined {
  const side = value?.toUpperCase();
  if (side === "B") return Side.BUY;
  if (side === "S") return Side.SELL;
  return side;
}
