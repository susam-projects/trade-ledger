import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BrokerFile } from "../types";

export function readBrokerFile(inputDir: string, sourceFile: string): BrokerFile {
  const path = join(inputDir, sourceFile);
  const contents = new TextDecoder().decode(readFileSync(path));
  return { path, contents };
}
