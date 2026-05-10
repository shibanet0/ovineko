import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { sponsorConfigSchema } from "../src/schema.ts";

const dir = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(dir, "../dist/sponsor.schema.json");

const raw = structuredClone(sponsorConfigSchema) as Record<string, unknown>;

// TypeBox produces `anyOf` for unions; use `oneOf` for discriminated union to enable
// proper IDE autocomplete and targeted validation errors in JSON schema validators.
const platforms = (raw as { properties: { platforms: { items: Record<string, unknown> } } })
  .properties.platforms.items;
if ("anyOf" in platforms) {
  platforms.oneOf = platforms.anyOf;
  delete platforms.anyOf;
}

const schema = {
  $id: "https://ovineko.com/schemas/sponsor.schema.json",
  $schema: "http://json-schema.org/draft-07/schema#",
  description: "Configuration schema for @ovineko/docusaurus-plugin-sponsor",
  title: "Sponsor Config",
  ...raw,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(schema, null, 2) + "\n");

console.log(`Generated ${outPath}`);
