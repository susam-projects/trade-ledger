import { deepStrictEqual, throws } from "node:assert";
import { test } from "node:test";
import { parseCliArgs } from "./parse-cli-args";

test("uses the default directories when flags are omitted", () => {
  deepStrictEqual(parseCliArgs([]), { help: false, inputDir: "data", outDir: "output" });
  deepStrictEqual(parseCliArgs(["--out", "custom output"]), {
    help: false, inputDir: "data", outDir: "custom output",
  });
});

test("accepts both directory flags and preserves spaces in paths", () => {
  deepStrictEqual(parseCliArgs(["--input", "broker exports", "--out=reports"]), {
    help: false, inputDir: "broker exports", outDir: "reports",
  });
});

test("recognizes long and short help flags", () => {
  deepStrictEqual(parseCliArgs(["--help"]), { help: true });
  deepStrictEqual(parseCliArgs(["-h"]), { help: true });
});

test("rejects unknown flags, positionals and missing or blank directory values", () => {
  throws(() => parseCliArgs(["--unknown"]), { code: "ERR_PARSE_ARGS_UNKNOWN_OPTION" });
  throws(() => parseCliArgs(["data"]), { code: "ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL" });
  throws(() => parseCliArgs(["--input"]), { code: "ERR_PARSE_ARGS_INVALID_OPTION_VALUE" });
  throws(() => parseCliArgs(["--input="]), /--input requires a non-empty directory path/);
  throws(() => parseCliArgs(["--out", "   "]), /--out requires a non-empty directory path/);
});
