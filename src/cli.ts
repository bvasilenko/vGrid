// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { Command } from "commander";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import chalk from "chalk";
import { loadConfig } from "./config.js";
import { runCheck } from "./check.js";
import { runPreflight } from "./preflight.js";
import { collectTelemetry, serializeTelemetry } from "./telemetry.js";
import { renderCheckReport, renderMapReport } from "./reporter.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

function readVersion(): string {
  const pkgPath = resolve(__dirname, "../package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf-8")) as { version: string };
  return pkg.version;
}

function exitWithInternalError(err: unknown): never {
  const message = err instanceof Error ? err.message : String(err);
  console.error(chalk.red(`vgrid internal error: ${message}`));
  process.exit(2);
}

const program = new Command();

program
  .name("vgrid")
  .description("8px-grid policy CLI for utility-class projects")
  .version(readVersion(), "-v, --version");

program
  .command("check [glob]")
  .description("scan files and report violations")
  .action(async (globArg: string | undefined) => {
    try {
      const policy = loadConfig();
      const result = await runCheck(
        globArg
          ? { policy, globOverride: [globArg] }
          : { policy },
      );

      console.log(renderCheckReport(result, process.cwd()));

      if (result.violations.length > 0) {
        process.exit(1);
      }
    } catch (err) {
      exitWithInternalError(err);
    }
  });

program
  .command("preflight")
  .description("strict scan — exits non-zero on any violation or warning")
  .action(async () => {
    try {
      const policy = loadConfig();
      const { scanResult, passed } = await runPreflight(policy);

      console.log(renderCheckReport(scanResult, process.cwd()));

      if (!passed) {
        console.error(chalk.red("preflight: FAILED"));
        process.exit(1);
      }

      console.log(chalk.green("preflight: OK"));
    } catch (err) {
      exitWithInternalError(err);
    }
  });

program
  .command("telemetry")
  .description("aggregate class usage and output JSON")
  .action(async () => {
    try {
      const policy = loadConfig();
      const record = await collectTelemetry(policy);
      console.log(serializeTelemetry(record));
    } catch (err) {
      exitWithInternalError(err);
    }
  });

program
  .command("map")
  .description("print the active policy map")
  .action(() => {
    try {
      const policy = loadConfig();
      console.log(renderMapReport(policy));
    } catch (err) {
      exitWithInternalError(err);
    }
  });

program.parse();
