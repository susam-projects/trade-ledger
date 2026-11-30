import { CLI_USAGE, parseCliArgs } from "./cli/parse-cli-args";
import type { CliArgs } from "./cli/parse-cli-args";
import { runLedger } from "./pipeline";

async function main(): Promise<void> {
  let args: CliArgs;
  try {
    args = parseCliArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    console.error(CLI_USAGE);
    process.exitCode = 1;
    return;
  }

  if (args.help) {
    console.log(CLI_USAGE);
    return;
  }

  const { inputDir, outDir } = args;
  const reports = await runLedger({ inputDir, outDir });

  console.log("Trade ledger reports written");
  for (const report of reports) {
    console.log(`${report.path} (${report.rowCount} rows)`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
