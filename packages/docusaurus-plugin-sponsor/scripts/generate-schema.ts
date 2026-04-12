import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { sponsorConfigSchema } from "../src/schema.ts";

const dir = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(dir, "../dist/sponsor.schema.json");

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(sponsorConfigSchema, null, 2) + "\n");

console.log(`Generated ${outPath}`);
