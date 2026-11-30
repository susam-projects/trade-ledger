import { parseArgs } from "node:util";

const DEFAULT_INPUT_DIR = "data";
const DEFAULT_OUT_DIR = "output";

export const CLI_USAGE = `Usage
  npm run ledger -- [--input <dir>] [--out <dir>]

  --input <dir>  Broker export directory (default ${DEFAULT_INPUT_DIR}/)
  --out <dir>    CSV report directory (default ${DEFAULT_OUT_DIR}/)
  -h, --help     Show this help`;

export type CliArgs = { help: true } | { help: false; inputDir: string; outDir: string };

export function parseCliArgs(argv: readonly string[]): CliArgs {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      input: { type: "string", default: DEFAULT_INPUT_DIR },
      out: { type: "string", default: DEFAULT_OUT_DIR },
      help: { type: "boolean", short: "h" },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) return { help: true };
  if (!values.input?.trim()) throw new Error("--input requires a non-empty directory path");
  if (!values.out?.trim()) throw new Error("--out requires a non-empty directory path");

  return { help: false, inputDir: values.input, outDir: values.out };
}
