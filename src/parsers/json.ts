export function parseJson(contents: string, sourceFile: string): unknown {
  try {
    return JSON.parse(contents);
  } catch (cause) {
    throw new Error(`${sourceFile}: malformed JSON`, { cause });
  }
}

export function jsonObject(value: unknown): Record<string, unknown> | undefined {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
}

export function jsonText(value: unknown): string | undefined {
  return typeof value === "string" ? value.trim() : undefined;
}
