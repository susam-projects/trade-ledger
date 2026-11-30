import { runLedger } from "./pipeline";

async function main(): Promise<void> {
  const reports = await runLedger({ inputDir: "data", outDir: "output" });

  console.log("Trade ledger reports written");
  for (const report of reports) {
    console.log(`${report.path} (${report.rowCount} rows)`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
