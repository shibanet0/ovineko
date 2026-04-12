import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { sponsorConfigSchema } from "../src/schema.ts";

const dir = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(dir, "../dist/sponsor.schema.json");

const schema = {
  $id: "https://ovineko.com/schemas/sponsor.schema.json",
  $schema: "http://json-schema.org/draft-07/schema#",
  description: "Configuration schema for @ovineko/docusaurus-plugin-sponsor",
  title: "Sponsor Config",
  ...sponsorConfigSchema,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(schema, null, 2) + "\n");

console.log(`Generated ${outPath}`);
