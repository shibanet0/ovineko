import { realpathSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as v from "valibot";

import { sponsorConfigSchema } from "./schema.js";

export interface ValidationResult {
  errors: string[];
  ok: boolean;
}

export async function checkSponsorConfig(filePath: string): Promise<ValidationResult> {
  const resolved = path.resolve(filePath);

  let raw: string;
  try {
    raw = await fs.readFile(resolved, "utf8");
  } catch {
    return { errors: [`File not found: ${resolved}`], ok: false };
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { errors: [`Invalid JSON in ${resolved}`], ok: false };
  }

  const result = v.safeParse(sponsorConfigSchema, json);
  if (!result.success) {
    const errors = result.issues.map(
      (issue) => `${issue.message} (path: ${issue.path?.map((p) => p.key).join(".") ?? "<root>"})`,
    );
    return { errors, ok: false };
  }

  return { errors: [], ok: true };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0];

  if (command !== "check") {
    console.error(`Usage: ovineko-sponsor check [--config <path>]`);
    process.exit(1);
  }

  const configIdx = args.indexOf("--config");
  const configArg = configIdx === -1 ? undefined : args[configIdx + 1];
  if (configIdx !== -1 && (!configArg || configArg.startsWith("--"))) {
    console.error("Error: --config requires a file path argument");
    process.exit(1);
  }
  const configPath = configArg ?? "sponsor.json";

  const result = await checkSponsorConfig(configPath);

  if (result.ok) {
    console.log(`OK: ${path.resolve(configPath)} is valid`);
    process.exit(0);
  } else {
    console.error(`Errors in ${path.resolve(configPath)}:`);
    for (const error of result.errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }
}

let isDirectRun = false;
try {
  const argv1 = process.argv[1];
  if (argv1) {
    isDirectRun =
      realpathSync(path.resolve(argv1)) ===
      realpathSync(path.resolve(fileURLToPath(import.meta.url)));
  }
} catch {
  // process.argv[1] may not exist (e.g. symlink removed, test runners)
}

if (isDirectRun) {
  main();
}
