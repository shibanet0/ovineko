import { type Static, Type } from "@sinclair/typebox";

import type { LoadContext, Plugin } from "@docusaurus/types";

import { Value } from "@sinclair/typebox/value";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { PluginOptions, SponsorConfig } from "./types.js";

import { sponsorConfigSchema } from "./schema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const pluginOptionsSchema = Type.Object({
  id: Type.Optional(Type.String()),
  routePath: Type.Optional(Type.String()),
  sponsorConfigPath: Type.Optional(Type.String()),
});

export default function pluginSponsor(
  context: LoadContext,
  options: PluginOptions,
): Plugin<SponsorConfig> {
  const configPath = path.resolve(context.siteDir, options.sponsorConfigPath ?? "sponsor.json");

  return {
    async contentLoaded({ actions, content }) {
      const configDataPath = await actions.createData(
        "sponsor-config.json",
        JSON.stringify(content),
      );

      actions.addRoute({
        component: "@theme/SponsorPage",
        exact: true,
        modules: { config: configDataPath },
        path: options.routePath ?? "/sponsor",
      });
    },

    getThemePath() {
      return path.join(__dirname, "../src/theme");
    },

    async loadContent() {
      let raw: string;
      try {
        raw = await fs.readFile(configPath, "utf8");
      } catch (error) {
        throw new Error(
          `Could not read sponsor config at ${configPath}: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        );
      }
      let json: unknown;
      try {
        json = JSON.parse(raw);
      } catch (error) {
        throw new Error(
          `Invalid JSON in ${configPath}: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        );
      }
      if (!Value.Check(sponsorConfigSchema, json)) {
        const errors = [...Value.Errors(sponsorConfigSchema, json)];
        const issues = errors
          .map((error) => `  - ${error.message} (path: ${error.path || "<root>"})`)
          .join("\n");
        throw new Error(`Invalid sponsor.json at ${configPath}:\n${issues}`);
      }
      return json as SponsorConfig;
    },

    name: "docusaurus-plugin-sponsor",
  };
}

export function validateOptions({
  options,
}: {
  options: Record<string, unknown>;
}): PluginOptions & { id: string } {
  if (!Value.Check(pluginOptionsSchema, options)) {
    const errors = [...Value.Errors(pluginOptionsSchema, options)];
    throw new Error(`Invalid plugin options: ${errors.map((e) => e.message).join(", ")}`);
  }
  const validated = options as Static<typeof pluginOptionsSchema>;
  return {
    ...validated,
    id: validated.id ?? "default",
  };
}
